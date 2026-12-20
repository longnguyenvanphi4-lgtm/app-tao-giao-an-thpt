import { useMemo, useState } from 'react';
import {
  Cloud,
  CloudUpload,
  Download,
  FolderOpen,
  HardDrive,
  Loader2,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { ORIENTATION_INFO, TEMPLATE_INFO, type SavedLessonPlanRecord } from '../types/lessonPlan.ts';

interface LibraryPanelProps {
  records: SavedLessonPlanRecord[];
  onOpen: (record: SavedLessonPlanRecord) => void;
  onDelete: (id: string) => void;
  onExportWord: (record: SavedLessonPlanRecord) => void;
  onCreateNew: () => void;
  isSignedIn?: boolean;
  isVerified?: boolean;
  cloudCount?: number;
  isSyncing?: boolean;
  onSyncToCloud?: () => void;
  onOpenAccount?: () => void;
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
  isSignedIn = false,
  isVerified = false,
  cloudCount = 0,
  isSyncing = false,
  onSyncToCloud,
  onOpenAccount,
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
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#332C25] bg-[#1C1916] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F07C41]">
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isSignedIn && isVerified
                ? 'Đã bật đồng bộ đám mây & lưu cục bộ'
                : 'Lưu trữ cục bộ trên thiết bị này'}
            </span>
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F5EFE8] sm:text-3xl">
            Thư viện giáo án đã lưu
          </h1>
          <p className="mt-1 text-sm text-[#B8AFA5]">
            Mở lại để chỉnh sửa, xuất Word/PDF A4 hoặc đồng bộ an toàn sang tài khoản cá nhân.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex cursor-pointer items-center gap-1.5 self-start whitespace-nowrap shrink-0 rounded-xl bg-[#F07C41] px-4 py-2.5 text-sm font-semibold text-[#141210] transition-colors hover:bg-[#DE6B32] sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Soạn bài mới</span>
        </button>
      </div>

      {/* Account / Cloud Sync Strip */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#2E2720] bg-[#181512] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs text-[#C7BEB3] sm:items-center">
          {isSignedIn && isVerified ? (
            <Cloud className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400 sm:mt-0" aria-hidden="true" />
          ) : isSignedIn ? (
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400 sm:mt-0" aria-hidden="true" />
          ) : (
            <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-[#9E9489] sm:mt-0" aria-hidden="true" />
          )}

          <span>
            {isSignedIn && isVerified ? (
              <>
                Đang đồng bộ với tài khoản của bạn ·{' '}
                <strong className="font-semibold text-[#F5EFE8] tabular-nums">{records.length}</strong>{' '}
                trên máy ·{' '}
                <strong className="font-semibold text-emerald-300 tabular-nums">{cloudCount}</strong>{' '}
                trên đám mây.
              </>
            ) : isSignedIn ? (
              <>
                Email chưa xác minh — giáo án hiện tạm lưu trên thiết bị. Xác minh email để bật
                sao lưu và đồng bộ đám mây.
              </>
            ) : (
              <>
                Bạn đang dùng chế độ không cần đăng nhập. Đăng nhập Google hoặc Email để sao lưu,
                liên kết tài khoản và truy cập từ nhiều máy.
              </>
            )}
          </span>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isSignedIn && isVerified && onSyncToCloud && (
            <button
              type="button"
              onClick={onSyncToCloud}
              disabled={isSyncing}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20 disabled:opacity-50"
            >
              {isSyncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}</span>
            </button>
          )}
          {onOpenAccount && (
            <button
              type="button"
              onClick={onOpenAccount}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#332C25] bg-[#1C1916] px-3 py-1.5 text-xs font-medium text-[#F5EFE8] transition hover:border-[#F07C41]/60 hover:text-[#F07C41]"
            >
              <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSignedIn ? 'Quản lý tài khoản' : 'Đăng nhập / Liên kết'}</span>
            </button>
          )}
        </div>
      </div>

      {records.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-[#3A322A] bg-[#1C1916] px-6 py-16 text-center">
          <FolderOpen className="mx-auto h-10 w-10 text-[#7F766D]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-[#F5EFE8]">Chưa có giáo án nào được lưu</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#B8AFA5]">
            Khi bạn tạo một kế hoạch dạy học từ sách giáo khoa, bản nháp sẽ tự động lưu tại đây để mở
            lại, chỉnh sửa hoặc xuất file Word bất kỳ lúc nào.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-6 cursor-pointer rounded-xl bg-[#F07C41] px-5 py-2.5 text-sm font-semibold text-[#141210] transition-colors hover:bg-[#DE6B32]"
          >
            Bắt đầu soạn giáo án đầu tiên
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8277]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo tên bài, môn, khối lớp..."
                className="w-full rounded-xl border border-[#332C25] bg-[#1C1916] py-2 pl-9 pr-3 text-sm text-[#F5EFE8] placeholder:text-[#786F66] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
              />
            </div>

            {subjects.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setSubjectFilter('all')}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    subjectFilter === 'all'
                      ? 'bg-[#F07C41] text-[#141210]'
                      : 'border border-[#332C25] bg-[#1C1916] text-[#C7BEB3] hover:text-[#F5EFE8]'
                  }`}
                >
                  Tất cả ({records.length})
                </button>
                {subjects.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubjectFilter(sub)}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      subjectFilter === sub
                        ? 'bg-[#F07C41] text-[#141210]'
                        : 'border border-[#332C25] bg-[#1C1916] text-[#C7BEB3] hover:text-[#F5EFE8]'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <p className="mt-10 text-center text-sm text-[#9E9489]">
              Không tìm thấy giáo án nào khớp với bộ lọc hiện tại.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-[#2B251F] overflow-hidden rounded-2xl border border-[#332C25] bg-[#1C1916]">
              {filtered.map((rec) => {
                const { plan } = rec;
                return (
                  <article
                    key={rec.id}
                    className="flex flex-col gap-4 p-5 transition-colors hover:bg-[#231F1B] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onOpen(rec)}
                        className="cursor-pointer text-left text-base font-semibold text-[#F5EFE8] transition-colors hover:text-[#F07C41]"
                      >
                        {plan.lessonTitle}
                      </button>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9E9489]">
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
                        <p className="mt-1.5 line-clamp-1 text-sm text-[#B8AFA5]">
                          {rec.sourceExcerpt}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpen(rec)}
                        className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-[#3A322A] bg-[#24201C] px-3.5 py-2 text-xs font-medium text-[#F5EFE8] transition-colors hover:border-[#F07C41]/60 hover:text-[#F07C41]"
                      >
                        Mở xem
                      </button>
                      <button
                        type="button"
                        onClick={() => onExportWord(rec)}
                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#332C25] bg-[#181512] px-3 py-2 text-xs font-medium text-[#C7BEB3] transition-colors hover:border-[#4A4036] hover:text-[#F5EFE8]"
                        title="Xuất file Word"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Word</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(rec.id)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-transparent p-2 text-[#8C8277] transition-colors hover:bg-rose-500/10 hover:text-rose-300"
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
