import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import AdminSidebar from '../components/layout/AdminSidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { adminAPI, jobsAPI } from '../services/api';
import { Database, CheckCircle2, AlertTriangle, RefreshCw, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminCollectionLogsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [logs, setLogs] = useState([]);
  const [syncing, setSyncing] = useState(false);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminAPI.getCollectionLogs();
      setLogs(res.logs || []);
    } catch (err) {
      setError(err.message || 'Failed to retrieve ingestion logs.');
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerSync = async () => {
    try {
      setSyncing(true);
      toast.loading('Ingesting live jobs from online feeds...', { id: 'admin-sync' });
      const res = await jobsAPI.syncRealTime({ source: 'all', limitPerSource: 20 });
      toast.success(`Successfully collected ${res.totalProcessed} real-time jobs!`, { id: 'admin-sync' });
      fetchLogs();
    } catch (err) {
      toast.error('Sync failed: ' + err.message, { id: 'admin-sync' });
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <AdminSidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
            <div>
              <span className="text-xs font-semibold text-brand-accent tracking-wider uppercase">
                Feed Ingestion Auditing
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <Database className="w-7 h-7 text-brand-accent" />
                <span>Job Collection Logs ({logs.length})</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Audit trail of legal job feed synchronizations, seeded jobs, record counts, and status telemetry.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleTriggerSync}
                disabled={syncing}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 text-slate-950 flex items-center space-x-1.5 shadow-md shadow-emerald-500/20 transition-all disabled:opacity-60"
              >
                <Globe className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Ingesting Feeds...' : 'Trigger Online Job Sync'}</span>
              </button>
              <button
                onClick={() => {
                  toast.success('Collection log stream refreshed.');
                  fetchLogs();
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 flex items-center space-x-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-brand-accent" />
                <span>Refresh Feed</span>
              </button>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchLogs} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Retrieving collection log history..." />
          ) : (
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card overflow-x-auto space-y-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Feed Source</th>
                    <th className="pb-3">Collection Status</th>
                    <th className="pb-3">Records Ingested</th>
                    <th className="pb-3">Error Telemetry</th>
                    <th className="pb-3">Collection Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {logs.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-850/50">
                      <td className="py-3 font-semibold text-white flex items-center space-x-2">
                        <Database className="w-4 h-4 text-brand-primary" />
                        <span>{log.source}</span>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.status === 'SUCCESS'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-slate-200">
                        {log.recordsCollected} Postings
                      </td>
                      <td className="py-3 text-slate-400 font-mono text-[11px]">
                        {log.errorDetails || log.errors || 'None'}
                      </td>
                      <td className="py-3 text-slate-400">
                        {new Date(log.collectedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

