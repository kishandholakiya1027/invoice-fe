import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authAPI, dashboardAPI, invoicesAPI, paymentsAPI } from "./api";

export const useLogin = () => {
  return useMutation({
    mutationFn: authAPI.login,
    onSuccess: (response) => {
      if (typeof window !== "undefined") {
        const token = response.data.access_token;
        const user = response.data.user;
        localStorage.setItem("authToken", token);
        localStorage.setItem("user", JSON.stringify(user));
      }
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: authAPI.register,
  });
};

export const useProfile = () => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: authAPI.getProfile,
    enabled:
      typeof window !== "undefined" && !!localStorage.getItem("authToken"),
  });
};

export const useInvoices = (params?: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ["invoices", params],
    queryFn: () => invoicesAPI.getInvoices(params),
  });
};

export const useInvoice = (id: string) => {
  return useQuery({
    queryKey: ["invoice", id],
    queryFn: () => invoicesAPI.getInvoice(id),
    enabled: !!id,
  });
};

export const useCreateInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: invoicesAPI.createInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
};

export const useGeneratePaymentLink = () => {
  return useMutation({
    mutationFn: ({
      invoiceId,
      expiryDays,
    }: {
      invoiceId: string;
      expiryDays: number;
    }) => paymentsAPI.generateLink(invoiceId, expiryDays),
  });
};

export const useDashboard = () => {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboardAPI.getDashboard,
  });
};
