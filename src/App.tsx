import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { AccountModal } from './components/AccountModal.tsx';
import { AssistantChat } from './components/AssistantChat.tsx';
import { BrandLogo } from './components/BrandLogo.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { GuidePanel } from './components/GuidePanel.tsx';
import { InputPanel } from './components/InputPanel.tsx';
import { LessonPlanView } from './components/LessonPlanView.tsx';
import { LibraryPanel } from './components/LibraryPanel.tsx';
import { ReadyPlansPanel } from './components/ReadyPlansPanel.tsx';
import { ReferenceLibraryPanel } from './components/ReferenceLibraryPanel.tsx';
import { TextbookWarehousePanel } from './components/TextbookWarehousePanel.tsx';
import { TopBar, type AppTab } from './components/TopBar.tsx';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';
import { DEFAULT_SETTINGS, TEXTBOOK_SAMPLES } from './data/samples.ts';
import type { ThptCurriculumLesson } from './data/thptFramework.ts';
import {
  deleteCloudPlan,
  loadCloudPlans,
  saveCloudPlan,
} from './lib/cloudStorage.ts';
import type {
  CustomReferenceNote,
  LessonActivity,
  LessonPlan,
  LessonSettings,
  SavedLessonPlanRecord,
  TextbookSample,
  UploadedTextbookFile,
} from './types/lessonPlan.ts';
import { exportLessonPlanToWord, formatLessonPlanMarkdown } from './utils/exportDoc.ts';
import {
  deletePlanFromLibrary,
  loadCustomRefNotes,
  loadSavedPlans,
  loadTeacherProfile,
  replaceSavedPlans,
  saveCustomRefNotes,
  savePlanToLibrary,
  saveTeacherProfile,
} from './utils/storage.ts';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

type GradeOption = 'Lớp 10' | 'Lớp 11' | 'Lớp 12';

function serializeReferenceNotes(notes: CustomReferenceNote[]): string {
  if (notes.length === 0) return '';
  return notes
    .map((n) => `- [${n.title}] (${n.sourceRef}): ${n.content}`)
    .join('\n')
    .slice(0, 3000);
}

function mergeRecords(
  local: SavedLessonPlanRecord[],
  cloud: SavedLessonPlanRecord[]
): SavedLessonPlanRecord[] {
  const byId = new Map<string, SavedLessonPlanRecord>();
  for (const rec of local) {
    byId.set(rec.id, rec);
  }
  for (const rec of cloud) {
    const existing = byId.get(rec.id);
    if (!existing || rec.savedAt.localeCompare(existing.savedAt) > 0) {
      byId.set(rec.id, rec);
    }
  }
  return Array.from(byId.values()).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

function AppContent() {
  const { user, isVerified, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<AppTab>('studio');
  const [warehouseGrade, setWarehouseGrade] = useState<GradeOption>('Lớp 10');
  const [accountOpen, setAccountOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const [sourceText, setSourceText] = useState('');
  const [files, setFiles] = useState<UploadedTextbookFile[]>([]);
  const [settings, setSettings] = useState<LessonSettings>(() => {
    const teacherProfile = loadTeacherProfile();
    return {
      ...DEFAULT_SETTINGS,
      schoolName: teacherProfile.schoolName || DEFAULT_SETTINGS.schoolName,
      department: teacherProfile.department || DEFAULT_SETTINGS.department,
      teacherName: teacherProfile.teacherName || DEFAULT_SETTINGS.teacherName,
    };
  });
  const [currentPlan, setCurrentPlan] = useState<LessonPlan | null>(null);
  const [savedRecords, setSavedRecords] = useState<SavedLessonPlanRecord[]>(() => loadSavedPlans());
  const [customRefNotes, setCustomRefNotes] = useState<CustomReferenceNote[]>(() =>
    loadCustomRefNotes()
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [refiningActivityId, setRefiningActivityId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [cloudPlanCount, setCloudPlanCount] = useState(0);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const lastCloudUidRef = useRef<string | null>(null);
  const appliedProfileUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Apply cloud teacher profile defaults once per signed-in user when local fields are empty
  useEffect(() => {
    if (!user || !profile || appliedProfileUidRef.current === user.uid) return;
    const hasCloudDefaults = Boolean(
      profile.teacherName || profile.schoolName || profile.department
    );
    if (!hasCloudDefaults) return;
    appliedProfileUidRef.current = user.uid;
    setSettings((prev) => {
      const next: LessonSettings = {
        ...prev,
        teacherName: prev.teacherName || profile.teacherName || '',
        schoolName: prev.schoolName || profile.schoolName || '',
        department: prev.department || profile.department || '',
      };
      saveTeacherProfile(next);
      return next;
    });
  }, [user, profile]);

  // Pull cloud lesson plans and merge with localStorage when verified user logs in
  useEffect(() => {
    if (!user || !isVerified) {
      if (!user) {
        lastCloudUidRef.current = null;
        appliedProfileUidRef.current = null;
        setCloudPlanCount(0);
        setLastSyncedAt(null);
      }
      return;
    }

    if (lastCloudUidRef.current === user.uid) return;
    lastCloudUidRef.current = user.uid;

    let cancelled = false;
    setIsSyncingCloud(true);
    void loadCloudPlans(user.uid)
      .then((cloudRecords) => {
        if (cancelled) return;
        setCloudPlanCount(cloudRecords.length);
        setLastSyncedAt(new Date().toISOString());
        if (cloudRecords.length > 0) {
          const merged = mergeRecords(loadSavedPlans(), cloudRecords);
          const stored = replaceSavedPlans(merged);
          setSavedRecords(stored);
        }
      })
      .catch(() => {
        if (!cancelled) {
          lastCloudUidRef.current = null;
          setToast({
            type: 'error',
            message: 'Chưa thể tải giáo án đám mây lúc này. Dữ liệu trên thiết bị vẫn an toàn.',
          });
        }
      })
      .finally(() => {
        if (!cancelled) setIsSyncingCloud(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, isVerified]);

  const handleSyncLocalToCloud = useCallback(async (): Promise<number> => {
    if (!user || !isVerified) return 0;
    const localList = loadSavedPlans();
    setIsSyncingCloud(true);
    let synced = 0;
    try {
      for (const rec of localList) {
        await saveCloudPlan(user.uid, rec.plan, rec.sourceExcerpt);
        synced += 1;
      }
      const cloudRecords = await loadCloudPlans(user.uid);
      setCloudPlanCount(cloudRecords.length);
      setLastSyncedAt(new Date().toISOString());
      if (cloudRecords.length > 0) {
        const merged = mergeRecords(loadSavedPlans(), cloudRecords);
        setSavedRecords(replaceSavedPlans(merged));
      }
      return synced;
    } finally {
      setIsSyncingCloud(false);
    }
  }, [user, isVerified]);

  const handleTriggerSyncToast = () => {
    if (!user || !isVerified) {
      setAccountOpen(true);
      return;
    }
    void handleSyncLocalToCloud()
      .then((count) => {
        setToast({
          type: 'success',
          message:
            count > 0
              ? `Đã đồng bộ ${count} giáo án lên tài khoản đám mây.`
              : 'Đã làm mới danh sách giáo án đám mây.',
        });
      })
      .catch(() => {
        setToast({
          type: 'error',
          message: 'Đồng bộ đám mây tạm thời thất bại. Vui lòng thử lại sau.',
        });
      });
  };

  const handleApplyProfileDefaults = (defaults: {
    teacherName: string;
    schoolName: string;
    department: string;
  }) => {
    setSettings((prev) => {
      const next: LessonSettings = {
        ...prev,
        teacherName: defaults.teacherName,
        schoolName: defaults.schoolName,
        department: defaults.department,
      };
      saveTeacherProfile(next);
      return next;
    });
    setToast({ type: 'success', message: 'Đã áp dụng thông tin mặc định vào giáo án.' });
  };

  const handleChangeSettings = (next: LessonSettings) => {
    setSettings(next);
    if (
      next.schoolName !== settings.schoolName ||
      next.department !== settings.department ||
      next.teacherName !== settings.teacherName
    ) {
      saveTeacherProfile(next);
    }
  };

  const handleSaveCustomNotes = (notes: CustomReferenceNote[]) => {
    setCustomRefNotes(notes);
    saveCustomRefNotes(notes);
    setToast({ type: 'success', message: 'Đã cập nhật ghi chú đối chiếu riêng.' });
  };

  const handleAddFiles = (newFiles: UploadedTextbookFile[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleSelectSample = (sample: TextbookSample) => {
    setActiveTab('studio');
    setSourceText(sample.content);
    setSettings((prev) => ({
      ...prev,
      subject: sample.subject,
      grade: sample.grade,
      bookSeries: sample.bookSeries,
      periods: sample.periods,
      minutesPerPeriod: sample.minutesPerPeriod,
      template: sample.template,
      orientation: sample.orientation || 'common',
      selectedLessonId: sample.selectedLessonId || '',
      selectedNlsCodes: sample.suggestedNlsCodes ? [...sample.suggestedNlsCodes] : [],
      integrateAI: sample.suggestedNlsCodes?.some((c) => c.startsWith('6.')) ?? prev.integrateAI,
    }));
    setToast({
      type: 'success',
      message: `Đã nạp bài mẫu "${sample.label}". Nhấn "Tạo kế hoạch dạy học" để bắt đầu.`,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCurriculumLesson = (lesson: ThptCurriculumLesson) => {
    setActiveTab('studio');
    const draftFromYccd = `${lesson.lessonNumber.toUpperCase()}: ${lesson.title.toUpperCase()} (${lesson.subject} ${lesson.grade.replace('Lớp ', '')} — ${lesson.bookSeries})\nChủ đề: ${lesson.topic}\nThời lượng: ${lesson.periodsText}\n\nYÊU CẦU CẦN ĐẠT (CTGDPT 2018):\n${lesson.yccd.map((y) => `- ${y}`).join('\n')}\n\n(Dán thêm nội dung chi tiết hoặc tải ảnh trang SGK của bài học này nếu muốn giáo án bám sát ví dụ và bài tập cụ thể.)`;

    setSourceText(lesson.sampleContent || draftFromYccd);
    setSettings((prev) => ({
      ...prev,
      subject: lesson.subject,
      grade: lesson.grade,
      bookSeries: lesson.bookSeries,
      periods: lesson.periods,
      minutesPerPeriod: 45,
      orientation: lesson.orientation,
      selectedLessonId: lesson.id,
      selectedNlsCodes: [...lesson.suggestedNlsCodes],
      integrateAI: lesson.suggestedNlsCodes.some((c) => c.startsWith('6.')) || prev.integrateAI,
    }));
    setToast({
      type: 'success',
      message: lesson.sampleContent
        ? `Đã nạp "${lesson.lessonNumber}. ${lesson.title}" kèm nội dung SGK mẫu.`
        : `Đã nạp YCCĐ & mã NLS của "${lesson.lessonNumber}. ${lesson.title}". Có thể dán thêm nội dung SGK hoặc tải ảnh trang sách.`,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReadySampleFromLesson = (lesson: ThptCurriculumLesson) => {
    const matched = TEXTBOOK_SAMPLES.find(
      (s) => s.selectedLessonId && s.selectedLessonId === lesson.id
    );
    if (matched) {
      handleSelectSample(matched);
      return;
    }
    handleSelectCurriculumLesson(lesson);
  };

  const handleOpenWarehouseGrade = (grade: GradeOption) => {
    setWarehouseGrade(grade);
    setActiveTab('warehouse');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateNew = () => {
    setCurrentPlan(null);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const persistPlanEverywhere = (plan: LessonPlan, excerpt: string) => {
    const updatedLib = savePlanToLibrary(plan, excerpt);
    setSavedRecords(updatedLib);
    if (user && isVerified) {
      void saveCloudPlan(user.uid, plan, excerpt)
        .then(() => {
          setCloudPlanCount((prev) => Math.max(prev, updatedLib.length));
          setLastSyncedAt(new Date().toISOString());
        })
        .catch(() => {
          setToast({
            type: 'error',
            message: 'Đã lưu trên máy, nhưng chưa đồng bộ được lên đám mây.',
          });
        });
    }
  };

  const handleGenerate = async () => {
    if (!sourceText.trim() && files.length === 0) {
      setToast({
        type: 'error',
        message: 'Vui lòng dán nội dung bài giảng SGK hoặc tải lên ảnh/PDF trang sách.',
      });
      return;
    }

    setIsGenerating(true);
    setActiveTab('studio');
    try {
      const response = await fetch('/api/generate-lesson-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sourceText,
          files: files.map((f) => ({
            name: f.name,
            mimeType: f.mimeType,
            dataBase64: f.dataBase64,
          })),
          settings,
          referenceNotes: serializeReferenceNotes(customRefNotes),
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.plan) {
        throw new Error(data?.error || 'Không thể tạo kế hoạch dạy học. Vui lòng thử lại.');
      }

      const generatedPlan: LessonPlan = data.plan;
      setCurrentPlan(generatedPlan);
      persistPlanEverywhere(generatedPlan, sourceText);
      setToast({
        type: 'success',
        message:
          user && isVerified
            ? 'Đã tạo xong kế hoạch bài dạy và lưu lên máy + đám mây.'
            : 'Đã tạo xong kế hoạch bài dạy THPT và lưu vào Đã lưu.',
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Đã xảy ra lỗi khi kết nối máy chủ.';
      setToast({ type: 'error', message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefineActivity = async (activityId: string, instruction: string) => {
    if (!currentPlan) return;
    const target = currentPlan.activities.find((a) => a.id === activityId);
    if (!target) return;

    setRefiningActivityId(activityId);
    try {
      const response = await fetch('/api/refine-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activity: target,
          instruction,
          context: {
            lessonTitle: currentPlan.lessonTitle,
            subject: currentPlan.subject,
            grade: currentPlan.grade,
            orientation: currentPlan.orientation,
            bookSeries: currentPlan.bookSeries,
            template: currentPlan.template,
            selectedNlsCodes: currentPlan.digitalCompetencies.map((d) => d.code),
            integrateAI: currentPlan.integrateAI,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok || !data?.activity) {
        throw new Error(data?.error || 'Không thể tinh chỉnh hoạt động này.');
      }

      const updatedAct: LessonActivity = data.activity;
      const nextActivities = currentPlan.activities.map((a) =>
        a.id === activityId ? updatedAct : a
      );
      const nextPlan: LessonPlan = {
        ...currentPlan,
        activities: nextActivities,
        totalMinutes: nextActivities.reduce((s, a) => s + (Number(a.durationMinutes) || 0), 0),
        updatedAt: new Date().toISOString(),
      };
      setCurrentPlan(nextPlan);
      persistPlanEverywhere(nextPlan, sourceText);
      setToast({
        type: 'success',
        message: `Đã cập nhật "${updatedAct.title}".`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể tinh chỉnh hoạt động.';
      setToast({ type: 'error', message });
    } finally {
      setRefiningActivityId(null);
    }
  };

  const handleUpdatePlan = (next: LessonPlan) => {
    setCurrentPlan(next);
  };

  const handleSaveCurrentPlan = () => {
    if (!currentPlan) return;
    persistPlanEverywhere(currentPlan, sourceText);
    setToast({
      type: 'success',
      message:
        user && isVerified
          ? 'Đã lưu bản cập nhật vào Đã lưu và đám mây.'
          : 'Đã lưu bản cập nhật vào Đã lưu.',
    });
  };

  const handleExportWord = () => {
    if (!currentPlan) return;
    exportLessonPlanToWord(currentPlan);
    setToast({ type: 'success', message: 'Đã tải xuống file Word (.doc) khổ A4.' });
  };

  const handleCopyMarkdown = () => {
    if (!currentPlan) return;
    const md = formatLessonPlanMarkdown(currentPlan);
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(md);
    }
    setToast({ type: 'success', message: 'Đã sao chép nội dung giáo án vào bộ nhớ tạm.' });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleOpenSaved = (record: SavedLessonPlanRecord) => {
    setCurrentPlan(record.plan);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSaved = (id: string) => {
    setSavedRecords(deletePlanFromLibrary(id));
    if (user && isVerified) {
      void deleteCloudPlan(user.uid, id)
        .then(() => {
          setCloudPlanCount((prev) => Math.max(0, prev - 1));
        })
        .catch(() => {
          setToast({
            type: 'error',
            message: 'Đã xóa trên máy, nhưng chưa xóa được bản sao trên đám mây.',
          });
        });
    }
    setToast({ type: 'success', message: 'Đã xóa giáo án khỏi danh sách đã lưu.' });
  };

  const isCurrentSaved = currentPlan
    ? savedRecords.some((r) => r.id === currentPlan.id)
    : false;

  const navigateTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#141210] text-[#F5EFE8]">
      <TopBar
        activeTab={activeTab}
        savedCount={savedRecords.length}
        onTabChange={navigateTab}
        onOpenAssistant={() => setAssistantOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onCreateNew={handleCreateNew}
      />

      <div className="flex-1">
        {activeTab === 'studio' && (
          <main className="mx-auto flex w-full max-w-[1600px] flex-col lg:flex-row">
            <InputPanel
              sourceText={sourceText}
              onChangeSourceText={setSourceText}
              files={files}
              onAddFiles={handleAddFiles}
              onRemoveFile={handleRemoveFile}
              settings={settings}
              onChangeSettings={handleChangeSettings}
              onSelectSample={handleSelectSample}
              onSelectCurriculumLesson={handleSelectCurriculumLesson}
              onOpenReferences={() => navigateTab('reference')}
              customRefsCount={customRefNotes.length}
              onSubmit={() => void handleGenerate()}
              onFileError={(msg) => setToast({ type: 'error', message: msg })}
              isGenerating={isGenerating}
            />
            <LessonPlanView
              plan={currentPlan}
              isGenerating={isGenerating}
              isSaved={isCurrentSaved}
              refiningActivityId={refiningActivityId}
              onUpdatePlan={handleUpdatePlan}
              onSavePlan={handleSaveCurrentPlan}
              onExportWord={handleExportWord}
              onCopyMarkdown={handleCopyMarkdown}
              onPrint={handlePrint}
              onRefineActivity={handleRefineActivity}
              onSelectSample={handleSelectSample}
              onOpenWarehouseGrade={handleOpenWarehouseGrade}
              onOpenReady={() => navigateTab('ready')}
            />
          </main>
        )}

        {activeTab === 'ready' && (
          <ReadyPlansPanel
            onSelectSample={handleSelectSample}
            onGoToWarehouse={() => navigateTab('warehouse')}
          />
        )}

        {activeTab === 'warehouse' && (
          <TextbookWarehousePanel
            initialGrade={warehouseGrade}
            onOpenReadySample={handleOpenReadySampleFromLesson}
            onGenerateForLesson={handleSelectCurriculumLesson}
          />
        )}

        {activeTab === 'reference' && (
          <ReferenceLibraryPanel
            customNotes={customRefNotes}
            onSaveCustomNotes={handleSaveCustomNotes}
            onUseLessonInStudio={handleSelectCurriculumLesson}
            onBackToStudio={() => navigateTab('studio')}
          />
        )}

        {activeTab === 'library' && (
          <LibraryPanel
            records={savedRecords}
            onOpen={handleOpenSaved}
            onDelete={handleDeleteSaved}
            onExportWord={(rec) => {
              exportLessonPlanToWord(rec.plan);
              setToast({ type: 'success', message: 'Đã tải xuống file Word (.doc) khổ A4.' });
            }}
            onCreateNew={handleCreateNew}
            isSignedIn={Boolean(user)}
            isVerified={isVerified}
            cloudCount={cloudPlanCount}
            isSyncing={isSyncingCloud}
            onSyncToCloud={handleTriggerSyncToast}
            onOpenAccount={() => setAccountOpen(true)}
          />
        )}

        {activeTab === 'guide' && <GuidePanel onBackToStudio={() => navigateTab('studio')} />}
      </div>

      {/* Compact Warm Dark Footer */}
      <footer className="no-print border-t border-[#2B251F] bg-[#141210]">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <BrandLogo subtitle="Tin học THPT · Lớp 10, 11, 12" />
            <p className="max-w-md text-xs leading-relaxed text-[#9E9489]">
              Hỗ trợ soạn Kế hoạch bài dạy Tin học THPT (Lớp 10, 11, 12) bám sát CTGDPT 2018, Công
              văn 5512, Thông tư 02/2025 và khung Năng lực số nâng cao.
            </p>
          </div>

          <nav
            aria-label="Liên kết nhanh cuối trang"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#C7BEB3]"
          >
            <button
              type="button"
              onClick={() => navigateTab('studio')}
              className="cursor-pointer transition-colors hover:text-[#F07C41]"
            >
              Soạn giáo án
            </button>
            <button
              type="button"
              onClick={() => navigateTab('ready')}
              className="cursor-pointer transition-colors hover:text-[#F07C41]"
            >
              Giáo án sẵn
            </button>
            <button
              type="button"
              onClick={() => navigateTab('warehouse')}
              className="cursor-pointer transition-colors hover:text-[#F07C41]"
            >
              Kho SGK
            </button>
            <button
              type="button"
              onClick={() => navigateTab('reference')}
              className="cursor-pointer transition-colors hover:text-[#F07C41]"
            >
              Thông tư &amp; NL
            </button>
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="cursor-pointer transition-colors hover:text-[#F07C41]"
            >
              Trợ lý AI
            </button>
            <button
              type="button"
              onClick={() => navigateTab('guide')}
              className="cursor-pointer transition-colors hover:text-[#F07C41]"
            >
              Hướng dẫn
            </button>
          </nav>
        </div>
        <div className="border-t border-[#24201C] px-4 py-3 sm:px-6">
          <div className="mx-auto flex w-full max-w-[1600px] flex-col items-start justify-between gap-2 text-[11px] text-[#7F766D] sm:flex-row sm:items-center">
            <span>
              Tài liệu đối chiếu: 7 tệp PDF gốc · 101 bài học PPCT · 10 bài mẫu đã kiểm chứng
            </span>
            <span>Dữ liệu cá nhân được bảo vệ bằng xác thực tài khoản và quy tắc bảo mật</span>
          </div>
        </div>
      </footer>

      <AssistantChat
        settings={settings}
        sourceText={sourceText}
        activePlan={currentPlan}
        referenceNotes={serializeReferenceNotes(customRefNotes)}
        open={assistantOpen}
        onOpenChange={setAssistantOpen}
      />

      <AccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        localPlanCount={savedRecords.length}
        cloudPlanCount={cloudPlanCount}
        isSyncingCloud={isSyncingCloud}
        lastSyncedAt={lastSyncedAt}
        onSyncLocalToCloud={handleSyncLocalToCloud}
        onApplyProfileDefaults={handleApplyProfileDefaults}
      />

      {/* Warm Dark Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed top-[4.5rem] right-5 z-50 flex max-w-md items-start gap-2.5 rounded-xl border bg-[#1C1916] px-4 py-3 text-sm text-[#F5EFE8] shadow-2xl ${
            toast.type === 'error' ? 'border-rose-500/40' : 'border-[#332C25]'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          )}
          <span className="leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 shrink-0 cursor-pointer text-[#8C8277] transition-colors hover:text-[#F5EFE8]"
            aria-label="Đóng thông báo"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
