import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, Payment, CreatePaymentData } from '../services/api';

export const usePayments = () => {
  return useQuery({
    queryKey: ['payments'],
    queryFn: () => apiClient.getPayments(),
  });
};

export const useUserPayments = () => {
  return useQuery({
    queryKey: ['userPayments'],
    queryFn: () => apiClient.getUserPayments(),
  });
};

export const usePayment = (id: string) => {
  return useQuery({
    queryKey: ['payment', id],
    queryFn: () => apiClient.getPayment(id),
    enabled: !!id,
  });
};

export const useCreatePayment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreatePaymentData) => apiClient.createPayment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['userPayments'] });
    },
  });
};

export const useUpdatePaymentStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      apiClient.updatePaymentStatus(id, status),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['userPayments'] });
      queryClient.invalidateQueries({ queryKey: ['payment', id] });
    },
  });
};

export const useVerifyPayment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (orderId: string) => apiClient.verifyPayment(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['userPayments'] });
    },
  });
};