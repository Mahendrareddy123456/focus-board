import React from 'react';
import { LayoutDashboard, CheckSquare, Calendar, Settings } from 'lucide-react';

export function MobileNav({ activeTab, setActiveTab }) {
  const items = [
    { id: 'Overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'My tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'Calendar', label: 'Calendar', icon: Calendar },
    { id: 'Settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 pt-1.5 safe-bottom shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-4 max-w-lg mx-auto">
        {items.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[50px] rounded-xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${
                isActive ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-600 font-medium'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-indigo-600" aria-hidden="true" />
              )}
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              <span className="text-[10px] sm:text-[11px] tracking-tight truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
