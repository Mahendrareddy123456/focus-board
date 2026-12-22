import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { FocusNotes } from './components/FocusNotes';
import { StatCard } from './components/StatCard';
import { FilterTabs } from './components/FilterTabs';
import { TaskList } from './components/TaskList';
import { TaskForm } from './components/TaskForm';
import { DeleteModal } from './components/DeleteModal';
import { MobileNav } from './components/MobileNav';
import { MyTasksView } from './components/MyTasksView';
import { CalendarView } from './components/CalendarView';
import { SettingsView } from './components/SettingsView';
import { useTasks } from './hooks/useTasks';
import { useSettings } from './hooks/useSettings';
import { Plus, Check } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [scrolledSection, setScrolledSection] = useState('Overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [formDefaults, setFormDefaults] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);
  const myTasksSectionRef = useRef(null);

  // Scroll-spy: highlight "My tasks" in menu when scrolled down to the My tasks section on Overview
  useEffect(() => {
    if (activeTab !== 'Overview') {
      setScrolledSection('Overview');
      return;
    }

    const updateActiveSection = () => {
      const el = myTasksSectionRef.current;
      if (!el) return;

      if (window.scrollY <= 80) {
        setScrolledSection('Overview');
        return;
      }

      const rect = el.getBoundingClientRect();
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      const inTasksView = rect.top <= window.innerHeight * 0.68 || nearBottom;

      setScrolledSection(inTasksView ? 'My tasks' : 'Overview');
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [activeTab]);

  const handleSelectTab = (tab) => {
    if (tab === 'Overview' && activeTab === 'Overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setScrolledSection('Overview');
      return;
    }
    setActiveTab(tab);
    setScrolledSection('Overview');
    window.scrollTo({ top: 0 });
  };

  const highlightedTab = activeTab === 'Overview' ? scrolledSection : activeTab;

  const { settings, updateSettings, resetSettings } = useSettings();

  const {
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
    resetFilters,
    addTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    resetToSampleData,
    clearAllTasks,
    importTasks
  } = useTasks();

  const triggerToast = (msg) => {
    if (!settings.showNotifications) return;
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3200);
  };

  const handleOpenCreateForm = (overrides = null) => {
    setTaskToEdit(null);
    setFormDefaults({
      status: settings.defaultStatus,
      priority: settings.defaultPriority,
      category: settings.defaultCategory,
      ...(overrides || {})
    });
    setIsTaskFormOpen(true);
  };

  const handleOpenEditForm = (task) => {
    setTaskToEdit(task);
    setFormDefaults(null);
    setIsTaskFormOpen(true);
  };

  const handleSaveTask = (taskData) => {
    if (taskToEdit) {
      updateTask(taskToEdit.id, taskData);
      triggerToast(`Task "${taskData.title}" updated successfully.`);
    } else {
      addTask(taskData);
      triggerToast(`Task "${taskData.title}" created successfully.`);
    }
  };

  const handleRequestDelete = (task) => {
    if (settings.confirmBeforeDelete) {
      setTaskToDelete(task);
    } else {
      deleteTask(task.id);
      triggerToast(`Task "${task.title}" removed.`);
    }
  };

  const handleConfirmDelete = (id) => {
    const title = taskToDelete?.title;
    deleteTask(id);
    triggerToast(`Task "${title}" removed.`);
    setTaskToDelete(null);
  };

  const handleStatusChange = (id, newStatus) => {
    updateTaskStatus(id, newStatus);
    triggerToast(`Status updated to "${newStatus}".`);
  };

  const handleResetSample = () => {
    resetToSampleData();
    resetFilters();
    triggerToast('Reset to initial sample tasks.');
  };

  const handleClearAllTasks = () => {
    clearAllTasks();
    resetFilters();
    triggerToast('All tasks cleared.');
  };

  const handleExportTasks = () => {
    try {
      const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'focusboard-tasks.json';
      a.click();
      URL.revokeObjectURL(url);
      triggerToast(`Exported ${tasks.length} tasks as JSON.`);
    } catch {
      triggerToast('Failed to export tasks.');
    }
  };

  const isAnyOverlayOpen = isMobileMenuOpen || isTaskFormOpen || Boolean(taskToDelete);

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#F8FAFC] flex text-slate-800 overflow-x-clip">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed safe-fab-bottom lg:bottom-8 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs sm:text-sm"
        >
          <div className="w-5 h-5 shrink-0 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
          <span className="font-medium break-words">{toastMessage}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={highlightedTab}
        setActiveTab={handleSelectTab}
        isOpen={isMobileMenuOpen}
        setIsOpen={setIsMobileMenuOpen}
        settings={settings}
        stats={stats}
      />

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 w-full pb-28 lg:pb-12">
        <Header
          activeTab={highlightedTab}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onResetSampleData={handleResetSample}
          onOpenSettings={() => handleSelectTab('Settings')}
          settings={settings}
        />

        <main className="flex-1 px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8 max-w-7xl w-full mx-auto space-y-6 sm:space-y-8 min-w-0">
          {activeTab === 'Overview' && (
            <>
              {/* Hero Welcome Header */}
              <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
                <div className="min-w-0">
                  <h1 className="text-2xl sm:text-3xl lg:text-[2rem] font-extrabold text-slate-900 tracking-tight leading-tight">
                    Your work, in focus.
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    Plan your day, stay organized, and clear tasks that matter most.
                  </p>
                </div>

                <button
                  onClick={() => handleOpenCreateForm()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] shadow-md shadow-indigo-200 hover:shadow-indigo-300 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 shrink-0"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>New task</span>
                </button>
              </section>

              {/* Focus Notes 3-Slide Carousel */}
              {settings.showFocusNotes && <FocusNotes />}

              {/* Overview Statistics Cards */}
              <section aria-labelledby="overview-heading" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="overview-heading" className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Overview
                  </h2>
                  <span className="text-[11px] sm:text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                    {stats.completionPercentage}% Completion rate
                  </span>
                </div>

                <div className="grid grid-cols-2 max-[340px]:grid-cols-1 lg:grid-cols-4 gap-3 sm:gap-4">
                  <StatCard
                    title="Total tasks"
                    value={stats.total}
                    subtext="Across all categories"
                    iconType="total"
                    variant="purple"
                  />
                  <StatCard
                    title="In progress"
                    value={stats.inProgress}
                    subtext="Currently active"
                    iconType="inProgress"
                    variant="sky"
                  />
                  <StatCard
                    title="Completed"
                    value={stats.completed}
                    subtext="Successfully finished"
                    iconType="completed"
                    variant="emerald"
                  />
                  <StatCard
                    title="To do"
                    value={stats.todo}
                    subtext="Ready to begin"
                    iconType="rate"
                    variant="amber"
                  />
                </div>
              </section>

              {/* My Tasks Section */}
              <section
                ref={myTasksSectionRef}
                id="my-tasks-section"
                aria-labelledby="my-tasks-heading"
                className="space-y-4 sm:space-y-5 pt-1 sm:pt-2 scroll-mt-24"
              >
                <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
                  <div className="min-w-0">
                    <h2 id="my-tasks-heading" className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                      My tasks
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Manage, track, and update every aspect of your project tasks.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                      Showing <span className="font-bold text-slate-800">{filteredTasks.length}</span> of {tasks.length} tasks
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('My tasks')}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline whitespace-nowrap"
                    >
                      View all
                    </button>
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
                  onResetFilters={resetFilters}
                />

                <TaskList
                  tasks={filteredTasks}
                  onEdit={handleOpenEditForm}
                  onDelete={handleRequestDelete}
                  onStatusChange={handleStatusChange}
                  onAddNew={() => handleOpenCreateForm()}
                />
              </section>
            </>
          )}

          {activeTab === 'My tasks' && (
            <MyTasksView
              tasks={tasks}
              filteredTasks={filteredTasks}
              stats={stats}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedStatus={selectedStatus}
              setSelectedStatus={setSelectedStatus}
              selectedPriority={selectedPriority}
              setSelectedPriority={setSelectedPriority}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              onResetFilters={resetFilters}
              onEdit={handleOpenEditForm}
              onDelete={handleRequestDelete}
              onStatusChange={handleStatusChange}
              onAddNew={handleOpenCreateForm}
            />
          )}

          {activeTab === 'Calendar' && (
            <CalendarView
              tasks={tasks}
              onEdit={handleOpenEditForm}
              onDelete={handleRequestDelete}
              onStatusChange={handleStatusChange}
              onAddNew={handleOpenCreateForm}
            />
          )}

          {activeTab === 'Settings' && (
            <SettingsView
              settings={settings}
              updateSettings={updateSettings}
              resetSettings={resetSettings}
              tasks={tasks}
              onExportTasks={handleExportTasks}
              onImportTasks={importTasks}
              onResetSampleData={handleResetSample}
              onClearAllTasks={handleClearAllTasks}
              onNotify={triggerToast}
            />
          )}
        </main>
      </div>

      {/* Floating Add Task Button for Mobile & Tablet */}
      {!isAnyOverlayOpen && activeTab !== 'Settings' && (
        <button
          onClick={() => handleOpenCreateForm()}
          className="lg:hidden fixed right-4 sm:right-6 safe-fab-bottom z-30 w-14 h-14 rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-300/80 flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-all focus:outline-none focus:ring-4 focus:ring-indigo-300"
          aria-label="Add new task"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      )}

      {/* Mobile & Tablet Bottom Navigation */}
      <MobileNav activeTab={highlightedTab} setActiveTab={handleSelectTab} />

      {/* Create / Edit Task Modal */}
      <TaskForm
        isOpen={isTaskFormOpen}
        onClose={() => setIsTaskFormOpen(false)}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
        defaultValues={formDefaults}
      />

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
        task={taskToDelete}
      />
    </div>
  );
}
