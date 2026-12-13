import React from 'react';
import { Settings as SettingsIcon, Cpu, Database, Video, ShieldAlert, Terminal } from 'lucide-react';
import Badge from '../components/common/Badge';

export default function Settings() {
  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div className="pb-4 border-b border-graphite-border">
        <h2 className="text-fluid-title font-extrabold text-slate-primary tracking-tight flex items-center space-x-2 font-mono">
          <SettingsIcon className="w-6 h-6 text-crimson-500 shrink-0" />
          <span>HARDWARE & SYSTEM CONFIGURATION</span>
        </h2>
        <p className="text-xs text-slate-secondary mt-1 font-mono">
          Optical hardware bindings, algorithm hyperparameters, and SQLite storage parameters
        </p>
      </div>

      {/* Settings Grid */}
      <div className="space-y-4">
        {/* Core Algorithm Parameters */}
        <div className="p-6 rounded-2xl surface-card shadow-tactical space-y-4">
          <h3 className="text-xs font-bold text-slate-primary uppercase tracking-wider font-mono flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-crimson-500" />
            <span>Facial Recognition Pipeline Hyperparameters</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-graphite-bg border border-graphite-border flex justify-between items-center">
              <span className="text-slate-secondary">Default Match Threshold:</span>
              <span className="text-slate-primary font-bold">0.50 (Euclidean)</span>
            </div>
            <div className="p-3.5 rounded-xl bg-graphite-bg border border-graphite-border flex justify-between items-center">
              <span className="text-slate-secondary">Canonical ROI Resolution:</span>
              <span className="text-slate-primary font-bold">100 × 100 px</span>
            </div>
            <div className="p-3.5 rounded-xl bg-graphite-bg border border-graphite-border flex justify-between items-center">
              <span className="text-slate-secondary">CLAHE Clip Limit / Tile:</span>
              <span className="text-slate-primary font-bold">2.0 / 8 × 8</span>
            </div>
            <div className="p-3.5 rounded-xl bg-graphite-bg border border-graphite-border flex justify-between items-center">
              <span className="text-slate-secondary">HOG Vector Dimensions:</span>
              <span className="text-crimson-400 font-bold">128-D Float32</span>
            </div>
          </div>
        </div>

        {/* Database & Storage */}
        <div className="p-6 rounded-2xl surface-card shadow-tactical space-y-4">
          <h3 className="text-xs font-bold text-slate-primary uppercase tracking-wider font-mono flex items-center space-x-2">
            <Database className="w-4 h-4 text-status-success" />
            <span>Database & Storage Architecture</span>
          </h3>

          <div className="space-y-2.5 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-graphite-bg border border-graphite-border flex justify-between items-center">
              <span className="text-slate-secondary">SQLite Database Path:</span>
              <span className="text-slate-primary">database/society_security.db</span>
            </div>
            <div className="p-3.5 rounded-xl bg-graphite-bg border border-graphite-border flex justify-between items-center">
              <span className="text-slate-secondary">Resident Photo Directory:</span>
              <span className="text-slate-primary">dataset/residents/</span>
            </div>
            <div className="p-3.5 rounded-xl bg-graphite-bg border border-graphite-border flex justify-between items-center">
              <span className="text-slate-secondary">Binary Serialization:</span>
              <span className="text-status-success font-bold">tobytes() / frombuffer()</span>
            </div>
          </div>
        </div>

        {/* System & Camera Bindings */}
        <div className="p-6 rounded-2xl surface-card shadow-tactical space-y-4">
          <h3 className="text-xs font-bold text-slate-primary uppercase tracking-wider font-mono flex items-center space-x-2">
            <Video className="w-4 h-4 text-status-warning" />
            <span>Optical Input Bindings</span>
          </h3>

          <div className="p-4 rounded-xl bg-graphite-bg border border-graphite-border text-xs text-slate-primary space-y-2 font-mono">
            <p>
              Camera device index defaults to <code className="text-crimson-400">0</code> with automatic fallback to <code className="text-crimson-400">1</code>.
            </p>
            <p className="text-slate-secondary text-[11px]">
              DirectShow driver: <code className="text-slate-primary">cv2.CAP_DSHOW</code> enabled on Windows platforms for low latency frame acquisition.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
