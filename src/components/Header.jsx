import React from 'react';
import { Menu, Bell, ChevronRight, Sparkles } from 'lucide-react';
import { getInitials } from '../hooks/useSettings';

export function Header({
  activeTab,
  onOpenMobileMenu,
  onResetSampleData,
  onOpenSettings,
  settings
}) {
  const workspaceName = settings?.workspaceName || 'FocusBoard';
  const profileName = settings?.profileName || 'Jordan Doe';
  const profileRole = settings?.profileRole || 'Product Lead';

  return (
    <header className="h-14 sm:h-16 lg:h-20 bg-white/90 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-30 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 min-w-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden w-10 h-10 -ml-1 flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 shrink-0"
          aria-label="Open mobile menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Compact mobile/tablet brand mark */}
        <div className="lg:hidden flex items-center gap-2 shrink-0 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200 shrink-0">
            <div className="grid grid-cols-2 gap-[2px] w-3 h-3">
              <div className="bg-white rounded-[1px]" />
              <div className="bg-white rounded-[1px]" />
              <div className="bg-white rounded-[1px]" />
              <div className="bg-white rounded-[1px]" />
            </div>
          </div>
          <span className="font-bold text-sm sm:text-base tracking-tight text-slate-900 sm:hidden truncate">
            {workspaceName}
          </span>
        </div>

        <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs sm:text-sm text-slate-400 font-medium min-w-0">
          <span className="hover:text-slate-600 transition-colors truncate">Application</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          <span className="text-slate-700 font-semibold truncate">{activeTab}</span>
        </nav>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <button
          onClick={onResetSampleData}
          title="Reset tasks to initial sample dataset"
          aria-label="Reset tasks to initial sample dataset"
          className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/70 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-lg border border-slate-200/80 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
          <span className="hidden sm:inline whitespace-nowrap">Reset Sample</span>
        </button>

        <button
          className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors relative focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="View notifications"
        >
          <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-600 rounded-full ring-2 ring-white" />
        </button>

        <div className="h-6 w-[1px] bg-slate-200 hidden sm:block" />

        <button
          type="button"
          onClick={onOpenSettings}
          title="Open profile & workspace settings"
          aria-label={`Open settings for ${profileName}`}
          className="flex items-center gap-2.5 pl-0.5 sm:pl-1 rounded-xl hover:bg-slate-50 py-1 pr-1 md:pr-2 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white flex items-center justify-center font-bold text-xs sm:text-sm shadow-sm ring-2 ring-indigo-100 shrink-0">
            {getInitials(profileName)}
          </div>
          <div className="hidden md:block text-left">
            <span className="block text-xs font-semibold text-slate-800 leading-tight whitespace-nowrap max-w-[140px] truncate">{profileName}</span>
            <span className="block text-[11px] text-slate-400 whitespace-nowrap max-w-[140px] truncate">{profileRole}</span>
          </div>
        </button>
      </div>
    </header>
  );
}
