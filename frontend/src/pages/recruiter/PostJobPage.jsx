import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useJob, useCreateJob, useUpdateJob } from '../../hooks/useJobs';
import { useCompanies } from '../../hooks/useCompanies';
import JobCardSkeleton from '../public/JobCardSkeleton';

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote'];
const EXPERIENCE_LEVELS = ['entry', 'mid', 'senior', 'lead'];
const STATUSES = ['open', 'closed', 'draft'];

function PostJobPage() {
  const { id } = useParams(); // If present, edit mode
  const isEdit = !!id;
  const navigate = useNavigate();

  const { data: job, isLoading: jobLoading } = useJob(id);
  const { data: companies, isLoading: companiesLoading } = useCompanies();
  const createMutation = useCreateJob();
  const updateMutation = useUpdateJob();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    job_type: 'full-time',
    salary_min: '',
    salary_max: '',
    experience_level: '',
    skills_required: [],
    status: 'open',
    deadline: '',
    company_id: ''
  });
  const [skillInput, setSkillInput] = useState('');
  const [error, setError] = useState('');

  // Populate form in edit mode
  useEffect(() => {
    if (job && isEdit) {
      setFormData({
        title: job.title || '',
        description: job.description || '',
        location: job.location || '',
        job_type: job.job_type || 'full-time',
        salary_min: job.salary_min || '',
        salary_max: job.salary_max || '',
        experience_level: job.experience_level || '',
        skills_required: job.skills_required || [],
        status: job.status || 'open',
        deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
        company_id: job.company_id || ''
      });
    }
  }, [job, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleAddSkill = (e) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault();
      if (!formData.skills_required.includes(skillInput.trim())) {
        setFormData(prev => ({
          ...prev,
          skills_required: [...prev.skills_required, skillInput.trim()]
        }));
      }
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      skills_required: prev.skills_required.filter(s => s !== skill)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.title || !formData.description || !formData.location || !formData.company_id) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.salary_min && formData.salary_max && parseInt(formData.salary_max) < parseInt(formData.salary_min)) {
      setError('Salary max must be greater than or equal to salary min');
      return;
    }

    const payload = {
      ...formData,
      salary_min: formData.salary_min ? parseInt(formData.salary_min) : null,
      salary_max: formData.salary_max ? parseInt(formData.salary_max) : null,
      skills_required: formData.skills_required.length > 0 ? formData.skills_required : null
    };

    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      navigate('/recruiter/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save job');
    }
  };

  if (isEdit && jobLoading) return <JobCardSkeleton />;

  return (
    <div>
      <div className="mb-6">
        <Link to="/recruiter/dashboard" className="text-sm text-primary hover:text-secondary">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">
          {isEdit ? 'Edit Job' : 'Post a New Job'}
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-danger px-4 py-3 rounded-lg text-sm mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Company */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
            <select
              name="company_id"
              value={formData.company_id}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">Select a company</option>
              {companies?.map(company => (
                <option key={company.id} value={company.id}>{company.name}</option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="e.g. Senior Frontend Engineer"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={6}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Describe the role, responsibilities, requirements..."
            />
          </div>

          {/* Location & Job Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="e.g. Remote, New York, NY"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Job Type *</label>
              <select
                name="job_type"
                value={formData.job_type}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
              >
                {JOB_TYPES.map(type => (
                  <option key={type} value={type} className="capitalize">{type}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Salary Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Salary Min ($)</label>
              <input
                name="salary_min"
                type="number"
                value={formData.salary_min}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="e.g. 100000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Salary Max ($)</label>
              <input
                name="salary_max"
                type="number"
                value={formData.salary_max}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="e.g. 150000"
              />
            </div>
          </div>

          {/* Experience Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
            <select
              name="experience_level"
              value={formData.experience_level}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">Select level</option>
              {EXPERIENCE_LEVELS.map(level => (
                <option key={level} value={level} className="capitalize">{level}</option>
              ))}
            </select>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Required Skills</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.skills_required.map(skill => (
                <span key={skill} className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-primary hover:text-secondary"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleAddSkill}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Type a skill and press Enter"
            />
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Application Deadline</label>
            <input
              name="deadline"
              type="date"
              value={formData.deadline}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
            >
              {STATUSES.map(status => (
                <option key={status} value={status} className="capitalize">{status}</option>
              ))}
            </select>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={createMutation.isLoading || updateMutation.isLoading}
              className="btn-primary px-8 py-2.5 disabled:opacity-50"
            >
              {createMutation.isLoading || updateMutation.isLoading
                ? 'Saving...'
                : isEdit ? 'Update Job' : 'Post Job'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/recruiter/dashboard')}
              className="px-8 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PostJobPage;
