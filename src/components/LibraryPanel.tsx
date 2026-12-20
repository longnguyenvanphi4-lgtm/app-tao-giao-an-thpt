import { useMemo, useState } from 'react';
import { Download, FolderOpen, Search, Trash2 } from 'lucide-react';
import { ORIENTATION_INFO, TEMPLATE_INFO, type SavedLessonPlanRecord } from '../types/lessonPlan.ts';

interface LibraryPanelProps {
  records: SavedLessonPlanRecord[];
  onOpen: (record: SavedLessonPlanRecord) => void;
  onDelete: (id: string) => void;
  onExportWord: (record: SavedLessonPlanRecord) => void;
  onCreateNew: () => void;
}

function formatSavedDate(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function LibraryPanel({
  records,
  onOpen,
  onDelete,
  onExportWord,
  onCreateNew,
}: LibraryPanelProps) {
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');

  const subjects = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => set.add(r.plan.subject));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((rec) => {
      if (subjectFilter !== 'all' && rec.plan.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        rec.plan.lessonTitle.toLowerCase().includes(q) ||
        rec.plan.subject.toLowerCase().includes(q) ||
        rec.plan.grade.toLowerCase().includes(q) ||
        rec.plan.bookSeries.toLowerCase().includes(q) ||
        rec.sourceExcerpt.toLowerCase().includes(q)
      );
    });
  }, [records, query, subjectFilter]);

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10 lg:px-8 lg:py-12">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#0F5C4D]">Lưu trữ trên thiết bị này</p>
          <h1 className="mt-1 font-document text-3xl font-bold tracking-tight text-slate-900">
            Thư viện kế hoạch bài dạy
          </h1>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="cursor-pointer self-start whitespace-nowrap shrink-0 rounded-lg bg-[#0F5C4D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A463A] sm:self-auto"
        >
          Soạn bài mới
        </button>
      </div>

      {records.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <FolderOpen className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Chưa có giáo án nào được lưu</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Khi bạn tạo một kế hoạch dạy học từ sách giáo khoa, bản nháp sẽ tự động lưu tại đây để mở
            lại, chỉnh sửa hoặc xuất file Word bất kỳ lúc nào.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-6 cursor-pointer rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A463A]"
          >
            Bắt đầu soạn giáo án đầu tiên
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo tên bài, môn, khối lớp..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/15"
              />
            </div>

            {subjects.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setSubjectFilter('all')}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    subjectFilter === 'all'
                      ? 'bg-[#0F5C4D] text-white'
                      : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Tất cả ({records.length})
                </button>
                {subjects.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubjectFilter(sub)}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      subjectFilter === sub
                        ? 'bg-[#0F5C4D] text-white'
                        : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <p className="mt-10 text-center text-sm text-slate-500">
              Không tìm thấy giáo án nào khớp với bộ lọc hiện tại.
            </p>
          ) : (
            <div className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {filtered.map((rec) => {
                const { plan } = rec;
                return (
                  <article
                    key={rec.id}
                    className="flex flex-col gap-4 p-5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onOpen(rec)}
                        className="cursor-pointer text-left text-base font-semibold text-slate-900 transition-colors hover:text-[#0F5C4D]"
                      >
                        {plan.lessonTitle}
                      </button>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span>{plan.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span>{plan.grade}</span>
                        {plan.orientation && plan.orientation !== 'common' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{ORIENTATION_INFO[plan.orientation].shortLabel}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{TEMPLATE_INFO[plan.template].shortLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {plan.periods} tiết ({plan.totalMinutes} phút)
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Lưu {formatSavedDate(rec.savedAt)}</span>
                      </div>
                      {rec.sourceExcerpt && (
                        <p className="mt-1.5 line-clamp-1 text-sm text-slate-600">
                          {rec.sourceExcerpt}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpen(rec)}
                        className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-[#0F5C4D] hover:text-[#0F5C4D]"
                      >
                        Mở xem
                      </button>
                      <button
                        type="button"
                        onClick={() => onExportWord(rec)}
                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
                        title="Xuất file Word"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Word</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(rec.id)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-transparent p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label={`Xóa giáo án ${plan.lessonTitle}`}
                        title="Xóa khỏi thư viện"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </main>
  );
}
