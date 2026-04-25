import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../api/auth';
import useAuthStore from '../store/authStore';

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }) => api.login(email, password).then(res => res.data),
    onSuccess: (data) => {
      useAuthStore.getState().setTokens(data.accessToken, data.refreshToken);
      useAuthStore.getState().login(data.user);
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: (data) => api.register(data).then(res => res.data),
  });
};
