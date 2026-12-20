import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Copy,
  Download,
  FileText,
  Loader2,
  Pencil,
  Printer,
  ShieldCheck,
  Sliders,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import heroDeskImg from '../assets/images/hero_informatics_desk_1797789080380.jpg';
import { TEXTBOOK_SAMPLES } from '../data/samples.ts';
import {
  REFERENCE_DOCUMENTS,
  THPT_CURRICULUM_LESSONS,
  VERIFIED_TEXTBOOK_SAMPLES,
} from '../data/thptFramework.ts';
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
  onOpenWarehouseGrade?: (grade: 'Lớp 10' | 'Lớp 11' | 'Lớp 12') => void;
  onOpenReady?: () => void;
}

const PHASE_COLORS: Record<LessonActivity['phase'], { bar: string; text: string }> = {
  warmup: { bar: 'bg-amber-500', text: 'text-amber-400' },
  knowledge: { bar: 'bg-[#F07C41]', text: 'text-[#F07C41]' },
  practice: { bar: 'bg-sky-500', text: 'text-sky-400' },
  application: { bar: 'bg-emerald-500', text: 'text-emerald-400' },
};

const PHASE_DOC_TEXT: Record<LessonActivity['phase'], string> = {
  warmup: 'text-amber-700',
  knowledge: 'text-[#0F5C4D]',
  practice: 'text-sky-800',
  application: 'text-slate-700',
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
  onOpenWarehouseGrade,
  onOpenReady,
}: LessonPlanViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeRefineId, setActiveRefineId] = useState<string | null>(null);
  const [refinePrompt, setRefinePrompt] = useState('');
  const [showCompliance, setShowCompliance] = useState(false);

  const gradeStats = useMemo(() => {
    const count10 = THPT_CURRICULUM_LESSONS.filter((l) => l.grade === 'Lớp 10').length;
    const count11 = THPT_CURRICULUM_LESSONS.filter((l) => l.grade === 'Lớp 11').length;
    const count12 = THPT_CURRICULUM_LESSONS.filter((l) => l.grade === 'Lớp 12').length;
    return [
      {
        grade: 'Lớp 10' as const,
        subtitle: 'Chương trình chung (không chia ICT/CS): máy tính, mạng, đồ họa & Python',
        meta: `${count10} bài PPCT · KNTT (PDF 170 trang)`,
        cta: 'Xem kho Tin học 10',
        featured: VERIFIED_TEXTBOOK_SAMPLES.filter((s) => s.grade === 'Lớp 10').slice(0, 2),
      },
      {
        grade: 'Lớp 11' as const,
        subtitle: 'Định hướng THƯD: hệ điều hành, CSDL SQL, đồ họa/video & lập trình cơ bản',
        meta: `${count11} bài PPCT · KNTT & Cánh Diều`,
        cta: 'Xem kho Tin học 11',
        featured: VERIFIED_TEXTBOOK_SAMPLES.filter((s) => s.grade === 'Lớp 11').slice(0, 2),
      },
      {
        grade: 'Lớp 12' as const,
        subtitle: 'Trí tuệ nhân tạo, mạng máy tính, thiết kế web HTML/CSS & hướng nghiệp',
        meta: `${count12} bài PPCT · PDF đến tr. 78`,
        cta: 'Xem kho Tin học 12',
        featured: VERIFIED_TEXTBOOK_SAMPLES.filter((s) => s.grade === 'Lớp 12').slice(0, 2),
      },
    ];
  }, []);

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

  // Loading state skeleton (warm dark)
  if (isGenerating) {
    return (
      <section className="clean-scroll flex-1 overflow-y-auto px-5 py-8 lg:h-[calc(100vh-4rem)] lg:px-8">
        <div className="mx-auto max-w-[860px] rounded-2xl border border-[#332C25] bg-[#1C1916] p-8 lg:p-10">
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#F07C41]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Đang đối chiếu văn bản chuẩn và lập kế hoạch bài dạy THPT...
          </p>
          <div className="mt-6 animate-pulse space-y-4">
            <div className="h-7 w-2/3 rounded-lg bg-[#2A241E]" />
            <div className="h-4 w-1/2 rounded-lg bg-[#24201C]" />
            <hr className="my-6 border-[#2B251F]" />
            <div className="h-5 w-44 rounded-lg bg-[#2A241E]" />
            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-[#24201C]" />
              <div className="h-4 w-11/12 rounded bg-[#24201C]" />
              <div className="h-4 w-4/5 rounded bg-[#24201C]" />
            </div>
            <div className="mt-6 h-5 w-52 rounded-lg bg-[#2A241E]" />
            <div className="grid grid-cols-4 gap-3 pt-2">
              <div className="h-24 rounded-lg bg-[#24201C]" />
              <div className="col-span-3 h-24 rounded-lg bg-[#24201C]" />
            </div>
            <div className="grid grid-cols-4 gap-3">
              <div className="h-28 rounded-lg bg-[#24201C]" />
              <div className="col-span-3 h-28 rounded-lg bg-[#24201C]" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Empty state — Warm Dark Split Hero + Grade Cards + Value Strip + Verified Samples
  if (!plan) {
    return (
      <section className="clean-scroll flex-1 overflow-y-auto px-4 py-6 lg:h-[calc(100vh-4rem)] lg:px-7 lg:py-7">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Split Hero Banner matching warm dark studio reference */}
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#332C25] bg-[#1C1916] xl:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold text-[#F07C41]">
                  Tin học THPT · Lớp 10, 11, 12 · Tự gắn mã Năng lực số
                </p>
                <h2 className="mt-2.5 text-2xl font-bold leading-tight tracking-tight text-[#F5EFE8] sm:text-3xl [text-wrap:balance]">
                  Tạo giáo án Tin học lớp 10, 11, 12
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#C7BEB3]">
                  Chụp ảnh trang SGK hoặc chọn bài trong PPCT để tạo giáo án hoàn chỉnh, chỉnh sửa
                  trực tiếp và tải file Word / PDF khổ A4. Đã nạp{' '}
                  <strong className="font-semibold text-[#F5EFE8]">
                    {THPT_CURRICULUM_LESSONS.length} bài PPCT
                  </strong>
                  ,{' '}
                  <strong className="font-semibold text-[#F5EFE8]">
                    {VERIFIED_TEXTBOOK_SAMPLES.length} giáo án mẫu
                  </strong>{' '}
                  và{' '}
                  <strong className="font-semibold text-[#F5EFE8]">
                    {REFERENCE_DOCUMENTS.length} tài liệu gốc
                  </strong>
                  .
                </p>
                <p className="mt-3 text-xs text-[#9E9489]">
                  <span className="font-semibold text-[#F5EFE8]">
                    {THPT_CURRICULUM_LESSONS.length} bài PPCT
                  </span>
                  <span className="mx-2 text-[#4A4036]" aria-hidden="true">
                    ·
                  </span>
                  <span>Chuẩn CV 5512 &amp; TT 02/2025</span>
                  <span className="mx-2 text-[#4A4036]" aria-hidden="true">
                    ·
                  </span>
                  <span>Xuất Word &amp; PDF A4</span>
                </p>
              </div>

              {/* Steps 1 / 2 / 3 */}
              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#2B251F] pt-5 sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5E6D6] text-[#D95D24]">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#F5EFE8]">1. Nhập bài</p>
                    <p className="text-[11px] text-[#8C8277]">Chụp ảnh hoặc chọn PPCT</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3F0EA] text-[#1D7A5E]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#F5EFE8]">2. Chọn cách làm</p>
                    <p className="text-[11px] text-[#8C8277]">Bài mẫu hoặc soạn mới</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FCE9DE] text-[#C85A26]">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#F5EFE8]">3. Tải giáo án</p>
                    <p className="text-[11px] text-[#8C8277]">Xuất Word &amp; PDF A4</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Warm Editorial Illustration */}
            <div className="relative min-h-[220px] bg-[#FCEBD9] xl:min-h-full">
              <img
                src={heroDeskImg}
                alt="Bàn soạn giáo án Tin học THPT với sách giáo khoa và máy tính"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* 3 Grade Quick-Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {gradeStats.map((card) => (
              <div
                key={card.grade}
                className="flex flex-col rounded-2xl border border-[#332C25] bg-[#1C1916] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#F07C41]/15 px-2.5 py-1 text-xs font-bold text-[#F07C41]">
                    {card.grade}
                  </span>
                  <span className="text-[11px] text-[#8C8277]">{card.meta}</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#C7BEB3]">{card.subtitle}</p>

                {card.featured.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-[#2B251F] pt-3">
                    <p className="text-[11px] font-medium text-[#8C8277]">Mở nhanh bài tiêu biểu:</p>
                    {card.featured.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => onSelectSample(sample)}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#2B251F] bg-[#24201C] px-3 py-2 text-left text-xs font-medium text-[#F5EFE8] transition-colors hover:border-[#F07C41]/50 hover:text-[#F07C41]"
                      >
                        <span className="truncate">
                          {sample.label.replace(/^Tin \d+ KNTT · /, '')}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}

                {onOpenWarehouseGrade && (
                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenWarehouseGrade(card.grade)}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#F07C41]/30 bg-[#F07C41]/10 px-3 py-2 text-xs font-semibold text-[#F07C41] transition-colors hover:bg-[#F07C41] hover:text-[#141210]"
                    >
                      <span>{card.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 3-Column Value Strip */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#332C25] bg-[#1C1916] p-5 md:grid-cols-3 md:gap-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3F0EA] text-[#1D7A5E]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#F5EFE8]">
                  Đúng khung CV 5512 &amp; TT 02/2025
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9E9489]">
                  Đầy đủ mục tiêu, thiết bị, tiến trình 4 hoạt động và bảng phân tích mã Năng lực số
                  NC1.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCE9DE] text-[#C85A26]">
                <Download className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#F5EFE8]">
                  Sửa trực tiếp &amp; tải Word / PDF A4
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9E9489]">
                  Chỉnh lại câu hỏi, bài tập ngay trên trang giấy A4 trắng rồi xuất file Word sẵn sàng
                  in.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4EFF2] text-[#286B7A]">
                <Cloud className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#F5EFE8]">
                  Lưu linh hoạt &amp; đồng bộ tài khoản
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9E9489]">
                  Dùng ngay trên máy, hoặc đăng nhập Google / Email để sao lưu và đồng bộ nhiều thiết
                  bị.
                </p>
              </div>
            </div>
          </div>

          {/* Verified Textbook Samples Grid */}
          <div className="rounded-2xl border border-[#332C25] bg-[#1C1916] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#F5EFE8]">
                  Bài trích đoạn SGK đã kiểm chứng để dùng thử ({TEXTBOOK_SAMPLES.length} bài)
                </h3>
                <p className="mt-0.5 text-xs text-[#9E9489]">
                  Nạp nhanh nội dung SGK và mã NLS vào khung soạn bên trái chỉ với một lần bấm.
                </p>
              </div>
              {onOpenReady && (
                <button
                  type="button"
                  onClick={onOpenReady}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#F07C41] hover:underline"
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TEXTBOOK_SAMPLES.slice(0, 6).map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectSample(sample)}
                  className="flex cursor-pointer flex-col items-start rounded-xl border border-[#2B251F] bg-[#24201C] p-3.5 text-left transition-colors hover:border-[#F07C41]/55 hover:bg-[#2A241E]"
                >
                  <span className="text-xs font-semibold text-[#F5EFE8]">{sample.label}</span>
                  <span className="mt-1 text-[11px] text-[#8C8277]">
                    {sample.bookSeries} · {sample.periods} tiết ({sample.minutesPerPeriod} phút)
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#C7BEB3]">
                    {sample.excerpt}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const showOrientationInSubtitle = plan.subject === 'Tin học' || plan.orientation !== 'common';

  // Populated lesson plan document view (warm dark outer shell, crisp WHITE A4 paper inside)
  return (
    <section className="clean-scroll print-only-root flex-1 overflow-y-auto px-4 py-6 lg:h-[calc(100vh-4rem)] lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[880px]">
        {/* Workspace Action Toolbar (Warm Dark) */}
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#332C25] bg-[#1C1916] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9E9489]">
            <span className="font-semibold text-[#F5EFE8]">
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
                <span className="tabular-nums text-[#F07C41]">
                  {plan.digitalCompetencies.length} mã NLS
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                isEditing
                  ? 'border-[#F07C41] bg-[#F07C41]/15 text-[#F07C41]'
                  : 'border-[#332C25] bg-[#24201C] text-[#F5EFE8] hover:border-[#4A4036]'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEditing ? 'Xong chỉnh sửa' : 'Chỉnh sửa'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#332C25] bg-[#24201C] px-3 py-1.5 text-xs font-medium text-[#F5EFE8] transition-colors hover:border-[#4A4036]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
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
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#332C25] bg-[#24201C] px-3 py-1.5 text-xs font-medium text-[#F5EFE8] transition-colors hover:border-[#4A4036]"
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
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
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#332C25] bg-[#24201C] px-3 py-1.5 text-xs font-medium text-[#F5EFE8] transition-colors hover:border-[#4A4036]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>In / PDF</span>
            </button>

            <button
              type="button"
              onClick={onExportWord}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#F07C41] px-3 py-1.5 text-xs font-semibold text-[#141210] transition-colors hover:bg-[#DE6B32]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Word</span>
            </button>
          </div>
        </div>

        {/* Time Allocation Bar (Warm Dark) */}
        <div className="no-print mb-3 rounded-2xl border border-[#332C25] bg-[#1C1916] px-5 py-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#F5EFE8]">Phân bổ thời lượng tiết dạy</span>
            <span className="font-mono text-xs tabular-nums text-[#C7BEB3]">
              Tổng {actualTotalMinutes} / {plan.periods * plan.minutesPerPeriod} phút
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#2B251F]">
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
          <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#C7BEB3]">
            {phaseTotals.map((item) => (
              <div key={item.phase} className="inline-flex items-center gap-1.5">
                <span className={`font-medium ${PHASE_COLORS[item.phase].text}`}>
                  {PHASE_LABELS[item.phase]}
                </span>
                <span className="font-mono tabular-nums text-[#8C8277]">{item.minutes} phút</span>
              </div>
            ))}
          </div>
        </div>

        {/* Deterministic Compliance Check Strip (Warm Dark) */}
        <div className="no-print mb-5 rounded-2xl border border-[#332C25] bg-[#1C1916]">
          <button
            type="button"
            onClick={() => setShowCompliance((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left"
          >
            <div className="flex items-center gap-2 text-xs">
              {passedChecksCount === complianceChecks.length ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              )}
              <span className="font-semibold text-[#F5EFE8]">Đối chiếu chuẩn văn bản</span>
              <span className="text-[#4A4036]" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums text-[#C7BEB3]">
                {passedChecksCount}/{complianceChecks.length} mục đạt
              </span>
            </div>
            {showCompliance ? (
              <ChevronUp className="h-4 w-4 text-[#8C8277]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#8C8277]" aria-hidden="true" />
            )}
          </button>

          {showCompliance && (
            <ul className="divide-y divide-[#2B251F] border-t border-[#2B251F] px-5 py-2">
              {complianceChecks.map((check) => (
                <li
                  key={check.id}
                  className="flex items-start justify-between gap-4 py-2 text-xs"
                >
                  <div className="flex items-start gap-2">
                    {check.ok ? (
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-medium text-[#F5EFE8]">{check.label}</span>
                  </div>
                  <span className="text-right text-[#9E9489]">{check.detail}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Formal A4 Document Sheet — STRICTLY crisp dark-on-white paper */}
        <article className="print-document rounded-xl border border-slate-200 bg-white px-6 py-8 text-slate-900 shadow-2xl shadow-black/40 sm:px-10 sm:py-11 lg:px-12">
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
                              <span className={`font-medium ${PHASE_DOC_TEXT[act.phase]}`}>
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

          {/* 4-Column NLS Analysis Table */}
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
