import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sun, Moon, Menu, X, LayoutDashboard, LogOut, LogIn } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully.');
      navigate('/');
    } catch (err) {
      toast.error('Failed to log out.');
    }
  };

  const isLinkActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
      scrolled
        ? 'py-4 bg-white/80 dark:bg-dark-950/80 backdrop-blur-lg border-b border-slate-200/50 dark:border-dark-700/50 shadow-md'
        : 'py-6 bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-xl md:text-2xl font-black tracking-wider group flex items-center gap-1">
          <span className="text-slate-800 dark:text-white">NK</span>
          <span className="text-brand-blue dark:text-brand-purple group-hover:text-brand-cyan dark:group-hover:text-brand-magenta transition-colors duration-300">.BLOG</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100/50 dark:bg-dark-900/50 border border-slate-200/50 dark:border-dark-700/50 rounded-full">
            <Link
              to="/"
              className={`text-xs font-bold px-4 py-2 rounded-full transition-all duration-300 ${
                isLinkActive('/')
                  ? 'bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/40 dark:hover:bg-dark-800/40'
              }`}
            >
              Home
            </Link>
            <Link
              to="/blog"
              className={`text-xs font-bold px-4 py-2 rounded-full transition-all duration-300 ${
                isLinkActive('/blog')
                  ? 'bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/40 dark:hover:bg-dark-800/40'
              }`}
            >
              Blogs
            </Link>
            <Link
              to="/about"
              className={`text-xs font-bold px-4 py-2 rounded-full transition-all duration-300 ${
                isLinkActive('/about')
                  ? 'bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/40 dark:hover:bg-dark-800/40'
              }`}
            >
              About
            </Link>

            {user ? (
              <>
                {user.role === 'admin' ? (
                  <Link
                    to="/admin"
                    className={`text-xs font-bold px-4 py-2 rounded-full transition-all duration-300 ${
                      isLinkActive('/admin')
                        ? 'bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-md'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/40 dark:hover:bg-dark-800/40'
                    }`}
                  >
                    Dashboard
                  </Link>
                ) : (
                  <span className="text-xs font-bold px-4 py-2 text-slate-500 dark:text-slate-400 select-none">
                    Hi, {user.displayName || 'User'}
                  </span>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className={`text-xs font-bold px-4 py-2 rounded-full transition-all duration-300 ${
                  isLinkActive('/login')
                    ? 'bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/40 dark:hover:bg-dark-800/40'
                }`}
              >
                Login
              </Link>
            )}
          </div>

          {/* Log Out Button if User Logged In */}
          {user && (
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2.5 rounded-full border border-slate-200/50 dark:border-dark-700/50 text-slate-600 dark:text-slate-300 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-dark-900 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-full border border-slate-200/50 dark:border-dark-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-900 transition-all duration-300"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>
        </div>

        {/* Mobile Navbar Controls */}
        <div className="flex md:hidden items-center gap-3">
          {/* Theme Toggle Mobile */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-slate-200/50 dark:border-dark-700/50 text-slate-600 dark:text-slate-300"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>

          {user && (
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg border border-slate-200/50 dark:border-dark-700/50 text-red-500"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          {/* Hamburger Menu Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg border border-slate-200/50 dark:border-dark-700/50 text-slate-600 dark:text-slate-300"
          >
            {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden w-full bg-white dark:bg-dark-950 border-b border-slate-200 dark:border-dark-700 mt-4 overflow-hidden"
          >
            <div className="flex flex-col gap-2 p-6">
              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple py-2.5 border-b border-slate-100 dark:border-dark-800"
              >
                Home
              </Link>
              <Link
                to="/blog"
                onClick={() => setIsOpen(false)}
                className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple py-2.5 border-b border-slate-100 dark:border-dark-800"
              >
                Blogs
              </Link>
              <Link
                to="/about"
                onClick={() => setIsOpen(false)}
                className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple py-2.5 border-b border-slate-100 dark:border-dark-800"
              >
                About
              </Link>
              {user ? (
                <>
                  {user.role === 'admin' ? (
                    <Link
                      to="/admin"
                      onClick={() => setIsOpen(false)}
                      className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple py-2.5 border-b border-slate-100 dark:border-dark-800"
                    >
                      Dashboard
                    </Link>
                  ) : (
                    <span className="text-sm font-bold text-slate-400 py-2.5 border-b border-slate-100 dark:border-dark-800 select-none">
                      Logged in as: {user.displayName || 'User'}
                    </span>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple py-2.5"
                >
                  Login
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
