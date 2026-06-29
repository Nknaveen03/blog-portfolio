import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-200 dark:border-dark-800 border-t-brand-blue dark:border-t-brand-purple rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Checking permissions...</p>
      </div>
    );
  }

  // Redirect to admin login if not logged in
  if (!user) {
    return <Navigate to="/admin-login" replace />;
  }

  // Redirect to home if logged in but not an administrator
  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
