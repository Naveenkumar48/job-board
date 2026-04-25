import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../api/companies';

export const useCompanies = () =>
  useQuery({
    queryKey: ['companies'],
    queryFn: () => api.getCompanies().then(res => res.data),
    staleTime: 30_000,
    retry: 1,
  });

export const useCompany = (id) =>
  useQuery({
    queryKey: ['company', id],
    queryFn: () => api.getCompanyById(id).then(res => res.data),
    enabled: !!id,
    staleTime: 30_000,
    retry: 1,
  });

export const useCreateCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.createCompany(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['companies']);
    },
  });
};

export const useUpdateCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => api.updateCompany(id, data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['companies']);
    },
  });
};
