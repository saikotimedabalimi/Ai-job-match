import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Building2,
  ExternalLink,
  Edit3,
  Trash2,
  ChevronRight,
  MoreVertical,
  CheckCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

const STATUSES = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

const STATUS_COLORS = {
  Saved: 'border-slate-700 bg-slate-800/40 text-slate-300',
  Applied: 'border-blue-500/40 bg-blue-500/10 text-blue-300',
  Assessment: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
  Interview: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  Offer: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  Rejected: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
};

export default function ApplicationStatusBoard({
  applications = [],
  onUpdateStatus,
  onEditNotes,
  onDeleteApplication,
}) {
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Group applications by status
  const columns = STATUSES.map((status) => {
    const items = applications.filter((app) => app.status === status);
    return {
      status,
      items,
      count: items.length,
    };
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 overflow-x-auto pb-4">
      {columns.map(({ status, items, count }) => (
        <div
          key={status}
          className="flex flex-col rounded-2xl bg-slate-900/50 border border-slate-800 p-3 min-w-[240px]"
        >
          {/* Column Header */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 px-1">
            <div className="flex items-center space-x-2">
              <span className={`w-2.5 h-2.5 rounded-full ${
                status === 'Offer' ? 'bg-emerald-400' :
                status === 'Interview' ? 'bg-amber-400' :
                status === 'Assessment' ? 'bg-purple-400' :
                status === 'Applied' ? 'bg-blue-400' :
                status === 'Rejected' ? 'bg-rose-400' : 'bg-slate-400'
              }`} />
              <h4 className="font-semibold text-xs tracking-wider uppercase text-slate-200">
                {status}
              </h4>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-300">
              {count}
            </span>
          </div>

          {/* Cards List */}
          <div className="flex-1 space-y-3 overflow-y-auto max-h-[70vh] pr-1">
            {items.length === 0 ? (
              <div className="h-28 rounded-xl border border-dashed border-slate-800 flex items-center justify-center text-xs text-slate-500">
                No applications
              </div>
            ) : (
              items.map((app) => {
                const job = app.job || {};
                return (
                  <div
                    key={app._id}
                    className="group relative p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      {/* Job Header */}
                      <div className="flex items-start justify-between gap-1 mb-2">
                        <Link
                          to={job._id ? `/jobs/${job._id}` : '#'}
                          className="font-semibold text-xs text-white hover:text-brand-accent line-clamp-1"
                        >
                          {job.title || 'Untitled Job'}
                        </Link>

                        <div className="relative">
                          <button
                            onClick={() => setActiveMenuId(activeMenuId === app._id ? null : app._id)}
                            className="p-1 rounded text-slate-400 hover:text-white"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>

                          {activeMenuId === app._id && (
                            <div
                              className="absolute right-0 mt-1 w-40 rounded-xl bg-slate-900 border border-slate-800 shadow-xl py-1 z-20 text-xs"
                              onMouseLeave={() => setActiveMenuId(null)}
                            >
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onEditNotes(app);
                                }}
                                className="w-full text-left px-3 py-1.5 text-slate-300 hover:bg-slate-800 flex items-center space-x-2"
                              >
                                <Edit3 className="w-3 h-3 text-indigo-400" />
                                <span>Edit Notes</span>
                              </button>
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onDeleteApplication(app._id);
                                }}
                                className="w-full text-left px-3 py-1.5 text-rose-400 hover:bg-slate-800 flex items-center space-x-2"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete Record</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 mb-2.5">
                        <Building2 className="w-3 h-3 text-slate-500" />
                        <span className="truncate">{job.company || 'Unknown Company'}</span>
                      </div>

                      {/* Notes snippet */}
                      {app.notes ? (
                        <p className="text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80 line-clamp-2 mb-2 italic">
                          "{app.notes}"
                        </p>
                      ) : null}

                      {/* Match Score Badge if recorded */}
                      {app.matchScoreAtApplication > 0 && (
                        <div className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 mb-2">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>{app.matchScoreAtApplication}% Match</span>
                        </div>
                      )}
                    </div>

                    {/* Card Footer: Date & Move Status dropdown */}
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{formatDate(app.appliedDate)}</span>
                      </div>

                      {/* Status quick select */}
                      <select
                        value={app.status}
                        onChange={(e) => onUpdateStatus(app._id, e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] text-slate-300 focus:outline-none focus:border-brand-primary cursor-pointer"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

