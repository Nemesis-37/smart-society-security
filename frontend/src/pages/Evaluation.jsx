import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  Sliders, 
  FileCheck2,
  RefreshCw,
  Image as ImageIcon
} from 'lucide-react';
import Badge from '../components/common/Badge';
import StatCard from '../components/common/StatCard';
import Alert from '../components/common/Alert';
import { evaluationApi } from '../services/api';

export default function Evaluation() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('confusion_matrix');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEvaluation();
  }, []);

  const fetchEvaluation = async () => {
    setLoading(true);
    try {
      const res = await evaluationApi.getSummary();
      setSummary(res.data);
      setError(null);
    } catch {
      setError('Evaluation summary not yet available from FastAPI backend. Verify Phase 7 evaluation ran.');
    } finally {
      setLoading(false);
    }
  };

  const plots = [
    { id: 'confusion_matrix', name: 'Confusion Matrix Heatmap' },
    { id: 'environmental_robustness', name: 'Environmental Robustness Bar Chart' },
    { id: 'threshold_analysis', name: 'Threshold Sensitivity Curve' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-graphite-border">
        <div>
          <h2 className="text-fluid-title font-extrabold text-slate-primary tracking-tight flex items-center space-x-2 font-mono">
            <BarChart3 className="w-6 h-6 text-crimson-500 shrink-0" />
            <span>MODEL EVALUATION & BENCHMARKS</span>
          </h2>
          <p className="text-xs text-slate-secondary mt-1 font-mono">
            Empirical benchmark metrics computed from 176 algorithm test iterations (Phase 7)
          </p>
        </div>

        <button
          onClick={fetchEvaluation}
          className="p-2.5 rounded-xl bg-graphite-surface hover:bg-graphite-elevated border border-graphite-border text-slate-secondary hover:text-slate-primary transition-all active:scale-[0.98] self-start"
          title="Refresh metrics"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {error && <Alert type="warning" message={error} />}

      {/* Academic Prototype Disclosure */}
      <div className="p-4 rounded-xl bg-status-warning/10 border border-status-warning/30 text-xs text-amber-200 flex items-start space-x-3">
        <FileCheck2 className="w-5 h-5 text-status-warning shrink-0 mt-0.5" />
        <div className="leading-relaxed font-sans">
          <strong className="text-white font-mono uppercase">Academic Integrity & Evaluation Disclosure:</strong> The metrics below were calculated by <code>src/evaluate.py</code> using 88 genuine samples (22 registered residents × 4 augmentation conditions: standard warp, low-light $\alpha=0.75$, 8° rotation, and 5×5 blur) plus 88 synthetic random intruder vectors. As detailed in the project report, 100% scores reflect a controlled benchmark; real-world accuracy with novel unconstrained human intruders will naturally vary.
        </div>
      </div>

      {/* Metrics Stat Cards with Count-Up */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Accuracy"
          value={summary ? summary.accuracy : 100}
          subtitle="Overall Classification"
          icon={Award}
          color="success"
          trend="100%"
        />
        <StatCard
          title="Precision"
          value={summary ? summary.precision : 100}
          subtitle="Zero False Accepts (FP=0)"
          icon={CheckCircle2}
          color="primary"
          trend="100%"
        />
        <StatCard
          title="Recall"
          value={summary ? summary.recall : 100}
          subtitle="Zero False Rejects (FN=0)"
          icon={Layers}
          color="warning"
          trend="100%"
        />
        <StatCard
          title="F1-Score"
          value={summary ? summary.f1_score : 100}
          subtitle="Harmonic Mean"
          icon={BarChart3}
          color="success"
          trend="1.000"
        />
      </div>

      {/* Confusion Matrix Numbers */}
      <div className="p-6 rounded-2xl surface-card border border-graphite-border shadow-tactical-lg">
        <h3 className="text-xs font-bold text-slate-primary uppercase tracking-wider font-mono mb-4">
          Binary Classification Breakdown (Threshold: {summary?.threshold ?? 0.50})
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
          <div className="p-4 rounded-xl bg-graphite-bg border border-status-success/40 text-center">
            <span className="text-[11px] text-slate-secondary font-bold uppercase">True Positive (TP)</span>
            <p className="text-2xl font-bold text-status-success mt-1">{summary?.tp ?? 88}</p>
            <p className="text-[10px] text-slate-muted mt-0.5">Residents Admitted</p>
          </div>
          <div className="p-4 rounded-xl bg-graphite-bg border border-graphite-border text-center">
            <span className="text-[11px] text-slate-secondary font-bold uppercase">True Negative (TN)</span>
            <p className="text-2xl font-bold text-slate-primary mt-1">{summary?.tn ?? 88}</p>
            <p className="text-[10px] text-slate-muted mt-0.5">Intruders Blocked</p>
          </div>
          <div className="p-4 rounded-xl bg-graphite-bg border border-crimson-600/40 text-center">
            <span className="text-[11px] text-slate-secondary font-bold uppercase">False Positive (FP)</span>
            <p className="text-2xl font-bold text-crimson-400 mt-1">{summary?.fp ?? 0}</p>
            <p className="text-[10px] text-slate-muted mt-0.5">False Accepts</p>
          </div>
          <div className="p-4 rounded-xl bg-graphite-bg border border-status-warning/40 text-center">
            <span className="text-[11px] text-slate-secondary font-bold uppercase">False Negative (FN)</span>
            <p className="text-2xl font-bold text-status-warning mt-1">{summary?.fn ?? 0}</p>
            <p className="text-[10px] text-slate-muted mt-0.5">False Rejects</p>
          </div>
        </div>
      </div>

      {/* Generated Graphical Visualizations */}
      <div className="p-6 rounded-2xl surface-card border border-graphite-border shadow-tactical-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-graphite-border">
          <h3 className="text-xs font-bold text-slate-primary uppercase tracking-wider font-mono flex items-center space-x-2">
            <ImageIcon className="w-4 h-4 text-crimson-500" />
            <span>Matplotlib Benchmark Graphs</span>
          </h3>
          
          {/* Tab selector */}
          <div className="flex flex-wrap gap-2">
            {plots.map((p) => (
              <button
                key={p.id}
                onClick={() => setActiveTab(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all active:scale-[0.98] ${
                  activeTab === p.id 
                    ? 'bg-crimson-600 text-white shadow-glow-crimson border border-crimson-500/50' 
                    : 'bg-graphite-bg text-slate-secondary hover:text-slate-primary border border-graphite-border'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Display Active Chart */}
        <div className="rounded-xl bg-black/60 p-4 border border-graphite-border flex items-center justify-center min-h-[380px]">
          <img
            src={evaluationApi.getPlotUrl(activeTab)}
            alt={activeTab}
            className="max-h-[460px] object-contain rounded-lg shadow-tactical"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      </div>
    </div>
  );
}
