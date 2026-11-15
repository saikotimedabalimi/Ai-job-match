import React from 'react';
import { CheckCircle2, AlertCircle, Sparkles, HelpCircle } from 'lucide-react';

export default function MatchScoreCard({ matchAnalysis, compact = false }) {
  if (!matchAnalysis) {
    return (
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
        Sign in and complete your profile or upload a resume to calculate real-time AI job compatibility.
      </div>
    );
  }

  const {
    matchScore = 0,
    matchedSkills = [],
    missingSkills = [],
    reasons = [],
    concerns = [],
    breakdown = {},
    disclaimer = 'Estimated compatibility score based on current profile data. Not a hiring guarantee.',
  } = matchAnalysis;

  // Determine score color
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 60) return 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10';
    if (score >= 40) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  };

  const getScoreGradient = (score) => {
    if (score >= 80) return 'from-emerald-500 to-teal-400';
    if (score >= 60) return 'from-indigo-500 to-cyan-400';
    if (score >= 40) return 'from-amber-500 to-yellow-400';
    return 'from-rose-500 to-orange-400';
  };

  if (compact) {
    return (
      <div className="flex items-center space-x-2">
        <div className={`px-2.5 py-1 rounded-lg border font-bold text-xs flex items-center space-x-1 ${getScoreColor(matchScore)}`}>
          <Sparkles className="w-3 h-3" />
          <span>{matchScore}% Match</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 shadow-soft-card space-y-5">
      {/* Top Banner with Score */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800/80 gap-3">
        <div className="flex items-center space-x-3">
          <div className={`w-14 h-14 rounded-2xl border flex flex-col items-center justify-center font-extrabold shadow-inner ${getScoreColor(matchScore)}`}>
            <span className="text-xl leading-none">{matchScore}%</span>
            <span className="text-[9px] uppercase tracking-wider font-semibold opacity-80">Match</span>
          </div>
          <div>
            <h4 className="font-semibold text-white text-base flex items-center">
              AI Compatibility Analysis
              <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                Formula v2.0
              </span>
            </h4>
            <p className="text-xs text-slate-400">
              {matchScore >= 75
                ? 'High probability match based on your technical credentials and target role.'
                : matchScore >= 50
                ? 'Moderate match. Review missing skills to bridge the gap.'
                : 'Foundational gaps identified. Consider learning the suggested skills.'}
            </p>
          </div>
        </div>
      </div>

      {/* Factor Breakdown Weights */}
      {breakdown && Object.keys(breakdown).length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Weighted Factor Breakdown
          </h5>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Skills (40%)</span>
              <span className="font-bold text-slate-200">{breakdown.skillScore || 0}%</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Experience (20%)</span>
              <span className="font-bold text-slate-200">{breakdown.experienceScore || 0}%</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Role Fit (20%)</span>
              <span className="font-bold text-slate-200">{breakdown.roleRelevanceScore || 0}%</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Education (10%)</span>
              <span className="font-bold text-slate-200">{breakdown.educationScore || 0}%</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Location (10%)</span>
              <span className="font-bold text-slate-200">{breakdown.locationScore || 0}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Matched vs Missing Skills */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div>
          <h5 className="text-xs font-semibold text-emerald-400 flex items-center space-x-1.5 mb-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Matching Skills ({matchedSkills.length})</span>
          </h5>
          <div className="flex flex-wrap gap-1.5">
            {matchedSkills.length > 0 ? (
              matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500 italic">No matching skills detected in current profile.</span>
            )}
          </div>
        </div>

        <div>
          <h5 className="text-xs font-semibold text-rose-400 flex items-center space-x-1.5 mb-2">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Missing Skills to Learn ({missingSkills.length})</span>
          </h5>
          <div className="flex flex-wrap gap-1.5">
            {missingSkills.length > 0 ? (
              missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-500/10 text-rose-300 border border-rose-500/20"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-emerald-400 font-medium">Full skill overlap achieved!</span>
            )}
          </div>
        </div>
      </div>

      {/* Reasons & Concerns */}
      <div className="pt-2 border-t border-slate-800/80 space-y-2 text-xs">
        {reasons && reasons.length > 0 && (
          <div>
            <span className="font-semibold text-slate-300 block mb-1">Why you match:</span>
            <ul className="list-disc list-inside space-y-0.5 text-slate-400">
              {reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {concerns && concerns.length > 0 && (
          <div className="pt-1">
            <span className="font-semibold text-amber-300/90 block mb-1">Items to consider:</span>
            <ul className="list-disc list-inside space-y-0.5 text-slate-400">
              {concerns.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="pt-2 text-[11px] text-slate-500 italic flex items-center space-x-1">
        <HelpCircle className="w-3.5 h-3.5 flex-shrink-0" />
        <span>{disclaimer}</span>
      </div>
    </div>
  );
}

