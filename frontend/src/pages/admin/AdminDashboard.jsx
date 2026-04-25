import { Link } from 'react-router-dom';
import { useUsers } from '../../hooks/useUsers';

function AdminDashboard() {
  const { data } = useUsers(1);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Total Users</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{data?.total || 0}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Total Jobs</p>
          <p className="text-3xl font-bold text-primary mt-2">-</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Total Applications</p>
          <p className="text-3xl font-bold text-accent mt-2">-</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="space-y-3">
          <Link to="/admin/users" className="block text-primary hover:text-secondary">
            → Manage Users
          </Link>
          <Link to="/jobs" className="block text-primary hover:text-secondary">
            → View All Jobs
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
