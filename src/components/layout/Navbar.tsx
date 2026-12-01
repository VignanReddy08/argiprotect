import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Menu, X, Plus } from 'lucide-react';
import { api } from '../../services/api';

interface NavbarProps {
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, sidebarOpen }) => {
  const [apiConnected, setApiConnected] = useState<boolean>(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const data = await api.getHealth();
        setApiConnected(data.status === 'healthy');
      } catch {
        setApiConnected(false);
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#e4e7e2]">
      <div className="px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#15803d] flex items-center justify-center">
              <Sprout className="w-4 h-4 text-white" />
            </div>
            <div className="leading-tight">
              <span className="font-semibold text-sm text-slate-900 tracking-tight block">
                AgriShield
              </span>
              <span className="text-[11px] text-slate-500 hidden sm:block">
                Crop Health & Agronomy
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
            <span
              className={`w-2 h-2 rounded-full ${
                apiConnected ? 'bg-emerald-600' : 'bg-amber-500'
              }`}
            />
            <span>{apiConnected ? 'Diagnostics Ready' : 'Offline'}</span>
          </div>

          <Link
            to="/detect"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Leaf Scan</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
