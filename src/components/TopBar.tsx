import React from 'react';
import {
  BookCopy,
  BookOpen,
  FileText,
  FolderOpen,
  Library,
  Plus,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { BrandLogo } from './BrandLogo.tsx';

export type AppTab = 'studio' | 'ready' | 'warehouse' | 'reference' | 'library' | 'guide';

interface TopBarProps {
  activeTab: AppTab;
  savedCount: number;
  onTabChange: (tab: AppTab) => void;
  onOpenAssistant: () => void;
  onOpenAccount: () => void;
  onCreateNew: () => void;
}

export function TopBar({
  activeTab,
  savedCount,
  onTabChange,
  onOpenAssistant,
  onOpenAccount,
  onCreateNew,
}: TopBarProps) {
  const { user, profile, isVerified } = useAuth();

  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'studio', label: 'Soạn giáo án', icon: FileText },
    { id: 'ready', label: 'Giáo án sẵn', icon: BookCopy },
    { id: 'warehouse', label: 'Kho SGK', icon: Library },
    { id: 'reference', label: 'Thông tư & NL', icon: BookOpen },
    { id: 'library', label: 'Đã lưu', icon: FolderOpen, badge: savedCount },
  ];

  const shortUserName =
    profile?.displayName?.split(' ').slice(-1)[0] ||
    user?.displayName?.split(' ').slice(-1)[0] ||
    user?.email?.split('@')[0] ||
    'Cá nhân';

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#2B251F] bg-[#141210]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('studio')}
          className="cursor-pointer shrink-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F07C41]"
          aria-label="Trang chủ Sổ Giáo Án"
        >
          <BrandLogo subtitle="Tin học THPT" />
        </button>

        {/* Center Navigation */}
        <nav
          className="hidden items-center gap-0.5 rounded-2xl border border-[#2B251F] bg-[#1C1916] p-1 lg:flex"
          aria-label="Điều hướng chính"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[#2A241E] text-[#F07C41] ring-1 ring-inset ring-[#F07C41]/30'
                    : 'text-[#C7BEB3] hover:bg-[#24201C] hover:text-[#F5EFE8]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`ml-0.5 rounded-md px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums ${
                      active ? 'bg-[#F07C41]/20 text-[#F07C41]' : 'bg-[#332C25] text-[#C7BEB3]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenAssistant}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 py-2 text-[13px] font-medium text-[#C7BEB3] transition-colors hover:bg-[#24201C] hover:text-[#F07C41]"
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Trợ lý AI</span>
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenAccount}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#332C25] bg-[#1C1916] px-3 py-2 text-[13px] font-medium text-[#F5EFE8] transition-colors hover:border-[#4A4036] hover:bg-[#24201C]"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={shortUserName}
                className="h-5 w-5 rounded-full object-cover"
              />
            ) : (
              <UserIcon className="h-4 w-4 text-[#F07C41]" aria-hidden="true" />
            )}
            <span className="max-w-[96px] truncate">{user ? shortUserName : 'Cá nhân'}</span>
            {user && (
              <span
                className={`h-2 w-2 rounded-full ${isVerified ? 'bg-emerald-400' : 'bg-amber-400'}`}
                title={isVerified ? 'Tài khoản đã xác minh' : 'Chưa xác minh email'}
              />
            )}
          </button>

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-[#F07C41] px-3.5 py-2 text-[13px] font-semibold text-[#141210] transition-colors hover:bg-[#DE6B32]"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Tạo mới</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="flex items-center gap-1 overflow-x-auto border-t border-[#2B251F] px-3 py-2 lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                active
                  ? 'bg-[#2A241E] text-[#F07C41]'
                  : 'text-[#C7BEB3] hover:bg-[#24201C] hover:text-[#F5EFE8]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="font-mono text-[10px] opacity-80">{item.badge}</span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenAssistant}
          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#C7BEB3] hover:bg-[#24201C] hover:text-[#F07C41]"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Trợ lý AI</span>
        </button>
      </div>
    </header>
  );
}
