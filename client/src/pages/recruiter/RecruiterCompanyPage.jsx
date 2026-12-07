import { useEffect, useState } from 'react';
import { Building2, Camera, Save } from 'lucide-react';
import api, { getAssetUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { getInitials } from '../../utils/formatters';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const RecruiterCompanyPage = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [company, setCompany] = useState({
    name: '',
    logo: '',
    industry: 'Technology',
    size: '51-200',
    website: '',
    headquarters: '',
    description: '',
    culture: '',
    techStack: [],
  });
  const [techInput, setTechInput] = useState('');

  useEffect(() => {
    api
      .get('/recruiter/profile')
      .then((res) => {
        if (res.data.profile?.company) {
          setCompany(res.data.profile.company);
          setTechInput((res.data.profile.company.techStack || []).join(', '));
        }
      })
      .catch(() => toast.error('Failed to load company profile.'))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...company,
        techStack: techInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      const { data } = await api.put('/recruiter/company', payload);
      setCompany(data.company);
      toast.success('Company profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update company.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('logo', file);
    try {
      const { data } = await api.post('/recruiter/company/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCompany(data.company);
      toast.success('Company logo updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Logo upload failed.');
    }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-[#635BFF]" />
            Company Profile
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showcase your engineering culture, tech stack, and mission to candidates.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Company'}
        </button>
      </div>

      <div className="saas-card p-6 space-y-5">
        <div className="flex items-center gap-5">
          <div className="relative">
            {company.logo ? (
              <img src={getAssetUrl(company.logo)} alt={company.name} className="w-20 h-20 rounded-2xl object-cover border" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#101828] to-[#635BFF] text-white font-bold text-2xl flex items-center justify-center">
                {getInitials(company.name || 'CO')}
              </div>
            )}
            <label className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow cursor-pointer">
              <Camera className="w-4 h-4" />
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>
          <div>
            <h2 className="font-bold text-lg text-[#101828] dark:text-white">{company.name || 'Your Company'}</h2>
            <p className="text-xs text-slate-500">{company.industry} • {company.headquarters}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Company Name *
            </label>
            <input
              type="text"
              required
              value={company.name}
              onChange={(e) => setCompany({ ...company, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Industry
            </label>
            <input
              type="text"
              value={company.industry}
              onChange={(e) => setCompany({ ...company, industry: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Company Size
            </label>
            <select
              value={company.size}
              onChange={(e) => setCompany({ ...company, size: e.target.value })}
              className="input-field"
            >
              {['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Headquarters
            </label>
            <input
              type="text"
              value={company.headquarters}
              onChange={(e) => setCompany({ ...company, headquarters: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Website
            </label>
            <input
              type="url"
              value={company.website}
              onChange={(e) => setCompany({ ...company, website: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Tech Stack (comma-separated)
            </label>
            <input
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="React, Node.js, AWS, PostgreSQL"
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Company Overview
            </label>
            <textarea
              rows={3}
              value={company.description}
              onChange={(e) => setCompany({ ...company, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Engineering Culture
            </label>
            <textarea
              rows={2}
              value={company.culture}
              onChange={(e) => setCompany({ ...company, culture: e.target.value })}
              className="input-field"
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default RecruiterCompanyPage;
