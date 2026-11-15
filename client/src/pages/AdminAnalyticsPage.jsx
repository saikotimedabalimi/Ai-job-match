import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import AdminSidebar from '../components/layout/AdminSidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { adminAPI } from '../services/api';
import { BarChart3, TrendingUp, PieChart as PieIcon, Activity } from 'lucide-react';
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
  Legend,
} from 'recharts';

export default function AdminAnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminAPI.getAnalytics();
      setAnalytics(res);
    } catch (err) {
      setError(err.message || 'Failed to load deep analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const PIE_COLORS = ['#6366F1', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <AdminSidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
          {/* Header */}
          <div className="pb-6 border-b border-slate-800">
            <span className="text-xs font-semibold text-brand-accent tracking-wider uppercase">
              Business Intelligence & Reporting
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
              <BarChart3 className="w-7 h-7 text-brand-accent" />
              <span>Platform Intelligence & Deep Analytics</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Cross-sectional visualizations of skill market demands, candidate application flow, and job types.
            </p>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchAnalytics} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Processing analytics aggregation pipelines..." />
          ) : !analytics ? (
            <div className="p-12 text-center text-xs text-slate-400">No analytics data available.</div>
          ) : (
            <div className="space-y-6">
              {/* Row 1: Top Demanded Skills & Application Pipeline */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Demanded Skills Bar Chart */}
                <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-4">
                  <div className="flex items-center space-x-2 text-brand-primary">
                    <Activity className="w-5 h-5" />
                    <h3 className="font-bold text-sm uppercase tracking-wider text-white">
                      Market Demand: Top 10 Technical Skills
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400">Number of job postings requiring each specific technology</p>

                  <div className="h-64 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.topSkills || []} layout="vertical" margin={{ left: 15, right: 20 }}>
                        <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} />
                        <YAxis dataKey="skill" type="category" stroke="#64748B" fontSize={11} tickLine={false} width={80} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0F172A',
                            borderColor: '#334155',
                            borderRadius: '10px',
                            color: '#F8FAFC',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="count" fill="#6366F1" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Job Types Distribution Pie Chart */}
                <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-4">
                  <div className="flex items-center space-x-2 text-brand-accent">
                    <PieIcon className="w-5 h-5" />
                    <h3 className="font-bold text-sm uppercase tracking-wider text-white">
                      Job Offerings By Employment Type
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400">Distribution of Full-time, Remote, Hybrid, and Internship roles</p>

                  <div className="h-64 w-full pt-2 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.jobsByType || []}
                          dataKey="count"
                          nameKey="type"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                        >
                          {(analytics.jobsByType || []).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0F172A',
                            borderColor: '#334155',
                            borderRadius: '10px',
                            color: '#F8FAFC',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Row 2: Applications Pipeline Breakdown */}
              <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card space-y-4">
                <div className="flex items-center space-x-2 text-emerald-400">
                  <TrendingUp className="w-5 h-5" />
                  <h3 className="font-bold text-sm uppercase tracking-wider text-white">
                    Platform Application Pipeline Conversion
                  </h3>
                </div>
                <p className="text-xs text-slate-400">Cumulative application counts by active status stage</p>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 pt-2">
                  {(analytics.applicationsByStatus || []).map((item, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                      <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                        {item.status}
                      </span>
                      <span className="text-2xl font-black text-white mt-1 block">
                        {item.count}
                      </span>
                    </div>
                  ))}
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

