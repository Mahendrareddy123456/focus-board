import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  Check,
  Edit3,
  Trash2,
  AlertCircle
} from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKey(key) {
  if (!key) return null;
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function CalendarView({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onAddNew
}) {
  const todayKey = useMemo(() => toDateKey(new Date()), []);

  // Initialize calendar to current month, or month of first task if helpful
  const initialDate = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  // Group tasks by dueDate
  const tasksByDate = useMemo(() => {
    const map = {};
    for (const task of tasks) {
      if (!task.dueDate) continue;
      if (!map[task.dueDate]) map[task.dueDate] = [];
      map[task.dueDate].push(task);
    }
    return map;
  }, [tasks]);

  // Build 42-cell (6-week) calendar grid
  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];

    // Trailing days from previous month
    for (let i = startWeekday - 1; i >= 0; i--) {
      const date = new Date(viewYear, viewMonth - 1, daysInPrevMonth - i);
      cells.push({ date, key: toDateKey(date), inCurrentMonth: false });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      cells.push({ date, key: toDateKey(date), inCurrentMonth: true });
    }

    // Leading days from next month to fill complete rows (35 or 42 cells)
    const targetCells = cells.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (cells.length < targetCells) {
      const date = new Date(viewYear, viewMonth + 1, nextDay++);
      cells.push({ date, key: toDateKey(date), inCurrentMonth: false });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const monthLabel = useMemo(
    () => new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [viewYear, viewMonth]
  );

  const selectedDayTasks = tasksByDate[selectedDateKey] || [];

  const selectedDateFormatted = useMemo(() => {
    const d = parseDateKey(selectedDateKey);
    if (!d) return selectedDateKey;
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }, [selectedDateKey]);

  const upcomingTasks = useMemo(() => {
    return [...tasks]
      .filter((t) => t.dueDate && t.status !== 'Completed')
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 6);
  }, [tasks]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(toDateKey(now));
  };

  const getDotColor = (priority, isCompleted) => {
    if (isCompleted) return 'bg-emerald-400';
    if (priority === 'High') return 'bg-amber-500';
    if (priority === 'Medium') return 'bg-indigo-600';
    return 'bg-sky-500';
  };

  const getChipClass = (priority, isCompleted) => {
    if (isCompleted) return 'bg-emerald-50 text-emerald-700 line-through opacity-75';
    if (priority === 'High') return 'bg-amber-50 text-amber-800 border border-amber-200/70';
    if (priority === 'Medium') return 'bg-indigo-50 text-indigo-700 border border-indigo-200/70';
    return 'bg-sky-50 text-sky-700 border border-sky-200/70';
  };

  const monthTaskCount = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return tasks.filter((t) => (t.dueDate || '').startsWith(prefix)).length;
  }, [tasks, viewYear, viewMonth]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Visualize task deadlines and schedule new tasks by date.
          </p>
        </div>

        <button
          onClick={() => onAddNew({ dueDate: selectedDateKey })}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] shadow-md shadow-indigo-200 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add for selected day</span>
        </button>
      </section>

      {/* Main Responsive Grid: Calendar + Day Agenda */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Monthly Calendar Card */}
        <section
          aria-label="Monthly task calendar"
          className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden min-w-0"
        >
          {/* Calendar Toolbar */}
          <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight truncate">
                {monthLabel}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 whitespace-nowrap tabular-nums">
                {monthTaskCount} {monthTaskCount === 1 ? 'task' : 'tasks'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={goToday}
                className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-700 bg-slate-50 hover:bg-indigo-50 border border-slate-200/80 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Today
              </button>
              <button
                type="button"
                onClick={goPrevMonth}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70">
            {WEEKDAYS.map((day, idx) => (
              <div
                key={day}
                className="py-2.5 text-center text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400"
              >
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{WEEKDAYS_SHORT[idx]}</span>
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7">
            {calendarDays.map((cell) => {
              const dayTasks = tasksByDate[cell.key] || [];
              const isToday = cell.key === todayKey;
              const isSelected = cell.key === selectedDateKey;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => {
                    setSelectedDateKey(cell.key);
                    if (!cell.inCurrentMonth) {
                      setViewYear(cell.date.getFullYear());
                      setViewMonth(cell.date.getMonth());
                    }
                  }}
                  aria-label={`${cell.date.toDateString()}, ${dayTasks.length} tasks`}
                  aria-pressed={isSelected}
                  className={`min-h-[54px] sm:min-h-[88px] lg:min-h-[96px] p-1.5 sm:p-2 border-b border-r border-slate-100 flex flex-col items-center sm:items-stretch text-left transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 min-w-0 ${
                    isSelected
                      ? 'bg-indigo-50/70 ring-2 ring-inset ring-indigo-500/60'
                      : cell.inCurrentMonth
                      ? 'bg-white hover:bg-slate-50'
                      : 'bg-slate-50/50 text-slate-400 hover:bg-slate-100/70'
                  }`}
                >
                  <span
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                      isToday
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : isSelected
                        ? 'text-indigo-700'
                        : cell.inCurrentMonth
                        ? 'text-slate-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {cell.date.getDate()}
                  </span>

                  {/* Desktop/Tablet task chips */}
                  {dayTasks.length > 0 && (
                    <div className="hidden sm:flex flex-col gap-1 mt-1.5 w-full min-w-0">
                      {dayTasks.slice(0, 2).map((t) => (
                        <span
                          key={t.id}
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded truncate block ${getChipClass(
                            t.priority,
                            t.status === 'Completed'
                          )}`}
                        >
                          {t.title}
                        </span>
                      ))}
                      {dayTasks.length > 2 && (
                        <span className="text-[10px] font-bold text-indigo-600 px-1">
                          +{dayTasks.length - 2} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Mobile priority dots */}
                  {dayTasks.length > 0 && (
                    <div className="flex sm:hidden items-center justify-center gap-1 mt-1.5 flex-wrap max-w-full">
                      {dayTasks.slice(0, 3).map((t) => (
                        <span
                          key={t.id}
                          className={`w-1.5 h-1.5 rounded-full ${getDotColor(
                            t.priority,
                            t.status === 'Completed'
                          )}`}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Priority Legend */}
          <div className="px-4 sm:px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex flex-wrap items-center gap-3 sm:gap-5 text-[11px] font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> High priority
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-600" /> Medium priority
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500" /> Low priority
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Completed
            </span>
          </div>
        </section>

        {/* Right Side Agenda & Upcoming */}
        <div className="xl:col-span-4 space-y-5 min-w-0">
          {/* Selected Day Tasks */}
          <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block">
                  Selected date
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 leading-snug">
                  {selectedDateFormatted}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onAddNew({ dueDate: selectedDateKey })}
                className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Add task on selected date"
                title="Add task on this date"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-6 text-center space-y-2">
                <CalendarIcon className="w-6 h-6 text-slate-300 mx-auto" />
                <p className="text-xs font-medium text-slate-500">No tasks due on this day.</p>
                <button
                  type="button"
                  onClick={() => onAddNew({ dueDate: selectedDateKey })}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                >
                  Schedule a task
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedDayTasks.map((task) => {
                  const isDone = task.status === 'Completed';
                  return (
                    <div
                      key={task.id}
                      className="rounded-xl p-3 border border-slate-200/80 hover:border-indigo-200 transition-all bg-slate-50/40 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onStatusChange(task.id, isDone ? 'To do' : 'Completed')}
                          className="flex items-start gap-2 text-left flex-1 min-w-0"
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 shrink-0 rounded-full flex items-center justify-center border ${
                              isDone
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                          <span className={`text-sm font-bold leading-snug break-words ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                            {task.title}
                          </span>
                        </button>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEdit(task)}
                            className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                            aria-label={`Edit task ${task.title}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(task)}
                            className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            aria-label={`Delete task ${task.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-white border border-slate-200/80 font-medium text-slate-600">
                          {task.category}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white border border-slate-200/80 font-semibold text-slate-600">
                          {task.priority}
                        </span>
                        <span className="ml-auto text-slate-400 font-medium">{task.status}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Upcoming Deadlines */}
          <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-3.5">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Upcoming deadlines</h3>
            </div>

            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">All caught up! No pending deadlines.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcomingTasks.map((task) => {
                  const isOverdue = task.dueDate < todayKey;
                  const parsed = parseDateKey(task.dueDate);
                  return (
                    <li key={task.id} className="py-2.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (parsed) {
                            setViewYear(parsed.getFullYear());
                            setViewMonth(parsed.getMonth());
                            setSelectedDateKey(task.dueDate);
                          }
                        }}
                        className="w-full flex items-center justify-between gap-3 text-left group focus:outline-none"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${getDotColor(task.priority, false)}`} />
                          <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-indigo-700 truncate">
                            {task.title}
                          </span>
                        </div>
                        <span className={`shrink-0 text-[11px] font-semibold inline-flex items-center gap-1 ${isOverdue ? 'text-rose-600' : 'text-slate-400'}`}>
                          {isOverdue && <AlertCircle className="w-3 h-3" />}
                          {parsed
                            ? parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                            : task.dueDate}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
