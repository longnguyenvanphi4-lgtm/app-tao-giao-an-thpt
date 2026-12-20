import React, { useMemo, useState } from 'react';
import { ArrowRight, BookCopy, Clock, Search, Sparkles } from 'lucide-react';
import { VERIFIED_TEXTBOOK_SAMPLES } from '../data/thptFramework.ts';
import type { TextbookSample } from '../types/lessonPlan.ts';

interface ReadyPlansPanelProps {
  onSelectSample: (sample: TextbookSample) => void;
  onGoToWarehouse: () => void;
}

export function ReadyPlansPanel({ onSelectSample, onGoToWarehouse }: ReadyPlansPanelProps) {
  const [gradeFilter, setGradeFilter] = useState<'all' | 'Lớp 10' | 'Lớp 11' | 'Lớp 12'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_TEXTBOOK_SAMPLES.filter((s) => {
      if (gradeFilter !== 'all' && s.grade !== gradeFilter) return false;
      if (!q) return true;
      return (
        s.label.toLowerCase().includes(q) ||
        s.excerpt.toLowerCase().includes(q) ||
        (s.suggestedNlsCodes || []).some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [gradeFilter, query]);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#332C25] bg-[#1C1916] p-6 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F07C41]">
            <BookCopy className="h-3.5 w-3.5" aria-hidden="true" />
            Thư viện trích đoạn SGK đã kiểm chứng
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F5EFE8]">
            Giáo án mẫu sẵn sàng khởi tạo ({VERIFIED_TEXTBOOK_SAMPLES.length} bài)
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#C7BEB3]">
            Các bài dưới đây đã được đối chiếu nội dung trích từ SGK Kết nối tri thức và gắn sẵn
            mã Năng lực số (NC1) theo Thông tư 02/2025. Chọn 1 bài để nạp ngay vào khung soạn CV
            5512.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToWarehouse}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-[#332C25] bg-[#24201C] px-4 py-2.5 text-xs font-semibold text-[#F5EFE8] transition-colors hover:border-[#F07C41] hover:text-[#F07C41]"
        >
          Mở Kho SGK PDF gốc
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'Tất cả lớp'],
              ['Lớp 10', 'Lớp 10'],
              ['Lớp 11', 'Lớp 11'],
              ['Lớp 12', 'Lớp 12'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setGradeFilter(id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                gradeFilter === id
                  ? 'bg-[#F07C41] text-[#141210]'
                  : 'border border-[#332C25] bg-[#1C1916] text-[#C7BEB3] hover:text-[#F5EFE8]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9C9286]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài học hoặc mã NLS (vd: 3.4.NC1a)..."
            className="w-full rounded-xl border border-[#332C25] bg-[#1C1916] py-2 pr-3 pl-9 text-xs text-[#F5EFE8] placeholder:text-[#9C9286]/70 focus:border-[#F07C41] focus:outline-none"
          />
        </div>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#332C25] bg-[#1C1916] py-12 text-center text-sm text-[#9C9286]">
          Không có bài mẫu nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((sample) => (
            <article
              key={sample.id}
              className="flex h-full flex-col rounded-2xl border border-[#332C25] bg-[#1C1916] p-5 transition-colors hover:border-[#F07C41]/50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-[#F07C41]/15 px-2 py-0.5 text-[11px] font-semibold text-[#F07C41]">
                  {sample.grade}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#9C9286]">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {sample.periods} tiết · {sample.periods * sample.minutesPerPeriod}p
                </span>
              </div>

              <h2 className="mt-3 text-sm font-semibold leading-snug text-[#F5EFE8]">
                {sample.label.replace(/^Tin \d+ KNTT · /, '')}
              </h2>
              <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-[#C7BEB3]">
                {sample.excerpt}
              </p>

              {(sample.suggestedNlsCodes || []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(sample.suggestedNlsCodes || []).slice(0, 4).map((code) => (
                    <span
                      key={code}
                      className="rounded bg-[#24201C] px-1.5 py-0.5 font-mono text-[10px] text-[#C7BEB3]"
                    >
                      {code}
                    </span>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => onSelectSample(sample)}
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#24201C] px-3.5 py-2.5 text-xs font-semibold text-[#F5EFE8] transition-colors hover:bg-[#F07C41] hover:text-[#141210]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Nạp vào khung soạn giáo án
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
