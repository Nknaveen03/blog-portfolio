import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import About from './pages/About';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AddBlog from './pages/AddBlog';
import EditBlog from './pages/EditBlog';
import ProtectedRoute from './components/ProtectedRoute';

// Scroll Restoration Handler
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
};

export const App = () => {
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Scroll Progress logic
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(progress);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Loading Splash Screen simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000); // 1-second loading splash

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-slate-50 dark:bg-dark-950 flex flex-col items-center justify-center z-[9999]">
        <div className="relative flex items-center justify-center mb-4">
          <div className="w-16 h-16 rounded-full border-4 border-slate-200 dark:border-dark-800 border-t-brand-blue dark:border-t-brand-purple animate-spin" />
          <span className="absolute text-sm font-black tracking-widest text-slate-800 dark:text-white">NK</span>
        </div>
        <p className="text-xs font-bold tracking-widest text-slate-400 uppercase animate-pulse">
          Loading Portfolio...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen relative bg-slate-50 dark:bg-dark-950 text-slate-900 dark:text-slate-100 font-sans antialiased">
      {/* Global Scroll Restoration */}
      <ScrollToTop />

      {/* React Hot Toast Configuration */}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'glass-panel text-slate-800 dark:text-white text-sm font-semibold rounded-xl border border-slate-200/50 dark:border-dark-700/50 shadow-lg',
          duration: 4000,
          style: {
            background: 'rgba(255, 255, 255, 0.85)',
            color: '#1e293b',
          },
          success: {
            style: {
              background: 'rgba(240, 253, 250, 0.85)',
              color: '#0f766e',
            }
          },
          error: {
            style: {
              background: 'rgba(254, 242, 242, 0.85)',
              color: '#b91c1c',
            }
          }
        }}
      />

      {/* Scroll Progress Bar */}
      <div
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-brand-blue via-brand-cyan to-brand-purple dark:from-brand-purple dark:via-brand-magenta dark:to-brand-blue z-[9999] transition-all duration-100 ease-out"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Navigation */}
      <Navbar />

      {/* Page Content Routes */}
      <div className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:id" element={<BlogDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin-login" element={<AdminLogin />} />

          {/* Secured Admin-Only Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add"
            element={
              <ProtectedRoute>
                <AddBlog />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/edit/:id"
            element={
              <ProtectedRoute>
                <EditBlog />
              </ProtectedRoute>
            }
          />

          {/* Wildcard Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default App;
