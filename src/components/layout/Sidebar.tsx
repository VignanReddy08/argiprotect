import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanLine,
  BookOpen,
  Droplets,
  BarChart3,
  History,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/detect', label: 'Leaf Diagnosis', icon: ScanLine },
    { to: '/diseases', label: 'Crop & Disease Guide', icon: BookOpen },
    { to: '/spray-recommendations', label: 'Spray Planner', icon: Droplets },
    { to: '/history', label: 'Scan History', icon: History },
    { to: '/analytics', label: 'Field Reports', icon: BarChart3 },
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-14 bottom-0 left-0 z-40 flex flex-col justify-between bg-white border-r border-[#e4e7e2] transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-60'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                } ${collapsed ? 'justify-center px-0' : ''}`
              }
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-[#e4e7e2]">
          {!collapsed && (
            <div className="mb-3 px-2 py-2 rounded-lg bg-[#f6f7f5] border border-[#e4e7e2]">
              <p className="text-[11px] font-medium text-slate-700">Supported Indian Crops</p>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                Paddy, Mirchi, Cotton, Wheat, Tomato, Groundnut, Potato, Maize
              </p>
            </div>
          )}

          <button
            onClick={onToggleCollapse}
            className="hidden md:flex items-center justify-center w-full py-1.5 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors text-xs"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <span className="flex items-center gap-1.5">
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Collapse</span>
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
