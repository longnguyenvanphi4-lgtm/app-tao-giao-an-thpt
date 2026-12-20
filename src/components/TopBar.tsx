import { Download } from 'lucide-react';

export type ActiveTab = 'studio' | 'reference' | 'library' | 'guide';

interface TopBarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  hasPlan: boolean;
  savedCount: number;
  onExportWord: () => void;
  onLoadQuickSample: () => void;
}

export function TopBar({
  activeTab,
  onChangeTab,
  hasPlan,
  savedCount,
  onExportWord,
  onLoadQuickSample,
}: TopBarProps) {
  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'studio', label: 'Soạn giáo án' },
    { id: 'reference', label: 'Kho văn bản' },
    { id: 'library', label: savedCount > 0 ? `Thư viện (${savedCount})` : 'Thư viện' },
    { id: 'guide', label: 'Hướng dẫn' },
  ];

  return (
    <header className="no-print sticky top-0 z-30 h-16 w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-8 px-5 lg:px-8">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => onChangeTab('studio')}
          className="whitespace-nowrap shrink-0 cursor-pointer font-document text-xl font-bold tracking-tight text-[#0F172A] transition-colors hover:text-[#0F5C4D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C4D]"
        >
          Sổ Giáo Án
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="flex items-center gap-6 overflow-x-auto" aria-label="Điều hướng chính">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`relative whitespace-nowrap shrink-0 cursor-pointer py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C4D] ${
                  isActive ? 'text-[#0F5C4D]' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#0F5C4D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center">
          {hasPlan ? (
            <button
              type="button"
              onClick={onExportWord}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0F5C4D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A463A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Xuất file Word</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onLoadQuickSample}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-[#0F5C4D] hover:text-[#0F5C4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
            >
              <span>Thử bài mẫu</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
