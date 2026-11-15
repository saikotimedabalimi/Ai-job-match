import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import AdminSidebar from '../components/layout/AdminSidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import ConfirmModal from '../components/common/ConfirmModal';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Briefcase,
  Search,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  Save,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminJobsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Job Modal state (Create & Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [savingJob, setSavingJob] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const initialJobForm = {
    _id: '',
    title: '',
    company: '',
    location: 'Bengaluru, India',
    jobType: 'Full-time',
    experienceLevel: 'Entry-level',
    minSalary: 8,
    maxSalary: 14,
    skills: 'React, Node.js, JavaScript, MongoDB',
    description: '',
    source: 'Direct',
    sourceUrl: 'https://example.com/apply',
  };

  const [jobForm, setJobForm] = useState(initialJobForm);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminAPI.getJobs({
        search,
        page,
        limit: 10,
      });
      setJobs(res.jobs || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err.message || 'Failed to fetch job postings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [search, page]);

  const handleOpenCreate = () => {
    setIsEditing(false);
    setJobForm(initialJobForm);
    setModalOpen(true);
  };

  const handleOpenEdit = (job) => {
    setIsEditing(true);
    setJobForm({
      _id: job._id,
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      jobType: job.jobType || 'Full-time',
      experienceLevel: job.experienceLevel || 'Entry-level',
      minSalary: job.salary?.min || 8,
      maxSalary: job.salary?.max || 14,
      skills: (job.skills || []).join(', '),
      description: job.description || '',
      source: job.source || 'Direct',
      sourceUrl: job.sourceUrl || 'https://example.com/apply',
    });
    setModalOpen(true);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    try {
      setSavingJob(true);
      const payload = {
        title: jobForm.title,
        company: jobForm.company,
        location: jobForm.location,
        jobType: jobForm.jobType,
        experienceLevel: jobForm.experienceLevel,
        salary: { min: Number(jobForm.minSalary), max: Number(jobForm.maxSalary), period: 'LPA' },
        skills: jobForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
        description: jobForm.description,
        source: jobForm.source,
        sourceUrl: jobForm.sourceUrl,
      };

      if (isEditing) {
        await adminAPI.updateJob(jobForm._id, payload);
        toast.success('Job posting updated successfully!');
      } else {
        await adminAPI.createJob(payload);
        toast.success('New job opening published to live feed!');
      }

      setModalOpen(false);
      fetchJobs();
    } catch (err) {
      toast.error(err.message || 'Failed to save job posting.');
    } finally {
      setSavingJob(false);
    }
  };

  const handleDeleteJob = async () => {
    if (!deleteTargetId) return;
    try {
      await adminAPI.deleteJob(deleteTargetId);
      toast.success('Job posting removed successfully.');
      setDeleteTargetId(null);
      fetchJobs();
    } catch (err) {
      toast.error(err.message || 'Failed to delete job posting.');
    }
  };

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
                Inventory Management
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <Briefcase className="w-7 h-7 text-brand-accent" />
                <span>Job Postings Catalog ({total})</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Add, modify, and review software job opportunities displayed across the platform.
              </p>
            </div>

            <button
              onClick={handleOpenCreate}
              className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 shadow-glow-primary flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Job</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
            <div className="w-full sm:w-80 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search job title or company..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchJobs} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Loading active job records..." />
          ) : (
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card overflow-x-auto space-y-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Title & Company</th>
                    <th className="pb-3">Location</th>
                    <th className="pb-3">Job Type</th>
                    <th className="pb-3">Experience</th>
                    <th className="pb-3">Salary</th>
                    <th className="pb-3">Source</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {jobs.map((job) => (
                    <tr key={job._id} className="hover:bg-slate-850/50">
                      <td className="py-3 font-semibold text-white">
                        <Link to={`/jobs/${job._id}`} className="hover:text-brand-accent">
                          {job.title}
                        </Link>
                        <div className="text-[11px] text-slate-400 font-normal">{job.company}</div>
                      </td>
                      <td className="py-3 text-slate-300">{job.location}</td>
                      <td className="py-3 text-slate-300">{job.jobType}</td>
                      <td className="py-3 text-slate-300">{job.experienceLevel}</td>
                      <td className="py-3 font-semibold text-emerald-400">
                        ₹ {job.salary?.min}-{job.salary?.max} {job.salary?.period || 'LPA'}
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                          {job.source}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(job)}
                          className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
                          title="Edit Job"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(job._id)}
                          className="p-1.5 rounded-lg text-rose-400 hover:bg-slate-800"
                          title="Delete Job"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
                  <span>Page {page} of {totalPages}</span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 disabled:opacity-40"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Job Create/Edit Modal */}
          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
              <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-slate-100 shadow-2xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="font-bold text-base text-white">
                    {isEditing ? 'Edit Job Posting' : 'Add New Job Opening'}
                  </h3>
                  <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveJob} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Job Title *</label>
                      <input
                        type="text"
                        required
                        value={jobForm.title}
                        onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                        placeholder="e.g. Full Stack MERN Developer"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Company Name *</label>
                      <input
                        type="text"
                        required
                        value={jobForm.company}
                        onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                        placeholder="e.g. Razorpay"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Location *</label>
                      <input
                        type="text"
                        required
                        value={jobForm.location}
                        onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Job Type</label>
                      <select
                        value={jobForm.jobType}
                        onChange={(e) => setJobForm({ ...jobForm, jobType: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Remote">Remote</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="Internship">Internship</option>
                        <option value="Contract">Contract</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Experience Level</label>
                      <select
                        value={jobForm.experienceLevel}
                        onChange={(e) => setJobForm({ ...jobForm, experienceLevel: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                      >
                        <option value="Fresher">Fresher (0 yrs)</option>
                        <option value="Entry-level">Entry-level (0-2 yrs)</option>
                        <option value="Mid-level">Mid-level (2-5 yrs)</option>
                        <option value="Senior-level">Senior-level (5+ yrs)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Min Salary (LPA)</label>
                      <input
                        type="number"
                        value={jobForm.minSalary}
                        onChange={(e) => setJobForm({ ...jobForm, minSalary: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Max Salary (LPA)</label>
                      <input
                        type="number"
                        value={jobForm.maxSalary}
                        onChange={(e) => setJobForm({ ...jobForm, maxSalary: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Required Skills (comma-separated) *
                    </label>
                    <input
                      type="text"
                      required
                      value={jobForm.skills}
                      onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })}
                      placeholder="React, Node.js, MongoDB, Express.js"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Job Description *</label>
                    <textarea
                      rows="4"
                      required
                      value={jobForm.description}
                      onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                      placeholder="Describe the opportunity, technical stack, and core goals..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Job Source Label</label>
                      <input
                        type="text"
                        value={jobForm.source}
                        onChange={(e) => setJobForm({ ...jobForm, source: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Original Application URL</label>
                      <input
                        type="url"
                        value={jobForm.sourceUrl}
                        onChange={(e) => setJobForm({ ...jobForm, sourceUrl: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-slate-400 hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingJob}
                      className="px-6 py-2 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-glow-primary flex items-center space-x-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingJob ? 'Saving...' : 'Save Job Opening'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Delete confirmation */}
          <ConfirmModal
            isOpen={!!deleteTargetId}
            title="Delete Job Opportunity"
            message="Are you sure you want to permanently delete this job listing? Connected applications and bookmarks will be cleaned up."
            confirmText="Delete Job"
            isDanger={true}
            onConfirm={handleDeleteJob}
            onCancel={() => setDeleteTargetId(null)}
          />
        </main>
      </div>

      <Footer />
    </div>
  );
}

