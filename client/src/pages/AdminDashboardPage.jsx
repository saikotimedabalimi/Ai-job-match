import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import AdminSidebar from '../components/layout/AdminSidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { adminAPI } from '../services/api';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  FileCheck2,
  Bookmark,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  UserX,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({});
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashRes, analyticsRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getAnalytics().catch(() => ({})),
      ]);

      setStats(dashRes.stats || {});
      setRecentUsers(dashRes.recentUsers || []);
      setRecentApplications(dashRes.recentApplications || []);
      setAnalytics(analyticsRes);
    } catch (err) {
      setError(err.message || 'Failed to load administrative telemetry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const COLORS = ['#6366F1', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];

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
                System Administration
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <ShieldCheck className="w-7 h-7 text-brand-accent" />
                <span>Admin Operations Center</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Monitor platform health, candidate registrations, job postings, and application pipelines.
              </p>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchAdminData} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Aggregating administrative metrics..." />
          ) : (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Total Users</span>
                    <Users className="w-4 h-4 text-brand-primary" />
                  </div>
                  <div className="text-2xl font-black text-white">{stats.totalUsers || 0}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Platform Accounts</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Active Users</span>
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black text-emerald-400">{stats.activeUsers || 0}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Enabled Accounts</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Disabled</span>
                    <UserX className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-2xl font-black text-rose-400">{stats.disabledUsers || 0}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Suspended</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Job Postings</span>
                    <Briefcase className="w-4 h-4 text-brand-accent" />
                  </div>
                  <div className="text-2xl font-black text-brand-accent">{stats.totalJobs || 0}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Active Roles</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Applications</span>
                    <FileCheck2 className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="text-2xl font-black text-purple-400">{stats.totalApplications || 0}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Logged Tracks</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[11px] font-medium">Saved Jobs</span>
                    <Bookmark className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl font-black text-amber-400">{stats.totalSavedJobs || 0}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Bookmarked</div>
                </div>
              </div>

              {/* Charts Row */}
              {analytics && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Monthly Registrations & Applications Chart */}
                  <div className="lg:col-span-7 p-5 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-white text-sm uppercase tracking-wider">
                          Monthly User & Application Growth
                        </h3>
                        <p className="text-xs text-slate-400">Platform activity trends across past 6 months</p>
                      </div>
                    </div>
                    <div className="h-60 w-full pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.monthlyRegistrations || []}>
                          <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                          <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#0F172A',
                              borderColor: '#334155',
                              borderRadius: '10px',
                              color: '#F8FAFC',
                              fontSize: '12px',
                            }}
                          />
                          <Bar dataKey="users" name="New Candidates" fill="#6366F1" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="applications" name="Job Applications" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Top Requested Market Skills */}
                  <div className="lg:col-span-5 p-5 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-4 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-white text-sm uppercase tracking-wider">
                        Top Technical Skills Demanded
                      </h3>
                      <p className="text-xs text-slate-400 mb-3">Extracted from active job vacancy requirements</p>

                      <div className="space-y-2">
                        {(analytics.topSkills || []).slice(0, 6).map((item, i) => (
                          <div key={i} className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-300">{item.skill}</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-24 h-2 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full bg-brand-primary rounded-full"
                                  style={{ width: `${Math.min(100, item.count * 12)}%` }}
                                />
                              </div>
                              <span className="font-bold text-slate-400 text-[11px] w-6 text-right">
                                {item.count}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Link
                      to="/admin/analytics"
                      className="w-full py-2.5 rounded-xl text-xs font-semibold text-brand-accent bg-cyan-950/20 hover:bg-cyan-950/40 border border-cyan-500/20 text-center flex items-center justify-center space-x-1 transition-colors mt-2"
                    >
                      <span>Explore In-Depth Analytics</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Recent Users & Applications Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Users */}
                <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-sm">Recent Registered Candidates</h3>
                    <Link to="/admin/users" className="text-xs font-semibold text-brand-accent hover:underline">
                      Manage Users
                    </Link>
                  </div>

                  <div className="divide-y divide-slate-800">
                    {recentUsers.map((u) => (
                      <div key={u._id} className="py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <h5 className="font-semibold text-white">{u.name}</h5>
                          <p className="text-slate-400">{u.email} • {u.profile?.location || 'India'}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {u.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Applications */}
                <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-sm">Recent Application Submissions</h3>
                    <Link to="/admin/applications" className="text-xs font-semibold text-brand-accent hover:underline">
                      View All
                    </Link>
                  </div>

                  <div className="divide-y divide-slate-800">
                    {recentApplications.map((app) => (
                      <div key={app._id} className="py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <h5 className="font-semibold text-white">{app.job?.title || 'Job Opening'}</h5>
                          <p className="text-slate-400">
                            Candidate: {app.user?.name} • {app.job?.company}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/15 text-indigo-300">
                          {app.status}
                        </span>
                      </div>
                    ))}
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

