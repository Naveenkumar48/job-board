import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useJob } from '../../hooks/useJobs';
import { useMyApplications, useApplyJob } from '../../hooks/useApplications';
import useAuthStore from '../../store/authStore';
import FileUploader from '../../components/shared/FileUploader';
import JobCardSkeleton from './JobCardSkeleton';
import { showSuccess, showError } from '../../utils/toast';

const STAGE_COLORS = {
  applied: 'bg-gray-100 text-gray-800',
  screening: 'bg-blue-100 text-blue-800',
  interview: 'bg-purple-100 text-purple-800',
  technical: 'bg-orange-100 text-orange-800',
  offer: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  hired: 'bg-teal-100 text-teal-800'
};

function JobDetailPage() {
  const { id } = useParams();
  const { data: job, isLoading } = useJob(id);
  const { data: applications } = useMyApplications();
  const { isAuthenticated, user } = useAuthStore();
  const applyMutation = useApplyJob();

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [applyError, setApplyError] = useState('');

  const hasApplied = applications?.some(app => app.job_id === id);

  const handleApplyClick = () => {
    setApplyError('');
    setCoverLetter('');
    setResumeFile(null);
    setShowApplyModal(true);
  };

  const handleCloseModal = () => {
    setShowApplyModal(false);
    setApplyError('');
  };

  const handleSubmitApply = async (e) => {
    e.preventDefault();
    setApplyError('');

    if (!resumeFile) {
      setApplyError('Please upload your resume (PDF only)');
      return;
    }

    const formData = new FormData();
    formData.append('job_id', id);
    formData.append('cover_letter', coverLetter);
    formData.append('resume', resumeFile);

    try {
      await applyMutation.mutateAsync(formData);
      showSuccess('Application submitted successfully!');
      setShowApplyModal(false);
    } catch (err) {
      setApplyError(err.response?.data?.error || 'Failed to submit application');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <JobCardSkeleton />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Job Not Found</h2>
        <Link to="/jobs" className="btn-primary mt-4 inline-block">Browse Jobs</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            {/* Header */}
            <div className="flex items-start gap-4 mb-6">
              {job.company_logo ? (
                <img src={job.company_logo} alt={job.company_name} className="w-16 h-16 rounded-lg object-cover" />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
                  {job.company_name?.charAt(0)}
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-lg text-gray-600">{job.company_name}</p>
              </div>
            </div>

            {/* Meta Info */}
            <div className="flex flex-wrap gap-3 mb-8">
              <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full capitalize">{job.job_type}</span>
              <span className="px-3 py-1 bg-gray-50 text-gray-700 rounded-full">{job.location}</span>
              {job.experience_level && (
                <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full capitalize">{job.experience_level}</span>
              )}
              {job.salary_min && (
                <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full">
                  ${job.salary_min.toLocaleString()}{job.salary_max ? ` - $${job.salary_max.toLocaleString()}` : '+'}
                </span>
              )}
              <span className={`px-3 py-1 rounded-full ${job.status === 'open' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                {job.status}
              </span>
            </div>

            {/* Description */}
            <div className="prose max-w-none mb-8">
              <h3 className="text-xl font-semibold mb-4">Job Description</h3>
              <pre className="whitespace-pre-wrap text-gray-700 font-sans">{job.description}</pre>
            </div>

            {/* Skills */}
            {job.skills_required?.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills_required.map(skill => (
                    <span key={skill} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-8">
            {/* Apply Button */}
            {isAuthenticated && user?.role === 'candidate' && job.status === 'open' && (
              <>
                {hasApplied ? (
                  <div className="text-center py-3 px-4 bg-green-50 text-green-700 rounded-lg mb-4">
                    ✓ You've already applied to this job
                  </div>
                ) : (
                  <button
                    onClick={handleApplyClick}
                    className="block w-full btn-primary text-center py-3 mb-4"
                  >
                    Apply Now
                  </button>
                )}
              </>
            )}

            {isAuthenticated && user?.role === 'candidate' && job.status !== 'open' && (
              <div className="text-center py-3 px-4 bg-gray-50 text-gray-600 rounded-lg mb-4">
                This job is no longer accepting applications
              </div>
            )}

            {!isAuthenticated && job.status === 'open' && (
              <div className="text-center mb-4">
                <Link to="/login" className="block w-full btn-primary text-center py-3">
                  Sign in to Apply
                </Link>
                <p className="text-sm text-gray-500 mt-2">Don't have an account? <Link to="/register" className="text-primary">Sign up</Link></p>
              </div>
            )}

            {/* Company Info */}
            <div className="border-t border-gray-100 pt-6">
              <h4 className="font-semibold text-gray-900 mb-3">Company</h4>
              <div className="flex items-center gap-3 mb-3">
                {job.company_logo ? (
                  <img src={job.company_logo} alt={job.company_name} className="w-10 h-10 rounded-lg object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {job.company_name?.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="font-medium text-gray-900">{job.company_name}</p>
                </div>
              </div>
              {job.company_website && (
                <a
                  href={job.company_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:text-secondary"
                >
                  Visit Website →
                </a>
              )}
              {job.company_description && (
                <p className="text-sm text-gray-600 mt-3">{job.company_description}</p>
              )}
            </div>

            {/* Job Meta */}
            <div className="border-t border-gray-100 pt-6 mt-6">
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-500">Posted:</span>
                  <span className="ml-2 text-gray-900">{new Date(job.created_at).toLocaleDateString()}</span>
                </div>
                {job.deadline && (
                  <div>
                    <span className="text-gray-500">Deadline:</span>
                    <span className="ml-2 text-gray-900">{new Date(job.deadline).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-lg w-full p-6 relative">
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">Apply for {job.title}</h2>
            <p className="text-sm text-gray-600 mb-6">{job.company_name} • {job.location}</p>

            {applyError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
                {applyError}
              </div>
            )}

            <form onSubmit={handleSubmitApply} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cover Letter (Optional)
                </label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="Tell us why you're a good fit for this role..."
                />
                <p className="text-xs text-gray-400 mt-1 text-right">{coverLetter.length}/2000</p>
              </div>

              <FileUploader
                onFileSelected={(file) => setResumeFile(file)}
                label="Resume (PDF only, max 5MB)"
              />
              {resumeFile && (
                <p className="text-sm text-gray-600">Selected: {resumeFile.name} ({(resumeFile.size / 1024 / 1024).toFixed(2)} MB)</p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applyMutation.isLoading}
                  className="flex-1 btn-primary py-2.5 disabled:opacity-50"
                >
                  {applyMutation.isLoading ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobDetailPage;
