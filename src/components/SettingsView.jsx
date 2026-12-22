import React, { useRef, useState } from 'react';
import {
  User,
  SlidersHorizontal,
  Database,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Check,
  AlertTriangle
} from 'lucide-react';
import { CATEGORIES, STATUS_OPTIONS, PRIORITY_OPTIONS } from '../data/initialTasks';
import { getInitials } from '../hooks/useSettings';

export function SettingsView({
  settings,
  updateSettings,
  resetSettings,
  tasks,
  onExportTasks,
  onImportTasks,
  onResetSampleData,
  onClearAllTasks,
  onNotify
}) {
  const fileInputRef = useRef(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const storageSizeKB = (() => {
    try {
      const t = localStorage.getItem('focusboard_tasks_v1') || '';
      const s = localStorage.getItem('focusboard_settings_v1') || '';
      return ((t.length + s.length) / 1024).toFixed(2);
    } catch {
      return '0.00';
    }
  })();

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          onNotify('Invalid JSON file: expected an array of tasks.');
          return;
        }
        const valid = parsed.every((item) => item && typeof item.title === 'string' && item.title.trim().length > 0);
        if (!valid) {
          onNotify('Invalid task entries found in JSON file.');
          return;
        }
        const normalized = parsed.map((item, idx) => ({
          id: item.id || `TASK-${Date.now()}-${idx}`,
          title: item.title.trim(),
          description: typeof item.description === 'string' ? item.description : '',
          category: typeof item.category === 'string' ? item.category : 'Design',
          status: STATUS_OPTIONS.includes(item.status) ? item.status : 'To do',
          priority: PRIORITY_OPTIONS.includes(item.priority) ? item.priority : 'Medium',
          dueDate: typeof item.dueDate === 'string' ? item.dueDate : new Date().toISOString().split('T')[0],
          createdAt: item.createdAt || new Date().toISOString()
        }));
        onImportTasks(normalized);
        onNotify(`Imported ${normalized.length} tasks successfully.`);
      } catch {
        onNotify('Could not parse JSON file. Please check its format.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const ToggleRow = ({ id, title, description, checked, onChange }) => (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-sm font-semibold text-slate-800 cursor-pointer">
          {title}
        </label>
        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-11 h-6 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
          checked ? 'bg-indigo-600' : 'bg-slate-200'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Header */}
      <section>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Personalize your FocusBoard workspace, task defaults, and local browser data.
        </p>
      </section>

      {/* Profile & Workspace */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Profile & Workspace</h2>
            <p className="text-xs text-slate-500">Shown in the sidebar and top navigation bar.</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white flex items-center justify-center font-extrabold text-lg shadow-md shadow-indigo-200 shrink-0">
            {getInitials(settings.profileName)}
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold text-slate-900 truncate">{settings.profileName || 'Jordan Doe'}</div>
            <div className="text-xs text-slate-500 truncate">{settings.profileRole || 'Product Lead'} · {settings.workspaceName || 'FocusBoard'}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="setting-name" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Display name
            </label>
            <input
              id="setting-name"
              type="text"
              value={settings.profileName}
              onChange={(e) => updateSettings({ profileName: e.target.value })}
              placeholder="Your name"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-base sm:text-sm bg-white border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="setting-role" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Role / Title
            </label>
            <input
              id="setting-role"
              type="text"
              value={settings.profileRole}
              onChange={(e) => updateSettings({ profileRole: e.target.value })}
              placeholder="e.g. Product Lead"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-base sm:text-sm bg-white border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="setting-workspace" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Workspace name
            </label>
            <input
              id="setting-workspace"
              type="text"
              value={settings.workspaceName}
              onChange={(e) => updateSettings({ workspaceName: e.target.value })}
              placeholder="FocusBoard"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-base sm:text-sm bg-white border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
            />
          </div>
        </div>
      </section>

      {/* Task Defaults & Preferences */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100 shrink-0">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Task Defaults & Preferences</h2>
            <p className="text-xs text-slate-500">Pre-fill new tasks and control dashboard behavior.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="setting-status" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Default status
            </label>
            <select
              id="setting-status"
              value={settings.defaultStatus}
              onChange={(e) => updateSettings({ defaultStatus: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl text-base sm:text-sm bg-white border border-slate-200 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 cursor-pointer"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="setting-priority" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Default priority
            </label>
            <select
              id="setting-priority"
              value={settings.defaultPriority}
              onChange={(e) => updateSettings({ defaultPriority: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl text-base sm:text-sm bg-white border border-slate-200 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 cursor-pointer"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="setting-category" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Default category
            </label>
            <select
              id="setting-category"
              value={settings.defaultCategory}
              onChange={(e) => updateSettings({ defaultCategory: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl text-base sm:text-sm bg-white border border-slate-200 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 cursor-pointer"
            >
              {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 divide-y divide-slate-100">
          <ToggleRow
            id="toggle-focus-notes"
            title="Show Focus Notes carousel"
            description="Display the 3-slide Focus Notes banner at the top of Overview."
            checked={settings.showFocusNotes}
            onChange={(val) => updateSettings({ showFocusNotes: val })}
          />
          <ToggleRow
            id="toggle-notifications"
            title="Action toast notifications"
            description="Show confirmation popups after creating, updating, or deleting tasks."
            checked={settings.showNotifications}
            onChange={(val) => updateSettings({ showNotifications: val })}
          />
          <ToggleRow
            id="toggle-confirm-delete"
            title="Confirm before deleting"
            description="Ask for confirmation in a dialog before permanently removing a task."
            checked={settings.confirmBeforeDelete}
            onChange={(val) => updateSettings({ confirmBeforeDelete: val })}
          />
        </div>

        <div className="pt-2 flex items-center justify-between gap-3 flex-wrap">
          <span className="text-[11px] font-medium text-emerald-600 inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5" /> Changes save automatically to localStorage
          </span>
          <button
            type="button"
            onClick={() => {
              resetSettings();
              onNotify('Settings restored to defaults.');
            }}
            className="text-xs font-semibold text-slate-500 hover:text-indigo-600 hover:underline focus:outline-none"
          >
            Restore default settings
          </button>
        </div>
      </section>

      {/* Data Management */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Data Management</h2>
            <p className="text-xs text-slate-500">
              {tasks.length} tasks stored locally · {storageSizeKB} KB used
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onExportTasks}
            className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Download className="w-4 h-4" />
            <span>Export tasks (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Upload className="w-4 h-4" />
            <span>Import tasks (JSON)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileImport}
            className="hidden"
          />

          <button
            type="button"
            onClick={onResetSampleData}
            className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset to sample data</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition-all focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear all tasks</span>
            </button>
          ) : (
            <div className="min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-300">
              <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> Sure?
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllTasks();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
