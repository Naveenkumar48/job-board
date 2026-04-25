import { Link } from 'react-router-dom';
import { useMyApplications } from '../../hooks/useApplications';
import { useDeleteApplication } from '../../hooks/useApplications';
import { showSuccess } from '../../utils/toast';
import JobCardSkeleton from '../public/JobCardSkeleton';

const STAGE_COLORS = {
  applied: 'bg-gray-100 text-gray-800',
  screening: 'bg-blue-100 text-blue-800',
  interview: 'bg-purple-100 text-purple-800',
  technical: 'bg-orange-100 text-orange-800',
  offer: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  hired: 'bg-teal-100 text-teal-800'
};

function MyApplicationsPage() {
  const { data: applications, isLoading } = useMyApplications();
  const deleteMutation = useDeleteApplication();

  const handleWithdraw = async (id) => {
    if (window.confirm('Are you sure you want to withdraw this application?')) {
      try {
        await deleteMutation.mutateAsync(id);
        showSuccess('Application withdrawn successfully');
      } catch (err) {
        alert('Failed to withdraw application');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1,2,3].map(i => <JobCardSkeleton key={i} />)}
      </div>
    );
  }

  if (!applications || applications.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">No Applications Yet</h2>
        <p className="text-gray-600 mb-6">Start applying for jobs to track them here.</p>
        <Link to="/jobs" className="btn-primary">Browse Jobs</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">My Applications</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Applied</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stage</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applications.map(app => (
                <tr key={app.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {app.company_logo ? (
                        <img src={app.company_logo} alt={app.company_name} className="w-8 h-8 rounded" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                          {app.company_name?.charAt(0)}
                        </div>
                      )}
                      <span className="text-sm font-medium text-gray-900">{app.company_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Link to={`/jobs/${app.job_id}`} className="text-sm text-primary hover:text-secondary">
                      {app.job_title}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(app.applied_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STAGE_COLORS[app.stage] || 'bg-gray-100'}`}>
                      {app.stage}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleWithdraw(app.id)}
                      disabled={deleteMutation.isLoading}
                      className="text-sm text-danger hover:text-red-700 disabled:opacity-50"
                    >
                      Withdraw
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {applications.map(app => (
            <div key={app.id} className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-medium text-gray-900">{app.job_title}</h3>
                  <p className="text-sm text-gray-600">{app.company_name}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${STAGE_COLORS[app.stage] || 'bg-gray-100'}`}>
                  {app.stage}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">Applied: {new Date(app.applied_at).toLocaleDateString()}</p>
              <button
                onClick={() => handleWithdraw(app.id)}
                disabled={deleteMutation.isLoading}
                className="text-sm text-danger hover:text-red-700 disabled:opacity-50"
              >
                Withdraw
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MyApplicationsPage;
