import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ShieldCheck, Clock, Activity, Menu, ShieldAlert, Radio } from 'lucide-react';
import { healthApi } from '../../services/api';

const routeTitles = {
  '/': { title: 'SURVEILLANCE COMMAND HUB', subtitle: 'REAL-TIME ACCESS CONTROL & SYSTEM METRICS' },
  '/residents': { title: 'RESIDENT ROSTER & ENROLLMENT', subtitle: 'AUTHENTICATED PERSONNEL DIRECTORY & HOG ENCODINGS' },
  '/gate': { title: 'LIVE SURVEILLANCE GATE MONITOR', subtitle: 'OPTICAL FACIAL VERIFICATION & DECISION ENGINE' },
  '/logs': { title: 'ACCESS AUDIT & EVENT LOGS', subtitle: 'TAMPER-RESISTANT SQLite VERIFICATION AUDIT TRAIL' },
  '/evaluation': { title: 'MODEL EVALUATION & BENCHMARKS', subtitle: 'PHASE 7 EMPIRICAL PERFORMANCE & ROBUSTNESS DATA' },
  '/settings': { title: 'HARDWARE & SYSTEM CONFIGURATION', subtitle: 'ALGORITHM HYPERPARAMETERS & DEVICE BINDINGS' },
};

export default function Header({ collapsed, onMobileMenuToggle }) {
  const location = useLocation();
  const current = routeTitles[location.pathname] || {
    title: 'SENTINEL SECURITY SYSTEM',
    subtitle: 'TACTICAL ACCESS CONTROL',
  };

  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await healthApi.getHealth();
        setOnline(res.data.status === 'healthy');
      } catch {
        setOnline(false);
      }
    };
    check();
    const interval = setInterval(check, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-16 bg-graphite-bg/85 backdrop-blur-xl border-b border-graphite-border px-4 md:px-8 flex items-center justify-between">
      {/* Left Title & Mobile Hamburger */}
      <div className="flex items-center space-x-3 min-w-0">
        <button
          onClick={onMobileMenuToggle}
          className="p-2 rounded-xl text-slate-secondary hover:text-slate-primary hover:bg-graphite-surface md:hidden shrink-0"
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <h1 className="text-fluid-title font-extrabold text-slate-primary tracking-wide font-mono flex items-center space-x-2 truncate">
            <span className="w-1.5 h-3.5 bg-crimson-600 inline-block rounded-xs shrink-0" />
            <span className="truncate">{current.title}</span>
          </h1>
          <p className="text-[10px] text-slate-muted font-mono tracking-widest uppercase hidden sm:block truncate">
            {current.subtitle}
          </p>
        </div>
      </div>

      {/* Right Telemetry */}
      <div className="flex items-center space-x-3 shrink-0">
        {/* Tactical Live Clock */}
        <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-graphite-surface border border-graphite-border text-xs text-slate-primary font-mono shadow-sm">
          <Clock size={13} className="text-status-warning" />
          <span className="tracking-widest">{time}</span>
        </div>

        {/* System Health Status Indicator */}
        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold tracking-wider ${
          online 
            ? 'bg-status-success/10 border-status-success/30 text-status-success' 
            : 'bg-crimson-600/10 border-crimson-600/30 text-crimson-500'
        }`}>
          <span className={`w-2 h-2 rounded-full ${online ? 'bg-status-success animate-pulse' : 'bg-crimson-600'}`} />
          <span className="text-[10px] uppercase">
            {online ? 'SURVEILLANCE ONLINE' : 'DISCONNECTED'}
          </span>
        </div>
      </div>
    </header>
  );
}
