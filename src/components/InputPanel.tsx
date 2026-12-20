import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  FileText,
  ImagePlus,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BOOK_SERIES,
  FOCUS_METHODS,
  GRADES,
  SUBJECTS,
  TEXTBOOK_SAMPLES,
} from '../data/samples.ts';
import {
  NLS_DOMAINS,
  NLS_INDICATORS_NC1,
  THPT_CURRICULUM_LESSONS,
  type ThptCurriculumLesson,
} from '../data/thptFramework.ts';
import {
  ORIENTATION_INFO,
  TEMPLATE_INFO,
  type LessonSettings,
  type LessonTemplateId,
  type OrientationId,
  type TextbookSample,
  type UploadedTextbookFile,
} from '../types/lessonPlan.ts';

interface InputPanelProps {
  sourceText: string;
  onChangeSourceText: (val: string) => void;
  files: UploadedTextbookFile[];
  onAddFiles: (newFiles: UploadedTextbookFile[]) => void;
  onRemoveFile: (id: string) => void;
  settings: LessonSettings;
  onChangeSettings: (next: LessonSettings) => void;
  onSelectSample: (sample: TextbookSample) => void;
  onSelectCurriculumLesson: (lesson: ThptCurriculumLesson) => void;
  onOpenReferences: () => void;
  customRefsCount: number;
  onSubmit: () => void;
  onFileError: (msg: string) => void;
  isGenerating: boolean;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_FILES = 6;
const MAX_FILE_BYTES = 8 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Không thể đọc tệp tải lên.'));
    reader.readAsDataURL(file);
  });
}

export function InputPanel({
  sourceText,
  onChangeSourceText,
  files,
  onAddFiles,
  onRemoveFile,
  settings,
  onChangeSettings,
  onSelectSample,
  onSelectCurriculumLesson,
  onOpenReferences,
  customRefsCount,
  onSubmit,
  onFileError,
  isGenerating,
}: InputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showHeaderFields, setShowHeaderFields] = useState(false);
  const [showSamples, setShowSamples] = useState(false);
  const [showNlsPicker, setShowNlsPicker] = useState(false);
  const [nlsQuery, setNlsQuery] = useState('');
  const [nlsDomain, setNlsDomain] = useState('all');

  const totalMinutes = settings.periods * settings.minutesPerPeriod;
  const canSubmit = (sourceText.trim().length > 0 || files.length > 0) && !isGenerating;

  const subjectLessons = useMemo(
    () => THPT_CURRICULUM_LESSONS.filter((l) => l.subject === settings.subject),
    [settings.subject]
  );

  const gradeCounts = useMemo(
    () =>
      GRADES.reduce<Record<string, number>>((acc, g) => {
        acc[g] = subjectLessons.filter((l) => l.grade === g).length;
        return acc;
      }, {}),
    [subjectLessons]
  );

  const matchingLessons = useMemo(
    () => subjectLessons.filter((l) => l.grade === settings.grade),
    [subjectLessons, settings.grade]
  );

  const lessonsBySeries = useMemo(() => {
    const groups = new Map<string, ThptCurriculumLesson[]>();
    for (const lesson of matchingLessons) {
      const list = groups.get(lesson.bookSeries) ?? [];
      list.push(lesson);
      groups.set(lesson.bookSeries, list);
    }
    return Array.from(groups.entries());
  }, [matchingLessons]);

  const selectedLesson = useMemo(
    () => matchingLessons.find((l) => l.id === settings.selectedLessonId) ?? null,
    [matchingLessons, settings.selectedLessonId]
  );

  const filteredNls = useMemo(() => {
    const q = nlsQuery.trim().toLowerCase();
    return NLS_INDICATORS_NC1.filter((ind) => {
      if (nlsDomain !== 'all' && ind.domainId !== nlsDomain) return false;
      if (!q) return true;
      return (
        ind.code.toLowerCase().includes(q) ||
        ind.componentName.toLowerCase().includes(q) ||
        ind.description.toLowerCase().includes(q)
      );
    });
  }, [nlsQuery, nlsDomain]);

  const processFileList = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const remainingSlots = MAX_FILES - files.length;
    if (remainingSlots <= 0) {
      onFileError(`Tối đa ${MAX_FILES} ảnh hoặc tệp PDF cho mỗi bài dạy.`);
      return;
    }

    const incoming = Array.from(fileList).slice(0, remainingSlots);
    const prepared: UploadedTextbookFile[] = [];

    for (const file of incoming) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        onFileError(
          `Tệp "${file.name}" chưa đúng định dạng. Vui lòng chọn ảnh JPG, PNG, WebP hoặc PDF.`
        );
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        onFileError(`Tệp "${file.name}" vượt quá 8 MB. Vui lòng nén nhẹ hơn.`);
        continue;
      }
      try {
        const dataBase64 = await fileToBase64(file);
        prepared.push({
          id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          dataBase64,
          previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
        });
      } catch {
        onFileError(`Không đọc được tệp "${file.name}".`);
      }
    }

    if (prepared.length > 0) {
      onAddFiles(prepared);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const toggleMethod = (method: string) => {
    const exists = settings.focusMethods.includes(method);
    const next = exists
      ? settings.focusMethods.filter((m) => m !== method)
      : [...settings.focusMethods, method];
    onChangeSettings({ ...settings, focusMethods: next });
  };

  const toggleNlsCode = (code: string) => {
    const exists = settings.selectedNlsCodes.includes(code);
    const next = exists
      ? settings.selectedNlsCodes.filter((c) => c !== code)
      : [...settings.selectedNlsCodes, code];
    onChangeSettings({ ...settings, selectedNlsCodes: next });
  };

  const updateField = <K extends keyof LessonSettings>(key: K, value: LessonSettings[K]) => {
    onChangeSettings({ ...settings, [key]: value });
  };

  return (
    <aside className="no-print flex w-full flex-col border-b border-[#2B251F] bg-[#181512] lg:h-[calc(100vh-4rem)] lg:w-[440px] lg:shrink-0 lg:border-r lg:border-b-0">
      <div className="clean-scroll flex-1 overflow-y-auto px-5 py-6 lg:px-6">
        {/* Heading + quick links */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-base font-bold tracking-tight text-[#F5EFE8]">
              Bắt đầu chọn bài học
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#9E9489]">
              Lớp 10, 11, 12 · Chọn từ PPCT, dán văn bản hoặc tải ảnh/PDF trang SGK.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSamples((s) => !s)}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-[#332C25] bg-[#1C1916] px-2.5 py-1 text-xs font-semibold text-[#F07C41] transition-colors hover:border-[#F07C41]/60 hover:bg-[#24201C]"
          >
            {showSamples ? 'Ẩn mẫu' : 'Bài mẫu'}
          </button>
        </div>

        {/* Sample picker drawer */}
        {showSamples && (
          <div className="clean-scroll mt-3 max-h-72 divide-y divide-[#2B251F] overflow-y-auto rounded-xl border border-[#332C25] bg-[#1C1916]">
            {TEXTBOOK_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  onSelectSample(sample);
                  setShowSamples(false);
                }}
                className="flex w-full cursor-pointer flex-col items-start px-3.5 py-2.5 text-left transition-colors hover:bg-[#24201C]"
              >
                <span className="text-xs font-semibold text-[#F5EFE8]">{sample.label}</span>
                <span className="mt-0.5 text-[11px] text-[#8C8277]">
                  {sample.bookSeries} · {sample.periods} tiết ({sample.minutesPerPeriod} phút)
                </span>
              </button>
            ))}
          </div>
        )}

        {/* PPCT Lesson Picker */}
        {subjectLessons.length > 0 && (
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="ppct-select" className="text-xs font-semibold text-[#F5EFE8]">
                Chọn nhanh theo PPCT ({subjectLessons.length} bài)
              </label>
              <button
                type="button"
                onClick={onOpenReferences}
                className="cursor-pointer whitespace-nowrap shrink-0 text-[11px] font-medium text-[#F07C41] hover:underline"
              >
                Xem Thông tư &amp; NL
              </button>
            </div>
            <div
              className="mb-2 grid grid-cols-3 gap-1 rounded-xl border border-[#2B251F] bg-[#141210] p-1"
              role="group"
              aria-label="Chọn khối lớp PPCT"
            >
              {GRADES.map((g) => {
                const active = settings.grade === g;
                const count = gradeCounts[g] ?? 0;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() =>
                      onChangeSettings({
                        ...settings,
                        grade: g,
                        selectedLessonId: '',
                        minutesPerPeriod: 45,
                      })
                    }
                    className={`cursor-pointer whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#F07C41] text-[#141210]'
                        : 'text-[#C7BEB3] hover:bg-[#1C1916] hover:text-[#F5EFE8]'
                    }`}
                  >
                    {g}
                    <span className="ml-1 tabular-nums opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>
            <select
              id="ppct-select"
              value={settings.selectedLessonId}
              onChange={(e) => {
                const lesson = matchingLessons.find((l) => l.id === e.target.value);
                if (lesson) {
                  onSelectCurriculumLesson(lesson);
                } else {
                  updateField('selectedLessonId', '');
                }
              }}
              className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-3 py-2 text-xs text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
            >
              <option value="">
                -- Chọn bài {settings.subject} {settings.grade.replace('Lớp ', '')} từ PPCT --
              </option>
              {lessonsBySeries.length > 1
                ? lessonsBySeries.map(([series, lessons]) => (
                    <optgroup key={series} label={series}>
                      {lessons.map((lesson) => (
                        <option key={lesson.id} value={lesson.id}>
                          {lesson.lessonNumber}. {lesson.title} ({lesson.periodsText})
                        </option>
                      ))}
                    </optgroup>
                  ))
                : matchingLessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.lessonNumber}. {lesson.title} ({lesson.periodsText})
                    </option>
                  ))}
            </select>
            {selectedLesson?.nlsNote && (
              <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11px] leading-snug text-amber-200">
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                  aria-hidden="true"
                />
                <span>{selectedLesson.nlsNote}</span>
              </div>
            )}
          </div>
        )}

        {/* Image / PDF Upload Zone */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F07C41]">
              Cách 1 · Chụp hình hoặc tải trang SGK
            </span>
            <span className="text-[11px] tabular-nums text-[#8C8277]">
              {files.length}/{MAX_FILES} tệp
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => void processFileList(e.target.files)}
            className="sr-only"
            id="sgk-file-input"
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void processFileList(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-4 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F07C41] ${
              isDragging
                ? 'border-[#F07C41] bg-[#F07C41]/10'
                : 'border-[#3B322A] bg-[#141210] hover:border-[#F07C41]/60 hover:bg-[#1C1916]'
            }`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F07C41]/15 text-[#F07C41]">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-2 text-xs font-semibold text-[#F5EFE8]">
              Kéo thả ảnh hoặc bấm chọn từ máy
            </p>
            <p className="mt-0.5 text-[11px] text-[#8C8277]">
              Hỗ trợ JPG, PNG, WebP, PDF · tối đa 8 MB/tệp
            </p>
          </div>

          {files.length > 0 && (
            <ul className="mt-2.5 space-y-2">
              {files.map((file) => (
                <li
                  key={file.id}
                  className="flex items-center gap-3 rounded-xl border border-[#332C25] bg-[#1C1916] px-2.5 py-2"
                >
                  {file.previewUrl ? (
                    <img
                      src={file.previewUrl}
                      alt={file.name}
                      className="h-10 w-10 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#24201C] text-[#F07C41]">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[#F5EFE8]">{file.name}</p>
                    <p className="text-[11px] tabular-nums text-[#8C8277]">
                      {file.mimeType === 'application/pdf' ? 'PDF' : 'Ảnh'} ·{' '}
                      {formatFileSize(file.sizeBytes)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveFile(file.id)}
                    className="cursor-pointer rounded-lg p-1.5 text-[#8C8277] transition-colors hover:bg-[#2E2720] hover:text-[#F5EFE8]"
                    aria-label={`Bỏ tệp ${file.name}`}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Textbook Text Area */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="sgk-text" className="text-xs font-semibold text-[#F07C41]">
              Cách 2 · Dán nội dung hoặc yêu cầu cần đạt
            </label>
            {sourceText && (
              <button
                type="button"
                onClick={() => onChangeSourceText('')}
                className="cursor-pointer text-[11px] text-[#9E9489] hover:text-[#F5EFE8]"
              >
                Xóa nội dung
              </button>
            )}
          </div>
          <textarea
            id="sgk-text"
            value={sourceText}
            onChange={(e) => onChangeSourceText(e.target.value)}
            rows={6}
            placeholder="Dán văn bản bài học từ SGK THPT (mục tiêu, khởi động, kiến thức mới, thực hành, luyện tập, vận dụng...)"
            className="w-full resize-y rounded-xl border border-[#332C25] bg-[#141210] px-3.5 py-2.5 text-sm leading-relaxed text-[#F5EFE8] placeholder:text-[#7F766D] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
          />
          <div className="mt-1 flex justify-end text-[11px] tabular-nums text-[#7F766D]">
            {sourceText.length.toLocaleString('vi-VN')} ký tự
          </div>
        </div>

        {/* Hairline section divider */}
        <hr className="my-5 border-[#2B251F]" />

        {/* Pedagogical Settings */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-[#F5EFE8]">Thiết lập kế hoạch dạy học THPT</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="subject-select"
                className="mb-1 block text-xs font-medium text-[#C7BEB3]"
              >
                Môn học
              </label>
              <select
                id="subject-select"
                value={settings.subject}
                onChange={(e) => {
                  const nextSubject = e.target.value;
                  onChangeSettings({
                    ...settings,
                    subject: nextSubject,
                    selectedLessonId: '',
                    orientation: nextSubject === 'Tin học' ? settings.orientation : 'common',
                  });
                }}
                className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-2.5 py-2 text-sm text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
              >
                {SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="grade-select"
                className="mb-1 block text-xs font-medium text-[#C7BEB3]"
              >
                Khối lớp
              </label>
              <select
                id="grade-select"
                value={settings.grade}
                onChange={(e) =>
                  onChangeSettings({
                    ...settings,
                    grade: e.target.value,
                    selectedLessonId: '',
                    minutesPerPeriod: 45,
                  })
                }
                className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-2.5 py-2 text-sm text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="book-select" className="mb-1 block text-xs font-medium text-[#C7BEB3]">
              Bộ sách giáo khoa
            </label>
            <select
              id="book-select"
              value={settings.bookSeries}
              onChange={(e) => updateField('bookSeries', e.target.value)}
              className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-2.5 py-2 text-sm text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
            >
              {BOOK_SERIES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Orientation selector (ICT / CS / Common) */}
          {settings.subject === 'Tin học' && (
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#C7BEB3]">
                Định hướng Tin học THPT
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#2B251F] bg-[#141210] p-1">
                {(['common', 'ict', 'cs'] as OrientationId[]).map((ori) => {
                  const active = settings.orientation === ori;
                  return (
                    <button
                      key={ori}
                      type="button"
                      onClick={() => updateField('orientation', ori)}
                      className={`cursor-pointer whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#2A241E] text-[#F07C41] ring-1 ring-inset ring-[#F07C41]/35'
                          : 'text-[#C7BEB3] hover:text-[#F5EFE8]'
                      }`}
                    >
                      {ORIENTATION_INFO[ori].shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-[#8C8277]">
                {ORIENTATION_INFO[settings.orientation].description}
              </p>
            </div>
          )}

          {/* Template segmented control (CV 5512 / Compact) */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#C7BEB3]">Mẫu giáo án</span>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#2B251F] bg-[#141210] p-1">
              {(['cv5512', 'compact'] as LessonTemplateId[]).map((tpl) => {
                const active = settings.template === tpl;
                return (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => updateField('template', tpl)}
                    className={`cursor-pointer whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#2A241E] text-[#F07C41] ring-1 ring-inset ring-[#F07C41]/35'
                        : 'text-[#C7BEB3] hover:text-[#F5EFE8]'
                    }`}
                  >
                    {TEMPLATE_INFO[tpl].shortLabel}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-[#8C8277]">
              {TEMPLATE_INFO[settings.template].description}
            </p>
          </div>

          {/* Duration */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="periods-select"
                className="mb-1 block text-xs font-medium text-[#C7BEB3]"
              >
                Số tiết dạy
              </label>
              <select
                id="periods-select"
                value={settings.periods}
                onChange={(e) => updateField('periods', Number(e.target.value))}
                className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-2.5 py-2 text-sm tabular-nums text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} tiết
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="minutes-select"
                className="mb-1 block text-xs font-medium text-[#C7BEB3]"
              >
                Phút / tiết
              </label>
              <select
                id="minutes-select"
                value={settings.minutesPerPeriod}
                onChange={(e) => updateField('minutesPerPeriod', Number(e.target.value))}
                className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-2.5 py-2 text-sm tabular-nums text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
              >
                {[40, 45, 50].map((m) => (
                  <option key={m} value={m}>
                    {m} phút
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-xs text-[#9E9489]">
            Tổng thời lượng dự kiến:{' '}
            <span className="font-mono font-semibold tabular-nums text-[#F5EFE8]">
              {totalMinutes} phút
            </span>
          </p>

          {/* NLS NC1 Indicator Selector */}
          <div className="rounded-xl border border-[#332C25] bg-[#1C1916] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#F5EFE8]">
                Mã chỉ báo NLS (NC1 — TT 02/2025)
              </span>
              <button
                type="button"
                onClick={() => setShowNlsPicker((v) => !v)}
                className="cursor-pointer whitespace-nowrap shrink-0 text-[11px] font-semibold text-[#F07C41] hover:underline"
              >
                {showNlsPicker ? 'Thu gọn' : 'Chọn mã'}
              </button>
            </div>

            <div className="mt-1.5 flex items-start justify-between gap-2 text-[11px] leading-relaxed">
              {settings.selectedNlsCodes.length > 0 ? (
                <>
                  <span className="font-mono font-semibold text-[#F07C41]">
                    {settings.selectedNlsCodes.join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateField('selectedNlsCodes', [])}
                    className="cursor-pointer whitespace-nowrap shrink-0 text-[#9E9489] hover:text-[#F5EFE8]"
                  >
                    Bỏ chọn
                  </button>
                </>
              ) : (
                <span className="text-[#8C8277]">
                  Tự đề xuất 1–3 mã phù hợp khi tạo giáo án (không gán hình thức).
                </span>
              )}
            </div>

            {showNlsPicker && (
              <div className="mt-3 space-y-2 border-t border-[#2B251F] pt-2.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C8277]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={nlsQuery}
                      onChange={(e) => setNlsQuery(e.target.value)}
                      placeholder="Tìm mã hoặc mô tả..."
                      className="w-full rounded-lg border border-[#332C25] bg-[#141210] py-1.5 pl-8 pr-2 text-xs text-[#F5EFE8] placeholder:text-[#7F766D] focus:border-[#F07C41] focus:outline-none"
                    />
                  </div>
                  <select
                    aria-label="Lọc theo miền NLS"
                    value={nlsDomain}
                    onChange={(e) => setNlsDomain(e.target.value)}
                    className="rounded-lg border border-[#332C25] bg-[#141210] px-2 py-1.5 text-xs text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none"
                  >
                    <option value="all">Tất cả miền</option>
                    {NLS_DOMAINS.map((d) => (
                      <option key={d.id} value={d.id}>
                        Miền {d.roman}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="clean-scroll max-h-48 divide-y divide-[#2B251F] overflow-y-auto rounded-lg border border-[#332C25] bg-[#141210]">
                  {filteredNls.map((ind) => {
                    const checked = settings.selectedNlsCodes.includes(ind.code);
                    return (
                      <label
                        key={ind.code}
                        className="flex cursor-pointer items-start gap-2 px-2.5 py-2 text-xs transition-colors hover:bg-[#1C1916]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleNlsCode(ind.code)}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#F07C41]"
                        />
                        <span className="min-w-0 leading-snug">
                          <span className="font-mono font-semibold text-[#F07C41]">{ind.code}</span>
                          <span className="ml-1.5 text-[#C7BEB3]">{ind.description}</span>
                        </span>
                      </label>
                    );
                  })}
                  {filteredNls.length === 0 && (
                    <p className="px-3 py-4 text-center text-xs text-[#8C8277]">
                      Không tìm thấy mã chỉ báo phù hợp.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* AI Integration toggle */}
          <div className="rounded-xl border border-[#332C25] bg-[#1C1916] px-3 py-2.5">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={settings.integrateAI}
                onChange={(e) => updateField('integrateAI', e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#F07C41]"
              />
              <span className="text-xs leading-snug">
                <span className="block font-semibold text-[#F5EFE8]">
                  Tích hợp gợi ý giáo dục AI
                </span>
                <span className="mt-0.5 block text-[11px] text-[#8C8277]">
                  Đối chiếu Miền VI (6.1–6.3) TT 02/2025. Lưu ý: tệp QĐ 2422 đính kèm chỉ có 01 trang
                  quyết định ban hành, chưa kèm phụ lục chi tiết.
                </span>
              </span>
            </label>
          </div>

          {/* Focus methods (interactive toggle buttons) */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#C7BEB3]">
              Phương pháp ưu tiên
            </span>
            <div className="flex flex-wrap gap-1.5">
              {FOCUS_METHODS.map((method) => {
                const selected = settings.focusMethods.includes(method);
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => toggleMethod(method)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-[#F07C41]/60 bg-[#F07C41]/15 text-[#F07C41]'
                        : 'border-[#332C25] bg-[#1C1916] text-[#C7BEB3] hover:border-[#4A4036] hover:text-[#F5EFE8]'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Extra notes */}
          <div>
            <label htmlFor="extra-notes" className="mb-1 block text-xs font-medium text-[#C7BEB3]">
              Ghi chú cho lớp học (tùy chọn)
            </label>
            <textarea
              id="extra-notes"
              value={settings.extraNotes}
              onChange={(e) => updateField('extraNotes', e.target.value)}
              rows={2}
              placeholder="Ví dụ: Phòng máy đủ 1 HS/máy, ưu tiên thực hành Python theo cặp và nộp sản phẩm qua Padlet..."
              className="w-full resize-none rounded-xl border border-[#332C25] bg-[#141210] px-3 py-2 text-xs leading-relaxed text-[#F5EFE8] placeholder:text-[#7F766D] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
            />
            {customRefsCount > 0 && (
              <p className="mt-1.5 text-[11px] text-[#F07C41]">
                Đang đính kèm {customRefsCount} ghi chú đối chiếu riêng từ Thông tư &amp; NL.
              </p>
            )}
          </div>

          {/* Collapsible administrative header fields */}
          <div className="border-t border-[#2B251F] pt-4">
            <button
              type="button"
              onClick={() => setShowHeaderFields((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between text-xs font-medium text-[#C7BEB3] hover:text-[#F5EFE8]"
            >
              <span>Thông tin đầu trang giáo án (Trường, GV, Ngày soạn)</span>
              {showHeaderFields ? (
                <ChevronUp className="h-4 w-4 text-[#8C8277]" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#8C8277]" aria-hidden="true" />
              )}
            </button>

            {showHeaderFields && (
              <div className="mt-3 space-y-3">
                <input
                  type="text"
                  value={settings.schoolName}
                  onChange={(e) => updateField('schoolName', e.target.value)}
                  placeholder="Tên trường (vd: Trường THPT Chu Văn An)"
                  className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-3 py-2 text-xs text-[#F5EFE8] placeholder:text-[#7F766D] focus:border-[#F07C41] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={settings.department}
                    onChange={(e) => updateField('department', e.target.value)}
                    placeholder="Tổ chuyên môn"
                    className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-3 py-2 text-xs text-[#F5EFE8] placeholder:text-[#7F766D] focus:border-[#F07C41] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={settings.teacherName}
                    onChange={(e) => updateField('teacherName', e.target.value)}
                    placeholder="Họ tên giáo viên"
                    className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-3 py-2 text-xs text-[#F5EFE8] placeholder:text-[#7F766D] focus:border-[#F07C41] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="lesson-date" className="mb-1 block text-[11px] text-[#8C8277]">
                    Ngày soạn
                  </label>
                  <input
                    id="lesson-date"
                    type="date"
                    value={settings.date}
                    onChange={(e) => updateField('date', e.target.value)}
                    className="w-full rounded-xl border border-[#332C25] bg-[#141210] px-3 py-2 text-xs tabular-nums text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Submit Footer */}
      <div className="border-t border-[#2B251F] bg-[#181512] px-5 py-4 lg:px-6">
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F07C41] px-4 py-3 text-sm font-semibold text-[#141210] transition-colors hover:bg-[#DE6B32] disabled:cursor-not-allowed disabled:bg-[#2E2720] disabled:text-[#7F766D]"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Đang soạn kế hoạch dạy học...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Tạo kế hoạch dạy học</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
