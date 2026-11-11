import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanLine,
  BookOpen,
  SprayCan,
  BarChart3,
  Server,
  History,
  Info,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Home,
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
    {
      to: '/',
      label: 'Home / Overview',
      icon: Home,
      exact: true,
      badge: undefined
    },
    {
      to: '/dashboard',
      label: 'Farmer Dashboard',
      icon: LayoutDashboard,
      badge: 'Live'
    },
    {
      to: '/detect',
      label: 'AI Leaf Detection',
      icon: ScanLine,
      badge: 'Edge ML'
    },
    {
      to: '/diseases',
      label: 'Disease Knowledge',
      icon: BookOpen,
      badge: undefined
    },
    {
      to: '/spray-recommendations',
      label: 'Precision Spraying',
      icon: SprayCan,
      badge: 'VRS'
    },
    {
      to: '/analytics',
      label: 'Analytics & Models',
      icon: BarChart3,
      badge: undefined
    },
    {
      to: '/edge-cloud',
      label: 'Edge–Cloud Status',
      icon: Server,
      badge: 'Sync'
    },
    {
      to: '/history',
      label: 'Scan History',
      icon: History,
      badge: undefined
    },
    {
      to: '/methodology',
      label: 'Methodology & Specs',
      icon: Info,
      badge: 'Defense'
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 flex flex-col justify-between bg-forest-950/95 border-r border-forest-800/60 backdrop-blur-lg transition-all duration-300 ease-in-out ${
          collapsed ? 'w-20' : 'w-64'
        } ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Navigation Items */}
        <div className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          <div className={`px-2 mb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-400/60 ${collapsed ? 'text-center' : ''}`}>
            {collapsed ? '•••' : 'Platform Modules'}
          </div>

          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-agri-600/30 to-agri-500/10 text-white border border-agri-500/40 shadow-sm shadow-agri-950'
                    : 'text-slate-300 hover:text-white hover:bg-forest-900/80 border border-transparent'
                } ${collapsed ? 'justify-center px-0' : ''}`
              }
              title={collapsed ? item.label : undefined}
            >
              {({ isActive }) => (
                <>
                  <item.icon className="w-5 h-5 flex-shrink-0 text-agri-400 group-hover:text-agri-300 transition-colors" />

                  {!collapsed && (
                    <div className="flex items-center justify-between flex-1 truncate">
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-agri-500/20 text-agri-300 border border-agri-500/30">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}

                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 bg-agri-400 rounded-r-full shadow-sm shadow-agri-400" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Bottom Panel: Telemetry & Collapse Button */}
        <div className="p-3 border-t border-forest-800/60 bg-forest-900/40">
          {!collapsed && (
            <div className="p-2.5 rounded-xl bg-forest-950/70 border border-forest-800/60 text-xs mb-3 shadow-inner">
              <div className="flex items-center justify-between text-emerald-300 font-semibold mb-1">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-agri-400" />
                  Edge Inference Active
                </span>
                <span className="flex h-2 w-2 rounded-full bg-agri-400 animate-pulse" />
              </div>
              <p className="text-[11px] text-slate-400">
                MobileNetV2 INT8 Quantized
              </p>
              <div className="mt-2 flex items-center justify-between text-[10px] text-emerald-400/80 font-mono">
                <span>Jetson Nano 4GB</span>
                <span>Latency: 42ms</span>
              </div>
            </div>
          )}

          {/* Toggle Sidebar Collapse (Desktop only) */}
          <button
            onClick={onToggleCollapse}
            className={`hidden md:flex items-center justify-center w-full py-2 rounded-lg text-slate-400 hover:text-white hover:bg-forest-800/80 transition-colors text-xs font-medium ${
              collapsed ? 'px-0' : 'gap-2 px-3'
            }`}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
export default Sidebar;
