import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Save, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const RecruiterPostJobPage = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({
    title: '',
    category: 'Software Engineering',
    jobType: 'Full-time',
    workMode: 'Hybrid',
    location: 'Bengaluru, India',
    experienceLevel: '0-2 years',
    minExperience: 0,
    maxExperience: 2,
    salaryMin: 800000,
    salaryMax: 1400000,
    salaryCurrency: 'INR',
    salaryPeriod: 'year',
    educationRequirement: "Bachelor's in Computer Science or related field",
    openings: 1,
    description: '',
    skills: ['React', 'Node.js'],
    responsibilities: ['Build scalable web applications and REST APIs.'],
    requirements: ['Strong fundamentals in JavaScript and Data Structures.'],
    status: 'active',
  });

  const [newSkill, setNewSkill] = useState('');
  const [newResp, setNewResp] = useState('');
  const [newReq, setNewReq] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEditing) {
      api
        .get(`/jobs/${id}`)
        .then((res) => {
          if (res.data.job) {
            setForm((prev) => ({ ...prev, ...res.data.job }));
          }
        })
        .catch(() => toast.error('Could not load job details.'));
    }
  }, [id, isEditing, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isEditing) {
        await api.put(`/jobs/${id}`, form);
        toast.success('Job listing updated!');
      } else {
        await api.post('/jobs', form);
        toast.success('Job submitted! Pending admin approval before going live.');
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job.');
    } finally {
      setSubmitting(false);
    }
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !form.skills.includes(s)) {
      setForm({ ...form, skills: [...form.skills, s] });
    }
    setNewSkill('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
          {isEditing ? 'Edit Job Posting' : 'Create a New Job Posting'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isEditing
            ? 'Update requirements, compensation, or role details.'
            : 'Publish an opening for CareerAI students. New posts undergo quick admin moderation.'}
        </p>
      </div>

      <div className="saas-card p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Full Stack Software Engineer (React & Node.js)"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              <option>Software Engineering</option>
              <option>Frontend Development</option>
              <option>Backend Development</option>
              <option>AI &amp; Machine Learning</option>
              <option>Data Science</option>
              <option>DevOps &amp; Cloud</option>
              <option>QA &amp; Testing</option>
              <option>Design</option>
              <option>Internship</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Location *
            </label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Bengaluru, India or Remote"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Job Type
            </label>
            <select
              value={form.jobType}
              onChange={(e) => setForm({ ...form, jobType: e.target.value })}
              className="input-field"
            >
              <option>Full-time</option>
              <option>Internship</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Remote</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Work Mode
            </label>
            <select
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              className="input-field"
            >
              <option>Hybrid</option>
              <option>Remote</option>
              <option>On-site</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Experience Level
            </label>
            <select
              value={form.experienceLevel}
              onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
              className="input-field"
            >
              <option>Fresher</option>
              <option>0-2 years</option>
              <option>2-5 years</option>
              <option>5+ years</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Openings
            </label>
            <input
              type="number"
              min={1}
              value={form.openings}
              onChange={(e) => setForm({ ...form, openings: Number(e.target.value) })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Min Salary ({form.salaryCurrency})
            </label>
            <input
              type="number"
              min={0}
              value={form.salaryMin}
              onChange={(e) => setForm({ ...form, salaryMin: Number(e.target.value) })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Max Salary ({form.salaryCurrency})
            </label>
            <input
              type="number"
              min={0}
              value={form.salaryMax}
              onChange={(e) => setForm({ ...form, salaryMax: Number(e.target.value) })}
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Job Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the team, product mission, and what the candidate will build..."
              className="input-field"
            />
          </div>
        </div>

        {/* Skills */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Required Skills (Used for AI Job Matching)
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              placeholder="Add skill (e.g. TypeScript, MongoDB, Docker)"
              className="input-field"
            />
            <button type="button" onClick={addSkill} className="btn-secondary shrink-0">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]"
              >
                {s}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, skills: form.skills.filter((sk) => sk !== s) })}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Responsibilities */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Key Responsibilities
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newResp}
              onChange={(e) => setNewResp(e.target.value)}
              placeholder="Add responsibility bullet..."
              className="input-field"
            />
            <button
              type="button"
              onClick={() => {
                if (newResp.trim()) {
                  setForm({ ...form, responsibilities: [...form.responsibilities, newResp.trim()] });
                  setNewResp('');
                }
              }}
              className="btn-secondary shrink-0"
            >
              Add
            </button>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {form.responsibilities.map((r, idx) => (
              <li key={idx} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-lg">
                <span>• {r}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, responsibilities: form.responsibilities.filter((_, i) => i !== idx) })
                  }
                  className="text-slate-400 hover:text-rose-500"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Requirements */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Requirements
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newReq}
              onChange={(e) => setNewReq(e.target.value)}
              placeholder="Add requirement bullet..."
              className="input-field"
            />
            <button
              type="button"
              onClick={() => {
                if (newReq.trim()) {
                  setForm({ ...form, requirements: [...form.requirements, newReq.trim()] });
                  setNewReq('');
                }
              }}
              className="btn-secondary shrink-0"
            >
              Add
            </button>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {form.requirements.map((r, idx) => (
              <li key={idx} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-lg">
                <span>• {r}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, requirements: form.requirements.filter((_, i) => i !== idx) })
                  }
                  className="text-slate-400 hover:text-rose-500"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/recruiter/jobs')} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            <Save className="w-4 h-4" />
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Job'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default RecruiterPostJobPage;
