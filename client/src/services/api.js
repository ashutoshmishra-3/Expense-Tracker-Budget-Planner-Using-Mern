import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage =
      error.response?.data?.errors?.[0] ||
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(serverMessage));
  }
);

export const transactionAPI = {
  getAll: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== 'all' && v !== undefined)
    );
    const { data } = await apiClient.get('/transactions', { params: cleanParams });
    return data.data;
  },

  create: async (payload) => {
    const { data } = await apiClient.post('/transactions', payload);
    return data.data;
  },

  update: async (id, payload) => {
    const { data } = await apiClient.put(`/transactions/${id}`, payload);
    return data.data;
  },

  remove: async (id) => {
    const { data } = await apiClient.delete(`/transactions/${id}`);
    return data.data;
  },

  getAnalytics: async (month) => {
    const { data } = await apiClient.get('/transactions/analytics', {
      params: month ? { month } : {},
    });
    return data.data;
  },
};

export const budgetAPI = {
  getByMonth: async (month) => {
    const { data } = await apiClient.get(`/budget/${month}`);
    return data.data;
  },

  upsertByMonth: async (month, limit) => {
    const { data } = await apiClient.put(`/budget/${month}`, { limit });
    return data.data;
  },
};

export const CATEGORIES = [
  'Salary',
  'Freelance',
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Entertainment',
  'Other',
];

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
