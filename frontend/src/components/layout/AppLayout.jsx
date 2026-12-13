import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen min-h-[100dvh] bg-graphite-bg text-slate-primary flex selection:bg-crimson-600 selection:text-white overflow-x-hidden">
      {/* Sidebar for Desktop */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md md:hidden transition-opacity"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Content Area */}
      <div 
        className={`flex-1 flex flex-col transition-all duration-300 min-w-0 ${
          collapsed ? 'md:ml-20' : 'md:ml-64'
        }`}
      >
        <Header 
          collapsed={collapsed} 
          onMobileMenuToggle={() => setMobileOpen(!mobileOpen)} 
        />
        <main className="flex-1 p-fluid-page max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
