import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-800 bg-slate-950 text-slate-400 py-12 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand info */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center space-x-2 group mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-accent p-0.5 shadow-glow-primary">
                <div className="w-full h-full bg-slate-950 rounded-[7px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-brand-primary" />
                </div>
              </div>
              <span className="font-bold text-lg text-white">JobMatch AI</span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Real-Time AI-Powered Job Matching and Career Recommendation Platform. Designed for students, fresh graduates, and experienced engineers.
            </p>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              <span>MCA Capstone Project 2026</span>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/jobs" className="hover:text-white transition-colors">Explore Jobs</Link></li>
              <li><Link to="/recommendations" className="hover:text-white transition-colors">AI Recommendations</Link></li>
              <li><Link to="/career-advisor" className="hover:text-white transition-colors">AI Career Advisor</Link></li>
              <li><Link to="/applications" className="hover:text-white transition-colors">Application Tracker</Link></li>
              <li><Link to="/resume" className="hover:text-white transition-colors">Resume Parser</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Resources</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#how-it-works" className="hover:text-white transition-colors">Matching Algorithm</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">Frequently Asked Questions</a></li>
              <li><Link to="/profile" className="hover:text-white transition-colors">Skill Taxonomy</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Demo Credentials</Link></li>
            </ul>
          </div>

          {/* Technology Stack */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Built With MERN Stack</h4>
            <div className="flex flex-wrap gap-1.5">
              {['MongoDB Atlas', 'Express.js', 'React 18', 'Node.js', 'Tailwind CSS', 'Vite', 'JWT', 'Socket.IO', 'Recharts'].map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-900 border border-slate-800 text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-4">
              All job match percentages are estimated compatibility scores calculated via Node.js weighted multi-factor algorithms.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} JobMatch AI Platform. All rights reserved.</p>
          <p className="flex items-center space-x-1 mt-2 sm:mt-0">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />
            <span>for Final Year MCA Demonstration</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

