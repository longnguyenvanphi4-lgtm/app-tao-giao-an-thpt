import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Loader2,
  Pencil,
  Printer,
  Sliders,
  X,
} from 'lucide-react';
import { TEXTBOOK_SAMPLES } from '../data/samples.ts';
import {
  ORIENTATION_INFO,
  PHASE_LABELS,
  TEMPLATE_INFO,
  type ActivityType,
  type DigitalCompetencyItem,
  type LessonActivity,
  type LessonPlan,
  type NlsAnalysisRow,
  type TextbookSample,
} from '../types/lessonPlan.ts';

interface LessonPlanViewProps {
  plan: LessonPlan | null;
  isGenerating: boolean;
  isSaved: boolean;
  refiningActivityId: string | null;
  onUpdatePlan: (next: LessonPlan) => void;
  onSavePlan: () => void;
  onExportWord: () => void;
  onCopyMarkdown: () => void;
  onPrint: () => void;
  onRefineActivity: (activityId: string, instruction: string) => Promise<void>;
  onSelectSample: (sample: TextbookSample) => void;
}

const PHASE_COLORS: Record<LessonActivity['phase'], { bar: string; text: string }> = {
  warmup: { bar: 'bg-amber-600', text: 'text-amber-700' },
  knowledge: { bar: 'bg-[#0F5C4D]', text: 'text-[#0F5C4D]' },
  practice: { bar: 'bg-sky-700', text: 'text-sky-800' },
  application: { bar: 'bg-slate-600', text: 'text-slate-700' },
};

const QUICK_REFINEMENTS = [
  'Bổ sung thao tác thực hành bám sát mã NLS đã gán',
  'Tăng câu hỏi phân hóa mức Vận dụng cho học sinh THPT',
  'Viết ngắn gọn, rõ ý hơn để dễ đứng lớp',
];

function formatDateVi(isoDate: string): string {
  if (!isoDate) return 'Ngày ... tháng ... năm ...';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `Ngày ${parts[2]} tháng ${parts[1]} năm ${parts[0]}`;
}

export function LessonPlanView({
  plan,
  isGenerating,
  isSaved,
  refiningActivityId,
  onUpdatePlan,
  onSavePlan,
  onExportWord,
  onCopyMarkdown,
  onPrint,
  onRefineActivity,
  onSelectSample,
}: LessonPlanViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeRefineId, setActiveRefineId] = useState<string | null>(null);
  const [refinePrompt, setRefinePrompt] = useState('');
  const [showCompliance, setShowCompliance] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const phaseTotals = useMemo(() => {
    if (!plan) return [];
    const map: Record<LessonActivity['phase'], number> = {
      warmup: 0,
      knowledge: 0,
      practice: 0,
      application: 0,
    };
    plan.activities.forEach((a) => {
      map[a.phase] += Number(a.durationMinutes) || 0;
    });
    const sum = Object.values(map).reduce((a, b) => a + b, 0) || 1;
    return (['warmup', 'knowledge', 'practice', 'application'] as LessonActivity['phase'][]).map(
      (phase) => ({
        phase,
        minutes: map[phase],
        pct: Math.round((map[phase] / sum) * 100),
      })
    );
  }, [plan]);

  const actualTotalMinutes = useMemo(() => {
    if (!plan) return 0;
    return plan.activities.reduce((sum, a) => sum + (Number(a.durationMinutes) || 0), 0);
  }, [plan]);

  const complianceChecks = useMemo(() => {
    if (!plan) return [];
    const expectedMinutes = plan.periods * plan.minutesPerPeriod;
    const durationOk = actualTotalMinutes === expectedMinutes;

    const activityCodeSet = new Set(
      plan.activities.flatMap((a) => (Array.isArray(a.nlsCodes) ? a.nlsCodes : []))
    );
    const missingCodes = plan.digitalCompetencies
      .map((item) => item.code)
      .filter((code) => !activityCodeSet.has(code));
    const nlsMappedOk =
      plan.digitalCompetencies.length === 0 ? true : missingCodes.length === 0;

    const nlsTableOk =
      plan.digitalCompetencies.length === 0 || plan.nlsAnalysisRows.length > 0;

    const quickCheckOk =
      plan.quickCheck.length > 0 && plan.quickCheck.every((q) => q.answer.trim().length > 0);

    const refsOk = plan.referencesUsed.length > 0;

    return [
      {
        id: 'duration',
        label: 'Tổng thời lượng khớp số tiết quy định',
        ok: durationOk,
        detail: durationOk
          ? `${actualTotalMinutes} / ${expectedMinutes} phút`
          : `Hiện tại ${actualTotalMinutes} phút, cần ${expectedMinutes} phút (${plan.periods} tiết × ${plan.minutesPerPeriod} phút)`,
      },
      {
        id: 'nls-mapped',
        label: 'Mã NLS ở mục tiêu đã gắn vào hoạt động cụ thể',
        ok: nlsMappedOk,
        detail:
          plan.digitalCompetencies.length === 0
            ? 'Không có mã NLS riêng'
            : nlsMappedOk
              ? `Đã phủ đủ ${plan.digitalCompetencies.length} mã chỉ báo`
              : `Chưa gắn vào hoạt động: ${missingCodes.join(', ')}`,
      },
      {
        id: 'nls-table',
        label: 'Có bảng phân tích phát triển NLS 4 cột',
        ok: nlsTableOk,
        detail: nlsTableOk
          ? `${plan.nlsAnalysisRows.length} dòng phân tích theo mẫu Tài liệu tập huấn 2025`
          : 'Thiếu dòng phân tích tương ứng với mã NLS mục tiêu',
      },
      {
        id: 'quick-check',
        label: 'Câu hỏi kiểm tra nhanh kèm đáp án',
        ok: quickCheckOk,
        detail: quickCheckOk
          ? `${plan.quickCheck.length} câu hỏi đầy đủ mức độ và đáp án gợi ý`
          : 'Chưa đủ câu hỏi hoặc còn thiếu đáp án gợi ý',
      },
      {
        id: 'references',
        label: 'Có danh mục căn cứ đối chiếu',
        ok: refsOk,
        detail: refsOk
          ? `${plan.referencesUsed.length} văn bản / tài liệu`
          : 'Chưa ghi căn cứ văn bản đối chiếu',
      },
    ];
  }, [plan, actualTotalMinutes]);

  const passedChecksCount = complianceChecks.filter((c) => c.ok).length;

  const handleCopy = () => {
    onCopyMarkdown();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmitRefine = async (activityId: string) => {
    const trimmed = refinePrompt.trim();
    if (!trimmed) return;
    await onRefineActivity(activityId, trimmed);
    setActiveRefineId(null);
    setRefinePrompt('');
  };

  const updateListField = (
    section: 'objectives' | 'materials' | 'root',
    key: string,
    rawText: string
  ) => {
    if (!plan) return;
    const lines = rawText
      .split('\n')
      .map((l) => l.replace(/^[-•]\s*/, '').trim())
      .filter(Boolean);
    if (section === 'objectives') {
      onUpdatePlan({
        ...plan,
        objectives: { ...plan.objectives, [key]: lines },
      });
    } else if (section === 'materials') {
      onUpdatePlan({
        ...plan,
        materials: { ...plan.materials, [key]: lines },
      });
    } else {
      onUpdatePlan({ ...plan, [key]: lines });
    }
  };

  const updateDigitalCompetencies = (rawText: string) => {
    if (!plan) return;
    const items: DigitalCompetencyItem[] = rawText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const sepIdx = line.indexOf('|');
        if (sepIdx >= 0) {
          return {
            code: line.slice(0, sepIdx).trim(),
            description: line.slice(sepIdx + 1).trim(),
          };
        }
        const colonIdx = line.indexOf(':');
        if (colonIdx >= 0) {
          return {
            code: line.slice(0, colonIdx).trim(),
            description: line.slice(colonIdx + 1).trim(),
          };
        }
        return { code: line, description: '' };
      })
      .filter((item) => item.code.length > 0);
    onUpdatePlan({ ...plan, digitalCompetencies: items });
  };

  const updateNlsRow = (index: number, field: keyof NlsAnalysisRow, value: string) => {
    if (!plan) return;
    const nextRows = plan.nlsAnalysisRows.map((row, idx) =>
      idx === index ? { ...row, [field]: value } : row
    );
    onUpdatePlan({ ...plan, nlsAnalysisRows: nextRows });
  };

  const updateActivityField = <K extends keyof LessonActivity>(
    activityId: string,
    field: K,
    value: LessonActivity[K]
  ) => {
    if (!plan) return;
    const nextActivities = plan.activities.map((act) =>
      act.id === activityId ? { ...act, [field]: value } : act
    );
    onUpdatePlan({
      ...plan,
      activities: nextActivities,
      totalMinutes: nextActivities.reduce((s, a) => s + (Number(a.durationMinutes) || 0), 0),
    });
  };

  const updateActivityStep = (
    activityId: string,
    stepKey: keyof LessonActivity['steps'],
    value: string
  ) => {
    if (!plan) return;
    onUpdatePlan({
      ...plan,
      activities: plan.activities.map((act) =>
        act.id === activityId ? { ...act, steps: { ...act.steps, [stepKey]: value } } : act
      ),
    });
  };

  // Loading state skeleton
  if (isGenerating) {
    return (
      <section className="clean-scroll flex-1 overflow-y-auto px-5 py-8 lg:h-[calc(100vh-4rem)] lg:px-10">
        <div className="mx-auto max-w-[820px] rounded-xl border border-slate-200 bg-white p-8 lg:p-12">
          <p className="text-xs font-medium text-[#0F5C4D]">
            Đang đối chiếu văn bản chuẩn và lập kế hoạch bài dạy THPT...
          </p>
          <div className="mt-5 animate-pulse space-y-4">
            <div className="h-7 w-2/3 rounded bg-slate-200" />
            <div className="h-4 w-1/2 rounded bg-slate-100" />
            <hr className="my-6 border-slate-200" />
            <div className="h-5 w-44 rounded bg-slate-200" />
            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-slate-100" />
              <div className="h-4 w-11/12 rounded bg-slate-100" />
              <div className="h-4 w-4/5 rounded bg-slate-100" />
            </div>
            <div className="mt-6 h-5 w-52 rounded bg-slate-200" />
            <div className="grid grid-cols-4 gap-3 pt-2">
              <div className="h-24 rounded bg-slate-100" />
              <div className="col-span-3 h-24 rounded bg-slate-100" />
            </div>
            <div className="grid grid-cols-4 gap-3">
              <div className="h-28 rounded bg-slate-100" />
              <div className="col-span-3 h-28 rounded bg-slate-100" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Empty state
  if (!plan) {
    return (
      <section className="clean-scroll flex-1 overflow-y-auto px-5 py-8 lg:h-[calc(100vh-4rem)] lg:px-10 lg:py-12">
        <div className="mx-auto max-w-3xl">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="relative aspect-[16/8.2] w-full overflow-hidden bg-slate-100">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/lesson_plan_studio_hero_1797761828826.jpg"
                  alt="Sách giáo khoa và bản kế hoạch dạy học THPT trên bàn làm việc"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EEF5F3] via-slate-50 to-slate-100 text-[#0F5C4D]">
                  <BookOpen className="h-10 w-10" aria-hidden="true" />
                  <span className="mt-2 font-document text-lg font-semibold">Sổ Giáo Án</span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/55 via-slate-900/15 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <h2 className="font-document text-2xl font-bold tracking-tight sm:text-[28px] [text-wrap:balance]">
                  Kế hoạch bài dạy THPT đối chiếu văn bản chuẩn
                </h2>
              </div>
            </div>

            <div className="p-6 lg:p-7">
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                Chọn bài trong Phân phối chương trình hoặc dán nội dung/ảnh trang SGK lớp 10, 11, 12
                ở cột bên trái. Bản nháp bám sát{' '}
                <strong className="font-semibold text-slate-900">Công văn 5512</strong> (hoặc bản
                rút gọn), tích hợp mã{' '}
                <strong className="font-semibold text-slate-900">
                  năng lực số mức NC1 (TT 02/2025)
                </strong>{' '}
                kèm bảng phân tích 4 cột và hỗ trợ xuất file Word khổ A4.
              </p>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <p className="text-xs font-semibold text-slate-800">
                  Chọn nhanh một bài Tin học 10 Kết nối tri thức để dùng thử
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {TEXTBOOK_SAMPLES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => onSelectSample(sample)}
                      className="flex cursor-pointer flex-col items-start rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 text-left transition-colors hover:border-[#0F5C4D] hover:bg-white"
                    >
                      <span className="text-sm font-semibold text-slate-900">{sample.label}</span>
                      <span className="mt-1 text-xs text-slate-500">
                        {sample.bookSeries} · {sample.periods} tiết ({sample.minutesPerPeriod} phút)
                      </span>
                      <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {sample.excerpt}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const showOrientationInSubtitle = plan.subject === 'Tin học' || plan.orientation !== 'common';

  // Populated lesson plan document view
  return (
    <section className="clean-scroll print-only-root flex-1 overflow-y-auto px-4 py-6 lg:h-[calc(100vh-4rem)] lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[880px]">
        {/* Workspace Action Toolbar */}
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">
              {TEMPLATE_INFO[plan.template].shortLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {plan.periods} tiết ({actualTotalMinutes} phút)
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{plan.activities.length} hoạt động</span>
            {plan.digitalCompetencies.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{plan.digitalCompetencies.length} mã NLS</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                isEditing
                  ? 'border-[#0F5C4D] bg-[#EEF5F3] text-[#0F5C4D]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEditing ? 'Xong chỉnh sửa' : 'Chỉnh sửa'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0F5C4D]" aria-hidden="true" />
                  <span>Đã chép</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sao chép</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onSavePlan}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900"
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#0F5C4D]" aria-hidden="true" />
                  <span>Đã lưu</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lưu</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onPrint}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>In / PDF</span>
            </button>

            <button
              type="button"
              onClick={onExportWord}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#0F5C4D] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0A463A]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Word</span>
            </button>
          </div>
        </div>

        {/* Time Allocation Bar */}
        <div className="no-print mb-3 rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800">Phân bổ thời lượng tiết dạy</span>
            <span className="font-mono text-xs tabular-nums text-slate-600">
              Tổng {actualTotalMinutes} / {plan.periods * plan.minutesPerPeriod} phút
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            {phaseTotals.map((item) =>
              item.minutes > 0 ? (
                <div
                  key={item.phase}
                  className={`${PHASE_COLORS[item.phase].bar} h-full transition-all`}
                  style={{ width: `${item.pct}%` }}
                  title={`${PHASE_LABELS[item.phase]}: ${item.minutes} phút (${item.pct}%)`}
                />
              ) : null
            )}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600">
            {phaseTotals.map((item) => (
              <div key={item.phase} className="inline-flex items-center gap-1.5">
                <span className={`font-medium ${PHASE_COLORS[item.phase].text}`}>
                  {PHASE_LABELS[item.phase]}
                </span>
                <span className="font-mono tabular-nums text-slate-500">{item.minutes} phút</span>
              </div>
            ))}
          </div>
        </div>

        {/* Deterministic Compliance Check Strip */}
        <div className="no-print mb-5 rounded-xl border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setShowCompliance((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left"
          >
            <div className="flex items-center gap-2 text-xs">
              {passedChecksCount === complianceChecks.length ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              )}
              <span className="font-semibold text-slate-800">Đối chiếu chuẩn văn bản</span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums text-slate-600">
                {passedChecksCount}/{complianceChecks.length} mục đạt
              </span>
            </div>
            {showCompliance ? (
              <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
            )}
          </button>

          {showCompliance && (
            <ul className="divide-y divide-slate-100 border-t border-slate-200 px-5 py-2">
              {complianceChecks.map((check) => (
                <li
                  key={check.id}
                  className="flex items-start justify-between gap-4 py-2 text-xs"
                >
                  <div className="flex items-start gap-2">
                    {check.ok ? (
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F5C4D]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-medium text-slate-800">{check.label}</span>
                  </div>
                  <span className="text-right text-slate-500">{check.detail}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Formal A4 Document Sheet */}
        <article className="print-document rounded-xl border border-slate-200 bg-white px-6 py-8 shadow-sm sm:px-10 sm:py-11 lg:px-12">
          {/* Official Administrative Header */}
          <div className="grid grid-cols-1 gap-2 border-b border-slate-200 pb-5 text-xs text-slate-700 sm:grid-cols-2">
            <div>
              <p>
                Trường:{' '}
                <span className="font-medium text-slate-900">
                  {plan.schoolName || '........................................'}
                </span>
              </p>
              <p className="mt-0.5">
                Tổ chuyên môn:{' '}
                <span className="font-medium text-slate-900">
                  {plan.department || '............................'}
                </span>
              </p>
            </div>
            <div className="sm:text-right">
              <p>
                Họ và tên GV:{' '}
                <span className="font-medium text-slate-900">
                  {plan.teacherName || '............................'}
                </span>
              </p>
              <p className="mt-0.5 italic text-slate-500">{formatDateVi(plan.date)}</p>
            </div>
          </div>

          {/* Lesson Title Block */}
          <header className="mt-7 text-center">
            <p className="text-xs font-medium tracking-wide text-slate-500">
              KẾ HOẠCH BÀI DẠY · {TEMPLATE_INFO[plan.template].name}
            </p>
            {isEditing ? (
              <input
                type="text"
                value={plan.lessonTitle}
                onChange={(e) => onUpdatePlan({ ...plan, lessonTitle: e.target.value })}
                className="mt-2 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-center font-document text-2xl font-bold text-slate-900 focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
              />
            ) : (
              <h1 className="mt-2 font-document text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                {plan.lessonTitle}
              </h1>
            )}
            <p className="mt-2 text-sm text-slate-600">
              <span>{plan.subject}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>{plan.grade}</span>
              {showOrientationInSubtitle && (
                <>
                  <span className="mx-2 text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span>{ORIENTATION_INFO[plan.orientation].label}</span>
                </>
              )}
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>{plan.bookSeries}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">
                {plan.periods} tiết ({actualTotalMinutes} phút)
              </span>
            </p>
            {plan.summary && !isEditing && (
              <p className="mx-auto mt-3 max-w-2xl text-sm italic leading-relaxed text-slate-600">
                {plan.summary}
              </p>
            )}
          </header>

          {/* I. Objectives */}
          <section className="print-break-inside-avoid mt-9">
            <h2 className="border-b border-slate-200 pb-2 font-document text-lg font-bold text-slate-900">
              I. Mục tiêu bài học
            </h2>

            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-800">
              {(plan.yccdRef.length > 0 || isEditing) && (
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Yêu cầu cần đạt (CTGDPT 2018)
                  </h3>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      value={plan.yccdRef.join('\n')}
                      onChange={(e) => updateListField('root', 'yccdRef', e.target.value)}
                      placeholder="Mỗi dòng một yêu cầu cần đạt..."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                    />
                  ) : (
                    <ul className="mt-1.5 list-disc space-y-1 pl-5">
                      {plan.yccdRef.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div>
                <h3 className="font-semibold text-slate-900">1. Về kiến thức</h3>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={plan.objectives.knowledge.join('\n')}
                    onChange={(e) => updateListField('objectives', 'knowledge', e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                  />
                ) : (
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    {plan.objectives.knowledge.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">2. Về năng lực</h3>
                <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-600">Năng lực chung</p>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={plan.objectives.generalCompetencies.join('\n')}
                        onChange={(e) =>
                          updateListField('objectives', 'generalCompetencies', e.target.value)
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                      />
                    ) : (
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {plan.objectives.generalCompetencies.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-600">Năng lực đặc thù</p>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        value={plan.objectives.specificCompetencies.join('\n')}
                        onChange={(e) =>
                          updateListField('objectives', 'specificCompetencies', e.target.value)
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                      />
                    ) : (
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {plan.objectives.specificCompetencies.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              {(plan.digitalCompetencies.length > 0 || isEditing) && (
                <div>
                  <h3 className="font-semibold text-slate-900">
                    3. Năng lực số phát triển (TT 02/2025 — mức NC1)
                  </h3>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={plan.digitalCompetencies
                        .map((item) => `${item.code} | ${item.description}`)
                        .join('\n')}
                      onChange={(e) => updateDigitalCompetencies(e.target.value)}
                      placeholder="Định dạng mỗi dòng: 1.1.NC1a | Mô tả biểu hiện cụ thể trong bài..."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                    />
                  ) : (
                    <ul className="mt-1.5 space-y-1.5 pl-1">
                      {plan.digitalCompetencies.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          <span className="font-mono text-xs font-semibold text-[#0F5C4D]">
                            {item.code}:
                          </span>{' '}
                          <span>{item.description}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {(plan.aiIntegrationNote || (isEditing && plan.integrateAI)) && (
                <div>
                  <h3 className="font-semibold text-slate-900">
                    4. Gợi ý tích hợp giáo dục AI (đối chiếu Miền VI TT 02/2025)
                  </h3>
                  {isEditing ? (
                    <textarea
                      rows={2}
                      value={plan.aiIntegrationNote}
                      onChange={(e) =>
                        onUpdatePlan({ ...plan, aiIntegrationNote: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                    />
                  ) : (
                    <p className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800">
                      {plan.aiIntegrationNote}
                    </p>
                  )}
                </div>
              )}

              <div>
                <h3 className="font-semibold text-slate-900">
                  {plan.aiIntegrationNote ? '5.' : '4.'} Về phẩm chất
                </h3>
                {isEditing ? (
                  <textarea
                    rows={2}
                    value={plan.objectives.qualities.join('\n')}
                    onChange={(e) => updateListField('objectives', 'qualities', e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                  />
                ) : (
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    {plan.objectives.qualities.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* II. Materials */}
          <section className="print-break-inside-avoid mt-9">
            <h2 className="border-b border-slate-200 pb-2 font-document text-lg font-bold text-slate-900">
              II. Thiết bị dạy học và học liệu
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-5 text-sm leading-relaxed text-slate-800 sm:grid-cols-2">
              <div>
                <h3 className="font-semibold text-slate-900">1. Đối với giáo viên</h3>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={plan.materials.teacher.join('\n')}
                    onChange={(e) => updateListField('materials', 'teacher', e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                  />
                ) : (
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    {plan.materials.teacher.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">2. Đối với học sinh</h3>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={plan.materials.students.join('\n')}
                    onChange={(e) => updateListField('materials', 'students', e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                  />
                ) : (
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    {plan.materials.students.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* III. Activities */}
          <section className="mt-9">
            <h2 className="border-b border-slate-200 pb-2 font-document text-lg font-bold text-slate-900">
              III. Tiến trình dạy học
            </h2>

            <div className="mt-5 space-y-8">
              {plan.activities.map((act, idx) => {
                const isRefiningThis = refiningActivityId === act.id;
                const refineOpen = activeRefineId === act.id;

                return (
                  <div key={act.id} className="print-break-inside-avoid">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={act.title}
                                onChange={(e) =>
                                  updateActivityField(act.id, 'title', e.target.value)
                                }
                                className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-base font-semibold text-slate-900 focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                              />
                              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                                <input
                                  type="number"
                                  min={1}
                                  max={120}
                                  value={act.durationMinutes}
                                  onChange={(e) =>
                                    updateActivityField(
                                      act.id,
                                      'durationMinutes',
                                      Math.max(1, Number(e.target.value) || 1)
                                    )
                                  }
                                  className="w-16 rounded border border-slate-300 px-2 py-1 text-right font-mono tabular-nums text-slate-900"
                                />
                                phút
                              </label>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <select
                                aria-label="Tiết dạy"
                                value={act.periodNumber || 1}
                                onChange={(e) =>
                                  updateActivityField(
                                    act.id,
                                    'periodNumber',
                                    Number(e.target.value)
                                  )
                                }
                                className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-800"
                              >
                                {Array.from({ length: Math.max(1, plan.periods) }, (_, i) => (
                                  <option key={i + 1} value={i + 1}>
                                    Tiết {i + 1}
                                  </option>
                                ))}
                              </select>
                              <select
                                aria-label="Loại hoạt động"
                                value={act.activityType || 'Lý thuyết'}
                                onChange={(e) =>
                                  updateActivityField(
                                    act.id,
                                    'activityType',
                                    e.target.value as ActivityType
                                  )
                                }
                                className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-800"
                              >
                                <option value="Lý thuyết">Lý thuyết</option>
                                <option value="Thực hành">Thực hành</option>
                                <option value="Thảo luận / Dự án">Thảo luận / Dự án</option>
                              </select>
                              <input
                                type="text"
                                value={act.nlsCodes.join(', ')}
                                onChange={(e) =>
                                  updateActivityField(
                                    act.id,
                                    'nlsCodes',
                                    e.target.value
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean)
                                  )
                                }
                                placeholder="Mã NLS (vd: 1.1.NC1a, 2.2.NC1a)"
                                className="min-w-[180px] flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-[#0F5C4D] placeholder:text-slate-400"
                              />
                            </div>
                          </div>
                        ) : (
                          <>
                            <h3 className="text-base font-semibold text-slate-900">
                              {idx + 1}. {act.title}
                            </h3>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
                              {plan.periods > 1 && (
                                <>
                                  <span className="font-medium text-slate-700">
                                    Tiết {act.periodNumber || 1}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                </>
                              )}
                              {act.activityType && (
                                <>
                                  <span>{act.activityType}</span>
                                  <span aria-hidden="true">·</span>
                                </>
                              )}
                              <span className={`font-medium ${PHASE_COLORS[act.phase].text}`}>
                                {PHASE_LABELS[act.phase]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {act.durationMinutes} phút
                              </span>
                              {act.nlsCodes.length > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono font-medium text-[#0F5C4D]">
                                    NLS: {act.nlsCodes.join(', ')}
                                  </span>
                                </>
                              )}
                            </p>
                          </>
                        )}
                      </div>

                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveRefineId(refineOpen ? null : act.id);
                            setRefinePrompt('');
                          }}
                          disabled={isRefiningThis}
                          className="no-print inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-[#0F5C4D] hover:text-[#0F5C4D]"
                        >
                          {isRefiningThis ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>Đang chỉnh...</span>
                            </>
                          ) : (
                            <>
                              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Tinh chỉnh</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Inline AI Refinement Panel */}
                    {refineOpen && (
                      <div className="no-print mt-3 rounded-lg border border-[#0F5C4D]/30 bg-[#EEF5F3]/50 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0F5C4D]">
                            Yêu cầu chỉnh sửa hoạt động này
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveRefineId(null)}
                            className="cursor-pointer p-0.5 text-slate-500 hover:text-slate-800"
                            aria-label="Đóng khung tinh chỉnh"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {QUICK_REFINEMENTS.map((suggestion) => (
                            <button
                              key={suggestion}
                              type="button"
                              onClick={() => setRefinePrompt(suggestion)}
                              className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700 hover:border-[#0F5C4D] hover:text-[#0F5C4D]"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                        <div className="mt-2.5 flex gap-2">
                          <input
                            type="text"
                            value={refinePrompt}
                            onChange={(e) => setRefinePrompt(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                void handleSubmitRefine(act.id);
                              }
                            }}
                            placeholder="Nhập yêu cầu (vd: Thêm phiếu học tập so sánh 2 trường hợp...)"
                            className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F5C4D] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => void handleSubmitRefine(act.id)}
                            disabled={!refinePrompt.trim() || isRefiningThis}
                            className="cursor-pointer whitespace-nowrap shrink-0 rounded-md bg-[#0F5C4D] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0A463A] disabled:bg-slate-300"
                          >
                            Áp dụng
                          </button>
                        </div>
                      </div>
                    )}

                    {/* a, b, c */}
                    <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-800">
                      <div>
                        <span className="font-semibold text-slate-900">a) Mục tiêu: </span>
                        {isEditing ? (
                          <textarea
                            rows={2}
                            value={act.objective}
                            onChange={(e) =>
                              updateActivityField(act.id, 'objective', e.target.value)
                            }
                            className="mt-1 w-full rounded border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                          />
                        ) : (
                          <span>{act.objective}</span>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900">b) Nội dung: </span>
                        {isEditing ? (
                          <textarea
                            rows={2}
                            value={act.content}
                            onChange={(e) =>
                              updateActivityField(act.id, 'content', e.target.value)
                            }
                            className="mt-1 w-full rounded border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                          />
                        ) : (
                          <span>{act.content}</span>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900">c) Sản phẩm dự kiến: </span>
                        {isEditing ? (
                          <textarea
                            rows={2}
                            value={act.expectedProduct}
                            onChange={(e) =>
                              updateActivityField(act.id, 'expectedProduct', e.target.value)
                            }
                            className="mt-1 w-full rounded border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                          />
                        ) : (
                          <span>{act.expectedProduct}</span>
                        )}
                      </div>
                    </div>

                    {/* d) 4-Step Implementation Table */}
                    <p className="mt-3 mb-2 text-sm font-semibold text-slate-900">
                      d) Tổ chức thực hiện:
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-slate-300 text-left text-sm">
                        <thead>
                          <tr className="bg-slate-50 text-xs font-semibold text-slate-700">
                            <th className="w-[24%] min-w-[140px] border border-slate-300 px-3 py-2">
                              Bước thực hiện
                            </th>
                            <th className="border border-slate-300 px-3 py-2">
                              Hoạt động của giáo viên và học sinh
                            </th>
                          </tr>
                        </thead>
                        <tbody className="align-top text-slate-800">
                          {(
                            [
                              ['assignTask', 'Bước 1', 'Chuyển giao nhiệm vụ'],
                              ['performTask', 'Bước 2', 'Thực hiện nhiệm vụ'],
                              ['reportDiscuss', 'Bước 3', 'Báo cáo, thảo luận'],
                              ['conclude', 'Bước 4', 'Kết luận, nhận định'],
                            ] as const
                          ).map(([key, stepLabel, stepDesc]) => (
                            <tr key={key}>
                              <td className="border border-slate-300 px-3 py-2.5">
                                <div className="font-semibold text-slate-900">{stepLabel}</div>
                                <div className="text-xs text-slate-500">{stepDesc}</div>
                              </td>
                              <td className="border border-slate-300 px-3 py-2.5 leading-relaxed">
                                {isEditing ? (
                                  <textarea
                                    rows={3}
                                    value={act.steps[key]}
                                    onChange={(e) =>
                                      updateActivityStep(act.id, key, e.target.value)
                                    }
                                    className="w-full rounded border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                                  />
                                ) : (
                                  <p className="whitespace-pre-line">{act.steps[key]}</p>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {act.differentiationNote && (
                      <p className="mt-2.5 text-xs italic leading-relaxed text-slate-600">
                        Lưu ý phân hóa &amp; sư phạm: {act.differentiationNote}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4-Column NLS Analysis Table (Tài liệu tập huấn NLS THPT 2025) */}
          {plan.nlsAnalysisRows.length > 0 && (
            <section className="print-break-inside-avoid mt-9">
              <h2 className="border-b border-slate-200 pb-2 text-center font-document text-base font-bold uppercase tracking-wide text-slate-900">
                Phân tích phát triển năng lực số cho học sinh
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse border border-slate-300 text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-xs font-semibold text-slate-700">
                      <th className="w-[44px] border border-slate-300 px-2.5 py-2 text-center">
                        TT
                      </th>
                      <th className="w-[22%] min-w-[140px] border border-slate-300 px-3 py-2">
                        Tên hoạt động
                      </th>
                      <th className="w-[38%] min-w-[200px] border border-slate-300 px-3 py-2">
                        Tổ chức dạy học
                      </th>
                      <th className="min-w-[200px] border border-slate-300 px-3 py-2">
                        Năng lực số
                      </th>
                    </tr>
                  </thead>
                  <tbody className="align-top text-slate-800">
                    {plan.nlsAnalysisRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="border border-slate-300 px-2.5 py-2.5 text-center font-mono text-xs tabular-nums text-slate-600">
                          {idx + 1}
                        </td>
                        <td className="border border-slate-300 px-3 py-2.5 font-medium text-slate-900">
                          {isEditing ? (
                            <textarea
                              rows={2}
                              value={row.activityTitle}
                              onChange={(e) => updateNlsRow(idx, 'activityTitle', e.target.value)}
                              className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 text-xs"
                            />
                          ) : (
                            row.activityTitle
                          )}
                        </td>
                        <td className="border border-slate-300 px-3 py-2.5 leading-relaxed">
                          {isEditing ? (
                            <textarea
                              rows={3}
                              value={row.teachingOrg}
                              onChange={(e) => updateNlsRow(idx, 'teachingOrg', e.target.value)}
                              className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 text-xs"
                            />
                          ) : (
                            <p className="whitespace-pre-line">{row.teachingOrg}</p>
                          )}
                        </td>
                        <td className="border border-slate-300 px-3 py-2.5 leading-relaxed">
                          {isEditing ? (
                            <textarea
                              rows={3}
                              value={row.nlsSummary}
                              onChange={(e) => updateNlsRow(idx, 'nlsSummary', e.target.value)}
                              className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 text-xs"
                            />
                          ) : (
                            <p className="whitespace-pre-line">{row.nlsSummary}</p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* IV. Board Outline, Quick Check & Homework */}
          <section className="print-break-inside-avoid mt-9">
            <h2 className="border-b border-slate-200 pb-2 font-document text-lg font-bold text-slate-900">
              IV. Ghi bảng, kiểm tra nhanh và dặn dò
            </h2>

            <div className="mt-4 space-y-6 text-sm leading-relaxed text-slate-800">
              <div>
                <h3 className="font-semibold text-slate-900">1. Bố cục ghi bảng dự kiến</h3>
                {isEditing ? (
                  <textarea
                    rows={4}
                    value={plan.boardOutline.join('\n')}
                    onChange={(e) => updateListField('root', 'boardOutline', e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                  />
                ) : (
                  <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <ul className="space-y-1.5">
                      {plan.boardOutline.map((line, i) => (
                        <li key={i} className="text-slate-800">
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {plan.quickCheck.length > 0 && (
                <div>
                  <h3 className="font-semibold text-slate-900">
                    2. Câu hỏi đánh giá nhanh cuối tiết
                  </h3>
                  <div className="mt-2 space-y-3">
                    {plan.quickCheck.map((q, i) => (
                      <div
                        key={i}
                        className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                      >
                        <p className="text-slate-900">
                          <span className="font-semibold">Câu {i + 1}</span>
                          <span className="mx-1.5 text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs text-slate-500">{q.level}</span>
                          <span className="ml-2">{q.question}</span>
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          <span className="font-medium text-slate-700">Đáp án gợi ý:</span>{' '}
                          {q.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {plan.homework.length > 0 && (
                <div>
                  <h3 className="font-semibold text-slate-900">3. Hướng dẫn tự học ở nhà</h3>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={plan.homework.join('\n')}
                      onChange={(e) => updateListField('root', 'homework', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm leading-relaxed focus:border-[#0F5C4D] focus:bg-white focus:outline-none"
                    />
                  ) : (
                    <ul className="mt-1.5 list-disc space-y-1 pl-5">
                      {plan.homework.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* V. Post-Lesson Reflection */}
          <section className="print-break-inside-avoid mt-9">
            <h2 className="border-b border-slate-200 pb-2 font-document text-lg font-bold text-slate-900">
              V. Rút kinh nghiệm sau bài dạy
            </h2>
            <textarea
              rows={3}
              value={plan.postLessonNotes}
              onChange={(e) => onUpdatePlan({ ...plan, postLessonNotes: e.target.value })}
              placeholder="Ghi lại điều học sinh làm tốt, chỗ còn vướng mắc hoặc cần điều chỉnh thời lượng cho lớp sau..."
              className="mt-3 w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#0F5C4D] focus:bg-white focus:outline-none print:border-slate-300 print:bg-white"
            />
          </section>

          {/* Reference Documents Footer */}
          {plan.referencesUsed.length > 0 && (
            <footer className="print-break-inside-avoid mt-8 border-t border-slate-200 pt-4 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Căn cứ đối chiếu:</p>
              <p className="mt-1 leading-relaxed">{plan.referencesUsed.join(' · ')}</p>
            </footer>
          )}
        </article>
      </div>
    </section>
  );
}
