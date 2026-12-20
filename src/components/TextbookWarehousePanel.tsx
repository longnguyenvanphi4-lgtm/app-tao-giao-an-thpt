import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Search,
  Sparkles,
} from 'lucide-react';
import khoSgkBanner from '../assets/images/kho_sgk_banner_1797789078349.jpg';
import {
  REFERENCE_DOCUMENTS,
  THPT_CURRICULUM_LESSONS,
  type ThptCurriculumLesson,
} from '../data/thptFramework.ts';

interface TextbookWarehousePanelProps {
  initialGrade?: 'Lớp 10' | 'Lớp 11' | 'Lớp 12';
  onOpenReadySample: (lesson: ThptCurriculumLesson) => void;
  onGenerateForLesson: (lesson: ThptCurriculumLesson) => void;
}

interface BookMeta {
  grade: 'Lớp 10' | 'Lớp 11' | 'Lớp 12';
  docId: string;
  label: string;
  trackLabel: string;
  subtitle: string;
  totalPdfPages: number;
  pdfOffset: number; // PDF page = printed page + pdfOffset (approximate)
  lessonFilter: (l: ThptCurriculumLesson) => boolean;
  notice?: string;
}

const BOOK_SHELF: BookMeta[] = [
  {
    grade: 'Lớp 10',
    docId: 'sgk-tin-10-kntt',
    label: 'Tin học 10 – Kết nối tri thức',
    trackLabel: 'Không chia định hướng',
    subtitle: '6 chủ đề · 34 bài · PDF gốc 170 trang',
    totalPdfPages: 170,
    pdfOffset: 1,
    lessonFilter: (l) => l.grade === 'Lớp 10',
  },
  {
    grade: 'Lớp 11',
    docId: 'sgk-tin-11-kntt',
    label: 'Tin học 11 – KNTT (Tin học ứng dụng)',
    trackLabel: 'Định hướng ICT',
    subtitle: '31 bài KNTT ICT · PDF gốc 155 trang',
    totalPdfPages: 155,
    pdfOffset: 1,
    lessonFilter: (l) => l.grade === 'Lớp 11' && l.bookSeries.includes('Kết nối tri thức'),
    notice:
      'Tệp PDF đính kèm chỉ gồm sách Tin học 11 KNTT – Định hướng Tin học ứng dụng (chưa có PDF KHMT). Lưu ý: trang PDF 47 của bản gốc có một ảnh cá nhân không thuộc bài học.',
  },
  {
    grade: 'Lớp 12',
    docId: 'sgk-tin-12-kntt',
    label: 'Tin học 12 – KNTT (Tin học ứng dụng)',
    trackLabel: 'Định hướng ICT',
    subtitle: '28 bài mục lục · PDF hiện có tr. 1–78 (81 tr.)',
    totalPdfPages: 81,
    pdfOffset: 1,
    lessonFilter: (l) => l.grade === 'Lớp 12',
    notice:
      'Tệp PDF đính kèm Tin học 12 chỉ gồm trang 1–78 (Bài 1 đến giữa Bài 14) và bìa sau; các trang 79–156 (cuối Bài 14 đến Bài 28) chưa có trong tệp gốc. Ứng dụng vẫn giữ đầy đủ mục lục để tra cứu & soạn giáo án.',
  },
];

function extractPageRange(lesson: ThptCurriculumLesson): {
  startPrinted: number | null;
  endPrinted: number | null;
  label: string;
} {
  const source = lesson.nlsNote || '';
  const rangeMatch = source.match(/tr\.\s*(\d+)[–-](\d+)/);
  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = Number(rangeMatch[2]);
    return { startPrinted: start, endPrinted: end, label: `tr. ${start}–${end}` };
  }
  const singleMatch = source.match(/tr\.\s*(\d+)/);
  if (singleMatch) {
    const page = Number(singleMatch[1]);
    return { startPrinted: page, endPrinted: page, label: `tr. ${page}` };
  }
  return { startPrinted: null, endPrinted: null, label: 'Xem PDF' };
}

export function TextbookWarehousePanel({
  initialGrade = 'Lớp 10',
  onOpenReadySample,
  onGenerateForLesson,
}: TextbookWarehousePanelProps) {
  const [selectedGrade, setSelectedGrade] = useState<'Lớp 10' | 'Lớp 11' | 'Lớp 12'>(initialGrade);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [pdfPage, setPdfPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>('1');

  useEffect(() => {
    setSelectedGrade(initialGrade);
  }, [initialGrade]);

  const activeBook = useMemo(
    () => BOOK_SHELF.find((b) => b.grade === selectedGrade) || BOOK_SHELF[0],
    [selectedGrade]
  );

  const activeDoc = useMemo(
    () => REFERENCE_DOCUMENTS.find((d) => d.id === activeBook.docId),
    [activeBook]
  );

  const bookLessons = useMemo(
    () => THPT_CURRICULUM_LESSONS.filter(activeBook.lessonFilter),
    [activeBook]
  );

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return bookLessons;
    return bookLessons.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.lessonNumber.toLowerCase().includes(q) ||
        l.topic.toLowerCase().includes(q)
    );
  }, [bookLessons, searchQuery]);

  const groupedTopics = useMemo(() => {
    const map = new Map<string, ThptCurriculumLesson[]>();
    for (const lesson of filteredLessons) {
      const existing = map.get(lesson.topic) || [];
      existing.push(lesson);
      map.set(lesson.topic, existing);
    }
    return Array.from(map.entries());
  }, [filteredLessons]);

  // Select first lesson when switching grade
  useEffect(() => {
    if (bookLessons.length === 0) return;
    const stillExists = bookLessons.some((l) => l.id === selectedLessonId);
    const target = stillExists ? bookLessons.find((l) => l.id === selectedLessonId)! : bookLessons[0];
    setSelectedLessonId(target.id);
    const info = extractPageRange(target);
    const initialP = info.startPrinted
      ? Math.min(activeBook.totalPdfPages, Math.max(1, info.startPrinted + activeBook.pdfOffset))
      : 1;
    setPdfPage(initialP);
    setPageInput(String(initialP));
    const initialExpanded: Record<string, boolean> = {};
    groupedTopics.forEach(([topic], idx) => {
      initialExpanded[topic] = idx === 0;
    });
    setExpandedTopics(initialExpanded);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBook.grade]);

  const activeLesson = useMemo(
    () => bookLessons.find((l) => l.id === selectedLessonId) || bookLessons[0] || null,
    [bookLessons, selectedLessonId]
  );

  const activePageInfo = activeLesson ? extractPageRange(activeLesson) : null;
  const isTin12MissingRange =
    activeBook.grade === 'Lớp 12' &&
    activePageInfo?.startPrinted !== null &&
    (activePageInfo?.startPrinted ?? 0) > 78;

  const handleSelectLesson = (lesson: ThptCurriculumLesson) => {
    setSelectedLessonId(lesson.id);
    const info = extractPageRange(lesson);
    if (info.startPrinted !== null) {
      const clamped = Math.min(
        activeBook.totalPdfPages,
        Math.max(1, info.startPrinted + activeBook.pdfOffset)
      );
      setPdfPage(clamped);
      setPageInput(String(clamped));
    }
  };

  const goToPage = (nextPage: number) => {
    const clamped = Math.min(activeBook.totalPdfPages, Math.max(1, Math.round(nextPage)));
    setPdfPage(clamped);
    setPageInput(String(clamped));
  };

  const toggleTopic = (topic: string) => {
    setExpandedTopics((prev) => ({ ...prev, [topic]: !prev[topic] }));
  };

  const pdfSrc = activeDoc?.url ? `${activeDoc.url}#page=${pdfPage}` : '';

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
      {/* Top Editorial Banner */}
      <div className="overflow-hidden rounded-2xl border border-[#332C25] bg-[#1C1916]">
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_0.75fr]">
          <div className="flex flex-col justify-center p-6 sm:p-7">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#F07C41]">
              Kho sách giáo khoa PDF gốc · Kết nối tri thức
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F5EFE8] sm:text-[28px]">
              Tra cứu & đối chiếu SGK Tin học 10, 11, 12
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#C7BEB3]">
              Mở trực tiếp 3 tệp PDF sách giáo khoa đã tải lên, lọc nhanh theo chủ đề / tên bài và
              chuyển thẳng sang soạn giáo án CV 5512. Hiện có 93 bài KNTT (101 bài tính cả 8 bài đối
              chiếu Cánh Diều lớp 11) và 10 giáo án mẫu đã kiểm chứng.
            </p>
          </div>
          <div className="hidden bg-[#FBE9D8] md:block">
            <img
              src={khoSgkBanner}
              alt="Minh họa chồng sách giáo khoa và máy tính bảng"
              className="h-full max-h-[190px] w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* 3 Grade Selector Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {BOOK_SHELF.map((book) => {
          const active = book.grade === selectedGrade;
          return (
            <button
              key={book.grade}
              type="button"
              onClick={() => {
                setSelectedGrade(book.grade);
                setSearchQuery('');
              }}
              className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                active
                  ? 'border-[#F07C41] bg-[#241E19] shadow-lg shadow-[#F07C41]/10'
                  : 'border-[#332C25] bg-[#1C1916] hover:border-[#4A4036]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    active ? 'bg-[#F07C41] text-[#141210]' : 'bg-[#2A241E] text-[#F5EFE8]'
                  }`}
                >
                  {book.grade}
                </span>
                <span className="text-[11px] font-medium text-[#9C9286]">{book.trackLabel}</span>
              </div>
              <div className="mt-2.5 text-sm font-semibold text-[#F5EFE8]">{book.label}</div>
              <div className="mt-1 text-xs text-[#9C9286]">{book.subtitle}</div>
            </button>
          );
        })}
      </div>

      {/* Main Split: Left TOC + Right PDF Viewer */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[330px_1fr]">
        {/* Left Sidebar TOC */}
        <aside className="flex max-h-[760px] flex-col rounded-2xl border border-[#332C25] bg-[#1C1916]">
          <div className="border-b border-[#332C25] p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#F5EFE8]">
                Mục lục {activeBook.grade}
              </h2>
              <span className="font-mono text-[11px] text-[#F07C41]">
                {filteredLessons.length} bài
              </span>
            </div>
            <div className="relative mt-3">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9C9286]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Lọc bài ${activeBook.grade}...`}
                className="w-full rounded-xl border border-[#332C25] bg-[#141210] py-2 pr-3 pl-9 text-xs text-[#F5EFE8] placeholder:text-[#9C9286]/70 focus:border-[#F07C41] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
            {groupedTopics.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#9C9286]">
                Không tìm thấy bài phù hợp với từ khóa.
              </div>
            ) : (
              groupedTopics.map(([topic, lessons]) => {
                const isOpen = searchQuery.trim() ? true : Boolean(expandedTopics[topic]);
                return (
                  <div
                    key={topic}
                    className="overflow-hidden rounded-xl border border-[#2B251F] bg-[#141210]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTopic(topic)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-[#1E1A16]"
                    >
                      <span className="line-clamp-2 text-xs font-semibold text-[#F07C41]">
                        {topic}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#9C9286] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div className="space-y-1 border-t border-[#2B251F] p-1.5">
                        {lessons.map((lesson) => {
                          const selected = lesson.id === activeLesson?.id;
                          const pageInfo = extractPageRange(lesson);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => handleSelectLesson(lesson)}
                              className={`w-full cursor-pointer rounded-lg px-2.5 py-2 text-left transition-colors ${
                                selected
                                  ? 'bg-[#2C2119] ring-1 ring-inset ring-[#F07C41]/40'
                                  : 'hover:bg-[#1E1A16]'
                              }`}
                            >
                              <div className="text-xs font-medium leading-snug text-[#F5EFE8]">
                                <span className="text-[#F07C41]">{lesson.lessonNumber}:</span>{' '}
                                {lesson.title}
                              </div>
                              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-[#9C9286]">
                                <span className="font-mono">{pageInfo.label}</span>
                                <span className="flex items-center gap-1.5">
                                  <span>{lesson.periodsText}</span>
                                  {lesson.sampleContent && (
                                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                                      Mẫu sẵn
                                    </span>
                                  )}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Right PDF Viewer Pane */}
        <section className="flex flex-col rounded-2xl border border-[#332C25] bg-[#1C1916]">
          {/* Viewer Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#332C25] p-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#F07C41]" aria-hidden="true" />
                <h2 className="truncate text-sm font-semibold text-[#F5EFE8]">
                  {activeBook.label}
                </h2>
                <span className="rounded-md bg-[#2A241E] px-2 py-0.5 text-[11px] text-[#C7BEB3]">
                  {activeBook.trackLabel}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#9C9286]">
                {activeDoc?.code || activeBook.label} · {activeBook.totalPdfPages} trang PDF
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-xl border border-[#332C25] bg-[#141210] px-2 py-1">
                <button
                  type="button"
                  onClick={() => goToPage(pdfPage - 1)}
                  disabled={pdfPage <= 1}
                  aria-label="Trang trước"
                  className="cursor-pointer rounded p-1 text-[#C7BEB3] hover:bg-[#24201C] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="text-[11px] text-[#9C9286]">Trang</span>
                <input
                  type="number"
                  min={1}
                  max={activeBook.totalPdfPages}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') goToPage(Number(pageInput) || 1);
                  }}
                  onBlur={() => goToPage(Number(pageInput) || 1)}
                  className="w-12 rounded-md border border-[#332C25] bg-[#1C1916] px-1.5 py-0.5 text-center font-mono text-xs text-[#F5EFE8] focus:border-[#F07C41] focus:outline-none"
                />
                <span className="font-mono text-[11px] text-[#9C9286]">
                  / {activeBook.totalPdfPages}
                </span>
                <button
                  type="button"
                  onClick={() => goToPage(pdfPage + 1)}
                  disabled={pdfPage >= activeBook.totalPdfPages}
                  aria-label="Trang tiếp"
                  className="cursor-pointer rounded p-1 text-[#C7BEB3] hover:bg-[#24201C] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {activeDoc?.url && (
                <>
                  <a
                    href={pdfSrc}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#332C25] bg-[#141210] px-3 py-1.5 text-xs font-medium text-[#C7BEB3] transition-colors hover:border-[#F07C41] hover:text-[#F5EFE8]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Mở tab mới
                  </a>
                  <a
                    href={activeDoc.url}
                    download={activeDoc.url.split('/').pop() || `${activeDoc.id}.pdf`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#332C25] bg-[#141210] px-3 py-1.5 text-xs font-medium text-[#C7BEB3] transition-colors hover:border-[#F07C41] hover:text-[#F5EFE8]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Tải PDF gốc
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Active Lesson Bar */}
          {activeLesson && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#332C25] bg-[#181512] px-4 py-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#F5EFE8]">
                  <span className="text-[#F07C41]">{activeLesson.lessonNumber}</span>{' '}
                  {activeLesson.title}
                  {activePageInfo && activePageInfo.startPrinted !== null && (
                    <span className="ml-2 font-mono text-xs font-normal text-[#9C9286]">
                      ({activePageInfo.label})
                    </span>
                  )}
                </div>
                {activeLesson.suggestedNlsCodes.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {activeLesson.suggestedNlsCodes.slice(0, 6).map((code) => (
                      <span
                        key={code}
                        className="rounded bg-[#24201C] px-1.5 py-0.5 font-mono text-[10px] text-[#C7BEB3]"
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {activeLesson.sampleContent && (
                  <button
                    type="button"
                    onClick={() => onOpenReadySample(activeLesson)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#F07C41] px-3.5 py-2 text-xs font-semibold text-[#141210] transition-colors hover:bg-[#DE6B32]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Mở giáo án sẵn
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onGenerateForLesson(activeLesson)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#332C25] bg-[#24201C] px-3.5 py-2 text-xs font-medium text-[#F5EFE8] transition-colors hover:border-[#F07C41] hover:text-[#F07C41]"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Soạn AI
                </button>
              </div>
            </div>
          )}

          {/* Honest Source Warnings */}
          {activeBook.notice && (
            <div className="mx-4 mt-3 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{activeBook.notice}</span>
            </div>
          )}

          {/* Viewer Body */}
          <div className="p-4">
            {isTin12MissingRange ? (
              <div className="flex h-[540px] flex-col items-center justify-center rounded-xl border border-dashed border-[#332C25] bg-[#141210] p-6 text-center">
                <AlertTriangle className="mb-3 h-8 w-8 text-amber-400" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#F5EFE8]">
                  Tệp PDF Tin học 12 chưa có trang {activePageInfo?.startPrinted}
                </h3>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-[#C7BEB3]">
                  Tệp PDF đã tải lên chỉ chứa trang 1–78 (hết phần đầu Bài 14). Bạn vẫn có thể bấm{' '}
                  <span className="font-semibold text-[#F07C41]">Soạn AI</span> ở phía trên để lập
                  giáo án dựa trên mục lục và yêu cầu cần đạt chính thức.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToPage(79)}
                    className="cursor-pointer rounded-xl border border-[#332C25] bg-[#24201C] px-3.5 py-2 text-xs font-medium text-[#F5EFE8] hover:border-[#F07C41]"
                  >
                    Xem trang PDF cuối hiện có (tr. 78)
                  </button>
                  {activeLesson && (
                    <button
                      type="button"
                      onClick={() => onGenerateForLesson(activeLesson)}
                      className="cursor-pointer rounded-xl bg-[#F07C41] px-3.5 py-2 text-xs font-semibold text-[#141210] hover:bg-[#DE6B32]"
                    >
                      Soạn giáo án bằng AI
                    </button>
                  )}
                </div>
              </div>
            ) : pdfSrc ? (
              <div className="space-y-2">
                <iframe
                  key={`${activeBook.docId}-${pdfPage}`}
                  src={pdfSrc}
                  title={`Xem PDF ${activeBook.label} trang ${pdfPage}`}
                  className="h-[600px] w-full rounded-xl border border-[#332C25] bg-[#24201C]"
                />
                <p className="text-center text-[11px] text-[#9C9286]">
                  Nếu trình duyệt không hiển thị trực tiếp PDF trong khung này, vui lòng bấm{' '}
                  <a
                    href={pdfSrc}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#F07C41] underline underline-offset-2"
                  >
                    Mở tab mới
                  </a>{' '}
                  hoặc tải PDF gốc về máy.
                </p>
              </div>
            ) : (
              <div className="flex h-[400px] items-center justify-center rounded-xl border border-[#332C25] bg-[#141210] text-sm text-[#9C9286]">
                Không tìm thấy đường dẫn PDF cho sách này.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
