import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  BrainCircuit,
  Search,
  Kanban,
  FileText,
  TrendingUp,
  ShieldCheck,
  Building,
  GraduationCap,
  Users,
  Star,
  ChevronDown,
  Layers,
  Code2,
} from 'lucide-react';

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: 'How does the JobMatch AI matching algorithm work?',
      a: 'The engine evaluates 5 weighted dimensions: Technical Skill Overlap (40%), Experience Level (20%), Target Role Relevance (20%), Education & Degree (10%), and Location Flexibility (10%). It normalizes technical aliases and flags both matching capabilities and missing skills.',
    },
    {
      q: 'Can I upload my existing resume in PDF or DOCX format?',
      a: 'Yes! JobMatch AI automatically extracts text from your resume, detects your technical skills and education, estimates your experience, and gives you actionable improvement suggestions.',
    },
    {
      q: 'Does JobMatch AI work without expensive paid AI API keys?',
      a: 'Absolutely. It is equipped with a complete, offline-capable JavaScript rule-based domain knowledge engine with full compatibility breakdown and career guidance roadmaps, ensuring reliable performance during project evaluation.',
    },
    {
      q: 'How does the application tracker help my job search?',
      a: 'The Kanban Application Board allows you to monitor your applications across 6 distinct stages: Saved, Applied, Assessment, Interview, Offer, and Rejected, complete with interview dates, custom notes, and application history.',
    },
    {
      q: 'Is this application ready for MCA final-year project demonstration?',
      a: 'Yes. It contains complete production-grade MERN architecture, secure JWT authentication in HTTP-only cookies, MongoDB Atlas schemas, role-based admin controls, Recharts dashboards, and real-time Socket.IO notifications.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-brand-primary selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 lg:pt-24 lg:pb-32 overflow-hidden border-b border-slate-900">
        {/* Glow background blobs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-tr from-brand-primary/20 via-brand-secondary/20 to-brand-accent/20 blur-[130px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-brand-primary animate-pulse" />
                <span>Next-Generation Career Recommendation Engine</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
                Your Skills. Your Future.{' '}
                <span className="bg-gradient-to-r from-brand-primary via-indigo-400 to-brand-accent bg-clip-text text-transparent">
                  The Right Job.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Discover opportunities that match your skills, understand your career gaps, and build a smarter path to your dream job with AI-powered recommendations.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-primary via-indigo-600 to-brand-secondary hover:opacity-95 transition-all shadow-glow-primary flex items-center justify-center space-x-2 text-sm"
                >
                  <span>Find My Dream Job</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/jobs"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors text-sm flex items-center justify-center"
                >
                  Explore Platform
                </Link>
              </div>

              {/* Highlights */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-900 max-w-md mx-auto lg:mx-0 text-left">
                <div>
                  <div className="text-2xl font-extrabold text-white">94%</div>
                  <div className="text-xs text-slate-400">Match Precision</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-brand-accent">30+</div>
                  <div className="text-xs text-slate-400">Live Tech Roles</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-emerald-400">0s</div>
                  <div className="text-xs text-slate-400">Instant Scoring</div>
                </div>
              </div>
            </div>

            {/* Right Visual Preview Card */}
            <div className="lg:col-span-5 relative">
              <div className="gradient-border shadow-2xl">
                <div className="gradient-border-inner bg-slate-900 p-6 rounded-2xl space-y-4">
                  {/* Mock Top Card */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600/30 flex items-center justify-center font-bold text-brand-primary">
                        R
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">Full Stack MERN Developer</h4>
                        <p className="text-xs text-slate-400">Razorpay • Bengaluru</p>
                      </div>
                    </div>
                    <div className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-extrabold text-xs flex items-center space-x-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>92% Match</span>
                    </div>
                  </div>

                  {/* Skills visualization */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Skill Alignment
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['React', 'Node.js', 'MongoDB', 'Express.js', 'Tailwind CSS'].map(s => (
                        <span key={s} className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                          ✓ {s}
                        </span>
                      ))}
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-rose-500/10 text-rose-300 border border-rose-500/20">
                        + Docker (To Learn)
                      </span>
                    </div>
                  </div>

                  {/* Factor Progress Bars */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-xs">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Technical Skills (40%)</span>
                      <span className="font-semibold text-slate-200">95%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800">
                      <div className="w-[95%] h-full rounded-full bg-brand-primary" />
                    </div>

                    <div className="flex justify-between text-[11px] pt-1">
                      <span className="text-slate-400">Experience Alignment (20%)</span>
                      <span className="font-semibold text-slate-200">90%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800">
                      <div className="w-[90%] h-full rounded-full bg-brand-secondary" />
                    </div>
                  </div>

                  {/* Floating badge */}
                  <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center space-x-3 text-xs">
                    <BrainCircuit className="w-5 h-5 text-brand-accent flex-shrink-0" />
                    <p className="text-slate-300 text-[11px]">
                      "Strong candidate recommendation for frontend microservices."
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By Banner */}
      <section className="py-10 bg-slate-900/40 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs uppercase font-bold tracking-widest text-slate-400 mb-6">
            Connecting Aspirants With Top Engineering Companies
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-70">
            {['Razorpay', 'CRED', 'Zomato', 'Swiggy', 'Flipkart', 'Infosys', 'TCS', 'Amazon'].map(comp => (
              <span key={comp} className="text-base sm:text-lg font-bold tracking-tight text-slate-300 hover:text-white transition-colors">
                {comp}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 lg:py-28 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-xs uppercase font-extrabold tracking-widest text-brand-accent">
              Architectural Pipeline
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white">
              How JobMatch AI Works
            </h3>
            <p className="text-sm text-slate-400">
              A systematic 4-phase data-driven approach bridging candidate competencies with verified industry demands.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Build Profile & Upload',
                desc: 'Enter your academic credentials, proficiency tags, or upload PDF/DOCX resumes for automatic parsing.',
                icon: FileText,
              },
              {
                step: '02',
                title: 'Taxonomy Extraction',
                desc: 'Our JavaScript NLP parser extracts skill keywords, identifies degree titles, and checks contact integrity.',
                icon: Code2,
              },
              {
                step: '03',
                title: 'Compatibility Scoring',
                desc: 'Multi-factor algorithm computes weighted compatibility (Skills 40%, Experience 20%, Role 20%, Edu 10%, Loc 10%).',
                icon: BrainCircuit,
              },
              {
                step: '04',
                title: 'Track & Accelerate',
                desc: 'Receive personalized missing-skill learning roadmaps and track applications through visual Kanban stages.',
                icon: Kanban,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.step}
                  className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-brand-primary/40 transition-all duration-300 relative group"
                >
                  <span className="text-3xl font-black text-slate-800 group-hover:text-brand-primary/20 transition-colors block mb-4">
                    {card.step}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-brand-primary flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">{card.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 lg:py-28 border-b border-slate-900 bg-slate-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-xs uppercase font-extrabold tracking-widest text-brand-primary">
              Core Capabilities
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white">
              Built for Modern Software Careers
            </h3>
            <p className="text-sm text-slate-400">
              Complete functionality meeting all final-year project requirements and production standards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Dynamic Compatibility Engine',
                desc: 'Calculates real-time match scores with full mathematical breakdowns, identifying skill matches and gaps.',
                icon: Sparkles,
              },
              {
                title: 'Automated Resume Parsing',
                desc: 'Extracts text from PDF/DOCX resumes, analyzes structure, and recommends relevant software roles.',
                icon: FileText,
              },
              {
                title: 'Interactive AI Career Advisor',
                desc: 'Generate curated roadmaps, required technologies, portfolio project ideas, and interview preparation notes.',
                icon: TrendingUp,
              },
              {
                title: 'Kanban Application Tracker',
                desc: 'Track opportunities across Saved, Applied, Assessment, Interview, Offer, and Rejected states.',
                icon: Kanban,
              },
              {
                title: 'Admin Management Console',
                desc: 'Full administrative controls for user activation, job CRUD operations, collection logs, and analytics.',
                icon: ShieldCheck,
              },
              {
                title: 'Real-Time Socket Notifications',
                desc: 'Instant updates on new job postings, application status transitions, and career guidance suggestions.',
                icon: BrainCircuit,
              },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all shadow-soft-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary/20 to-brand-secondary/20 text-brand-primary flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">{f.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              Student & Graduate Success
            </h3>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
              Sample Demonstration Testimonials
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Rahul Sharma',
                role: 'MCA Graduate 2026',
                quote: 'The AI matching engine identified that adding Docker to my MERN profile would increase my compatibility score from 72% to 92%. I got placed at Razorpay!',
              },
              {
                name: 'Ananya Gupta',
                role: 'B.Tech CSE Fresher',
                quote: 'The visual Kanban tracker kept my 15 job applications organized. Moving cards from Assessment to Interview to Offer was immensely satisfying.',
              },
              {
                name: 'Vikram Joshi',
                role: 'Junior Frontend Developer',
                quote: 'The Career Advisor suggested concrete portfolio projects and open-source contributions. It gave me the roadmap I needed to transition into tech.',
              },
            ].map((t, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex text-amber-400 space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-300 italic leading-relaxed">"{t.quote}"</p>
                <div className="pt-2 border-t border-slate-800">
                  <h5 className="text-xs font-bold text-white">{t.name}</h5>
                  <p className="text-[11px] text-indigo-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 border-b border-slate-900 bg-slate-900/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-extrabold text-white">Frequently Asked Questions</h3>
            <p className="text-sm text-slate-400 mt-2">Everything you need to know about JobMatch AI platform.</p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                  className="w-full flex items-center justify-between p-4 text-left font-semibold text-sm text-slate-200 hover:text-white"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      openFaq === index ? 'rotate-180 text-brand-primary' : ''
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-4 pb-4 text-xs text-slate-400 leading-relaxed border-t border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-20 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6 relative z-10">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Ready to Discover Your Dream Job?
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Create your account today, upload your resume, and let our AI matching algorithm find the highest-compatibility tech roles.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              to="/register"
              className="px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 transition-all shadow-glow-primary text-sm"
            >
              Get Started for Free
            </Link>
            <Link
              to="/login"
              className="px-8 py-3.5 rounded-xl font-bold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors text-sm"
            >
              Sign In with Demo Accounts
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

