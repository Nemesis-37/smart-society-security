import React, { useState, useEffect, useRef } from 'react';
import { 
  Video, 
  VideoOff, 
  ShieldCheck, 
  ShieldAlert, 
  Sliders, 
  RefreshCw, 
  Camera, 
  AlertTriangle,
  Play,
  Square,
  Activity,
  UserCheck,
  UserX,
  Gauge,
  Info,
  Radio,
  Eye,
  Crosshair,
  Lock
} from 'lucide-react';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import { gateApi } from '../services/api';

export default function LiveGate() {
  const [gateConfig, setGateConfig] = useState({
    camera_active: false,
    gate_status: 'GATE IDLE',
    fps: 0,
    threshold: 0.50,
    resident_count: 0,
    last_decision: {
      decision: 'NO FACE',
      resident_id: null,
      name: 'No face detected',
      distance: null,
      confidence: 0,
      timestamp: null,
    },
    faces_detected: 0,
  });

  const [sliderThreshold, setSliderThreshold] = useState(0.50);
  const [streaming, setStreaming] = useState(false);
  const [loadingCamera, setLoadingCamera] = useState(false);
  const [updatingThreshold, setUpdatingThreshold] = useState(false);
  const [reloadingDb, setReloadingDb] = useState(false);
  const [streamError, setStreamError] = useState(false);
  const [notification, setNotification] = useState(null);
  
  const streamKeyRef = useRef(Date.now());

  useEffect(() => {
    fetchGateStatus();
    const interval = setInterval(fetchGateStatus, 1500);
    return () => clearInterval(interval);
  }, []);

  const fetchGateStatus = async () => {
    try {
      const res = await gateApi.getStatus();
      setGateConfig(res.data);
      if (res.data.camera_active && !streaming) {
        setStreaming(true);
      }
    } catch {
      // silent catch for background polling
    }
  };

  const handleStartCamera = async () => {
    setLoadingCamera(true);
    setStreamError(false);
    try {
      const res = await gateApi.start();
      if (res.data.success || res.data.camera_active) {
        setStreaming(true);
        streamKeyRef.current = Date.now();
        setNotification({ type: 'success', message: res.data.message });
        fetchGateStatus();
      } else {
        setNotification({ 
          type: 'error', 
          message: res.data.message || 'Camera hardware could not be initialized. Verify webcam device connection.' 
        });
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: 'Failed to communicate with camera service. Ensure FastAPI backend is running.',
      });
    } finally {
      setLoadingCamera(false);
    }
  };

  const handleStopCamera = async () => {
    setLoadingCamera(true);
    try {
      const res = await gateApi.stop();
      setStreaming(false);
      setNotification({ type: 'info', message: res.data.message });
      fetchGateStatus();
    } catch (err) {
      setNotification({ type: 'error', message: 'Failed to stop camera.' });
    } finally {
      setLoadingCamera(false);
    }
  };

  const handleThresholdSave = async () => {
    setUpdatingThreshold(true);
    try {
      const res = await gateApi.updateThreshold(sliderThreshold);
      setGateConfig((prev) => ({ ...prev, threshold: res.data.threshold }));
      setNotification({ type: 'success', message: res.data.message });
    } catch {
      setNotification({ type: 'error', message: 'Failed to update threshold.' });
    } finally {
      setUpdatingThreshold(false);
    }
  };

  const handleReloadDb = async () => {
    setReloadingDb(true);
    try {
      const res = await gateApi.reloadDatabase();
      setGateConfig((prev) => ({ ...prev, resident_count: res.data.resident_count }));
      setNotification({ type: 'success', message: res.data.message });
    } catch {
      setNotification({ type: 'error', message: 'Failed to reload resident database.' });
    } finally {
      setReloadingDb(false);
    }
  };

  const decision = gateConfig.last_decision;
  const isAllowed = decision?.decision === 'ENTRY ALLOWED';
  const isRejected = decision?.decision === 'ENTRY REJECTED';

  // Distance ratio relative to threshold (0.0 to 1.0)
  const distance = decision?.distance;
  const threshold = gateConfig.threshold || 0.50;
  const distanceRatio = distance !== null && distance !== undefined 
    ? Math.min(Math.max((distance / (threshold * 1.5)) * 100, 5), 100) 
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-graphite-border">
        <div>
          <h2 className="text-fluid-title font-extrabold text-slate-primary tracking-tight flex items-center space-x-2.5 font-mono">
            <Video className="w-6 h-6 text-crimson-500 shrink-0" />
            <span>LIVE SURVEILLANCE GATE CONSOLE</span>
          </h2>
          <p className="text-xs text-slate-secondary mt-1 font-mono">
            Real-time optical access control with facial verification & adaptive Euclidean cutoff
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant={gateConfig.camera_active ? 'success' : 'neutral'} size="sm" pulse={gateConfig.camera_active}>
            {gateConfig.camera_active ? 'CAM-01 ACTIVE' : 'CAM-01 STANDBY'}
          </Badge>
          <Badge variant="primary" size="sm">
            {gateConfig.resident_count} PROFILES CACHED
          </Badge>
          <button
            onClick={handleReloadDb}
            disabled={reloadingDb}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-graphite-surface hover:bg-graphite-elevated border border-graphite-border text-xs font-mono uppercase tracking-wider text-slate-primary transition-all active:scale-[0.98] disabled:opacity-50"
            title="Reload SQLite resident cache"
          >
            <RefreshCw size={13} className={reloadingDb ? 'animate-spin' : ''} />
            <span>Reload DB</span>
          </button>
        </div>
      </div>

      {notification && (
        <Alert
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Main Viewport & Real-time Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Video Viewport (2 cols) */}
        <div className="lg:col-span-2 rounded-2xl surface-card overflow-hidden shadow-tactical-lg flex flex-col relative group">
          {/* Top Video Header */}
          <div className="p-3.5 bg-graphite-sub/90 border-b border-graphite-border flex items-center justify-between font-mono text-xs">
            <div className="flex items-center space-x-2.5">
              <span className={`w-2.5 h-2.5 rounded-full ${gateConfig.camera_active ? 'bg-status-success animate-pulse' : 'bg-slate-muted'}`} />
              <span className="font-bold text-slate-primary uppercase tracking-wider">
                PORTAL-01 // FRONT OPTICAL SENSOR
              </span>
            </div>
            
            <div className="flex items-center space-x-4 text-[11px] text-slate-secondary">
              <span>FPS: <strong className="text-slate-primary">{gateConfig.fps || '0.0'}</strong></span>
              <span>CUTOFF: <strong className="text-crimson-400">{threshold.toFixed(2)}</strong></span>
            </div>
          </div>

          {/* Viewport Display Area with Tactical HUD Reticles */}
          <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
            {/* Tactical HUD Corner Reticles */}
            <div className="hud-corner-tl" />
            <div className="hud-corner-tr" />
            <div className="hud-corner-bl" />
            <div className="hud-corner-br" />

            {/* Central Aiming Reticle (Subtle) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
              <Crosshair size={64} className="text-crimson-500" />
            </div>

            {streaming && !streamError ? (
              <img
                src={`${gateApi.getStreamUrl()}?t=${streamKeyRef.current}`}
                alt="Live Gate Stream"
                className="w-full h-full object-contain"
                onError={() => {
                  setStreamError(true);
                  setStreaming(false);
                }}
              />
            ) : (
              <div className="p-8 text-center max-w-md relative z-10">
                {/* Optical Scanline Animation */}
                <div className="optical-scanline" />

                <div className="w-16 h-16 rounded-2xl bg-graphite-surface border border-graphite-border flex items-center justify-center mx-auto mb-4 text-slate-secondary shadow-tactical">
                  {streamError ? <AlertTriangle size={32} className="text-status-warning" /> : <Camera size={32} />}
                </div>

                <h4 className="text-base font-bold text-slate-primary font-mono uppercase tracking-wider">
                  {streamError ? 'CAM HARDWARE DISCONNECTED' : 'SURVEILLANCE SENSOR STANDBY'}
                </h4>
                <p className="text-xs text-slate-secondary mt-2 leading-relaxed">
                  {streamError
                    ? 'The camera capture stream could not be acquired. Ensure webcam permissions are granted and no other application holds the DirectShow device.'
                    : 'Click "Activate Surveillance Feed" below to initialize OpenCV DirectShow frame capture and spatial gradient HOG recognition.'}
                </p>

                <div className="mt-5">
                  <button
                    onClick={handleStartCamera}
                    disabled={loadingCamera}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-crimson-600 hover:bg-crimson-500 text-white text-xs font-bold font-mono uppercase tracking-wider shadow-glow-crimson transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                  >
                    {loadingCamera ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
                    <span>Activate Surveillance Feed</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Feed Status & Controls Strip */}
          <div className="p-3.5 bg-graphite-sub/90 border-t border-graphite-border flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            {/* Live Camera Controls */}
            <div className="flex items-center space-x-2">
              {!streaming ? (
                <button
                  onClick={handleStartCamera}
                  disabled={loadingCamera}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-status-success hover:bg-emerald-600 text-white font-bold transition-all active:scale-[0.98] shadow-sm disabled:opacity-50"
                >
                  <Play size={13} />
                  <span>Start Camera</span>
                </button>
              ) : (
                <button
                  onClick={handleStopCamera}
                  disabled={loadingCamera}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-crimson-600 hover:bg-crimson-500 text-white font-bold transition-all active:scale-[0.98] shadow-sm disabled:opacity-50"
                >
                  <Square size={13} />
                  <span>Stop Camera</span>
                </button>
              )}
            </div>

            {/* Current Decision Pill */}
            <div className="flex items-center space-x-2">
              <span className="text-slate-muted">VERIFICATION STATUS:</span>
              <span className={`px-2.5 py-1 rounded-md font-bold font-mono text-xs transition-colors ${
                isAllowed 
                  ? 'bg-status-success/20 text-status-success border border-status-success/40' 
                  : isRejected 
                  ? 'bg-crimson-600/20 text-crimson-400 border border-crimson-600/40' 
                  : 'bg-graphite-elevated text-slate-secondary border border-graphite-border'
              }`}>
                {gateConfig.gate_status}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Decision Panel & Controls (1 col) */}
        <div className="space-y-6">
          {/* Live Decision Card with Smooth State Transitions */}
          <div className={`p-6 rounded-2xl surface-card shadow-tactical-lg transition-all duration-300 ${
            isAllowed 
              ? 'border-status-success/50 shadow-glow-success bg-status-success/5' 
              : isRejected 
              ? 'border-crimson-600/50 shadow-glow-crimson bg-crimson-600/5' 
              : 'border-graphite-border'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-graphite-border">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-secondary flex items-center space-x-1.5 font-mono">
                <Activity size={14} className={isAllowed ? 'text-status-success' : isRejected ? 'text-crimson-500' : 'text-slate-muted'} />
                <span>Verification Decision</span>
              </h3>
              <Badge variant={isAllowed ? 'success' : isRejected ? 'danger' : 'neutral'} size="xs" pulse={isAllowed || isRejected}>
                {decision?.decision || 'STANDBY'}
              </Badge>
            </div>

            <div className="mt-4 space-y-3.5">
              {/* Entrant Name & Identity Box */}
              <div className="flex items-center space-x-3 p-3.5 rounded-xl bg-graphite-bg border border-graphite-border">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isAllowed 
                    ? 'bg-status-success/20 text-status-success border border-status-success/30' 
                    : isRejected 
                    ? 'bg-crimson-600/20 text-crimson-400 border border-crimson-600/30' 
                    : 'bg-graphite-surface text-slate-muted border border-graphite-border'
                }`}>
                  {isAllowed ? <UserCheck size={22} /> : isRejected ? <UserX size={22} /> : <Eye size={22} />}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-muted font-bold block font-mono">
                    IDENTIFIED SUBJECT
                  </span>
                  <p className="text-sm font-bold text-slate-primary truncate">
                    {decision?.name || 'Awaiting optical acquisition'}
                  </p>
                  {decision?.resident_id && (
                    <span className="text-xs font-mono text-crimson-400 font-bold block mt-0.5">
                      ENROLLED ID: {decision.resident_id}
                    </span>
                  )}
                </div>
              </div>

              {/* Real Distance Telemetry & Progress */}
              <div className="p-3 rounded-xl bg-graphite-bg border border-graphite-border space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[11px] text-slate-secondary">Euclidean Distance:</span>
                  <span className="font-bold text-slate-primary">
                    {distance !== null && distance !== undefined ? distance.toFixed(4) : 'N/A'}
                  </span>
                </div>
                {/* Visual Distance Meter */}
                <div className="w-full h-1.5 bg-graphite-surface rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 rounded-full ${
                      isAllowed ? 'bg-status-success' : isRejected ? 'bg-crimson-500' : 'bg-slate-muted'
                    }`}
                    style={{ width: `${distanceRatio}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-muted">
                  <span>0.00 (Exact)</span>
                  <span className="text-crimson-400">Cutoff: {threshold.toFixed(2)}</span>
                  <span>1.00 (Divergent)</span>
                </div>
              </div>

              {/* Match Confidence & Faces in Viewport */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-graphite-bg border border-graphite-border">
                  <span className="text-[10px] uppercase text-slate-muted block font-semibold">Match Confidence</span>
                  <span className={`font-bold text-sm ${isAllowed ? 'text-status-success' : 'text-slate-secondary'}`}>
                    {decision?.confidence ? `${(decision.confidence * 100).toFixed(1)}%` : '0.0%'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-graphite-bg border border-graphite-border">
                  <span className="text-[10px] uppercase text-slate-muted block font-semibold">Faces in Frame</span>
                  <span className="font-bold text-slate-primary text-sm">
                    {gateConfig.faces_detected}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Threshold Tuning Box */}
          <div className="p-6 rounded-2xl surface-card shadow-tactical-lg space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-graphite-border">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-primary flex items-center space-x-1.5 font-mono">
                <Sliders className="w-4 h-4 text-crimson-500" />
                <span>Threshold Tuning</span>
              </h3>
              <span className="text-xs font-mono font-bold text-crimson-400 px-2 py-0.5 rounded-md bg-crimson-600/10 border border-crimson-600/20">
                {sliderThreshold.toFixed(2)}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[11px] text-slate-muted font-mono">
                <span>0.10 (Strict)</span>
                <span>0.50 (Default)</span>
                <span>0.95 (Lenient)</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.95"
                step="0.05"
                value={sliderThreshold}
                onChange={(e) => setSliderThreshold(parseFloat(e.target.value))}
                className="w-full h-2 bg-graphite-bg rounded-lg appearance-none cursor-pointer accent-crimson-600"
              />
            </div>

            <button
              onClick={handleThresholdSave}
              disabled={updatingThreshold}
              className="w-full py-2.5 rounded-xl bg-crimson-600 hover:bg-crimson-500 text-white text-xs font-bold font-mono uppercase tracking-wider shadow-glow-crimson transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {updatingThreshold ? 'Saving Hyperparameter...' : 'Commit New Cutoff'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
