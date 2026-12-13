import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  ShieldAlert, 
  LayoutDashboard, 
  Users, 
  Video, 
  FileText, 
  BarChart3, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Radio,
  Lock,
  Cpu
} from 'lucide-react';

export default function Sidebar({ collapsed, setCollapsed }) {
  const navItems = [
    { name: 'Command Overview', path: '/', icon: LayoutDashboard },
    { name: 'Resident Roster', path: '/residents', icon: Users },
    { name: 'Live Surveillance Gate', path: '/gate', icon: Video, highlight: true },
    { name: 'Access Audit Logs', path: '/logs', icon: FileText },
    { name: 'Evaluation & Benchmarks', path: '/evaluation', icon: BarChart3 },
    { name: 'System Hardware', path: '/settings', icon: Settings },
  ];

  return (
    <aside 
      className={`fixed top-0 left-0 z-30 h-screen transition-all duration-300 ease-in-out border-r border-graphite-border bg-graphite-sub/95 backdrop-blur-xl flex flex-col justify-between ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div>
        <div className="flex items-center justify-between h-16 px-4 border-b border-graphite-border">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-crimson-600 flex items-center justify-center shadow-glow-crimson shrink-0 border border-crimson-500/50">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-extrabold tracking-wider text-slate-primary truncate font-mono">
                  SENTINEL
                </span>
                <span className="text-[10px] tracking-widest text-slate-secondary font-semibold truncate uppercase">
                  SECURITY PLATFORM
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-slate-secondary hover:text-slate-primary hover:bg-graphite-surface transition-colors hidden md:block"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Live Surveillance Node Telemetry */}
        {!collapsed && (
          <div className="px-4 py-2.5 bg-graphite-bg/80 border-b border-graphite-border/70 flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-secondary flex items-center space-x-1.5">
              <Radio className="w-3 h-3 text-status-success animate-pulse" />
              <span>NODE: SEC-01</span>
            </span>
            <span className="text-crimson-400 uppercase tracking-wider font-bold">
              ARMED
            </span>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="p-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-3.5 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 group relative ${
                    isActive
                      ? 'bg-crimson-600 text-white shadow-glow-crimson border border-crimson-500/60 font-bold'
                      : 'text-slate-secondary hover:text-slate-primary hover:bg-graphite-surface border border-transparent'
                  } ${collapsed ? 'justify-center' : 'space-x-3'}`
                }
              >
                <Icon className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${item.highlight ? 'text-crimson-400 group-hover:text-white' : ''}`} />
                {!collapsed && (
                  <span className="truncate flex-1">{item.name}</span>
                )}
                {item.highlight && !collapsed && (
                  <span className="w-2 h-2 rounded-full bg-crimson-500 animate-ping shrink-0" />
                )}
                {collapsed && (
                  <div className="absolute left-full ml-3 px-3 py-1.5 bg-graphite-surface border border-graphite-border text-xs font-medium text-slate-primary rounded-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-tactical-lg">
                    {item.name}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-graphite-border bg-graphite-bg/60">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'space-x-3 px-2 py-1.5'} text-xs text-slate-secondary`}>
          <Cpu className="w-4 h-4 text-crimson-500 shrink-0" />
          {!collapsed && (
            <div className="truncate min-w-0">
              <p className="font-bold text-slate-primary font-mono text-[11px] uppercase tracking-wider truncate">
                FastAPI • OpenCV
              </p>
              <p className="text-[10px] text-slate-muted font-mono truncate">128-D HOG • SQLite</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
