import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { DEFAULT_SETTINGS, TEXTBOOK_SAMPLES } from './data/samples.ts';
import type { ThptCurriculumLesson } from './data/thptFramework.ts';
import { AssistantChat } from './components/AssistantChat.tsx';
import { GuidePanel } from './components/GuidePanel.tsx';
import { InputPanel } from './components/InputPanel.tsx';
import { LessonPlanView } from './components/LessonPlanView.tsx';
import { LibraryPanel } from './components/LibraryPanel.tsx';
import { ReferenceLibraryPanel } from './components/ReferenceLibraryPanel.tsx';
import { TopBar, type ActiveTab } from './components/TopBar.tsx';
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
  saveCustomRefNotes,
  savePlanToLibrary,
  saveTeacherProfile,
} from './utils/storage.ts';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

function serializeReferenceNotes(notes: CustomReferenceNote[]): string {
  if (notes.length === 0) return '';
  return notes
    .map((n) => `- [${n.title}] (${n.sourceRef}): ${n.content}`)
    .join('\n')
    .slice(0, 3000);
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('studio');
  const [sourceText, setSourceText] = useState('');
  const [files, setFiles] = useState<UploadedTextbookFile[]>([]);
  const [settings, setSettings] = useState<LessonSettings>(() => {
    const profile = loadTeacherProfile();
    return {
      ...DEFAULT_SETTINGS,
      schoolName: profile.schoolName || DEFAULT_SETTINGS.schoolName,
      department: profile.department || DEFAULT_SETTINGS.department,
      teacherName: profile.teacherName || DEFAULT_SETTINGS.teacherName,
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

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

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
      const updatedLib = savePlanToLibrary(generatedPlan, sourceText);
      setSavedRecords(updatedLib);
      setToast({
        type: 'success',
        message: 'Đã tạo xong kế hoạch bài dạy THPT và lưu vào Thư viện.',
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
      setSavedRecords(savePlanToLibrary(nextPlan, sourceText));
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
    const nextLib = savePlanToLibrary(currentPlan, sourceText);
    setSavedRecords(nextLib);
    setToast({ type: 'success', message: 'Đã lưu bản cập nhật vào Thư viện.' });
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
  };

  const handleDeleteSaved = (id: string) => {
    setSavedRecords(deletePlanFromLibrary(id));
    setToast({ type: 'success', message: 'Đã xóa giáo án khỏi Thư viện.' });
  };

  const isCurrentSaved = currentPlan
    ? savedRecords.some((r) => r.id === currentPlan.id)
    : false;

  return (
    <div className="min-h-screen bg-[#F6F8F9] text-[#0F172A]">
      <TopBar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        hasPlan={Boolean(currentPlan)}
        savedCount={savedRecords.length}
        onExportWord={handleExportWord}
        onLoadQuickSample={() => handleSelectSample(TEXTBOOK_SAMPLES[0])}
      />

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
            onOpenReferences={() => setActiveTab('reference')}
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
          />
        </main>
      )}

      {activeTab === 'reference' && (
        <ReferenceLibraryPanel
          customNotes={customRefNotes}
          onSaveCustomNotes={handleSaveCustomNotes}
          onUseLessonInStudio={handleSelectCurriculumLesson}
          onBackToStudio={() => setActiveTab('studio')}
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
          onCreateNew={() => {
            setCurrentPlan(null);
            setActiveTab('studio');
          }}
        />
      )}

      {activeTab === 'guide' && <GuidePanel onBackToStudio={() => setActiveTab('studio')} />}

      <AssistantChat
        settings={settings}
        sourceText={sourceText}
        activePlan={currentPlan}
        referenceNotes={serializeReferenceNotes(customRefNotes)}
      />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed top-[4.5rem] right-5 z-50 flex max-w-md items-start gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-lg ${
            toast.type === 'error'
              ? 'border-red-200 bg-white text-red-800'
              : 'border-[#0F5C4D]/25 bg-white text-slate-900'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
          )}
          <span className="leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 shrink-0 cursor-pointer text-slate-400 hover:text-slate-700"
            aria-label="Đóng thông báo"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
