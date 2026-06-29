import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionHeader } from '../components/SectionHeader';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, logout, user } = useAuth();
  const navigate = useNavigate();

  // If already logged in as admin, redirect to admin dashboard
  if (user && user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await login(email, password);
      const firebaseUser = userCredential.user;

      // Immediate role validation against database
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDocSnap = await getDoc(userDocRef);
      const isStaticAdmin = firebaseUser.email === 'admin@example.com' || firebaseUser.email === 'naveennk6384@gmail.com';
      
      let isAdmin = isStaticAdmin;
      if (userDocSnap.exists()) {
        isAdmin = userDocSnap.data().role === 'admin';
      }

      if (!isAdmin) {
        // Sign out non-admins immediately to keep clean state
        await logout();
        throw new Error('Access denied. This portal is restricted to administrators.');
      }

      toast.success('Successfully logged in as Admin!');
      navigate('/admin');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Invalid credentials or connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative pt-32 pb-20 px-6 min-h-screen flex items-center justify-center">
      {/* Glow Orbs */}
      <div className="glow-orb glow-orb-purple top-20 right-10 w-96 h-96" />
      <div className="glow-orb glow-orb-blue bottom-10 left-10 w-80 h-80" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-brand-blue dark:hover:text-brand-purple transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Switch to User Portal
          </Link>
        </div>

        <SectionHeader title="Admin Login" subtitle="Secure Portal" />

        <form onSubmit={handleLoginSubmit} className="glass-panel p-8 rounded-3xl space-y-6 shadow-xl">
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center leading-relaxed">
            Enter your Firebase administration credentials to access the blogs manager panel.
          </p>

          {/* Email field */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full glass-input"
            />
          </div>

          {/* Password field */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full glass-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 transition-all duration-300 cursor-pointer"
          >
            {loading ? (
              <span>Logging in...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Access Dashboard</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
