import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  FileText,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  COGNITIVE_VERBS,
  INFORMATICS_COMPETENCIES,
  NLS_DOMAINS,
  NLS_INDICATORS_NC1,
  REFERENCE_DOCUMENTS,
  THPT_CURRICULUM_LESSONS,
  type ReferenceDocumentMeta,
  type ThptCurriculumLesson,
} from '../data/thptFramework.ts';
import { ORIENTATION_INFO, type CustomReferenceNote } from '../types/lessonPlan.ts';

interface ReferenceLibraryPanelProps {
  customNotes: CustomReferenceNote[];
  onSaveCustomNotes: (notes: CustomReferenceNote[]) => void;
  onUseLessonInStudio: (lesson: ThptCurriculumLesson) => void;
  onBackToStudio: () => void;
}

type RefSubTab = 'docs' | 'nls' | 'curriculum' | 'notes';

const CATEGORY_LABELS: Record<ReferenceDocumentMeta['category'], string> = {
  legal: 'Văn bản pháp quy',
  curriculum: 'Chương trình GDPT',
  training: 'Tài liệu tập huấn',
  textbook: 'Sách giáo khoa',
};

export function ReferenceLibraryPanel({
  customNotes,
  onSaveCustomNotes,
  onUseLessonInStudio,
  onBackToStudio,
}: ReferenceLibraryPanelProps) {
  const [subTab, setSubTab] = useState<RefSubTab>('docs');

  // NLS filter state
  const [nlsQuery, setNlsQuery] = useState('');
  const [nlsDomainFilter, setNlsDomainFilter] = useState('all');

  // Curriculum filter state
  const [gradeFilter, setGradeFilter] = useState<'all' | 'Lớp 10' | 'Lớp 11' | 'Lớp 12'>('all');
  const [lessonQuery, setLessonQuery] = useState('');

  // Custom note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSourceRef, setNoteSourceRef] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const filteredNls = useMemo(() => {
    const q = nlsQuery.trim().toLowerCase();
    return NLS_INDICATORS_NC1.filter((ind) => {
      if (nlsDomainFilter !== 'all' && ind.domainId !== nlsDomainFilter) return false;
      if (!q) return true;
      return (
        ind.code.toLowerCase().includes(q) ||
        ind.componentName.toLowerCase().includes(q) ||
        ind.description.toLowerCase().includes(q)
      );
    });
  }, [nlsQuery, nlsDomainFilter]);

  const filteredLessons = useMemo(() => {
    const q = lessonQuery.trim().toLowerCase();
    return THPT_CURRICULUM_LESSONS.filter((lesson) => {
      if (gradeFilter !== 'all' && lesson.grade !== gradeFilter) return false;
      if (!q) return true;
      return (
        lesson.lessonNumber.toLowerCase().includes(q) ||
        lesson.title.toLowerCase().includes(q) ||
        lesson.topic.toLowerCase().includes(q) ||
        lesson.bookSeries.toLowerCase().includes(q) ||
        lesson.suggestedNlsCodes.some((c) => c.toLowerCase().includes(q)) ||
        lesson.yccd.some((y) => y.toLowerCase().includes(q))
      );
    });
  }, [gradeFilter, lessonQuery]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const title = noteTitle.trim();
    const content = noteContent.trim();
    if (!title || !content) return;

    const newNote: CustomReferenceNote = {
      id: `ref-${Date.now()}`,
      title,
      sourceRef: noteSourceRef.trim() || 'Tài liệu riêng của giáo viên',
      content,
      createdAt: new Date().toISOString(),
    };
    onSaveCustomNotes([newNote, ...customNotes]);
    setNoteTitle('');
    setNoteSourceRef('');
    setNoteContent('');
  };

  const handleDeleteNote = (id: string) => {
    onSaveCustomNotes(customNotes.filter((n) => n.id !== id));
  };

  const tabs: Array<{ id: RefSubTab; label: string }> = [
    { id: 'docs', label: `Văn bản gốc (${REFERENCE_DOCUMENTS.length})` },
    { id: 'nls', label: 'Bảng mã NLS (NC1)' },
    { id: 'curriculum', label: 'CTGDPT & PPCT Tin học' },
    {
      id: 'notes',
      label: customNotes.length > 0 ? `Ghi chú riêng (${customNotes.length})` : 'Ghi chú riêng',
    },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-8 lg:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#0F5C4D]">
            Cơ sở pháp lí &amp; dữ liệu đối chiếu THPT (Lớp 10, 11, 12)
          </p>
          <h1 className="mt-1 font-document text-3xl font-bold tracking-tight text-slate-900">
            Kho văn bản &amp; tham chiếu
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToStudio}
          className="inline-flex cursor-pointer items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#0F5C4D] hover:text-[#0F5C4D] sm:self-auto"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại soạn</span>
        </button>
      </div>

      {/* Sub-navigation underline tabs */}
      <div
        className="mt-2 flex items-center gap-6 overflow-x-auto border-b border-slate-200"
        role="tablist"
        aria-label="Danh mục tài liệu tham chiếu"
      >
        {tabs.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`relative cursor-pointer whitespace-nowrap shrink-0 py-3 text-sm font-medium transition-colors ${
                active ? 'text-[#0F5C4D]' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0F5C4D]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Official PDF Documents */}
      {subTab === 'docs' && (
        <section className="mt-6 space-y-4">
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
            Hiện có {REFERENCE_DOCUMENTS.length} tệp PDF tham chiếu dưới đây là căn cứ trực tiếp
            để đối chiếu yêu cầu cần đạt, mã chỉ báo năng lực số mức Nâng cao 1 (NC1) và cấu trúc
            bài dạy SGK Tin học 10, 11, 12 (định hướng Tin học ứng dụng).
          </p>

          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {REFERENCE_DOCUMENTS.map((doc) => (
              <article
                key={doc.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between lg:p-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#0F5C4D]">{doc.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_LABELS[doc.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{doc.issuedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{doc.pages} trang</span>
                  </div>

                  <h2 className="mt-1.5 text-base font-semibold text-slate-900">{doc.title}</h2>
                  <p className="mt-1 text-xs text-slate-500">{doc.issuer}</p>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700">
                    {doc.summary}
                  </p>

                  {doc.note && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                        aria-hidden="true"
                      />
                      <span>{doc.note}</span>
                    </div>
                  )}
                </div>

                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-[#0F5C4D] hover:text-[#0F5C4D]"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mở PDF</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Tab 2: NLS NC1 Matrix */}
      {subTab === 'nls' && (
        <section className="mt-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={nlsQuery}
                onChange={(e) => setNlsQuery(e.target.value)}
                placeholder="Tìm mã (vd: 3.4.NC1a, 6.2) hoặc mô tả..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => setNlsDomainFilter('all')}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  nlsDomainFilter === 'all'
                    ? 'bg-[#0F5C4D] text-white'
                    : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Tất cả ({NLS_INDICATORS_NC1.length})
              </button>
              {NLS_DOMAINS.map((domain) => (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => setNlsDomainFilter(domain.id)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    nlsDomainFilter === domain.id
                      ? 'bg-[#0F5C4D] text-white'
                      : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Miền {domain.roman}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">Lưu ý đối chiếu:</span>
            <span>
              Theo Thông tư 02/2025/TT-BGDĐT và Phụ lục 1 Tài liệu tập huấn 2025 (tr. 131–146), cấp
              THPT áp dụng mức <strong className="font-semibold text-slate-900">Nâng cao 1 (NC1)</strong>.
              Riêng mục <span className="font-mono">4.1 Bảo vệ thiết bị</span> chỉ liệt kê chỉ báo{' '}
              <span className="font-mono">a–c</span> vì bản in Phụ lục 1 để trống mục <span className="font-mono">d</span>.
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="w-[120px] px-4 py-3">Mã chỉ báo</th>
                  <th className="w-[240px] px-4 py-3">Năng lực thành phần</th>
                  <th className="px-4 py-3">Mô tả mức Nâng cao 1 (THPT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredNls.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-10 text-center text-sm text-slate-500">
                      Không tìm thấy mã chỉ báo nào khớp với từ khóa hiện tại.
                    </td>
                  </tr>
                ) : (
                  filteredNls.map((item) => (
                    <tr key={item.code} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 align-top font-mono text-xs font-semibold text-[#0F5C4D]">
                        {item.code}
                      </td>
                      <td className="px-4 py-3 align-top text-xs font-medium text-slate-900">
                        {item.componentId}. {item.componentName}
                      </td>
                      <td className="px-4 py-3 align-top text-sm leading-relaxed text-slate-700">
                        {item.description}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 3: CTGDPT 2018 & PPCT Tin học */}
      {subTab === 'curriculum' && (
        <section className="mt-6 space-y-6">
          {/* 5 Informatics Competencies */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Năm thành phần năng lực đặc thù môn Tin học THPT (TT 32/2018/TT-BGDĐT)
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="w-[72px] py-2.5 pr-3">Mã</th>
                    <th className="w-[210px] py-2.5 pr-4">Thành phần năng lực</th>
                    <th className="py-2.5">Yêu cầu chung &amp; định hướng ICT / CS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {INFORMATICS_COMPETENCIES.map((comp) => (
                    <tr key={comp.code}>
                      <td className="py-3 pr-3 align-top font-mono text-xs font-semibold text-[#0F5C4D]">
                        {comp.code}
                      </td>
                      <td className="py-3 pr-4 align-top text-xs font-semibold text-slate-900">
                        {comp.name}
                      </td>
                      <td className="space-y-1 py-3 align-top text-xs leading-relaxed text-slate-700">
                        <p>{comp.thptGeneral}</p>
                        {comp.ictNote && (
                          <p className="text-slate-600">
                            <span className="font-semibold text-slate-800">ICT:</span> {comp.ictNote}
                          </p>
                        )}
                        {comp.csNote && (
                          <p className="text-slate-600">
                            <span className="font-semibold text-slate-800">CS:</span> {comp.csNote}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cognitive verbs */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Động từ mô tả mức độ đáp ứng yêu cầu cần đạt
            </h2>
            <div className="mt-3 divide-y divide-slate-100">
              {COGNITIVE_VERBS.map((row) => (
                <div
                  key={row.level}
                  className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[110px_1fr] sm:items-start"
                >
                  <span className="text-xs font-semibold text-[#0F5C4D]">{row.level}</span>
                  <p className="text-xs leading-relaxed text-slate-700">{row.verbs}</p>
                </div>
              ))}
            </div>
          </div>

          {/* PPCT Table */}
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Phân phối chương trình tham chiếu gắn mã NLS
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Chọn bài học để nạp nhanh định hướng, số tiết, mã NLS và nội dung mẫu vào khung
                  soạn giáo án.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'Lớp 10', 'Lớp 11', 'Lớp 12'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeFilter(g)}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      gradeFilter === g
                        ? 'bg-[#0F5C4D] text-white'
                        : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {g === 'all' ? 'Tất cả' : g}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={lessonQuery}
                onChange={(e) => setLessonQuery(e.target.value)}
                placeholder="Tìm bài học, chủ đề hoặc mã NLS..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="w-[100px] px-4 py-3">Khối / Bộ sách</th>
                    <th className="w-[230px] px-4 py-3">Bài học &amp; chủ đề</th>
                    <th className="w-[100px] px-4 py-3">Thời lượng</th>
                    <th className="w-[170px] px-4 py-3">Mã NLS gợi ý</th>
                    <th className="w-[155px] px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredLessons.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                        Không có bài học nào khớp với bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    filteredLessons.map((lesson) => (
                      <tr key={lesson.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 align-top text-xs">
                          <div className="font-semibold text-slate-900">{lesson.grade}</div>
                          <div className="mt-0.5 text-slate-500">{lesson.bookSeries}</div>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <div className="text-sm font-semibold text-slate-900">
                            {lesson.lessonNumber}. {lesson.title}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {lesson.topic}
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            {ORIENTATION_INFO[lesson.orientation].shortLabel}
                          </div>
                          {lesson.nlsNote && (
                            <p className="mt-1.5 rounded border border-amber-200 bg-amber-50/70 px-2 py-1 text-[11px] leading-snug text-amber-900">
                              {lesson.nlsNote}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top text-xs tabular-nums text-slate-700">
                          {lesson.periodsText}
                        </td>
                        <td className="px-4 py-3 align-top font-mono text-[11px] leading-relaxed text-[#0F5C4D]">
                          {lesson.suggestedNlsCodes.join(', ')}
                        </td>
                        <td className="px-4 py-3 text-right align-top">
                          <button
                            type="button"
                            onClick={() => onUseLessonInStudio(lesson)}
                            className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-[#0F5C4D] hover:text-[#0F5C4D]"
                          >
                            <span>Dùng soạn</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Tab 4: Custom Teacher Reference Notes */}
      {subTab === 'notes' && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
          <form
            onSubmit={handleAddNote}
            className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-5"
          >
            <div>
              <h2 className="text-base font-semibold text-slate-900">Thêm ghi chú đối chiếu riêng</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Các ghi chú lưu cục bộ trên máy này và sẽ được gửi kèm khi tạo giáo án để bám sát
                kế hoạch tổ chuyên môn hoặc tài liệu tập huấn mới của sở/trường.
              </p>
            </div>

            <div>
              <label htmlFor="ref-title" className="mb-1 block text-xs font-medium text-slate-700">
                Tiêu đề ghi chú
              </label>
              <input
                id="ref-title"
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Vd: Hướng dẫn kiểm tra đánh giá của Sở GD&ĐT"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15"
              />
            </div>

            <div>
              <label htmlFor="ref-source" className="mb-1 block text-xs font-medium text-slate-700">
                Nguồn / số hiệu (tùy chọn)
              </label>
              <input
                id="ref-source"
                type="text"
                value={noteSourceRef}
                onChange={(e) => setNoteSourceRef(e.target.value)}
                placeholder="Vd: Kế hoạch tổ Tin học 2026–2027"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15"
              />
            </div>

            <div>
              <label htmlFor="ref-content" className="mb-1 block text-xs font-medium text-slate-700">
                Nội dung tham khảo
              </label>
              <textarea
                id="ref-content"
                rows={5}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Dán các yêu cầu chuyên môn, quy định trình bày hoặc lưu ý tích hợp NLS/AI riêng của trường..."
                className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15"
              />
            </div>

            <button
              type="submit"
              disabled={!noteTitle.trim() || !noteContent.trim()}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0F5C4D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A463A] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Lưu ghi chú đối chiếu</span>
            </button>
          </form>

          <div>
            {customNotes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <p className="text-sm font-semibold text-slate-900">Chưa có ghi chú riêng nào</p>
                <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
                  Thêm quy định nội bộ của tổ chuyên môn hoặc tài liệu mới cập nhật ở biểu mẫu bên
                  trái để đối chiếu tự động khi soạn kế hoạch bài dạy.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {customNotes.map((note) => (
                  <article key={note.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-900">{note.title}</h3>
                        <p className="mt-0.5 text-xs text-slate-500">{note.sourceRef}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(note.id)}
                        className="cursor-pointer rounded p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label={`Xóa ghi chú ${note.title}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                      {note.content}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
