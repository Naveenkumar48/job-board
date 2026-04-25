import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../api/applications';

export const useMyApplications = () =>
  useQuery({
    queryKey: ['applications', 'mine'],
    queryFn: () => api.getMyApplications().then(res => res.data),
    staleTime: 30_000,
    retry: 1,
  });

export const useJobApplications = (jobId) =>
  useQuery({
    queryKey: ['jobApplications', jobId],
    queryFn: () => api.getJobApplications(jobId).then(res => res.data),
    enabled: !!jobId,
    staleTime: 30_000,
    retry: 1,
  });

export const useApplication = (id) =>
  useQuery({
    queryKey: ['application', id],
    queryFn: () => api.getApplicationById(id).then(res => res.data),
    enabled: !!id,
    staleTime: 30_000,
    retry: 1,
  });

export const useApplyJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData) => api.applyForJob(formData).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['applications']);
    },
  });
};

export const useUpdateStage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => api.updateApplicationStage(id, data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['jobApplications']);
    },
  });
};

export const useDeleteApplication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.deleteApplication(id).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(['applications']);
    },
  });
};
