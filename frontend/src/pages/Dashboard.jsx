import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  ShieldAlert, 
  Video, 
  Award, 
  UserPlus, 
  ArrowRight, 
  Database, 
  Cpu, 
  CheckCircle2, 
  XCircle,
  Activity,
  BarChart3,
  Sliders,
  Radio,
  Clock,
  FileText
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import StatCard from '../components/common/StatCard';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import { dashboardApi, residentsApi, logsApi } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_residents: 0,
    backend_status: 'Connecting...',
    database_status: 'Checking...',
    evaluation_accuracy: null,
    evaluation_f1: null,
    threshold: 0.50,
    system_time: '',
  });

  const [metrics, setMetrics] = useState({
    totalLogs: 0,
    allowedCount: 0,
    rejectedCount: 0,
    activityTimeline: [],
  });

  const [recentResidents, setRecentResidents] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, residentsRes, logsRes] = await Promise.all([
        dashboardApi.getStats(),
        residentsApi.getAll(),
        logsApi.getLogs({ limit: 50, offset: 0 }),
      ]);

      setStats(statsRes.data);
      setRecentResidents(residentsRes.data.slice(-4).reverse());
      
      const logsData = logsRes.data.items || [];
      const totalLogs = logsRes.data.total || logsData.length;
      setRecentLogs(logsData.slice(0, 5));

      // Calculate real metrics from authentic logs
      const allowed = logsData.filter(l => l.access_status === 'ENTRY ALLOWED').length;
      const rejected = logsData.filter(l => l.access_status === 'ENTRY REJECTED').length;

      // Group recent events by date/hour for timeline chart
      const timelineMap = {};
      logsData.forEach(item => {
        // Timestamp format is usually YYYY-MM-DD HH:MM:SS
        const timeKey = item.timestamp ? item.timestamp.split(' ')[1]?.substring(0, 5) || 'Recent' : 'Recent';
        if (!timelineMap[timeKey]) {
          timelineMap[timeKey] = { time: timeKey, allowed: 0, rejected: 0 };
        }
        if (item.access_status === 'ENTRY ALLOWED') {
          timelineMap[timeKey].allowed += 1;
        } else {
          timelineMap[timeKey].rejected += 1;
        }
      });

      const timelineArray = Object.values(timelineMap).slice(-7);
      if (timelineArray.length === 0) {
        timelineArray.push({ time: '00:00', allowed: allowed, rejected: rejected });
      }

      setMetrics({
        totalLogs,
        allowedCount: allowed,
        rejectedCount: rejected,
        activityTimeline: timelineArray,
      });

      setError(null);
    } catch (err) {
      setError('Unable to connect to FastAPI backend. Ensure uvicorn server is running on port 8088.');
    } finally {
      setLoading(false);
    }
  };

  const distributionData = [
    { name: 'Allowed', value: metrics.allowedCount, color: '#22C55E' },
    { name: 'Rejected', value: metrics.rejectedCount, color: '#DC2626' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome & Tactical Surveillance Operations Banner */}
      <div className="relative rounded-2xl surface-card p-6 md:p-8 overflow-hidden shadow-tactical-lg border-graphite-border">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center space-x-2.5">
            <Badge variant="primary" size="xs" pulse>TACTICAL NODE SEC-01</Badge>
            <span className="text-[11px] font-mono text-slate-secondary">SURVEILLANCE STATUS: ARMED</span>
          </div>
          <h2 className="text-fluid-hero font-extrabold text-slate-primary tracking-tight mt-3 font-mono">
            COMMAND OVERVIEW HUB
          </h2>
          <p className="text-slate-secondary text-fluid-body mt-2 leading-relaxed font-sans">
            Autonomous optical security portal powered by 128-dimensional CLAHE + Sobel HOG facial encodings, real-time Euclidean distance verification, and SQLite persistent audit storage.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <Link
              to="/gate"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-crimson-600 hover:bg-crimson-500 text-white text-xs font-bold font-mono uppercase tracking-wider shadow-glow-crimson transition-all hover:scale-105 active:scale-95 border border-crimson-500/50"
            >
              <Video size={15} />
              <span>Launch Live Gate Monitor</span>
            </Link>
            <Link
              to="/residents"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-graphite-surface hover:bg-graphite-elevated text-slate-primary border border-graphite-border text-xs font-bold font-mono uppercase tracking-wider transition-all hover:scale-105 active:scale-95"
            >
              <UserPlus size={15} />
              <span>Enroll Resident</span>
            </Link>
            <Link
              to="/logs"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-graphite-surface hover:bg-graphite-elevated text-slate-secondary hover:text-slate-primary border border-graphite-border text-xs font-bold font-mono uppercase tracking-wider transition-all"
            >
              <FileText size={15} />
              <span>View Audit Logs</span>
            </Link>
          </div>
        </div>

        {/* Tactical Crosshair / Background Accent */}
        <div className="absolute right-6 top-6 bottom-6 w-1/3 opacity-10 pointer-events-none hidden lg:flex items-center justify-end">
          <ShieldAlert className="w-52 h-52 text-crimson-500" />
        </div>
      </div>

      {error && (
        <Alert 
          type="error" 
          message={error} 
          onClose={() => setError(null)} 
        />
      )}

      {/* Primary Telemetry Cards (with Count-Up Animation) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        <StatCard
          title="Registered Residents"
          value={loading ? 0 : stats.total_residents}
          subtitle="Enrolled biometric profiles in SQLite"
          icon={Users}
          color="primary"
          trend="ENROLLED"
          animateNumber={!loading}
        />
        <StatCard
          title="Total Entry Attempts"
          value={loading ? 0 : metrics.totalLogs}
          subtitle="All recorded optical verification events"
          icon={Activity}
          color="neutral"
          trend="AUDITED"
          animateNumber={!loading}
        />
        <StatCard
          title="Allowed Entries"
          value={loading ? 0 : metrics.allowedCount}
          subtitle="Authenticated resident admissions"
          icon={CheckCircle2}
          color="success"
          trend="GRANTED"
          animateNumber={!loading}
        />
        <StatCard
          title="Rejected Entries"
          value={loading ? 0 : metrics.rejectedCount}
          subtitle="Blocked intruder & unknown access attempts"
          icon={XCircle}
          color="primary"
          trend="REJECTED"
          animateNumber={!loading}
        />
      </div>

      {/* Charts Section: Activity Timeline & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Verification Activity Timeline (2 cols) */}
        <div className="lg:col-span-2 p-6 rounded-2xl surface-card shadow-tactical flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-graphite-border">
            <div>
              <h3 className="text-xs font-bold text-slate-primary uppercase tracking-wider font-mono flex items-center space-x-2">
                <Activity className="w-4 h-4 text-crimson-500" />
                <span>Verification Activity Stream (Actual SQLite Logs)</span>
              </h3>
              <p className="text-xs text-slate-secondary mt-0.5">
                Allowed vs Rejected verification frequency over recent events
              </p>
            </div>
            <div className="flex items-center space-x-3 text-xs font-mono">
              <span className="flex items-center space-x-1.5 text-status-success">
                <span className="w-2.5 h-2.5 rounded-full bg-status-success" />
                <span>Allowed</span>
              </span>
              <span className="flex items-center space-x-1.5 text-crimson-400">
                <span className="w-2.5 h-2.5 rounded-full bg-crimson-500" />
                <span>Rejected</span>
              </span>
            </div>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.activityTimeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAllowed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorRejected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DC2626" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#DC2626" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#71717A" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717A" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#181A20', 
                    borderColor: '#2A2E39', 
                    borderRadius: '8px', 
                    fontSize: '12px',
                    color: '#F8FAFC' 
                  }} 
                />
                <Area type="monotone" dataKey="allowed" stroke="#22C55E" strokeWidth={2} fillOpacity={1} fill="url(#colorAllowed)" name="Allowed" />
                <Area type="monotone" dataKey="rejected" stroke="#DC2626" strokeWidth={2} fillOpacity={1} fill="url(#colorRejected)" name="Rejected" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Entry Ratio Breakdown (1 col) */}
        <div className="p-6 rounded-2xl surface-card shadow-tactical flex flex-col justify-between">
          <div className="pb-4 border-b border-graphite-border">
            <h3 className="text-xs font-bold text-slate-primary uppercase tracking-wider font-mono flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-crimson-500" />
              <span>Access Decision Ratio</span>
            </h3>
            <p className="text-xs text-slate-secondary mt-0.5">
              Empirical ratio of authorized entries
            </p>
          </div>

          <div className="mt-4 flex flex-col items-center justify-center min-h-[180px]">
            {metrics.totalLogs === 0 ? (
              <p className="text-xs text-slate-muted font-mono">No entry logs recorded yet.</p>
            ) : (
              <div className="w-full space-y-4">
                {/* Visual Ratio Bar */}
                <div className="w-full h-3 rounded-full bg-graphite-bg overflow-hidden flex border border-graphite-border">
                  <div 
                    style={{ width: `${metrics.totalLogs ? (metrics.allowedCount / metrics.totalLogs) * 100 : 50}%` }}
                    className="bg-status-success h-full transition-all duration-500"
                    title={`Allowed: ${metrics.allowedCount}`}
                  />
                  <div 
                    style={{ width: `${metrics.totalLogs ? (metrics.rejectedCount / metrics.totalLogs) * 100 : 50}%` }}
                    className="bg-crimson-600 h-full transition-all duration-500"
                    title={`Rejected: ${metrics.rejectedCount}`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-graphite-bg border border-graphite-border">
                    <span className="text-slate-muted block text-[10px]">ALLOWED RATIO</span>
                    <span className="text-status-success font-bold text-base">
                      {metrics.totalLogs ? ((metrics.allowedCount / metrics.totalLogs) * 100).toFixed(1) : 0}%
                    </span>
                    <span className="text-[10px] text-slate-muted block mt-0.5">{metrics.allowedCount} Events</span>
                  </div>
                  <div className="p-3 rounded-xl bg-graphite-bg border border-graphite-border">
                    <span className="text-slate-muted block text-[10px]">REJECTED RATIO</span>
                    <span className="text-crimson-400 font-bold text-base">
                      {metrics.totalLogs ? ((metrics.rejectedCount / metrics.totalLogs) * 100).toFixed(1) : 0}%
                    </span>
                    <span className="text-[10px] text-slate-muted block mt-0.5">{metrics.rejectedCount} Events</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-graphite-border text-[11px] text-slate-muted font-mono flex justify-between">
            <span>DATABASE: SQLite</span>
            <span className="text-status-success">LOGS SYNCED</span>
          </div>
        </div>
      </div>

      {/* Secondary Split: Engine Architecture & Recent Residents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Engine Architecture Specifications */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl surface-card shadow-tactical">
            <h3 className="text-xs font-bold text-slate-primary uppercase tracking-wider font-mono flex items-center space-x-2 pb-3 border-b border-graphite-border">
              <Cpu className="w-4 h-4 text-crimson-500" />
              <span>Optical Engine Telemetry</span>
            </h3>
            
            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between p-3 rounded-xl bg-graphite-bg border border-graphite-border text-xs font-mono">
                <span className="text-slate-secondary text-[11px]">CASCADE DETECTOR</span>
                <span className="font-bold text-slate-primary text-[11px]">Haar Frontal Default</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-graphite-bg border border-graphite-border text-xs font-mono">
                <span className="text-slate-secondary text-[11px]">ROI CANONICAL</span>
                <span className="font-bold text-slate-primary text-[11px]">100 × 100 Grayscale</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-graphite-bg border border-graphite-border text-xs font-mono">
                <span className="text-slate-secondary text-[11px]">FEATURE ENCODING</span>
                <span className="font-bold text-slate-primary text-[11px]">128-D CLAHE + Sobel HOG</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-graphite-bg border border-graphite-border text-xs font-mono">
                <span className="text-slate-secondary text-[11px]">EUCLIDEAN CUTOFF</span>
                <span className="font-bold text-status-success text-[11px]">≤ {stats.threshold.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-graphite-border">
              <Link 
                to="/evaluation" 
                className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl bg-graphite-surface hover:bg-graphite-elevated text-xs font-bold font-mono uppercase tracking-wider text-slate-primary transition-all border border-graphite-border active:scale-[0.98]"
              >
                <BarChart3 size={14} />
                <span>Examine Evaluation Report</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Recently Registered Residents */}
        <div className="lg:col-span-2 p-6 rounded-2xl surface-card shadow-tactical flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-graphite-border">
              <div>
                <h3 className="text-xs font-bold text-slate-primary uppercase tracking-wider font-mono flex items-center space-x-2">
                  <Users className="w-4 h-4 text-crimson-500" />
                  <span>Recently Enrolled Personnel</span>
                </h3>
                <p className="text-xs text-slate-secondary mt-0.5">
                  Live resident profiles stored in SQLite
                </p>
              </div>
              <Link 
                to="/residents" 
                className="text-xs font-bold font-mono uppercase tracking-wider text-crimson-400 hover:text-crimson-300 flex items-center space-x-1"
              >
                <span>Full Roster ({stats.total_residents})</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {recentResidents.length === 0 ? (
                <div className="col-span-2 p-8 text-center text-xs text-slate-muted font-mono">
                  No resident profiles currently enrolled.
                </div>
              ) : (
                recentResidents.map((resident) => (
                  <div 
                    key={resident.resident_id} 
                    className="p-3.5 rounded-xl bg-graphite-bg border border-graphite-border flex items-center space-x-3 hover:border-graphite-borderLight transition-all"
                  >
                    <img
                      src={residentsApi.getPhotoUrl(resident.resident_id)}
                      alt={resident.name}
                      className="w-12 h-12 rounded-xl object-cover bg-graphite-surface border border-graphite-border shrink-0"
                      onError={(e) => {
                        e.target.src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2371717A' stroke-width='2'><circle cx='12' cy='8' r='4'/><path d='M20 21a8 8 0 1 0-16 0'/></svg>";
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-primary truncate">
                        {resident.name}
                      </p>
                      <p className="text-xs font-mono text-crimson-400 font-bold">
                        {resident.resident_id}
                      </p>
                      <p className="text-[10px] text-slate-muted font-mono mt-0.5 truncate">
                        ENROLLED: {resident.registration_date}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-graphite-border flex items-center justify-between text-xs text-slate-secondary font-mono">
            <span>TACTICAL ROSTER • PERSISTENT ENCODINGS</span>
            <Link to="/residents" className="text-crimson-400 hover:underline">
              Manage Resident Roster →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
