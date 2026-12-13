import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  RefreshCw, 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  Inbox, 
  ChevronLeft, 
  ChevronRight,
  User,
  Calendar,
  X
} from 'lucide-react';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import { logsApi } from '../services/api';

export default function EntryLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const limit = 15;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, [page, statusFilter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = {
        limit,
        offset: page * limit,
      };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;

      const res = await logsApi.getLogs(params);
      setLogs(res.data.items);
      setTotal(res.data.total);
      setError(null);
    } catch {
      setError('Could not retrieve access logs from FastAPI backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchLogs();
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-graphite-border">
        <div>
          <h2 className="text-fluid-title font-extrabold text-slate-primary tracking-tight flex items-center space-x-2 font-mono">
            <FileText className="w-6 h-6 text-crimson-500 shrink-0" />
            <span>ACCESS AUDIT & EVENT LOGS</span>
          </h2>
          <p className="text-xs text-slate-secondary mt-1 font-mono">
            Tamper-resistant SQLite record of optical gate verification decisions ({total} logged events)
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="p-2.5 rounded-xl bg-graphite-surface hover:bg-graphite-elevated border border-graphite-border text-slate-secondary hover:text-slate-primary transition-all active:scale-[0.98] self-start sm:self-auto"
          title="Refresh logs"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 surface-card p-3.5 rounded-2xl border border-graphite-border">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Resident Name or ID..."
            className="w-full pl-10 pr-9 py-2 rounded-xl bg-graphite-bg border border-graphite-border text-xs font-mono text-slate-primary placeholder-slate-muted focus:outline-none focus:border-crimson-600 transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setPage(0);
                setTimeout(fetchLogs, 0);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-muted hover:text-slate-primary"
            >
              <X size={14} />
            </button>
          )}
        </form>

        <div className="flex items-center space-x-2">
          <Filter size={14} className="text-slate-muted" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 rounded-xl bg-graphite-bg border border-graphite-border text-xs font-mono text-slate-primary focus:outline-none focus:border-crimson-600 cursor-pointer"
          >
            <option value="">ALL VERIFICATION STATUSES</option>
            <option value="ENTRY ALLOWED">ENTRY ALLOWED (Resident)</option>
            <option value="ENTRY REJECTED">ENTRY REJECTED (Intruder/Unknown)</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="rounded-2xl surface-card border border-graphite-border overflow-hidden shadow-tactical-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-graphite-sub border-b border-graphite-border text-slate-muted uppercase tracking-wider font-mono text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Resident ID</th>
                <th className="px-5 py-3.5">Name / Identity</th>
                <th className="px-5 py-3.5">Face Distance</th>
                <th className="px-5 py-3.5">Confidence</th>
                <th className="px-5 py-3.5 text-right">Verification Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-graphite-border/70">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-slate-muted font-mono">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-crimson-500" />
                    <span>Loading audit records from SQLite...</span>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-slate-muted font-mono">
                    No access log events recorded matching the criteria.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const isAllowed = log.access_status === 'ENTRY ALLOWED';
                  return (
                    <tr key={log.id} className="hover:bg-graphite-elevated/40 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-slate-secondary text-[11px]">
                        {log.timestamp}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-mono font-bold text-slate-primary">
                          {log.resident_id || 'UNKNOWN'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-primary">
                        {log.name || 'Unknown Face'}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-slate-secondary">
                        {log.distance !== null && log.distance !== undefined ? log.distance.toFixed(4) : 'N/A'}
                      </td>
                      <td className="px-5 py-3.5 font-mono">
                        <span className={isAllowed ? 'text-status-success font-bold' : 'text-slate-muted'}>
                          {log.confidence ? `${(log.confidence * 100).toFixed(1)}%` : '0.0%'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Badge variant={isAllowed ? 'success' : 'danger'} size="xs">
                          {log.access_status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-graphite-sub border-t border-graphite-border flex items-center justify-between text-xs font-mono">
          <span className="text-slate-secondary">
            PAGE {totalPages === 0 ? 0 : page + 1} OF {totalPages || 1} ({total} EVENTS)
          </span>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1.5 rounded-lg bg-graphite-surface hover:bg-graphite-elevated text-slate-primary disabled:opacity-30 border border-graphite-border transition-all active:scale-95"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage((p) => (p + 1 < totalPages ? p + 1 : p))}
              disabled={page + 1 >= totalPages}
              className="p-1.5 rounded-lg bg-graphite-surface hover:bg-graphite-elevated text-slate-primary disabled:opacity-30 border border-graphite-border transition-all active:scale-95"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
