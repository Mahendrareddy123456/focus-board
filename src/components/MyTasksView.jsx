import React, { useState, useMemo } from 'react';
import {
  Plus,
  LayoutList,
  Columns3,
  ArrowUpDown,
  Calendar,
  Edit3,
  Trash2,
  Check,
  ChevronDown
} from 'lucide-react';
import { FilterTabs } from './FilterTabs';
import { TaskList } from './TaskList';
import { STATUS_OPTIONS } from '../data/initialTasks';

const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

export function MyTasksView({
  tasks,
  filteredTasks,
  stats,
  searchQuery,
  setSearchQuery,
  selectedStatus,
  setSelectedStatus,
  selectedPriority,
  setSelectedPriority,
  selectedCategory,
  setSelectedCategory,
  onResetFilters,
  onEdit,
  onDelete,
  onStatusChange,
  onAddNew
}) {
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'board'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'dueDate' | 'priority' | 'title'

  const sortedTasks = useMemo(() => {
    const list = [...filteredTasks];
    switch (sortBy) {
      case 'dueDate':
        return list.sort((a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'));
      case 'priority':
        return list.sort((a, b) => (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0));
      case 'title':
        return list.sort((a, b) => a.title.localeCompare(b.title));
      case 'newest':
      default:
        return list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    }
  }, [filteredTasks, sortBy]);

  const getColumnMeta = (status) => {
    switch (status) {
      case 'To do':
        return {
          dot: 'bg-amber-500',
          badge: 'bg-amber-50 text-amber-700 border-amber-200/80',
          border: 'border-t-amber-400'
        };
      case 'In progress':
        return {
          dot: 'bg-indigo-600',
          badge: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
          border: 'border-t-indigo-500'
        };
      case 'Completed':
      default:
        return {
          dot: 'bg-emerald-500',
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
          border: 'border-t-emerald-500'
        };
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-amber-50 text-amber-700 border-amber-200/80';
      case 'Medium':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200/80';
      case 'Low':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'No date';
    try {
      const [y, m, d] = dateStr.split('-').map(Number);
      return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            My tasks
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Organize, sort, and track your work in list or board view.
          </p>
        </div>

        <button
          onClick={() => onAddNew()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] shadow-md shadow-indigo-200 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New task</span>
        </button>
      </section>

      {/* Progress Strip */}
      <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="font-bold text-slate-800">Workspace progress</span>
            <span className="text-slate-400">
              {stats.completed} of {stats.total} completed
            </span>
          </div>
          <span className="font-extrabold text-indigo-600 tabular-nums">
            {stats.completionPercentage}%
          </span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full transition-all duration-500"
            style={{ width: `${stats.completionPercentage}%` }}
          />
        </div>
      </section>

      {/* Filters + Controls Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-500">
            Showing <span className="font-bold text-slate-800">{sortedTasks.length}</span> of {tasks.length} tasks
          </span>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {/* Sort Select */}
            <div className="relative flex-1 sm:flex-none sm:w-44">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort tasks"
                className="w-full min-h-[38px] appearance-none pl-8 pr-8 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
              >
                <option value="newest">Sort: Newest</option>
                <option value="dueDate">Sort: Due date</option>
                <option value="priority">Sort: Priority</option>
                <option value="title">Sort: Title (A–Z)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* List / Board Switcher */}
            <div
              className="inline-flex items-center p-1 bg-slate-100 rounded-xl shrink-0"
              role="group"
              aria-label="Task view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] rounded-lg text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  viewMode === 'list'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                aria-pressed={viewMode === 'list'}
              >
                <LayoutList className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('board')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] rounded-lg text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  viewMode === 'board'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                aria-pressed={viewMode === 'board'}
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Board</span>
              </button>
            </div>
          </div>
        </div>

        <FilterTabs
          stats={stats}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          selectedPriority={selectedPriority}
          setSelectedPriority={setSelectedPriority}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onResetFilters={onResetFilters}
        />
      </section>

      {/* Content: List or Kanban Board */}
      {viewMode === 'list' ? (
        <TaskList
          tasks={sortedTasks}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          onAddNew={() => onAddNew()}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          {STATUS_OPTIONS.map((status) => {
            const colTasks = sortedTasks.filter((t) => t.status === status);
            const meta = getColumnMeta(status);
            return (
              <div
                key={status}
                className={`bg-slate-50/90 border border-slate-200/80 border-t-4 ${meta.border} rounded-2xl p-3.5 space-y-3 min-w-0`}
              >
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full ${meta.dot} shrink-0`} />
                    <h3 className="text-sm font-bold text-slate-800 truncate">{status}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tabular-nums ${meta.badge}`}>
                      {colTasks.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddNew({ status })}
                    className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label={`Add task to ${status}`}
                    title={`Add task to ${status}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {colTasks.length === 0 ? (
                  <div className="bg-white/70 border border-dashed border-slate-200 rounded-xl p-5 text-center text-xs text-slate-400">
                    No tasks here
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {colTasks.map((task) => {
                      const isDone = task.status === 'Completed';
                      return (
                        <article
                          key={task.id}
                          className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all space-y-2.5 min-w-0"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onStatusChange(task.id, isDone ? 'To do' : 'Completed')}
                              className="flex items-start gap-2 text-left min-w-0 flex-1 focus:outline-none"
                              aria-label={`Toggle completion for ${task.title}`}
                            >
                              <span
                                className={`mt-0.5 w-4 h-4 shrink-0 rounded-full flex items-center justify-center border transition-colors ${
                                  isDone
                                    ? 'bg-emerald-500 border-emerald-500 text-white'
                                    : 'border-slate-300 hover:border-indigo-500'
                                }`}
                              >
                                {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>
                              <span className={`text-sm font-bold leading-snug break-words ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                                {task.title}
                              </span>
                            </button>

                            <div className="flex items-center gap-0.5 shrink-0 -mr-1 -mt-0.5">
                              <button
                                type="button"
                                onClick={() => onEdit(task)}
                                className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                aria-label={`Edit task ${task.title}`}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDelete(task)}
                                className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                aria-label={`Delete task ${task.title}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {task.description && (
                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                              {task.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                            <span className={`px-2 py-0.5 rounded-md font-semibold text-[10px] border ${getPriorityBadge(task.priority)}`}>
                              {task.priority}
                            </span>

                            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                              <Calendar className="w-3 h-3" />
                              <span>{formatDate(task.dueDate)}</span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
