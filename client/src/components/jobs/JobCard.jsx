import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobsAPI, applicationsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  MapPin,
  Briefcase,
  Calendar,
  Bookmark,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Building2,
  CheckCircle,
} from 'lucide-react';

export default function JobCard({ job, onSaveToggle, onApplySuccess }) {
  const { isAuthenticated } = useAuth();
  const [isSaved, setIsSaved] = useState(job.isSaved || false);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please log in to save jobs.');
      return;
    }

    try {
      setSaving(true);
      if (isSaved) {
        await jobsAPI.unsaveJob(job._id);
        setIsSaved(false);
        toast.success('Removed from bookmarks');
      } else {
        await jobsAPI.saveJob(job._id);
        setIsSaved(true);
        toast.success('Saved to bookmarks');
      }
      if (onSaveToggle) onSaveToggle(job._id, !isSaved);
    } catch (err) {
      toast.error(err.message || 'Failed to update saved job');
    } finally {
      setSaving(false);
    }
  };

  const handleTrackApplication = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) return;

    try {
      setApplying(true);
      await applicationsAPI.create({
        jobId: job._id,
        status: 'Applied',
        notes: `Applied via ${job.source || 'portal'} link.`
      });
      toast.success('Application automatically logged in your Tracker!');
      if (onApplySuccess) onApplySuccess(job._id);
    } catch (err) {
      // If already applied, it's ok, user still opened the link
    } finally {
      setApplying(false);
    }
  };

  // Format posted date
  const timeAgo = (dateStr) => {
    if (!dateStr) return 'Recently';
    const diffDays = Math.floor((new Date() - new Date(dateStr)) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays}d ago`;
  };

  const matchScore = job.matchScore;

  return (
    <div className="group relative rounded-2xl p-5 bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-700/80 transition-all duration-300 shadow-soft-card flex flex-col justify-between">
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center space-x-3">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={job.company}
                className="w-12 h-12 rounded-xl object-cover border border-slate-800 bg-slate-800"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className={`w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-primary/20 to-brand-secondary/30 border border-brand-primary/30 items-center justify-center font-bold text-base text-brand-primary ${
                job.companyLogo ? 'hidden' : 'flex'
              }`}
            >
              {job.company ? job.company.charAt(0).toUpperCase() : <Building2 className="w-5 h-5" />}
            </div>

            <div>
              <Link
                to={`/jobs/${job._id}`}
                className="font-bold text-base text-white group-hover:text-brand-accent transition-colors line-clamp-1"
              >
                {job.title}
              </Link>
              <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
                <span className="font-medium text-slate-300">{job.company}</span>
                <span>•</span>
                <span className="flex items-center">
                  <MapPin className="w-3 h-3 mr-0.5" />
                  {job.location}
                </span>
              </div>
            </div>
          </div>

          {/* Bookmark Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className={`p-2 rounded-xl border transition-colors ${
              isSaved
                ? 'bg-indigo-500/20 text-brand-primary border-brand-primary/40'
                : 'text-slate-400 hover:text-white bg-slate-800/40 border-slate-800 hover:bg-slate-800'
            }`}
            title={isSaved ? 'Remove from saved' : 'Save job'}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-brand-primary' : ''}`} />
          </button>
        </div>

        {/* Salary & Meta Badges */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3 text-xs">
          <span className="px-2.5 py-1 rounded-lg font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            ₹ {job.salary?.min || 6} - {job.salary?.max || 12} {job.salary?.period || 'LPA'}
          </span>
          <span className="px-2.5 py-1 rounded-lg font-medium bg-slate-800 text-slate-300 border border-slate-700/60">
            {job.jobType}
          </span>
          <span className="px-2.5 py-1 rounded-lg font-medium bg-slate-800 text-slate-300 border border-slate-700/60">
            {job.experienceLevel}
          </span>
          {matchScore !== null && matchScore !== undefined && (
            <span
              className={`px-2.5 py-1 rounded-lg font-bold border flex items-center space-x-1 ${
                matchScore >= 80
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : matchScore >= 60
                  ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>{matchScore}% Match</span>
            </span>
          )}
        </div>

        {/* Description snippet */}
        <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {job.description}
        </p>

        {/* Skills Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {(job.skills || []).slice(0, 5).map((skill) => {
            const isMatched = (job.matchedSkills || []).some(
              (ms) => ms.toLowerCase() === skill.toLowerCase()
            );
            return (
              <span
                key={skill}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  isMatched
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-800/80 text-slate-300 border border-slate-800'
                }`}
              >
                {skill}
              </span>
            );
          })}
          {(job.skills || []).length > 5 && (
            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 text-slate-400">
              +{job.skills.length - 5}
            </span>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center space-x-2">
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1 ${
              ['RemoteOK', 'Arbeitnow', 'Remotive'].includes(job.source)
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {['RemoteOK', 'Arbeitnow', 'Remotive'].includes(job.source) && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            )}
            {job.source || 'Direct'}
          </span>
          <span className="flex items-center text-[11px]">
            <Calendar className="w-3 h-3 mr-1" />
            {timeAgo(job.postedDate)}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to={`/jobs/${job._id}`}
            className="px-3 py-1.5 rounded-xl font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors flex items-center"
          >
            <span>Details</span>
            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
          </Link>

          <a
            href={job.sourceUrl || 'https://example.com/apply'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleTrackApplication}
            className="px-3.5 py-1.5 rounded-xl font-medium text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 transition-all shadow-sm flex items-center space-x-1"
          >
            <span>Apply</span>
            <ExternalLink className="w-3 h-3 ml-1" />
          </a>
        </div>
      </div>
    </div>
  );
}

