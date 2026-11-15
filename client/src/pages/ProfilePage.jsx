import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import toast from 'react-hot-toast';
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Briefcase,
  Globe,
  Github,
  Linkedin,
  Plus,
  X,
  Save,
  Sparkles,
  Award,
} from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUserProfile } = useAuth();

  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    country: 'India',
    education: '',
    university: '',
    degree: '',
    graduationYear: 2026,
    experience: 0,
    experienceLevel: 'Fresher',
    targetRole: '',
    careerGoal: '',
    bio: '',
    linkedin: '',
    github: '',
    portfolio: '',
    interests: [],
    skills: [],
  });

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');
  const [newInterest, setNewInterest] = useState('');

  // Populate form with existing user data
  useEffect(() => {
    if (user) {
      const p = user.profile || {};
      setFormData({
        name: user.name || '',
        phone: p.phone || '',
        location: p.location || '',
        country: p.country || 'India',
        education: p.education || '',
        university: p.university || '',
        degree: p.degree || '',
        graduationYear: p.graduationYear || 2026,
        experience: p.experience || 0,
        experienceLevel: p.experienceLevel || 'Fresher',
        targetRole: p.targetRole || '',
        careerGoal: p.careerGoal || '',
        bio: p.bio || '',
        linkedin: p.linkedin || '',
        github: p.github || '',
        portfolio: p.portfolio || '',
        interests: p.interests || [],
        skills: p.skills || [],
      });
    }
  }, [user]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Add skill
  const handleAddSkill = (e) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;

    // Check duplicate
    const exists = formData.skills.some(
      (s) => (s.name || s).toLowerCase() === trimmed.toLowerCase()
    );

    if (exists) {
      toast.error('Skill is already added.');
      return;
    }

    setFormData((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        { name: trimmed, level: newSkillLevel, yearsOfExperience: 1 },
      ],
    }));

    setNewSkillName('');
    toast.success(`Skill "${trimmed}" added!`);
  };

  // Remove skill
  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter(
        (s) => (s.name || s).toLowerCase() !== (skillToRemove.name || skillToRemove).toLowerCase()
      ),
    }));
  };

  // Add interest
  const handleAddInterest = (e) => {
    e.preventDefault();
    const trimmed = newInterest.trim();
    if (!trimmed) return;
    if (formData.interests.includes(trimmed)) return;

    setFormData((prev) => ({
      ...prev,
      interests: [...prev.interests, trimmed],
    }));
    setNewInterest('');
  };

  // Remove interest
  const handleRemoveInterest = (interestToRemove) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.filter((i) => i !== interestToRemove),
    }));
  };

  // Submit Profile
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateUserProfile(formData);
    } catch (err) {
      // toast shown in context
    } finally {
      setSaving(false);
    }
  };

  const completion = user?.profile?.profileCompletion || 20;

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
                Profile Architecture
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                Candidate Profile & Skills
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Keep your technical credentials updated for precision AI job matching.
              </p>
            </div>

            {/* Profile Completion pill */}
            <div className="flex items-center space-x-3 p-3 rounded-2xl bg-slate-900 border border-slate-800">
              <Award className="w-6 h-6 text-brand-accent" />
              <div>
                <div className="text-xs text-slate-400 font-medium">Readiness Score</div>
                <div className="text-base font-extrabold text-white">{completion}% Complete</div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Basic Information */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Personal & Contact Information</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">City / Region</label>
                  <input
                    type="text"
                    placeholder="e.g. Bengaluru, India"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Professional Bio / Summary</label>
                <textarea
                  rows="3"
                  placeholder="Share a concise summary of your technical focus, passions, and project experience..."
                  value={formData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            {/* Section 2: Education & Experience */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center space-x-2">
                <GraduationCap className="w-4 h-4" />
                <span>Education & Experience Credentials</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Degree Title</label>
                  <input
                    type="text"
                    placeholder="MCA / B.Tech / BCA"
                    value={formData.degree}
                    onChange={(e) => handleInputChange('degree', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">University / College</label>
                  <input
                    type="text"
                    placeholder="e.g. National Institute of Tech"
                    value={formData.university}
                    onChange={(e) => handleInputChange('university', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Graduation Year</label>
                  <input
                    type="number"
                    min="1980"
                    max="2035"
                    value={formData.graduationYear}
                    onChange={(e) => handleInputChange('graduationYear', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Experience Level</label>
                  <select
                    value={formData.experienceLevel}
                    onChange={(e) => handleInputChange('experienceLevel', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-brand-primary"
                  >
                    <option value="Fresher">Fresher (0 yrs)</option>
                    <option value="Entry-level">Entry-level (0-2 yrs)</option>
                    <option value="Mid-level">Mid-level (2-5 yrs)</option>
                    <option value="Senior-level">Senior-level (5+ yrs)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Technical Skills Management */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center space-x-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Technical Skills & Proficiency Levels</span>
                </h3>
                <span className="text-xs text-slate-400 font-semibold">
                  {formData.skills.length} Skills Listed
                </span>
              </div>

              {/* Add Skill Bar */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Enter technical skill (e.g. React, MongoDB, Docker, Python)..."
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div className="w-full sm:w-44">
                  <select
                    value={newSkillLevel}
                    onChange={(e) => setNewSkillLevel(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-brand-primary"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center space-x-1 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Skill</span>
                </button>
              </div>

              {/* Skills Tags Display */}
              <div className="flex flex-wrap gap-2 pt-2">
                {formData.skills.map((skill, index) => {
                  const sName = typeof skill === 'string' ? skill : skill.name;
                  const sLevel = typeof skill === 'object' ? skill.level : 'Intermediate';
                  return (
                    <div
                      key={index}
                      className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 border border-slate-700/80 text-slate-200 shadow-sm"
                    >
                      <span>{sName}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                        sLevel === 'Advanced' ? 'bg-emerald-500/20 text-emerald-400' :
                        sLevel === 'Intermediate' ? 'bg-indigo-500/20 text-indigo-400' :
                        'bg-slate-700 text-slate-400'
                      }`}>
                        {sLevel}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-slate-400 hover:text-red-400 ml-1 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 4: Target Career Role & Social Links */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center space-x-2">
                <Briefcase className="w-4 h-4" />
                <span>Target Career Aspirations & Portfolio Links</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Target Job Role</label>
                  <input
                    type="text"
                    placeholder="e.g. Full Stack MERN Developer"
                    value={formData.targetRole}
                    onChange={(e) => handleInputChange('targetRole', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Career Goal Statement</label>
                  <input
                    type="text"
                    placeholder="e.g. Architect scalable cloud microservices"
                    value={formData.careerGoal}
                    onChange={(e) => handleInputChange('careerGoal', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1 flex items-center space-x-1">
                    <Linkedin className="w-3.5 h-3.5 text-blue-400" />
                    <span>LinkedIn URL</span>
                  </label>
                  <input
                    type="url"
                    placeholder="https://linkedin.com/in/username"
                    value={formData.linkedin}
                    onChange={(e) => handleInputChange('linkedin', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1 flex items-center space-x-1">
                    <Github className="w-3.5 h-3.5 text-slate-300" />
                    <span>GitHub URL</span>
                  </label>
                  <input
                    type="url"
                    placeholder="https://github.com/username"
                    value={formData.github}
                    onChange={(e) => handleInputChange('github', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Save Button Bar */}
            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 shadow-glow-primary flex items-center space-x-2 transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </main>
      </div>

      <Footer />
    </div>
  );
}

