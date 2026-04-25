import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useJob } from '../../hooks/useJobs';
import { useApplyJob } from '../../hooks/useApplications';
import FileUploader from '../../components/shared/FileUploader';
import JobCardSkeleton from '../public/JobCardSkeleton';
import { showSuccess, showError } from '../../utils/toast';

function ApplyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: job, isLoading } = useJob(id);
  const applyMutation = useApplyJob();

  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState('');

  const handleFileSelected = (file) => {
    setResumeFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!resumeFile) {
      setError('Please upload your resume (PDF only)');
      return;
    }

    const formData = new FormData();
    formData.append('job_id', id);
    formData.append('cover_letter', coverLetter);
    formData.append('resume', resumeFile);

    try {
      await applyMutation.mutateAsync(formData);
      showSuccess('Application submitted successfully!');
      navigate('/candidate/applications');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit application');
    }
  };

  if (isLoading) return <JobCardSkeleton />;
  if (!job) return <div className="text-center py-20">Job not found</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <Link to={`/jobs/${id}`} className="text-sm text-primary hover:text-secondary">
          ← Back to Job
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Apply for {job.title}</h1>

        {/* Job Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-gray-900">{job.title}</h3>
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full capitalize">{job.job_type}</span>
          </div>
          <p className="text-sm text-gray-600">{job.company_name} • {job.location}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-danger px-4 py-3 rounded-lg text-sm mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Cover Letter */}
          <div>
            <label htmlFor="cover_letter" className="block text-sm font-medium text-gray-700 mb-1">
              Cover Letter (Optional)
            </label>
            <textarea
              id="cover_letter"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={6}
              maxLength={2000}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Tell us why you're a good fit for this role..."
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{coverLetter.length}/2000</p>
          </div>

          {/* Resume Upload */}
          <FileUploader
            onFileSelected={handleFileSelected}
            label="Resume (PDF only, max 5MB)"
          />
          {resumeFile && (
            <p className="text-sm text-gray-600">Selected: {resumeFile.name} ({(resumeFile.size / 1024 / 1024).toFixed(2)} MB)</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={applyMutation.isLoading}
            className="w-full btn-primary py-2.5 disabled:opacity-50"
          >
            {applyMutation.isLoading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ApplyPage;
