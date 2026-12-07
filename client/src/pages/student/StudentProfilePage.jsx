import { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import api, { getAssetUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getInitials } from '../../utils/formatters';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const StudentProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    headline: '',
    bio: '',
    phone: '',
    location: '',
    preferredLocations: [],
    preferredJobTypes: [],
    preferredRoles: [],
    expectedSalary: 0,
    yearsOfExperience: 0,
    skills: [],
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
    profileCompletion: 20,
  });
  const [resumes, setResumes] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [newPrefLoc, setNewPrefLoc] = useState('');

  const loadData = async () => {
    try {
      const [profRes, resRes] = await Promise.all([
        api.get('/student/profile'),
        api.get('/ai/resumes'),
      ]);
      if (profRes.data.profile) {
        setProfile((prev) => ({ ...prev, ...profRes.data.profile }));
      }
      setResumes(resRes.data.resumes || []);
    } catch {
      toast.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/student/profile', profile);
      setProfile((prev) => ({ ...prev, ...data.profile }));
      await refreshUser();
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      await api.post('/auth/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshUser();
      toast.success('Profile picture updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Avatar upload failed.');
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const { data } = await api.post('/ai/resume/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResumes((prev) => [data.resume, ...prev.map((r) => ({ ...r, isPrimary: false }))]);
      await loadData();
      await refreshUser();
      toast.success('Resume uploaded & analyzed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resume upload failed.');
    }
  };

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!profile.skills.includes(trimmed)) {
      setProfile({ ...profile, skills: [...profile.skills, trimmed] });
    }
    setNewSkill('');
  };

  const addEducation = () => {
    setProfile({
      ...profile,
      education: [
        ...profile.education,
        { institution: '', degree: 'B.Tech', fieldOfStudy: 'Computer Science', startYear: '2022', endYear: '2026', grade: '' },
      ],
    });
  };

  const addExperience = () => {
    setProfile({
      ...profile,
      experience: [
        ...profile.experience,
        { company: '', role: '', location: '', startDate: '', endDate: '', current: false, description: '' },
      ],
    });
  };

  const addProject = () => {
    setProfile({
      ...profile,
      projects: [...profile.projects, { title: '', description: '', techStack: [], link: '' }],
    });
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            My Student Profile
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Profile completion: <strong className="text-[#635BFF]">{profile.profileCompletion}%</strong>
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary self-start">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="saas-card p-5">
        <div className="flex justify-between text-xs font-semibold mb-2">
          <span className="text-slate-600 dark:text-slate-300">Profile Completeness</span>
          <span className="text-[#635BFF] dark:text-[#22D3EE]">{profile.profileCompletion}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#635BFF] to-[#22D3EE] transition-all duration-500"
            style={{ width: `${profile.profileCompletion}%` }}
          />
        </div>
      </div>

      {/* Avatar & Basic Info */}
      <div className="saas-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative">
            {user?.avatar ? (
              <img
                src={getAssetUrl(user.avatar)}
                alt={user.name}
                className="w-20 h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#22D3EE] text-white font-display font-bold text-2xl flex items-center justify-center">
                {getInitials(user?.name)}
              </div>
            )}
            <label className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow cursor-pointer hover:text-[#635BFF]">
              <Camera className="w-4 h-4" />
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#101828] dark:text-white">{user?.name}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Professional Headline
            </label>
            <input
              type="text"
              value={profile.headline}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              placeholder="e.g., B.Tech CSE Student | Full Stack MERN & AI Enthusiast"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Current Location
            </label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              placeholder="Bengaluru, India"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Phone Number
            </label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Years of Experience (including internships)
            </label>
            <input
              type="number"
              min={0}
              max={20}
              value={profile.yearsOfExperience}
              onChange={(e) => setProfile({ ...profile, yearsOfExperience: Number(e.target.value) })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Expected Annual Salary (INR)
            </label>
            <input
              type="number"
              min={0}
              value={profile.expectedSalary}
              onChange={(e) => setProfile({ ...profile, expectedSalary: Number(e.target.value) })}
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              About / Bio
            </label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              placeholder="Summarize your technical interests, projects, and career goals..."
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Skills & Preferences */}
      <div className="saas-card p-6 space-y-5">
        <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
          Skills &amp; Job Preferences
        </h3>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Technical Skills
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              placeholder="Add skill (e.g. React, Python, Docker)"
              className="input-field"
            />
            <button type="button" onClick={addSkill} className="btn-secondary shrink-0">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]"
              >
                {skill}
                <button
                  type="button"
                  onClick={() =>
                    setProfile({ ...profile, skills: profile.skills.filter((s) => s !== skill) })
                  }
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Preferred Locations
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newPrefLoc}
              onChange={(e) => setNewPrefLoc(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (newPrefLoc.trim()) {
                    setProfile({
                      ...profile,
                      preferredLocations: [...new Set([...profile.preferredLocations, newPrefLoc.trim()])],
                    });
                    setNewPrefLoc('');
                  }
                }
              }}
              placeholder="e.g. Bengaluru, Remote"
              className="input-field"
            />
            <button
              type="button"
              onClick={() => {
                if (newPrefLoc.trim()) {
                  setProfile({
                    ...profile,
                    preferredLocations: [...new Set([...profile.preferredLocations, newPrefLoc.trim()])],
                  });
                  setNewPrefLoc('');
                }
              }}
              className="btn-secondary shrink-0"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.preferredLocations.map((loc) => (
              <span
                key={loc}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                {loc}
                <button
                  type="button"
                  onClick={() =>
                    setProfile({
                      ...profile,
                      preferredLocations: profile.preferredLocations.filter((l) => l !== loc),
                    })
                  }
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              GitHub URL
            </label>
            <input
              type="url"
              value={profile.githubUrl}
              onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
              placeholder="https://github.com/username"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={profile.linkedinUrl}
              onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/in/username"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Portfolio URL
            </label>
            <input
              type="url"
              value={profile.portfolioUrl}
              onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })}
              placeholder="https://portfolio.dev"
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Education */}
      <div className="saas-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">Education</h3>
          <button type="button" onClick={addEducation} className="btn-secondary !py-1.5 !text-xs">
            <Plus className="w-3.5 h-3.5" /> Add Education
          </button>
        </div>

        {profile.education.map((edu, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 grid grid-cols-1 sm:grid-cols-3 gap-3 relative">
            <button
              type="button"
              onClick={() =>
                setProfile({ ...profile, education: profile.education.filter((_, i) => i !== idx) })
              }
              className="absolute top-3 right-3 text-slate-400 hover:text-rose-500"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <input
              type="text"
              placeholder="Institution / University"
              value={edu.institution}
              onChange={(e) => {
                const copy = [...profile.education];
                copy[idx].institution = e.target.value;
                setProfile({ ...profile, education: copy });
              }}
              className="input-field sm:col-span-2"
            />
            <input
              type="text"
              placeholder="Degree (e.g. B.Tech)"
              value={edu.degree}
              onChange={(e) => {
                const copy = [...profile.education];
                copy[idx].degree = e.target.value;
                setProfile({ ...profile, education: copy });
              }}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Field of Study"
              value={edu.fieldOfStudy}
              onChange={(e) => {
                const copy = [...profile.education];
                copy[idx].fieldOfStudy = e.target.value;
                setProfile({ ...profile, education: copy });
              }}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Years (e.g. 2022 - 2026)"
              value={edu.endYear}
              onChange={(e) => {
                const copy = [...profile.education];
                copy[idx].endYear = e.target.value;
                setProfile({ ...profile, education: copy });
              }}
              className="input-field"
            />
            <input
              type="text"
              placeholder="CGPA / Grade"
              value={edu.grade}
              onChange={(e) => {
                const copy = [...profile.education];
                copy[idx].grade = e.target.value;
                setProfile({ ...profile, education: copy });
              }}
              className="input-field"
            />
          </div>
        ))}
      </div>

      {/* Experience & Projects */}
      <div className="saas-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
            Experience &amp; Internships
          </h3>
          <button type="button" onClick={addExperience} className="btn-secondary !py-1.5 !text-xs">
            <Plus className="w-3.5 h-3.5" /> Add Experience
          </button>
        </div>
        {profile.experience.map((exp, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 grid grid-cols-1 sm:grid-cols-2 gap-3 relative">
            <button
              type="button"
              onClick={() =>
                setProfile({ ...profile, experience: profile.experience.filter((_, i) => i !== idx) })
              }
              className="absolute top-3 right-3 text-slate-400 hover:text-rose-500"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <input
              type="text"
              placeholder="Company"
              value={exp.company}
              onChange={(e) => {
                const copy = [...profile.experience];
                copy[idx].company = e.target.value;
                setProfile({ ...profile, experience: copy });
              }}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Role / Title"
              value={exp.role}
              onChange={(e) => {
                const copy = [...profile.experience];
                copy[idx].role = e.target.value;
                setProfile({ ...profile, experience: copy });
              }}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Start Date (e.g. May 2025)"
              value={exp.startDate}
              onChange={(e) => {
                const copy = [...profile.experience];
                copy[idx].startDate = e.target.value;
                setProfile({ ...profile, experience: copy });
              }}
              className="input-field"
            />
            <input
              type="text"
              placeholder="End Date (or Present)"
              value={exp.endDate}
              onChange={(e) => {
                const copy = [...profile.experience];
                copy[idx].endDate = e.target.value;
                setProfile({ ...profile, experience: copy });
              }}
              className="input-field"
            />
            <textarea
              rows={2}
              placeholder="Key contributions and impact..."
              value={exp.description}
              onChange={(e) => {
                const copy = [...profile.experience];
                copy[idx].description = e.target.value;
                setProfile({ ...profile, experience: copy });
              }}
              className="input-field sm:col-span-2"
            />
          </div>
        ))}
      </div>

      {/* Projects */}
      <div className="saas-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">Projects</h3>
          <button type="button" onClick={addProject} className="btn-secondary !py-1.5 !text-xs">
            <Plus className="w-3.5 h-3.5" /> Add Project
          </button>
        </div>
        {profile.projects.map((proj, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 grid grid-cols-1 sm:grid-cols-2 gap-3 relative">
            <button
              type="button"
              onClick={() =>
                setProfile({ ...profile, projects: profile.projects.filter((_, i) => i !== idx) })
              }
              className="absolute top-3 right-3 text-slate-400 hover:text-rose-500"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <input
              type="text"
              placeholder="Project Title"
              value={proj.title}
              onChange={(e) => {
                const copy = [...profile.projects];
                copy[idx].title = e.target.value;
                setProfile({ ...profile, projects: copy });
              }}
              className="input-field"
            />
            <input
              type="url"
              placeholder="GitHub / Live URL"
              value={proj.link}
              onChange={(e) => {
                const copy = [...profile.projects];
                copy[idx].link = e.target.value;
                setProfile({ ...profile, projects: copy });
              }}
              className="input-field"
            />
            <textarea
              rows={2}
              placeholder="Project description and tech stack..."
              value={proj.description}
              onChange={(e) => {
                const copy = [...profile.projects];
                copy[idx].description = e.target.value;
                setProfile({ ...profile, projects: copy });
              }}
              className="input-field sm:col-span-2"
            />
          </div>
        ))}
      </div>

      {/* Resumes Vault */}
      <div className="saas-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-[#101828] dark:text-white">
              Uploaded Resumes
            </h3>
            <p className="text-xs text-slate-500">Upload your PDF resume for instant job applications &amp; AI scoring.</p>
          </div>
          <label className="btn-secondary cursor-pointer self-start">
            <Upload className="w-4 h-4 text-[#635BFF]" />
            Upload Resume
            <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleResumeUpload} className="hidden" />
          </label>
        </div>

        <div className="space-y-2.5">
          {resumes.map((r) => (
            <div
              key={r._id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-[#635BFF]" />
                <div>
                  <p className="text-sm font-semibold text-[#101828] dark:text-white flex items-center gap-2">
                    {r.fileName}
                    {r.isPrimary && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Primary
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400">
                    ATS Score: {r.analysis?.atsScore || 0}% • {r.analysis?.extractedSkills?.length || 0} skills detected
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={getAssetUrl(r.fileUrl)}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="btn-secondary !py-1.5 !px-3 !text-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
                {!r.isPrimary && (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.patch(`/ai/resumes/${r._id}/primary`);
                      loadData();
                      toast.success('Primary resume updated.');
                    }}
                    className="btn-secondary !py-1.5 !px-3 !text-xs"
                  >
                    Set Primary
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};

export default StudentProfilePage;
