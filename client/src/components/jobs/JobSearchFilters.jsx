import React from 'react';
import { Search, MapPin, Filter, RotateCcw } from 'lucide-react';

export default function JobSearchFilters({
  filters,
  onChange,
  onReset,
  totalResults = 0,
}) {
  const handleChange = (field, value) => {
    onChange({ ...filters, [field]: value, page: 1 });
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-4 mb-6">
      {/* Top Search Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search job title, skills, or company..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-primary transition-colors"
          />
        </div>

        <div className="md:col-span-4 relative">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Location (e.g. Bengaluru, Remote)..."
            value={filters.location || ''}
            onChange={(e) => handleChange('location', e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-primary transition-colors"
          />
        </div>

        <div className="md:col-span-2">
          <select
            value={filters.sort || 'latest'}
            onChange={(e) => handleChange('sort', e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-brand-primary transition-colors"
          >
            <option value="latest">Latest Jobs</option>
            <option value="match">Highest Match</option>
            <option value="salary">Highest Salary</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80 text-xs">
        <div>
          <label className="block text-slate-400 font-medium mb-1">Job Type</label>
          <select
            value={filters.jobType || 'All'}
            onChange={(e) => handleChange('jobType', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-brand-primary"
          >
            <option value="All">All Job Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Internship">Internship</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-400 font-medium mb-1">Experience Level</label>
          <select
            value={filters.experienceLevel || 'All'}
            onChange={(e) => handleChange('experienceLevel', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-brand-primary"
          >
            <option value="All">All Experience</option>
            <option value="Fresher">Fresher (0 yrs)</option>
            <option value="Entry-level">Entry-level (0-2 yrs)</option>
            <option value="Mid-level">Mid-level (2-5 yrs)</option>
            <option value="Senior-level">Senior-level (5+ yrs)</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-400 font-medium mb-1">Min Salary (LPA)</label>
          <select
            value={filters.minSalary || ''}
            onChange={(e) => handleChange('minSalary', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-brand-primary"
          >
            <option value="">Any Salary</option>
            <option value="6">₹ 6+ LPA</option>
            <option value="10">₹ 10+ LPA</option>
            <option value="15">₹ 15+ LPA</option>
            <option value="20">₹ 20+ LPA</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-400 font-medium mb-1">Source Feed</label>
          <select
            value={filters.source || 'All'}
            onChange={(e) => handleChange('source', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-brand-primary"
          >
            <option value="All">All Sources</option>
            <option value="RemoteOK">RemoteOK (Live Tech)</option>
            <option value="Arbeitnow">Arbeitnow (Live Global)</option>
            <option value="Remotive">Remotive (Live Remote)</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Indeed">Indeed</option>
            <option value="Demo">Demo Feed</option>
          </select>
        </div>
      </div>

      {/* Summary & Reset Button */}
      <div className="flex items-center justify-between pt-1 text-xs text-slate-400">
        <span>
          Showing <span className="font-semibold text-white">{totalResults}</span> job opportunities
        </span>
        <button
          onClick={onReset}
          className="flex items-center space-x-1.5 text-slate-400 hover:text-white transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Filters</span>
        </button>
      </div>
    </div>
  );
}

