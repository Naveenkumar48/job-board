import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useUsers, useUpdateUserRole, useDeleteUser } from '../../hooks/useUsers';
import { showSuccess, showError } from '../../utils/toast';
import RoleGuard from '../../components/shared/RoleGuard';

const ROLES = ['candidate', 'recruiter', 'admin'];

function UserManagementPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useUsers(page);
  const updateRoleMutation = useUpdateUserRole();
  const deleteMutation = useDeleteUser();

  const handleRoleChange = async (id, newRole) => {
    try {
      await updateRoleMutation.mutateAsync({ id, role: newRole });
      showSuccess('Role updated successfully');
    } catch (err) {
      showError('Failed to update role');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await deleteMutation.mutateAsync(id);
        showSuccess('User deleted successfully');
      } catch (err) {
        showError('Failed to delete user');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <Link to="/admin" className="text-sm text-primary hover:text-secondary">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">Loading...</td>
                </tr>
              ) : data?.users?.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{user.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{user.full_name}</td>
                  <td className="px-6 py-4">
                    <RoleGuard roles={['admin']}>
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        disabled={updateRoleMutation.isLoading}
                        className="text-sm border border-gray-300 rounded-lg px-2 py-1"
                      >
                        {ROLES.map(role => (
                          <option key={role} value={role} className="capitalize">{role}</option>
                        ))}
                      </select>
                    </RoleGuard>
                    <span className="capitalize text-sm">{user.role}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <RoleGuard roles={['admin']}>
                      <button
                        onClick={() => handleDelete(user.id)}
                        disabled={deleteMutation.isLoading}
                        className="text-sm text-danger hover:text-red-700 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </RoleGuard>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {data?.users?.map(user => (
            <div key={user.id} className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-medium text-gray-900">{user.full_name}</p>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
                <span className="capitalize text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">Joined: {new Date(user.created_at).toLocaleDateString()}</p>
              <div className="flex gap-3">
                <RoleGuard roles={['admin']}>
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    className="text-sm border border-gray-300 rounded-lg px-2 py-1"
                  >
                    {ROLES.map(role => (
                      <option key={role} value={role} className="capitalize">{role}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleDelete(user.id)}
                    className="text-sm text-danger hover:text-red-700"
                  >
                    Delete
                  </button>
                </RoleGuard>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {data?.pages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex justify-center">
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50"
              >
                Prev
              </button>
              <span className="px-3 py-1 text-sm">Page {page} of {data.pages}</span>
              <button
                onClick={() => setPage(p => Math.min(data.pages, p + 1))}
                disabled={page === data.pages}
                className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserManagementPage;
