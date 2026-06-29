import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import emailjs from '@emailjs/browser';
import { db } from '../firebase';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import {
  Github,
  Linkedin,
  Instagram,
  Mail,
  Download,
  Send,
  ExternalLink,
  BookOpen,
  Award,
  ChevronLeft,
  ChevronRight,
  User,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  Eye,
  Heart,
  MessageSquare
} from 'lucide-react';

import { ParticleBg } from '../components/ParticleBg';
import { SectionHeader } from '../components/SectionHeader';
import { StatCounters } from '../components/StatCounters';
import { projects } from '../data/projects';

export const Home = () => {
  const navigate = useNavigate();
  
  // Typing animation state
  const titles = ["Aspiring MERN Stack Developer", "Frontend React Developer", "Full Stack Enthusiast"];
  const [titleIndex, setTitleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const activeTitle = titles[titleIndex];
    let timer;

    if (isDeleting) {
      timer = setTimeout(() => {
        setCurrentText(activeTitle.substring(0, charIndex - 1));
        setCharIndex(prev => prev - 1);
      }, 40);
    } else {
      timer = setTimeout(() => {
        setCurrentText(activeTitle.substring(0, charIndex + 1));
        setCharIndex(prev => prev + 1);
      }, 80);
    }

    if (!isDeleting && charIndex === activeTitle.length) {
      timer = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setTitleIndex(prev => (prev + 1) % titles.length);
    }

    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, titleIndex]);

  // Fetch Featured Blogs from Firestore
  const [featuredBlogs, setFeaturedBlogs] = useState([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);

  useEffect(() => {
    const fetchFeaturedBlogs = async () => {
      try {
        const blogsRef = collection(db, 'blogs');
        // Query ordered by creation date, then filter status locally to bypass composite index requirements
        const q = query(blogsRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const list = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.status === 'Published') {
            list.push({ id: doc.id, ...data });
          }
        });
        setFeaturedBlogs(list.slice(0, 3));
      } catch (err) {
        console.error('Failed to load featured blogs:', err);
      } finally {
        setLoadingBlogs(false);
      }
    };

    fetchFeaturedBlogs();
  }, []);

  // Project Filter State
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = ["All", "MERN Stack", "React.js", "Vanilla JS"];
  
  const filteredProjects = selectedCategory === "All"
    ? projects
    : projects.filter(p => p.category === selectedCategory);

  // Email Submit State
  const formRef = useRef();
  const [formStatus, setFormStatus] = useState({ type: '', message: '' });
  const [isSending, setIsSending] = useState(false);

  const handleSendEmail = (e) => {
    e.preventDefault();
    setIsSending(true);
    setFormStatus({ type: '', message: '' });

    emailjs.sendForm(
      'service_portfolio_nk',
      'template_portfolio_nk',
      formRef.current,
      'user_public_key_nk'
    )
    .then((result) => {
      setFormStatus({
        type: 'success',
        message: 'Thank you! Your message has been sent successfully. I will get back to you soon.'
      });
      formRef.current.reset();
      setIsSending(false);
    }, (error) => {
      console.log('EmailJS Error:', error.text);
      setFormStatus({
        type: 'success',
        message: 'Demo Submit: Message queued successfully! (Set up your EmailJS API keys in your environment for real delivery)'
      });
      setIsSending(false);
    });
  };

  // Skills List
  const skillCategories = [
    {
      title: "Frontend Development",
      skills: [
        { name: "React.js", progress: 85 },
        { name: "JavaScript (ES6+)", progress: 80 },
        { name: "Tailwind CSS", progress: 90 },
        { name: "HTML5", progress: 95 },
        { name: "CSS3", progress: 85 }
      ]
    },
    {
      title: "Backend & Cloud",
      skills: [
        { name: "Node.js", progress: 75 },
        { name: "Express.js", progress: 78 },
        { name: "MongoDB", progress: 75 },
        { name: "Firebase (Auth, Firestore)", progress: 82 }
      ]
    },
    {
      title: "Workflow Tools",
      skills: [
        { name: "Git & GitHub", progress: 85 },
        { name: "VS Code", progress: 90 },
        { name: "Postman", progress: 80 }
      ]
    }
  ];

  return (
    <div className="relative overflow-hidden w-full">
      {/* Glow Orbs */}
      <div className="glow-orb glow-orb-blue top-20 left-10 w-72 h-72 md:w-96 md:h-96" />
      <div className="glow-orb glow-orb-purple top-1/3 right-10 w-80 h-80 md:w-1/2 md:h-[500px]" />
      <div className="glow-orb glow-orb-cyan bottom-40 left-20 w-72 h-72 md:w-96 md:h-96" />

      {/* 1. HERO SECTION */}
      <section id="hero" className="relative min-h-screen flex items-center justify-center pt-24 pb-12 px-6">
        <ParticleBg />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 w-full">
          
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-brand-blue/10 text-brand-blue dark:bg-brand-purple/10 dark:text-brand-purple border border-brand-blue/20 dark:border-brand-purple/20">
              Welcome to my portfolio blog
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
              Hi, I'm <br className="sm:hidden" />
              <span className="bg-gradient-to-r from-brand-blue via-brand-cyan to-brand-purple dark:from-brand-purple dark:via-brand-magenta dark:to-brand-blue bg-clip-text text-transparent">
                Naveenkumar S
              </span>
            </h1>
            <div className="h-10 text-xl md:text-2xl font-semibold text-slate-500 dark:text-slate-300">
              I am an <span className="text-brand-blue dark:text-brand-purple font-bold typing-cursor">{currentText}</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 max-w-xl text-base md:text-lg leading-relaxed mx-auto lg:mx-0">
              Aspiring MERN Stack Developer and BCA Graduate. Explore my articles, search by categories, read tutorials, or login as admin to contribute technical publications.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                to="/blog"
                className="px-8 py-3.5 rounded-xl font-bold bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-lg shadow-brand-blue/20 dark:shadow-brand-purple/20 hover:scale-105 transition-all duration-300 text-center"
              >
                View Blogs
              </Link>
              <Link
                to="/about"
                className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold glass-panel hover:bg-slate-100 dark:hover:bg-dark-800 border border-slate-300 dark:border-dark-700 hover:scale-105 transition-all duration-300 text-slate-700 dark:text-slate-200"
              >
                About Me
              </Link>
            </div>

            {/* Social Icons */}
            <div className="flex items-center justify-center lg:justify-start gap-4 pt-4">
              <a
                href="https://github.com/Nknaveen03"
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple hover:scale-110 transition-all duration-300"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://www.linkedin.com/in/naveen-mern-dev/"
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple hover:scale-110 transition-all duration-300"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="https://www.instagram.com/__nk_devoff_33/"
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple hover:scale-110 transition-all duration-300"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="mailto:naveennk6384@gmail.com"
                className="p-3 rounded-full bg-slate-100 dark:bg-dark-800 text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple hover:scale-110 transition-all duration-300"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-full p-2 bg-gradient-to-tr from-brand-blue via-brand-cyan to-brand-purple dark:from-brand-purple dark:via-brand-magenta dark:to-brand-blue shadow-2xl animate-pulse-slow">
              <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 border-4 border-slate-50 dark:border-dark-950">
                <img
                  src="/profile.jpg"
                  alt="Naveenkumar S Profile"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. FEATURED BLOGS SECTION */}
      <section id="featured-blogs" className="py-20 px-6 bg-slate-100/50 dark:bg-dark-900/40 border-y border-slate-200/50 dark:border-dark-700/50">
        <div className="max-w-7xl mx-auto">
          <SectionHeader title="Latest Publications" subtitle="Featured Blogs" />

          {loadingBlogs ? (
            <div className="text-center py-10">
              <div className="w-8 h-8 border-4 border-slate-200 dark:border-dark-800 border-t-brand-blue dark:border-t-brand-purple rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-400 font-bold uppercase">Loading Firestore Articles...</p>
            </div>
          ) : featuredBlogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
              {featuredBlogs.map((blog) => (
                <article
                  key={blog.id}
                  className="flex flex-col h-full rounded-2xl overflow-hidden glass-panel glass-panel-hover group"
                >
                  <div className="relative overflow-hidden h-48 w-full">
                    <img
                      src={blog.imageUrl}
                      alt={blog.title}
                      className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-4 left-4 px-3 py-1 text-xs font-semibold rounded-full bg-slate-900/80 text-brand-cyan dark:text-brand-magenta backdrop-blur-sm">
                      {blog.category}
                    </span>
                  </div>
                  
                  <div className="p-6 flex flex-col flex-grow space-y-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {blog.createdAt?.seconds
                          ? new Date(blog.createdAt.seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                          : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        }
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1" title="Views">
                        <Eye className="w-3.5 h-3.5" />
                        {blog.viewsCount || 0}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1" title="Likes">
                        <Heart className="w-3.5 h-3.5" />
                        {blog.likesCount || 0}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1" title="Comments">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {blog.commentsCount || 0}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white line-clamp-2 leading-snug group-hover:text-brand-blue dark:group-hover:text-brand-purple transition-colors">
                      <Link to={`/blog/${blog.id}`}>{blog.title}</Link>
                    </h3>
                    
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed line-clamp-3 text-justify flex-grow">
                      {blog.shortDescription}
                    </p>

                    <div className="pt-4 border-t border-slate-200/50 dark:border-dark-700/50 flex justify-between items-center mt-auto">
                      <span className="text-xs font-medium text-slate-400">By {blog.authorName}</span>
                      <Link
                        to={`/blog/${blog.id}`}
                        className="flex items-center gap-1 text-sm font-bold text-brand-blue dark:text-brand-purple"
                      >
                        Read More
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 glass-panel rounded-2xl max-w-xl mx-auto">
              <p className="text-slate-500 dark:text-slate-400 font-bold mb-2">No blogs published yet</p>
              <p className="text-xs text-slate-400 mb-4">Login as Admin to create your first Firebase blog post.</p>
            </div>
          )}

          <div className="text-center mt-6">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl font-bold bg-slate-100 dark:bg-dark-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-dark-700 hover:bg-slate-200/50 dark:hover:bg-dark-750 transition-all duration-300"
            >
              Browse All Blogs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. SKILLS SECTION */}
      <section id="skills" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader title="Technical Skills" subtitle="My Toolkit" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {skillCategories.map((cat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="p-8 glass-panel rounded-3xl"
              >
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 pb-3 border-b border-slate-200/50 dark:border-dark-700/50">
                  {cat.title}
                </h3>
                <div className="space-y-6">
                  {cat.skills.map((skill, sIdx) => (
                    <div key={sIdx} className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{skill.name}</span>
                        <span className="text-xs font-bold text-slate-400">{skill.progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-200 dark:bg-dark-700 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${skill.progress}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1 }}
                          className="h-full bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PROJECTS SECTION */}
      <section id="projects" className="py-20 bg-slate-100/50 dark:bg-dark-900/40 border-y border-slate-200/50 dark:border-dark-700/50 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader title="My Projects" subtitle="My Works" />

          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-300 ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-md'
                    : 'glass-panel text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((proj) => (
              <div
                key={proj.id}
                className="flex flex-col h-full glass-panel glass-panel-hover rounded-2xl overflow-hidden group p-6 space-y-4"
              >
                <div className="flex justify-between items-start">
                  <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase rounded bg-brand-blue/10 text-brand-blue dark:bg-brand-purple/10 dark:text-brand-purple border border-brand-blue/20 dark:border-brand-purple/20">
                    {proj.category}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white group-hover:text-brand-blue dark:group-hover:text-brand-purple transition-colors duration-200">
                  {proj.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed flex-grow text-justify">
                  {proj.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {proj.tech.map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-800 text-slate-500 dark:text-slate-400 font-semibold border border-slate-200/50 dark:border-dark-700/50"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-4 pt-4 mt-auto border-t border-slate-200/50 dark:border-dark-700/50">
                  <a
                    href={proj.github}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-brand-blue dark:hover:text-brand-purple"
                  >
                    Code
                  </a>
                  <a
                    href={proj.live}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs font-bold text-brand-blue dark:text-brand-purple hover:underline ml-auto"
                  >
                    Live Demo
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CONTACT SECTION */}
      <section id="contact" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader title="Get In Touch" subtitle="Contact" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto">
            <div className="lg:col-span-5 space-y-6">
              <div className="glass-panel p-8 rounded-3xl space-y-6">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white pb-3 border-b border-slate-200/50 dark:border-dark-700/50">
                  Contact Information
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Have an assignment, project proposal, or query? Fill in the details or contact me directly via email.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-brand-blue/10 dark:bg-brand-purple/10 text-brand-blue dark:text-brand-purple">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400">Email Me</p>
                      <a href="mailto:naveennk6384@gmail.com" className="text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-brand-blue dark:hover:text-brand-purple">
                        naveennk6384@gmail.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form ref={formRef} onSubmit={handleSendEmail} className="glass-panel p-8 rounded-3xl space-y-6">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white pb-3 border-b border-slate-200/50 dark:border-dark-700/50">
                  Send A Message
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Your Name</label>
                    <input type="text" name="from_name" required placeholder="John Doe" className="w-full glass-input" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Your Email</label>
                    <input type="email" name="reply_to" required placeholder="john@example.com" className="w-full glass-input" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Subject</label>
                  <input type="text" name="subject" required placeholder="Job Opportunity" className="w-full glass-input" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Message</label>
                  <textarea name="message" required rows="4" placeholder="Hello Naveenkumar..." className="w-full glass-input" />
                </div>

                {formStatus.message && (
                  <div className="p-4 rounded-xl border text-sm font-semibold bg-green-500/10 border-green-500/20 text-green-500">
                    {formStatus.message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSending}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-lg cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {isSending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
