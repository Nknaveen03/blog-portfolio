import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, Github, Linkedin, Instagram, Mail } from 'lucide-react';

export const Footer = () => {
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleLinkClick = (hash) => {
    if (hash && location.pathname === '/') {
      const element = document.getElementById(hash.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="relative bg-white dark:bg-dark-950 border-t border-slate-200/50 dark:border-dark-700/50 py-12 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col items-center justify-between gap-6 md:flex-row text-center md:text-left">
        {/* Brand */}
        <div className="space-y-2">
          <Link to="/" className="text-xl font-black tracking-wider text-slate-800 dark:text-white">
            NK<span className="text-brand-blue dark:text-brand-purple">Naveen</span>
          </Link>
          <p className="text-xs text-slate-400">
            MERN Stack Developer & BCA Graduate
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-wrap justify-center gap-6 text-xs font-bold text-slate-500 dark:text-slate-400">
          <Link to="/#about" onClick={() => handleLinkClick('#about')} className="hover:text-brand-blue dark:hover:text-brand-purple transition-colors">About</Link>
          <Link to="/#skills" onClick={() => handleLinkClick('#skills')} className="hover:text-brand-blue dark:hover:text-brand-purple transition-colors">Skills</Link>
          <Link to="/#projects" onClick={() => handleLinkClick('#projects')} className="hover:text-brand-blue dark:hover:text-brand-purple transition-colors">Projects</Link>
          <Link to="/blog" className="hover:text-brand-blue dark:hover:text-brand-purple transition-colors">Blog</Link>
          <Link to="/#experience" onClick={() => handleLinkClick('#experience')} className="hover:text-brand-blue dark:hover:text-brand-purple transition-colors">Experience</Link>
          <Link to="/#contact" onClick={() => handleLinkClick('#contact')} className="hover:text-brand-blue dark:hover:text-brand-purple transition-colors">Contact</Link>
        </div>

        {/* Social Link Indicators */}
        <div className="flex gap-4">
          <a
            href="https://github.com/Nknaveen03"
            target="_blank"
            rel="noreferrer"
            className="text-slate-400 hover:text-brand-blue dark:hover:text-brand-purple transition-colors"
          >
            <Github className="w-5 h-5" />
          </a>
          <a
            href="https://www.linkedin.com/in/naveen-mern-dev/"
            target="_blank"
            rel="noreferrer"
            className="text-slate-400 hover:text-brand-blue dark:hover:text-brand-purple transition-colors"
          >
            <Linkedin className="w-5 h-5" />
          </a>
          <a
            href="https://www.instagram.com/__nk_devoff_33/"
            target="_blank"
            rel="noreferrer"
            className="text-slate-400 hover:text-brand-blue dark:hover:text-brand-purple transition-colors"
          >
            <Instagram className="w-5 h-5" />
          </a>
          <a
            href="mailto:naveennk6384@gmail.com"
            className="text-slate-400 hover:text-brand-blue dark:hover:text-brand-purple transition-colors"
          >
            <Mail className="w-5 h-5" />
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-slate-100 dark:border-dark-800/60 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400">
        <p>© 2026 Naveenkumar S. All rights reserved.</p>
        <p></p> 
      </div>

      {/* Floating Back to Top Button */}
      {isVisible && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 p-3 rounded-full bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-lg shadow-brand-blue/30 dark:shadow-brand-purple/30 hover:scale-110 active:scale-95 transition-all duration-300 z-50 cursor-pointer animate-bounce"
          title="Back to Top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </footer>
  );
};

export default Footer;
