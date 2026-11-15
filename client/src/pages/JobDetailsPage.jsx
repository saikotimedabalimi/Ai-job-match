import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import MatchScoreCard from '../components/jobs/MatchScoreCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { jobsAPI, applicationsAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  MapPin,
  Building2,
  Calendar,
  Bookmark,
  ExternalLink,
  ChevronLeft,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Send,
} from 'lucide-react';

export default function JobDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [job, setJob] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchJob = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await jobsAPI.getById(id);
      setJob(res.job);
      setIsSaved(res.job.isSaved || false);
    } catch (err) {
      setError(err.message || 'Job opening not found or has been closed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchJob();
  }, [id]);

  const handleSaveToggle = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to save jobs.');
      return;
    }

    try {
      setSaving(true);
      if (isSaved) {
        await jobsAPI.unsaveJob(id);
        setIsSaved(false);
        toast.success('Removed from bookmarks');
      } else {
        await jobsAPI.saveJob(id);
        setIsSaved(true);
        toast.success('Saved to bookmarks');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update saved status');
    } finally {
      setSaving(false);
    }
  };

  const handleApplyClick = async () => {
    if (isAuthenticated) {
      try {
        await applicationsAPI.create({
          jobId: job._id,
          status: 'Applied',
          notes: `External application initiated via ${job.source || 'portal'}.`,
        });
        toast.success('Application tracked in your Kanban Board!');
      } catch (err) {
        // Ignore if already logged
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
          {/* Back button */}
          <Link
            to="/jobs"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Job Listings</span>
          </Link>

          {error && <ErrorMessage message={error} onRetry={fetchJob} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Retrieving job requirements & AI score..." />
          ) : !job ? (
            <div className="p-12 text-center text-slate-400">Job not found.</div>
          ) : (
            <div className="space-y-6">
              {/* Header Card */}
              <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-soft-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start space-x-4">
                    {job.companyLogo ? (
                      <img
                        src={job.companyLogo}
                        alt={job.company}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-800 bg-slate-800"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-bold text-xl text-brand-primary">
                        {job.company?.charAt(0)}
                      </div>
                    )}

                    <div>
                      <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                        {job.title}
                      </h1>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
                        <span className="font-semibold text-slate-200">{job.company}</span>
                        <span>•</span>
                        <span className="flex items-center">
                          <MapPin className="w-3.5 h-3.5 mr-0.5 text-slate-500" />
                          {job.location}
                        </span>
                        <span>•</span>
                        <span>{job.department || 'Engineering'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2.5">
                    <button
                      onClick={handleSaveToggle}
                      disabled={saving}
                      className={`p-2.5 rounded-xl border transition-colors ${
                        isSaved
                          ? 'bg-indigo-500/20 text-brand-primary border-brand-primary/40'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800'
                      }`}
                      title={isSaved ? 'Remove bookmark' : 'Bookmark job'}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-brand-primary' : ''}`} />
                    </button>

                    <a
                      href={job.sourceUrl || 'https://example.com/apply'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleApplyClick}
                      className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 shadow-glow-primary flex items-center space-x-1.5 transition-all"
                    >
                      <span>Apply on {job.source || 'Portal'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* Meta details bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800/80 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Salary Range</span>
                    <span className="font-bold text-emerald-400">
                      ₹ {job.salary?.min} - {job.salary?.max} {job.salary?.period || 'LPA'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Job Type</span>
                    <span className="font-semibold text-slate-200">{job.jobType}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Experience Needed</span>
                    <span className="font-semibold text-slate-200">
                      {job.experienceYearsRequired > 0 ? `${job.experienceYearsRequired}+ Years` : 'Fresher / Entry-Level'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Date Posted</span>
                    <span className="font-semibold text-slate-200">
                      {new Date(job.postedDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* AI Match Score Card */}
              {job.matchAnalysis && (
                <MatchScoreCard matchAnalysis={job.matchAnalysis} />
              )}

              {/* Job Description & Requirements Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-6">
                  {/* Job Overview */}
                  <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                      Job Description
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                      {job.description}
                    </p>
                  </div>

                  {/* Responsibilities */}
                  {job.responsibilities && job.responsibilities.length > 0 && (
                    <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                        Key Responsibilities
                      </h3>
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                        {job.responsibilities.map((resp, i) => (
                          <li key={i} className="flex items-start space-x-2">
                            <span className="text-brand-primary font-bold mt-0.5">•</span>
                            <span>{resp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Requirements */}
                  {job.requirements && job.requirements.length > 0 && (
                    <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                        Requirements & Qualifications
                      </h3>
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                        {job.requirements.map((req, i) => (
                          <li key={i} className="flex items-start space-x-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right Sidebar: Skills, Benefits & Source verification */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Required Tech Skills */}
                  <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Required Skills ({job.skills?.length || 0})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(job.skills || []).map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700/80"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Benefits */}
                  {job.benefits && job.benefits.length > 0 && (
                    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Perks & Benefits
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {job.benefits.map((b, i) => (
                          <li key={i} className="flex items-center space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Job Source Verification */}
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 space-y-1.5">
                    <span className="font-semibold text-slate-300 block">Source Verification:</span>
                    <p>
                      Original feed source: <span className="font-semibold text-white">{job.source}</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Clicking Apply redirects directly to the employer or verified partner website in a new window.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

