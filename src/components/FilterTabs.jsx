import React from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import { CATEGORIES, PRIORITY_OPTIONS } from '../data/initialTasks';

export function FilterTabs({
  stats,
  searchQuery,
  setSearchQuery,
  selectedStatus,
  setSelectedStatus,
  selectedPriority,
  setSelectedPriority,
  selectedCategory,
  setSelectedCategory,
  onResetFilters
}) {
  const statusTabs = [
    { id: 'All', label: 'All tasks', shortLabel: 'All', count: stats.total },
    { id: 'In progress', label: 'In progress', shortLabel: 'Active', count: stats.inProgress },
    { id: 'Completed', label: 'Completed', shortLabel: 'Done', count: stats.completed },
    { id: 'To do', label: 'To do', shortLabel: 'To do', count: stats.todo }
  ];

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedStatus !== 'All' ||
    selectedPriority !== 'All' ||
    selectedCategory !== 'All';

  return (
    <div className="space-y-3.5 sm:space-y-4 w-full min-w-0">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4 min-w-0">
        {/* Status Tabs */}
        <div
          className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl overflow-x-auto no-scrollbar max-w-full min-w-0"
          role="tablist"
          aria-label="Filter tasks by status"
        >
          {statusTabs.map(tab => {
            const isActive = selectedStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedStatus(tab.id)}
                role="tab"
                aria-selected={isActive}
                className={`flex-1 sm:flex-none shrink-0 flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-2 min-h-[38px] rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  isActive
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-200/70 text-slate-500'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Search & Priority Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="relative flex-1 xl:w-64 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find a task..."
              className="w-full min-h-[42px] pl-9 pr-9 py-2 rounded-xl text-base sm:text-sm bg-white border border-slate-200/90 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
              aria-label="Search tasks by title or description"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 w-7 h-7 flex items-center justify-center rounded-md"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-44 shrink-0">
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              aria-label="Filter by priority"
              className="w-full min-h-[42px] appearance-none pl-3.5 pr-9 py-2 rounded-xl text-base sm:text-sm bg-white border border-slate-200/90 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm cursor-pointer"
            >
              <option value="All">Priority: All</option>
              {PRIORITY_OPTIONS.map(p => (
                <option key={p} value={p}>Priority: {p}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Category Pills Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100 min-w-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0 max-w-full min-w-0">
          <span className="shrink-0 text-slate-400 font-semibold mr-1 text-[10px] sm:text-[11px] uppercase tracking-wider">
            Category:
          </span>
          {CATEGORIES.map(cat => {
            const isCatActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-3 py-1.5 min-h-[34px] rounded-lg font-medium text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  isCatActive
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="self-start sm:self-center shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 min-h-[34px] rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-rose-400"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
