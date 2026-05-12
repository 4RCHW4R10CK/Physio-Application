import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Calendar, FilePlus2, FileText, Users, Download, Settings, Menu, X } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/calendar', label: 'Calendar', icon: Calendar },
  { path: '/create', label: 'Create Entry', icon: FilePlus2 },
  { path: '/templates', label: 'Templates', icon: FileText },
  { path: '/recipients', label: 'Recipients', icon: Users },
  { path: '/archive', label: 'Archive / Export', icon: Download },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function SidebarLayout() {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="flex h-screen w-full bg-surface-50 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`bg-white border-r border-slate-200 transition-all duration-300 flex flex-col ${
          isExpanded ? 'w-64' : 'w-20'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
          {isExpanded && <span className="font-semibold text-lg text-slate-800 truncate">Legacy Diary</span>}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-md hover:bg-slate-100 text-slate-500 transition-colors mx-auto"
            aria-label="Toggle Sidebar"
          >
            {isExpanded ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 py-4 flex flex-col gap-1 px-3 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center rounded-lg p-3 transition-colors
                  ${isActive
                    ? 'bg-primary-50 text-primary-900 font-medium'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                  ${isExpanded ? 'justify-start' : 'justify-center'}
                `}
                title={!isExpanded ? item.label : undefined}
              >
                <Icon size={20} className="flex-shrink-0" />
                {isExpanded && <span className="ml-3 truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
