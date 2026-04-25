import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import * as api from '../api/jobs';

export const useJobs = (filters) =>
  useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => api.getJobs(filters).then(res => res.data),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
    retry: 1,
  });

export const useJob = (id) =>
  useQuery({
    queryKey: ['job', id],
    queryFn: () => api.getJobById(id).then(res => res.data),
    enabled: !!id,
    staleTime: 30_000,
    retry: 1,
  });

export const useCreateJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.createJob(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs']);
    },
  });
};

export const useUpdateJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => api.updateJob(id, data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs']);
    },
  });
};

export const useDeleteJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.deleteJob(id).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs']);
    },
  });
};
