import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../services/api';

export const useAdminStats = () => {
  return useQuery({
    queryKey: ['adminStats'],
    queryFn: () => apiClient.getAdminStats(),
  });
};

export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => apiClient.getUsers(),
  });
};
