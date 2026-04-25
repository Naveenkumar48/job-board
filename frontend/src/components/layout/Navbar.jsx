import { Link, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useState } from 'react';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive(path) ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100'
    }`;

  return (
    <nav className="bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="text-xl font-bold text-primary">
            JobBoard
          </Link>

          {/* Nav Links */}
          <div className="flex items-center gap-4">
            <Link to="/jobs" className={linkClass('/jobs')}>
              Jobs
            </Link>

            {!isAuthenticated && (
              <>
                <Link to="/login" className={linkClass('/login')}>
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Register
                </Link>
              </>
            )}

            {isAuthenticated && user?.role === 'candidate' && (
              <>
                <Link to="/candidate/applications" className={linkClass('/candidate/applications')}>
                  My Applications
                </Link>
              </>
            )}

            {isAuthenticated && user?.role === 'recruiter' && (
              <>
                <Link to="/recruiter/dashboard" className={linkClass('/recruiter/dashboard')}>
                  Dashboard
                </Link>
                <Link to="/recruiter/jobs/new" className="btn-primary">
                  Post Job
                </Link>
              </>
            )}

            {isAuthenticated && user?.role === 'admin' && (
              <>
                <Link to="/admin" className={linkClass('/admin')}>
                  Dashboard
                </Link>
                <Link to="/admin/users" className={linkClass('/admin/users')}>
                  Users
                </Link>
              </>
            )}

            {/* User Dropdown */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-primary"
                >
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                    {user?.full_name?.charAt(0) || 'U'}
                  </div>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                    <div className="px-4 py-2 text-sm text-gray-500 border-b border-gray-100">
                      {user?.full_name}
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-danger hover:bg-gray-50"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
