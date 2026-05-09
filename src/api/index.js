import axios from 'axios';

// In production (Vercel), VITE_API_URL MUST be set to the Render backend URL.
// In local dev, falls back to empty string so Vite proxy (localhost:8080) handles /api calls.
const BASE_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000, // 30s — handles Render cold-starts
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only clear auth on explicit 401 from server — NOT on network errors
    if (error.response?.status === 401) {
      // Avoid redirect loop if already on auth page
      if (!window.location.pathname.includes('/auth')) {
        localStorage.clear();
        window.location.href = '/auth';
      }
    }
    return Promise.reject(error);
  }
);

export const register = (data) => api.post('/api/auth/register', data);
export const login = (data) => api.post('/api/auth/login', data);
export const getMe = () => api.get('/api/auth/me');

export const getPublicMesses = () => api.get('/api/mess/public');
export const createMess = (data) => api.post('/api/owner/mess', data);
export const updateMess = (id, data) => api.put(`/api/owner/mess/${id}`, data);
export const getMyMess = () => api.get('/api/owner/mess');
export const joinMess = (messId) => api.post(`/api/student/join-mess/${messId}`);
export const getStudents = () => api.get('/api/owner/students');
export const approveStudent = (id, approve) =>
  api.put(`/api/owner/students/${id}/approve?approve=${approve}`);

export const getTodayMenu = (messId) => api.get(`/api/menu/today/${messId}`);
export const getWeeklyMenu = (messId) => api.get(`/api/menu/weekly/${messId}`);
export const createMenuItem = (data) => api.post('/api/owner/menu', data);
export const updateMenuItem = (id, data) => api.put(`/api/owner/menu/${id}`, data);
export const deleteMenuItem = (id) => api.delete(`/api/owner/menu/${id}`);
export const generateQr = (menuItemId, mealType) =>
  api.get(`/api/owner/menu/qr/${menuItemId}?mealType=${mealType}`);
export const generateQrDetails = (menuItemId, mealType) =>
  api.get(`/api/owner/menu/qr-details/${menuItemId}?mealType=${mealType}`);

export const markAttendance = (data) => api.post('/api/student/attendance/mark', data);
export const syncAttendance = (data) => api.post('/api/student/attendance/sync', data);
export const getAttendanceHistory = () => api.get('/api/student/attendance/history');
export const getAttendanceReport = (year, month) =>
  api.get(`/api/owner/attendance/report?year=${year}&month=${month}`);

export const bookMeal = (data) => api.post('/api/student/booking', data);
export const cancelBooking = (id) => api.delete(`/api/student/booking/${id}`);
export const cancelMeal = (menuItemId, date) =>
  api.delete(`/api/student/booking/cancel-meal?menuItemId=${menuItemId}&date=${date}`);
export const getTodayBookings = () => api.get('/api/student/booking/today');
export const getTodayMealStatuses = () => api.get('/api/student/booking/status/today');

export const getWallet = () => api.get('/api/student/wallet');
export const getWalletTransactions = () => api.get('/api/student/wallet/transactions');
export const topUpWallet = (data) => api.post('/api/student/wallet/top-up', data);

export const getMyBill = () => api.get('/api/student/payment/bill');
export const getMyPaymentHistory = () => api.get('/api/student/payment/history');
export const getPaymentSummary = () => api.get('/api/owner/payment/summary');
export const getMessPayments = () => api.get('/api/owner/payment/list');
export const markPaid = (id, txId) =>
  api.put(`/api/owner/payment/${id}/mark-paid${txId ? `?transactionId=${txId}` : ''}`);
export const generateBills = () => api.post('/api/owner/payment/generate-bills');

export const submitFeedback = (data) => api.post('/api/student/feedback', data);
export const getMessFeedback = (messId) => api.get(`/api/feedback/${messId}`);
export const getMyFeedback = () => api.get('/api/student/feedback/my');

export const createComplaint = (data) => api.post('/api/student/complaints', data);
export const getMyComplaints = () => api.get('/api/student/complaints/my');
export const getOwnerComplaints = () => api.get('/api/owner/complaints');
export const updateComplaintStatus = (id, data) =>
  api.put(`/api/owner/complaints/${id}/status`, data);

export const getAnalytics = () => api.get('/api/owner/analytics');

export const getNotifications = () => api.get('/api/notifications');
export const getUnreadCount = () => api.get('/api/notifications/unread-count');
export const markNotificationRead = (id) => api.put(`/api/notifications/${id}/read`);
export const markAllRead = () => api.put('/api/notifications/read-all');

export const downloadAttendanceCsv = (year, month) =>
  api.get(`/api/owner/reports/attendance.csv?year=${year}&month=${month}`, { responseType: 'blob' });
export const downloadRevenueCsv = (year, month) =>
  api.get(`/api/owner/reports/revenue.csv?year=${year}&month=${month}`, { responseType: 'blob' });

export const getAllMesses = () => api.get('/api/admin/messes');
export const getAllOwners = () => api.get('/api/admin/owners');
export const getAllUsers = () => api.get('/api/admin/users');
export const approveMess = (id, approve) =>
  api.put(`/api/admin/mess/${id}/approve?approve=${approve}`);
export const getPlatformStats = () => api.get('/api/admin/stats');
export const setUserActive = (id, active) =>
  api.put(`/api/admin/users/${id}/active?active=${active}`);

export default api;
