import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { careerAdvisorAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Sparkles,
  TrendingUp,
  Target,
  BookOpen,
  Code2,
  Award,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Layers,
  ArrowRight,
  Send,
  History,
} from 'lucide-react';

export default function CareerAdvisorPage() {
  const [loading, setLoading] = useState(false);
  const [fetchingHistory, setFetchingHistory] = useState(true);
  const [error, setError] = useState(null);

  const [targetRole, setTargetRole] = useState('Full Stack MERN Developer');
  const [customQuestion, setCustomQuestion] = useState('');
  const [currentAdvice, setCurrentAdvice] = useState(null);
  const [adviceHistory, setAdviceHistory] = useState([]);

  const suggestedQuestions = [
    'What skills do I need to become a Data Analyst?',
    'Which jobs match my current skills?',
    'What should I learn after Python?',
    'How can I become a Machine Learning Engineer?',
    'What projects should I build?',
    'Why am I not matching this job?',
    'What skills are missing from my resume?',
  ];

  const fetchHistory = async () => {
    try {
      setFetchingHistory(true);
      const res = await careerAdvisorAPI.getHistory();
      setAdviceHistory(res.history || []);
      if (res.history && res.history.length > 0) {
        setCurrentAdvice(res.history[0].generatedAdvice);
      }
    } catch (err) {
      // ignore
    } finally {
      setFetchingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleGenerate = async (question = '') => {
    try {
      setLoading(true);
      setError(null);
      const res = await careerAdvisorAPI.generate({
        targetRole,
        customQuestion: question || customQuestion,
      });
      setCurrentAdvice(res.advice);
      toast.success('Career strategy roadmap generated!');
      fetchHistory();
    } catch (err) {
      setError(err.message || 'Failed to generate career guidance.');
    } finally {
      setLoading(false);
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
                Intelligent Mentorship
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <TrendingUp className="w-7 h-7 text-brand-primary" />
                <span>AI Career Advisor</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Receive customized skill-gap analyses, milestone roadmaps, recommended portfolio projects, and interview questions.
              </p>
            </div>
          </div>

          {/* Prompt & Target Role Input Bar */}
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-soft-card">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Target Role / Domain
                </label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 font-medium focus:outline-none focus:border-brand-primary"
                >
                  <option value="Full Stack MERN Developer">Full Stack MERN Developer</option>
                  <option value="Frontend React Developer">Frontend React Developer</option>
                  <option value="Data Analyst">Data Analyst / BI Specialist</option>
                  <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                </select>
              </div>

              <div className="sm:col-span-7">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Custom Career Question or Objective
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="e.g. What should I learn after React? Which projects should I build?"
                    value={customQuestion}
                    onChange={(e) => setCustomQuestion(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
                  />
                  <button
                    onClick={() => handleGenerate()}
                    disabled={loading}
                    className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 shadow-glow-primary flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{loading ? 'Analyzing...' : 'Generate Guidance'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Suggested Question Chips */}
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block mb-2">
                Suggested Advisor Questions:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCustomQuestion(q);
                      handleGenerate(q);
                    }}
                    className="px-3 py-1 rounded-xl text-[11px] font-medium bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={() => handleGenerate()} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Synthesizing multi-phase career roadmap..." />
          ) : currentAdvice ? (
            <div className="space-y-6">
              {/* Profile Summary & Gaps */}
              <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
                <div className="flex items-center space-x-2 text-brand-primary">
                  <Target className="w-5 h-5" />
                  <h3 className="font-bold text-base text-white">Career Alignment Summary</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {currentAdvice.summary}
                </p>

                {/* Strong vs Missing Skills */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800/80 text-xs">
                  <div>
                    <span className="font-semibold text-emerald-400 flex items-center space-x-1 mb-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Strong Skills ({currentAdvice.strongSkills?.length || 0})</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(currentAdvice.strongSkills || []).map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded text-[11px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold text-rose-400 flex items-center space-x-1 mb-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Skill Gaps to Bridge</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(currentAdvice.skillGaps || []).map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded text-[11px] bg-rose-500/10 text-rose-300 border border-rose-500/20">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold text-indigo-400 flex items-center space-x-1 mb-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Suggested Roles</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(currentAdvice.suggestedRoles || []).map((r) => (
                        <span key={r} className="px-2 py-0.5 rounded text-[11px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Career Roadmap Milestones */}
              {currentAdvice.careerRoadmap && currentAdvice.careerRoadmap.length > 0 && (
                <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
                  <h3 className="font-bold text-base text-white flex items-center space-x-2">
                    <Layers className="w-5 h-5 text-brand-accent" />
                    <span>Multi-Phase Career Execution Roadmap</span>
                  </h3>

                  <div className="space-y-4 pt-2">
                    {currentAdvice.careerRoadmap.map((step) => (
                      <div
                        key={step.step}
                        className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 relative"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-brand-primary">
                            Phase {step.step}: {step.title}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                            {step.timeframe}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{step.description}</p>
                        {step.actions && step.actions.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {step.actions.map((act, i) => (
                              <span key={i} className="text-[11px] text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                                → {act}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Projects & Certifications Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recommended Projects */}
                <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
                  <h3 className="font-bold text-base text-white flex items-center space-x-2">
                    <Code2 className="w-5 h-5 text-brand-primary" />
                    <span>Recommended Portfolio Projects</span>
                  </h3>
                  <div className="space-y-3">
                    {(currentAdvice.recommendedProjects || []).map((proj, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-white">{proj.title}</h4>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-bold">
                            {proj.difficulty}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{proj.description}</p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {(proj.techStack || []).map((tech) => (
                            <span key={tech} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Industry Certifications */}
                <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
                  <h3 className="font-bold text-base text-white flex items-center space-x-2">
                    <Award className="w-5 h-5 text-amber-400" />
                    <span>High-Value Certifications</span>
                  </h3>
                  <div className="space-y-3">
                    {(currentAdvice.certifications || []).map((cert, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-white">{cert.name}</h4>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">
                            {cert.importance} Impact
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">Issued by {cert.issuer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Interview Preparation & Resume Guidance */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <h3 className="font-bold text-sm text-white uppercase tracking-wider">
                    Interview Preparation Focus
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {(currentAdvice.interviewPreparation || []).map((q, i) => (
                      <li key={i} className="flex items-start space-x-2">
                        <span className="text-brand-primary font-bold">Q{i + 1}:</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <h3 className="font-bold text-sm text-white uppercase tracking-wider">
                    Resume Tailoring Advice
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {(currentAdvice.resumeGuidance || []).map((tip, i) => (
                      <li key={i} className="flex items-start space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400 text-xs">
              Select a target role or click one of the suggested advisor prompts above to generate your customized career strategy.
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

