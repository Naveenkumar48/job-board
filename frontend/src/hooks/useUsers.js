import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../api/users';

export const useUsers = (page = 1) =>
  useQuery({
    queryKey: ['users', page],
    queryFn: () => api.getUsers({ page }).then(res => res.data),
    staleTime: 30_000,
    retry: 1,
  });

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }) => api.updateUserRole(id, role).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.deleteUser(id).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
    },
  });
};
