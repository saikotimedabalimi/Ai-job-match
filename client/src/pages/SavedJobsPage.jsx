import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import JobCard from '../components/jobs/JobCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import { jobsAPI } from '../services/api';
import { Bookmark } from 'lucide-react';

export default function SavedJobsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobs, setJobs] = useState([]);

  const fetchSaved = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await jobsAPI.getSaved();
      setJobs(res.jobs || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch saved bookmarks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleSaveToggle = (jobId, isSaved) => {
    if (!isSaved) {
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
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
              <span className="text-xs font-semibold text-brand-primary tracking-wider uppercase">
                Bookmarks Collection
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <Bookmark className="w-7 h-7 text-brand-primary" />
                <span>Saved Jobs ({jobs.length})</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Opportunities you have bookmarked for later review or preparation.
              </p>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchSaved} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Retrieving bookmarked opportunities..." />
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No Saved Bookmarks"
              description="You haven't bookmarked any jobs yet. Browse through open opportunities and bookmark roles you wish to review later."
              actionText="Explore Jobs"
              actionLink="/jobs"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  onSaveToggle={handleSaveToggle}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

