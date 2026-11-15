import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import JobCard from '../components/jobs/JobCard';
import { jobsAPI, applicationsAPI } from '../services/api';
import {
  Sparkles,
  Bookmark,
  Send,
  Calendar,
  Award,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileText,
  BarChart2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [appStats, setAppStats] = useState({
    Saved: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
    total: 0,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [recRes, savedRes, appRes, statsRes] = await Promise.all([
        jobsAPI.getRecommendations({ limit: 4 }).catch(() => ({ recommendations: [] })),
        jobsAPI.getSaved().catch(() => ({ jobs: [] })),
        applicationsAPI.getAll({ limit: 5 }).catch(() => ({ applications: [] })),
        applicationsAPI.getStats().catch(() => ({ stats: {} })),
      ]);

      setRecommendedJobs(recRes.recommendations || []);
      setSavedJobs(savedRes.jobs || []);
      setApplications(appRes.applications || []);
      if (statsRes.stats) setAppStats(statsRes.stats);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const profile = user?.profile || {};
  const completion = profile.profileCompletion || 25;

  // Calculate Average Match Score
  const avgMatchScore =
    recommendedJobs.length > 0
      ? Math.round(
          recommendedJobs.reduce((acc, curr) => acc + (curr.matchScore || 0), 0) /
            recommendedJobs.length
        )
      : 82;

  // Recharts application stage breakdown data
  const chartData = [
    { stage: 'Applied', count: appStats.Applied || 0, fill: '#3B82F6' },
    { stage: 'Assessment', count: appStats.Assessment || 0, fill: '#8B5CF6' },
    { stage: 'Interview', count: appStats.Interview || 0, fill: '#F59E0B' },
    { stage: 'Offer', count: appStats.Offer || 0, fill: '#10B981' },
    { stage: 'Rejected', count: appStats.Rejected || 0, fill: '#EF4444' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 overflow-y-auto">
          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
            <div>
              <span className="text-xs font-semibold text-brand-accent tracking-wider uppercase">
                Candidate Control Center
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                Welcome back, {user?.name || 'Candidate'}!
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Target Role: <span className="font-semibold text-indigo-300">{profile.targetRole || 'Full Stack Engineer'}</span> • Location: {profile.location || 'India'}
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <Link
                to="/resume"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 flex items-center space-x-1.5 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-brand-primary" />
                <span>Upload Resume</span>
              </Link>
              <Link
                to="/recommendations"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 shadow-glow-primary flex items-center space-x-1.5 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Recommendations</span>
              </Link>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchData} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Loading real-time candidate metrics..." />
          ) : (
            <>
              {/* Statistics Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Profile Score</span>
                    <Award className="w-4 h-4 text-brand-accent" />
                  </div>
                  <div className="text-2xl font-black text-white">{completion}%</div>
                  <div className="text-[10px] text-slate-400 mt-1">Readiness Level</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Avg Match</span>
                    <Sparkles className="w-4 h-4 text-brand-primary" />
                  </div>
                  <div className="text-2xl font-black text-indigo-400">{avgMatchScore}%</div>
                  <div className="text-[10px] text-slate-400 mt-1">AI Compatibility</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Recommended</span>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black text-emerald-400">{recommendedJobs.length}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Top Job Fits</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Applications</span>
                    <Send className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl font-black text-blue-400">{appStats.total || 0}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Submitted</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Interviews</span>
                    <Calendar className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl font-black text-amber-400">{appStats.Interview || 0}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Scheduled</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Saved Jobs</span>
                    <Bookmark className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="text-2xl font-black text-purple-400">{savedJobs.length}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Bookmarks</div>
                </div>
              </div>

              {/* Charts & Skills Overview Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Application Pipeline Recharts Chart */}
                <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-white text-base">Application Funnel Breakdown</h3>
                      <p className="text-xs text-slate-400">Current progress of submitted applications</p>
                    </div>
                    <Link
                      to="/applications"
                      className="text-xs font-semibold text-brand-primary hover:underline flex items-center space-x-1"
                    >
                      <span>Open Kanban</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="h-60 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <XAxis dataKey="stage" stroke="#64748B" fontSize={11} tickLine={false} />
                        <YAxis stroke="#64748B" fontSize={11} tickLine={false} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0F172A',
                            borderColor: '#334155',
                            borderRadius: '10px',
                            color: '#F8FAFC',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Skills & Gap Overview */}
                <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-white text-base">Candidate Skills Matrix</h3>
                      <Link to="/profile" className="text-xs font-semibold text-brand-primary hover:underline">
                        Manage Skills
                      </Link>
                    </div>
                    <p className="text-xs text-slate-400 mb-4">
                      Documented technical competencies and high-impact skills to acquire.
                    </p>

                    <div className="space-y-3">
                      <div>
                        <span className="text-[11px] font-semibold text-emerald-400 flex items-center space-x-1.5 mb-2">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Active Profile Skills ({profile.skills?.length || 0})</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {(profile.skills || []).slice(0, 6).map((s, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                            >
                              {typeof s === 'string' ? s : s.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800/80">
                        <span className="text-[11px] font-semibold text-amber-400 flex items-center space-x-1.5 mb-2">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Recommended Skills to Unlock 95%+ Jobs</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {['Docker', 'AWS', 'TypeScript', 'Redis', 'CI/CD'].map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20"
                            >
                              + {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/career-advisor"
                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-center flex items-center justify-center space-x-1.5 transition-colors mt-4"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
                    <span>Generate AI Skill Roadmap</span>
                  </Link>
                </div>
              </div>

              {/* Section A: Top Recommended Jobs */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                      <Sparkles className="w-5 h-5 text-brand-primary" />
                      <span>Top AI Recommended Jobs For You</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Calculated from your current skills, education, and target career preferences.
                    </p>
                  </div>
                  <Link
                    to="/recommendations"
                    className="text-xs font-semibold text-brand-primary hover:underline flex items-center space-x-1"
                  >
                    <span>View All Recommendations</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recommendedJobs.length > 0 ? (
                    recommendedJobs.map((job) => (
                      <JobCard key={job._id} job={job} />
                    ))
                  ) : (
                    <div className="md:col-span-2 p-8 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400 text-xs">
                      No matching recommendations generated yet. Update your skills in the Profile Builder.
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Applications Section */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-base">Recent Application Tracking</h3>
                  <Link to="/applications" className="text-xs font-semibold text-brand-primary hover:underline">
                    View Tracker
                  </Link>
                </div>

                <div className="divide-y divide-slate-800/80">
                  {applications.length > 0 ? (
                    applications.map((app) => (
                      <div key={app._id} className="py-3 flex items-center justify-between text-xs">
                        <div>
                          <h5 className="font-semibold text-white">{app.job?.title || 'Job Opening'}</h5>
                          <p className="text-slate-400">{app.job?.company} • Applied on {new Date(app.appliedDate).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                          app.status === 'Interview' ? 'bg-amber-500/20 text-amber-300' :
                          app.status === 'Offer' ? 'bg-emerald-500/20 text-emerald-300' :
                          app.status === 'Assessment' ? 'bg-purple-500/20 text-purple-300' :
                          'bg-blue-500/20 text-blue-300'
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 py-3">No active job applications tracked yet.</p>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

