import { useEffect } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import useAuthStore from './store/authStore';

// Layouts
import PublicLayout from './components/layout/PublicLayout';
import CandidateLayout from './components/layout/CandidateLayout';
import RecruiterLayout from './components/layout/RecruiterLayout';
import AdminLayout from './components/layout/AdminLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import JobListPage from './pages/public/JobListPage';
import JobDetailPage from './pages/public/JobDetailPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Candidate Pages
import ApplyPage from './pages/candidate/ApplyPage';
import MyApplicationsPage from './pages/candidate/MyApplicationsPage';

// Recruiter Pages
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import PostJobPage from './pages/recruiter/PostJobPage';
import KanbanPipelinePage from './pages/recruiter/KanbanPipelinePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagementPage from './pages/admin/UserManagementPage';

// Shared
import ProtectedRoute from './components/shared/ProtectedRoute';

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/jobs', element: <JobListPage /> },
      { path: '/jobs/:id', element: <JobDetailPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ]
  },
  {
    path: '/candidate',
    element: (
      <ProtectedRoute role="candidate">
        <CandidateLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'apply/:jobId', element: <ApplyPage /> },
      { path: 'applications', element: <MyApplicationsPage /> },
    ]
  },
  {
    path: '/recruiter',
    element: (
      <ProtectedRoute role="recruiter">
        <RecruiterLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard', element: <RecruiterDashboard /> },
      { path: 'jobs/new', element: <PostJobPage /> },
      { path: 'jobs/:id/edit', element: <PostJobPage /> },
      { path: 'jobs/:id/pipeline', element: <KanbanPipelinePage /> },
    ]
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute role="admin">
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '', element: <AdminDashboard /> },
      { path: 'users', element: <UserManagementPage /> },
    ]
  }
]);

function App() {
  const loadUser = useAuthStore((state) => state.loadUser);

  useEffect(() => {
    loadUser();
  }, []);

  return <RouterProvider router={router} />;
}

export default App;
