import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import ConfirmModal from '../components/common/ConfirmModal';
import { resumeAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Award,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ResumePage() {
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const [resumeData, setResumeData] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const fetchResume = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await resumeAPI.get();
      setResumeData(res.resume || null);
      setAnalysis(res.analysis || null);
    } catch (err) {
      setError(err.message || 'Failed to fetch resume details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResume();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds the 5MB limit.');
      return;
    }

    // Validate extension
    const validExts = ['.pdf', '.docx', '.doc'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!validExts.includes(fileExt)) {
      toast.error('Please upload a valid PDF or DOCX resume document.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      setUploading(true);
      const res = await resumeAPI.upload(formData);
      setResumeData(res.resume);
      setAnalysis(res.analysis);
      toast.success('Resume parsed and analyzed successfully!');
    } catch (err) {
      toast.error(err.message || 'Resume upload failed. Please verify format.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteResume = async () => {
    try {
      await resumeAPI.delete();
      setResumeData(null);
      setAnalysis(null);
      setDeleteModalOpen(false);
      toast.success('Resume deleted successfully.');
    } catch (err) {
      toast.error(err.message || 'Failed to remove resume.');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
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
                Document Intelligence
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                Resume Manager & Analysis
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Upload your resume in PDF or DOCX format for instant NLP skill extraction and career evaluation.
              </p>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchResume} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Analyzing resume telemetry..." />
          ) : (
            <div className="space-y-6">
              {/* Upload Dropzone */}
              <div className="p-8 rounded-3xl bg-slate-900/60 border-2 border-dashed border-slate-800 hover:border-brand-primary/50 transition-all text-center relative overflow-hidden group">
                <input
                  type="file"
                  id="resume-file"
                  accept=".pdf,.docx,.doc"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />

                <div className="max-w-md mx-auto space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-brand-primary flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                    {uploading ? (
                      <RefreshCw className="w-6 h-6 animate-spin text-brand-accent" />
                    ) : (
                      <UploadCloud className="w-7 h-7" />
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white">
                      {uploading ? 'Extracting & Analyzing Resume...' : 'Click or Drag Resume File Here'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Supports PDF and DOCX up to 5MB. Automatic extraction of skills, education, and credentials.
                    </p>
                  </div>

                  <span className="inline-block px-4 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-glow-primary">
                    Select Document
                  </span>
                </div>
              </div>

              {/* Uploaded Resume Details Card */}
              {resumeData && resumeData.fileName ? (
                <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6 shadow-soft-card">
                  {/* File Metadata Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-brand-primary flex items-center justify-center">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white truncate max-w-sm">
                          {resumeData.originalName || resumeData.fileName}
                        </h4>
                        <p className="text-xs text-slate-400">
                          {formatFileSize(resumeData.fileSize)} • Uploaded on{' '}
                          {new Date(resumeData.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setDeleteModalOpen(true)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 flex items-center space-x-1.5 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Resume</span>
                      </button>
                    </div>
                  </div>

                  {/* Analysis Breakdown */}
                  {analysis && (
                    <div className="space-y-6">
                      {/* Summary */}
                      {analysis.summary && (
                        <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/20 text-xs text-indigo-200">
                          <span className="font-semibold block mb-0.5">Resume Parser Telemetry:</span>
                          <p className="leading-relaxed opacity-90">{analysis.summary}</p>
                        </div>
                      )}

                      {/* Extracted Skills */}
                      <div>
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center space-x-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Identified Technical Skills ({analysis.skills?.length || 0})</span>
                        </h5>
                        <div className="flex flex-wrap gap-1.5">
                          {(analysis.skills || []).map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Recommended Roles */}
                      {analysis.recommendedRoles && analysis.recommendedRoles.length > 0 && (
                        <div>
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center space-x-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
                            <span>Recommended Job Roles</span>
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {analysis.recommendedRoles.map((role) => (
                              <span
                                key={role}
                                className="px-3 py-1 rounded-xl text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                              >
                                {role}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Missing Information Alerts */}
                      {analysis.missingInformation && analysis.missingInformation.length > 0 && (
                        <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/20 text-xs space-y-1.5">
                          <span className="font-bold text-amber-300 flex items-center space-x-1.5">
                            <AlertTriangle className="w-4 h-4 text-amber-400" />
                            <span>Missing Profile Information Detected</span>
                          </span>
                          <ul className="list-disc list-inside space-y-0.5 text-slate-400 pl-1">
                            {analysis.missingInformation.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Actionable Improvement Suggestions */}
                      {analysis.suggestions && analysis.suggestions.length > 0 && (
                        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
                          <span className="font-bold text-slate-200 flex items-center space-x-1.5">
                            <Lightbulb className="w-4 h-4 text-yellow-400" />
                            <span>AI Resume Improvement Suggestions</span>
                          </span>
                          <ul className="space-y-1.5 text-slate-400">
                            {analysis.suggestions.map((sug, i) => (
                              <li key={i} className="flex items-start space-x-2">
                                <span className="text-brand-primary font-bold mt-0.5">•</span>
                                <span>{sug}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <Link
                      to="/profile"
                      className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center space-x-1.5 transition-colors"
                    >
                      <span>Review & Edit Profile Skills</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-400">
                  No resume on record. Upload your PDF or DOCX file to enable automatic AI text extraction.
                </div>
              )}
            </div>
          )}

          {/* Delete Confirmation Modal */}
          <ConfirmModal
            isOpen={deleteModalOpen}
            title="Remove Resume Document"
            message="Are you sure you want to delete your stored resume? Extracted skills will remain in your profile unless manually edited."
            confirmText="Delete Document"
            isDanger={true}
            onConfirm={handleDeleteResume}
            onCancel={() => setDeleteModalOpen(false)}
          />
        </main>
      </div>

      <Footer />
    </div>
  );
}

