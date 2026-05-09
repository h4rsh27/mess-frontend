import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

const AuthPage = lazy(() => import('./pages/auth/AuthPage'));
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'));
const TodayMenu = lazy(() => import('./pages/student/TodayMenu'));
const StudentBilling = lazy(() => import('./pages/student/StudentBilling'));
const StudentFeedback = lazy(() => import('./pages/student/StudentFeedback'));
const StudentComplaints = lazy(() => import('./pages/student/StudentComplaints'));
const BrowseMesses = lazy(() => import('./pages/student/BrowseMesses'));

const OwnerDashboard = lazy(() => import('./pages/owner/OwnerDashboard'));
const MenuManager = lazy(() => import('./pages/owner/MenuManager'));
const StudentManager = lazy(() => import('./pages/owner/StudentManager'));
const PaymentManager = lazy(() => import('./pages/owner/PaymentManager'));
const OwnerComplaints = lazy(() => import('./pages/owner/OwnerComplaints'));
const Reports = lazy(() => import('./pages/owner/Reports'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

function RouteLoader() {
  return <div className="loading-center"><div className="spinner" /></div>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-center" toastOptions={{ style: { background: 'var(--bg-card)', color: '#fff', border: '1px solid var(--border)' } }} />
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<Navigate to="/auth" replace />} />
            <Route path="/auth" element={<AuthPage />} />

            <Route path="/student" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']}><Layout /></ProtectedRoute>}>
              <Route index element={<StudentDashboard />} />
              <Route path="menu" element={<TodayMenu />} />
              <Route path="attendance" element={<StudentDashboard />} />
              <Route path="booking" element={<TodayMenu />} />
              <Route path="billing" element={<StudentBilling />} />
              <Route path="feedback" element={<StudentFeedback />} />
              <Route path="complaints" element={<StudentComplaints />} />
              <Route path="messes" element={<BrowseMesses />} />
            </Route>

            <Route path="/owner" element={<ProtectedRoute allowedRoles={['ROLE_OWNER']}><Layout /></ProtectedRoute>}>
              <Route index element={<OwnerDashboard />} />
              <Route path="menu" element={<MenuManager />} />
              <Route path="students" element={<StudentManager />} />
              <Route path="payments" element={<PaymentManager />} />
              <Route path="analytics" element={<OwnerDashboard />} />
              <Route path="complaints" element={<OwnerComplaints />} />
              <Route path="reports" element={<Reports />} />
            </Route>

            <Route path="/admin" element={<ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN']}><Layout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="messes" element={<AdminDashboard />} />
              <Route path="owners" element={<AdminDashboard />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}
