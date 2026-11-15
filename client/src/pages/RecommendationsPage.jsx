import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import MatchScoreCard from '../components/jobs/MatchScoreCard';
import { jobsAPI, applicationsAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Sparkles,
  Bookmark,
  ExternalLink,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Filter,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RecommendationsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  const [minScore, setMinScore] = useState(50);
  const [jobType, setJobType] = useState('All');
  const [experienceLevel, setExperienceLevel] = useState('All');

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await jobsAPI.getRecommendations({
        minScore,
        jobType,
        experienceLevel,
        limit: 15,
      });
      setRecommendations(res.recommendations || []);
    } catch (err) {
      setError(err.message || 'Failed to generate recommendations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [minScore, jobType, experienceLevel]);

  const handleSaveToggle = async (jobId, currentSaved) => {
    try {
      if (currentSaved) {
        await jobsAPI.unsaveJob(jobId);
        toast.success('Removed from bookmarks');
      } else {
        await jobsAPI.saveJob(jobId);
        toast.success('Saved to bookmarks');
      }
      setRecommendations((prev) =>
        prev.map((j) => (j._id === jobId ? { ...j, isSaved: !currentSaved } : j))
      );
    } catch (err) {
      toast.error('Failed to update bookmark');
    }
  };

  const handleApplyClick = async (job) => {
    try {
      await applicationsAPI.create({
        jobId: job._id,
        status: 'Applied',
        notes: `Application initiated from AI Recommendations page.`,
      });
      toast.success('Application added to your Tracker!');
    } catch (err) {
      // ignore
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
                Personalized Algorithm
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <Sparkles className="w-7 h-7 text-brand-primary" />
                <span>AI Job Recommendations</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Highest-affinity opportunities ranked by our 5-factor weighted matching algorithm.
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-slate-400 font-medium">Min Match Score:</span>
                <span className="font-bold text-brand-primary">{minScore}%</span>
                <input
                  type="range"
                  min="20"
                  max="90"
                  step="5"
                  value={minScore}
                  onChange={(e) => setMinScore(Number(e.target.value))}
                  className="w-28 accent-brand-primary cursor-pointer"
                />
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-slate-400 font-medium">Job Type:</span>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200"
                >
                  <option value="All">All Types</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-slate-400 font-medium">Experience:</span>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200"
                >
                  <option value="All">All Levels</option>
                  <option value="Fresher">Fresher</option>
                  <option value="Entry-level">Entry-level</option>
                  <option value="Mid-level">Mid-level</option>
                </select>
              </div>
            </div>

            <span className="text-slate-400 font-medium">
              Found <span className="font-bold text-white">{recommendations.length}</span> top recommendations
            </span>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchRecommendations} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Calculating semantic job compatibility..." />
          ) : recommendations.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400 text-xs space-y-3">
              <p>No job recommendations matched the minimum {minScore}% match threshold.</p>
              <button
                onClick={() => setMinScore(30)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-brand-primary text-white"
              >
                Lower Threshold to 30%
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {recommendations.map((job) => (
                <div
                  key={job._id}
                  className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all shadow-soft-card space-y-5"
                >
                  {/* Job Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center space-x-2.5">
                        <Link
                          to={`/jobs/${job._id}`}
                          className="font-extrabold text-lg text-white hover:text-brand-accent transition-colors"
                        >
                          {job.title}
                        </Link>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {job.matchScore}% Match
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        <span className="font-semibold text-slate-300">{job.company}</span> • {job.location} • ₹ {job.salary?.min} - {job.salary?.max} {job.salary?.period} • {job.jobType}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleSaveToggle(job._id, job.isSaved)}
                        className={`p-2 rounded-xl border transition-colors ${
                          job.isSaved
                            ? 'bg-indigo-500/20 text-brand-primary border-brand-primary/40'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                        title={job.isSaved ? 'Remove bookmark' : 'Bookmark'}
                      >
                        <Bookmark className={`w-4 h-4 ${job.isSaved ? 'fill-brand-primary' : ''}`} />
                      </button>

                      <a
                        href={job.sourceUrl || 'https://example.com/apply'}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleApplyClick(job)}
                        className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 shadow-glow-primary flex items-center space-x-1.5"
                      >
                        <span>Apply</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Skills Alignment */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                    <div>
                      <span className="font-semibold text-emerald-400 flex items-center space-x-1 mb-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Matching Skills ({job.matchedSkills?.length || 0})</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(job.matchedSkills || []).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="font-semibold text-rose-400 flex items-center space-x-1 mb-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Missing Skills to Acquire ({job.missingSkills?.length || 0})</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(job.missingSkills || []).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded text-[11px] font-medium bg-rose-500/10 text-rose-300 border border-rose-500/20"
                          >
                            + {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Learning resources snippet */}
                  {job.learningResources && job.learningResources.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
                      <span className="font-bold text-indigo-300 flex items-center space-x-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-brand-primary" />
                        <span>Recommended Learning Resources for Missing Skills</span>
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {job.learningResources.map((res, i) => (
                          <a
                            key={i}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-between text-slate-300 hover:text-white transition-colors"
                          >
                            <div className="truncate mr-2">
                              <span className="font-semibold block text-[11px] truncate">{res.title}</span>
                              <span className="text-[10px] text-slate-500">{res.provider}</span>
                            </div>
                            <ExternalLink className="w-3 h-3 text-slate-500 flex-shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Why it matches */}
                  {job.reasons && job.reasons.length > 0 && (
                    <div className="text-xs text-slate-400">
                      <span className="font-semibold text-slate-300">Why this job matches: </span>
                      {job.reasons.join('; ')}.
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

