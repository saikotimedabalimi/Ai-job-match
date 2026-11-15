import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import JobCard from '../components/jobs/JobCard';
import JobSearchFilters from '../components/jobs/JobSearchFilters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import { jobsAPI } from '../services/api';
import { Compass, ChevronLeft, ChevronRight, Globe, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function JobsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [syncing, setSyncing] = useState(false);

  const initialFilters = {
    search: '',
    location: '',
    jobType: 'All',
    experienceLevel: 'All',
    minSalary: '',
    source: 'All',
    sort: 'latest',
    page: 1,
    limit: 12,
  };

  const [filters, setFilters] = useState(initialFilters);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await jobsAPI.getAll(filters);
      setJobs(res.jobs || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err.message || 'Failed to fetch job opportunities.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setFilters((prev) => ({ ...prev, page: newPage }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSyncRealTime = async () => {
    try {
      setSyncing(true);
      toast.loading('Ingesting real-time jobs from RemoteOK, Arbeitnow & Remotive...', { id: 'job-sync' });
      const res = await jobsAPI.syncRealTime({ source: 'all', limitPerSource: 20 });
      toast.success(`Successfully ingested ${res.totalProcessed} real-time online jobs!`, { id: 'job-sync' });
      fetchJobs();
    } catch (err) {
      toast.error('Failed to sync live online jobs: ' + err.message, { id: 'job-sync' });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
            <div>
              <span className="text-xs font-semibold text-brand-accent tracking-wider uppercase">
                Live Opportunity Feed
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                Explore Software Jobs
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Discover verified technology positions with real-time AI skill compatibility scoring.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleSyncRealTime}
                disabled={syncing}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-60"
              >
                <Globe className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Syncing Online Feeds...' : 'Sync Real-Time Online Jobs'}</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Component */}
          <JobSearchFilters
            filters={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            totalResults={total}
          />

          {error && <ErrorMessage message={error} onRetry={fetchJobs} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Querying active job listings..." />
          ) : jobs.length === 0 ? (
            <EmptyState
              title="No Jobs Found"
              description="No open opportunities matched your current search filters. Try resetting filters or using broader search terms."
              actionText="Reset All Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <div className="space-y-6">
              {/* Job Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-6 border-t border-slate-800 text-xs text-slate-400">
                  <span>
                    Page {filters.page} of {totalPages}
                  </span>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePageChange(filters.page - 1)}
                      disabled={filters.page <= 1}
                      className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 flex items-center space-x-1"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <button
                      onClick={() => handlePageChange(filters.page + 1)}
                      disabled={filters.page >= totalPages}
                      className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 flex items-center space-x-1"
                    >
                      <span>Next</span>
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

