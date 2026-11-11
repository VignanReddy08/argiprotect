import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';

export const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const location = useLocation();

  const isLanding = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-forest-950 text-slate-100 selection:bg-agri-500/30 selection:text-agri-200">
      {/* Top Navbar */}
      <Navbar
        onToggleSidebar={() => setMobileOpen(!mobileOpen)}
        sidebarOpen={mobileOpen}
      />

      {/* Main Area with Sidebar */}
      <div className="flex-1 flex w-full relative">
        {/* Sidebar */}
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        {/* Content Outlet */}
        <main
          className={`flex-1 transition-all duration-300 ease-in-out flex flex-col min-w-0 ${
            collapsed ? 'md:ml-20' : 'md:ml-64'
          }`}
        >
          <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <Outlet />
          </div>

          {/* Footer */}
          <Footer />
        </main>
      </div>
    </div>
  );
};
export default AppLayout;
