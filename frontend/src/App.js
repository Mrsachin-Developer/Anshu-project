import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import './index.css';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const FacultyDashboard = lazy(() => import('./pages/faculty/Dashboard'));
const StudentDashboard = lazy(() => import('./pages/student/Dashboard'));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 5 * 60 * 1000 } }
});

const Spinner = () => (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f0f4f8',
      flexDirection: 'column',
      gap: 16
    }}>
      <div style={{
        width: 44,
        height: 44,
        border: '4px solid #e2e8f0',
        borderTop: '4px solid #3b82f6',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <p style={{ color: '#64748b', fontSize: 14 }}>Loading...</p>
    </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
      <Suspense fallback={<Spinner />}>
        <Routes>

          <Route path="/" element={<Navigate to="/login" />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

            <Route path="/admin/*" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/faculty/*" element={<ProtectedRoute><FacultyDashboard /></ProtectedRoute>} />
            <Route path="/student/*" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />

          <Route
              path="/unauthorized"
              element={
                <div style={{ textAlign: 'center', padding: 80 }}>
                  <h1>403 — Unauthorized</h1>
                  <p>You don't have permission to view this page.</p>
                </div>
              }
          />

          <Route
              path="*"
              element={
                <div style={{ textAlign: 'center', padding: 80 }}>
                  <h1>404 — Not Found</h1>
                  <a href="/">Go Home</a>
                </div>
              }
          />

        </Routes>
      </Suspense>
  );
}

function App() {
  return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
            <Toaster position="top-right" />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
  );
}

export default App;