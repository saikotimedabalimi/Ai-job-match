import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import AdminSidebar from '../components/layout/AdminSidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { adminAPI } from '../services/api';
import { Link } from 'react-router-dom';
import { FileCheck2, Search, ChevronLeft, ChevronRight } from 'lucide-react';

export default function AdminApplicationsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applications, setApplications] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminAPI.getApplications({
        status: statusFilter,
        page,
        limit: 15,
      });
      setApplications(res.applications || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err.message || 'Failed to fetch application records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter, page]);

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
                Platform Pipeline Overview
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <FileCheck2 className="w-7 h-7 text-brand-accent" />
                <span>All Candidate Applications ({total})</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Global view of candidate job applications, interview stages, and status transitions across the platform.
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <span className="text-slate-400 font-medium">Filter by Stage:</span>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
              >
                <option value="All">All Stages</option>
                <option value="Saved">Saved</option>
                <option value="Applied">Applied</option>
                <option value="Assessment">Assessment</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchApplications} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Aggregating all platform applications..." />
          ) : (
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card overflow-x-auto space-y-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Candidate</th>
                    <th className="pb-3">Target Opportunity</th>
                    <th className="pb-3">Company</th>
                    <th className="pb-3">Stage Status</th>
                    <th className="pb-3">Match %</th>
                    <th className="pb-3">Date Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-850/50">
                      <td className="py-3 font-semibold text-white">
                        {app.user?.name || 'Candidate'}
                        <div className="text-[11px] text-slate-400 font-normal">{app.user?.email}</div>
                      </td>
                      <td className="py-3 font-semibold text-indigo-300">
                        <Link to={app.job?._id ? `/jobs/${app.job._id}` : '#'} className="hover:underline">
                          {app.job?.title || 'Job Opening'}
                        </Link>
                      </td>
                      <td className="py-3 text-slate-300">{app.job?.company || 'Company'}</td>
                      <td className="py-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          app.status === 'Interview' ? 'bg-amber-500/20 text-amber-300' :
                          app.status === 'Offer' ? 'bg-emerald-500/20 text-emerald-300' :
                          app.status === 'Assessment' ? 'bg-purple-500/20 text-purple-300' :
                          'bg-blue-500/20 text-blue-300'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-slate-300">
                        {app.matchScoreAtApplication > 0 ? `${app.matchScoreAtApplication}%` : '-'}
                      </td>
                      <td className="py-3 text-slate-400">
                        {new Date(app.appliedDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
                  <span>Page {page} of {totalPages}</span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 disabled:opacity-40"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

