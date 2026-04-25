import { Link, useNavigate } from 'react-router-dom';
import { useJobs } from '../../hooks/useJobs';
import useAuthStore from '../../store/authStore';
import { useUpdateJob } from '../../hooks/useJobs';
import { showSuccess } from '../../utils/toast';
import JobCardSkeleton from '../public/JobCardSkeleton';

const STATUS_COLORS = {
  open: 'bg-green-100 text-green-800',
  closed: 'bg-gray-100 text-gray-800',
  draft: 'bg-yellow-100 text-yellow-800'
};

function RecruiterDashboard() {
  const { user } = useAuthStore();
  const { data, isLoading } = useJobs({ posted_by: user?.id, limit: 100 });
  const updateStatusMutation = useUpdateJob();
  const navigate = useNavigate();

  const handleCloseJob = async (id) => {
    if (window.confirm('Are you sure you want to close this job?')) {
      try {
        await updateStatusMutation.mutateAsync({ id, data: { status: 'closed' } });
        showSuccess('Job closed successfully');
      } catch (err) {
        alert('Failed to close job');
      }
    }
  };

  const stats = {
    totalJobs: data?.jobs?.length || 0,
    openJobs: data?.jobs?.filter(j => j.status === 'open').length || 0,
    // For demo, hired this month is hardcoded or calculated from applications
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Recruiter Dashboard</h1>
        <Link to="/recruiter/jobs/new" className="btn-primary">
          Post New Job
        </Link>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Total Jobs Posted</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalJobs}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Open Positions</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{stats.openJobs}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Hired This Month</p>
          <p className="text-3xl font-bold text-primary mt-2">0</p>
        </div>
      </div>

      {/* My Jobs Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">My Jobs</h2>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1,2,3].map(i => <JobCardSkeleton key={i} />)}
          </div>
        ) : data?.jobs?.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {data.jobs.map(job => (
              <div key={job.id} className="px-6 py-4 flex items-center justify-between">
                <div className="flex-1">
                  <Link to={`/jobs/${job.id}`} className="font-medium text-gray-900 hover:text-primary">
                    {job.title}
                  </Link>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_COLORS[job.status] || 'bg-gray-100'}`}>
                      {job.status}
                    </span>
                    <span className="text-sm text-gray-500">{job.location}</span>
                    {job.salary_min && (
                      <span className="text-sm text-gray-500">
                        ${job.salary_min.toLocaleString()}{job.salary_max ? ` - $${job.salary_max.toLocaleString()}` : '+'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/recruiter/jobs/${job.id}/pipeline`}
                    className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Pipeline
                  </Link>
                  <Link
                    to={`/recruiter/jobs/${job.id}/edit`}
                    className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Edit
                  </Link>
                  {job.status === 'open' && (
                    <button
                      onClick={() => handleCloseJob(job.id)}
                      disabled={updateStatusMutation.isLoading}
                      className="text-sm px-3 py-1.5 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
                    >
                      Close
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-gray-500 mb-4">You haven't posted any jobs yet.</p>
            <Link to="/recruiter/jobs/new" className="btn-primary">
              Post Your First Job
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default RecruiterDashboard;
