import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, LogIn, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionHeader } from '../components/SectionHeader';

export const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup, user } = useAuth();
  const navigate = useNavigate();

  // If already logged in, redirect to home page
  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) {
          throw new Error('Please enter your name.');
        }
        await signup(email, password, name.trim());
        toast.success('Successfully registered and logged in!');
      } else {
        await login(email, password);
        toast.success('Successfully logged in!');
      }
      navigate('/blog');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Authentication failed. Please check your inputs.');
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
        <SectionHeader 
          title={isSignUp ? "Create Account" : "User Login"} 
          subtitle={isSignUp ? "Join NK.BLOG" : "Welcome Back"} 
        />

        <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl space-y-5 shadow-xl">
          {isSignUp && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Naveen Dev"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full glass-input"
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full glass-input"
            />
          </div>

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
              <span>Processing...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>{isSignUp ? "Sign Up" : "Log In"}</span>
              </>
            )}
          </button>

          <div className="text-center pt-3 border-t border-slate-200/50 dark:border-dark-700/50 space-y-2.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-brand-blue dark:text-brand-purple font-bold hover:underline cursor-pointer"
              >
                {isSignUp ? "Log In here" : "Sign Up here"}
              </button>
            </p>

            <Link
              to="/admin-login"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-brand-blue dark:hover:text-brand-purple transition-colors"
            >
              Access Admin Portal
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
