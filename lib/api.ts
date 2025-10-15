import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      // window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials: { username: string; password: string }) =>
    apiClient.post("/auth/login", credentials),

  register: (userData: { username: string; email: string; password: string }) =>
    apiClient.post("/auth/register", userData),

  getProfile: () => apiClient.get("/auth/profile"),
};

export const dashboardAPI = {
  getDashboard: () => apiClient.get("/dashboard"),
};

export const invoicesAPI = {
  getInvoices: (params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => apiClient.get("/invoices", { params }),

  getInvoice: (id: string) => apiClient.get(`/invoices/${id}`),

  createInvoice: (invoiceData: {
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    customerAddress?: string;
    invoiceDate: string;
    dueDate: string;
    amount: number;
    description?: string;
  }) => apiClient.post("/invoices", invoiceData),
};

export const paymentsAPI = {
  generateLink: (invoiceId: string, expiryDays: number) =>
    apiClient.post("/payments/generate-link", { invoiceId, expiryDays }),

  handleCallback: (callbackData: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => apiClient.post("/payments/callback", callbackData),
};
