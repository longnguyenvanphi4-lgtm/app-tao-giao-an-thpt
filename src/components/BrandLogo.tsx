import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  subtitle?: string;
}

export function BrandLogo({ compact = false, subtitle }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F07C41] shadow-sm shadow-[#F07C41]/25"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#141210]" fill="none">
          <path
            d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 17 20H7a2.5 2.5 0 0 1-2.5-2.5v-11Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M8.5 9.5 11 12l-2.5 2.5M12.5 14.5h3"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-[15px] font-bold tracking-tight text-[#F5EFE8] whitespace-nowrap">
            Sổ Giáo Án
          </div>
          {subtitle && (
            <div className="text-[11px] font-medium text-[#9C9286] whitespace-nowrap">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
