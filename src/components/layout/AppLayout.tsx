import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';

export const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f7f5] text-slate-900">
      <Navbar
        onToggleSidebar={() => setMobileOpen(!mobileOpen)}
        sidebarOpen={mobileOpen}
      />

      <div className="flex-1 flex w-full relative">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <main
          className={`flex-1 transition-all duration-200 flex flex-col min-w-0 ${
            collapsed ? 'md:ml-16' : 'md:ml-60'
          }`}
        >
          <div className="flex-1 px-4 py-6 sm:px-8 sm:py-8 max-w-6xl w-full mx-auto">
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
