import useAuthStore from '../../store/authStore';

function RoleGuard({ roles, children, fallback = null }) {
  const { user } = useAuthStore();
  const userRole = user?.role;

  if (!userRole) return fallback;
  if (!roles.includes(userRole)) return fallback;

  return children;
}

export default RoleGuard;
