import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { db } from '../firebase';
import { collection, getDocs, deleteDoc, doc, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Trash2, Edit, CheckCircle2, Database, Heart, Eye, MessageSquare, LogOut, FileText, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionHeader } from '../components/SectionHeader';

export const AdminDashboard = () => {
  const [blogsList, setBlogsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'blogs'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const items = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() });
      });
      setBlogsList(items);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load articles from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully.');
      navigate('/');
    } catch (err) {
      toast.error('Logout failed.');
    }
  };

  const handleDeletePost = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this blog post?')) {
      try {
        toast.loading('Deleting article...', { id: 'delete' });
        await deleteDoc(doc(db, 'blogs', id));
        toast.success('Article deleted successfully!', { id: 'delete' });
        setBlogsList(prev => prev.filter(b => b.id !== id));
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete article.', { id: 'delete' });
      }
    }
  };

  // Seed sample blogs to Cloud Firestore
  const seedSampleBlogs = async () => {
    setSeeding(true);
    toast.loading('Seeding 5 sample blogs to Firestore...', { id: 'seed' });
    
    const sampleBlogs = [
      {
        title: "My MERN Stack Learning Journey",
        category: "MERN Stack",
        shortDescription: "Reflections on structuring database integrations, Express routing configurations, and React state management scripts.",
        content: `# My MERN Stack Learning Journey\n\nLearning the MERN stack has been an eye-opening experience for me. Moving from static HTML structures to dynamic, database-driven models has helped me understand how backend APIs work.\n\n## Core Technologies I Mastered:\n\n*   **MongoDB**: Flexible document database for unstructured JSON schemas.\n*   **Express.js**: High-speed, lightweight server framework routing handlers.\n*   **React.js**: Front-end component logic rendering reactive state elements.\n*   **Node.js**: Asynchronous JavaScript runtime environment for backend APIs.`,
        imageUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80",
        authorName: "Naveenkumar S",
        status: "Published"
      },
      {
        title: "What I Learned in React JS",
        category: "React JS",
        shortDescription: "A deep dive into functional components, hook systems, props management, and client routing layouts.",
        content: `# What I Learned in React JS\n\nReact has changed the way I build user interfaces. Its component-driven architecture makes code modular, reusable, and easy to maintain.\n\n## Key Concepts Studied:\n\n*   **State & Props**: Managing local variable changes and passing props downwards.\n*   **Hooks**: Fetching APIs inside \`useEffect\` and managing local variables inside \`useState\`.\n*   **Context API**: Injecting variables globally (like Theme context and Auth session state) to bypass props-drilling.`,
        imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
        authorName: "Naveenkumar S",
        status: "Published"
      },
      {
        title: "Firebase Authentication Explained",
        category: "Web Development",
        shortDescription: "A beginner-friendly analysis on token-based logins, auth listeners, and route protection frameworks.",
        content: `# Firebase Authentication Explained\n\nSecuring applications is a critical requirement in modern web applications. Firebase Authentication provides a secure authentication library with zero backend overhead.\n\n## How It Functions:\n\n1.  **Administrative Sign In**: Authenticating emails and passwords via \`signInWithEmailAndPassword\`.\n2.  **Listener Pipeline**: Utilizing \`onAuthStateChanged\` to monitor active sessions.\n3.  **Token Handshakes**: Firebase validates JSON Web Tokens (JWT) automatically under the hood.`,
        imageUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80",
        authorName: "Naveenkumar S",
        status: "Published"
      },
      {
        title: "How I Built My Final Week 14 Project",
        category: "Learning Notes",
        shortDescription: "A technical breakdown on developing this Blog Portfolio utilizing React components, Cloud Firestore, and Storage.",
        content: `# How I Built My Final Week 14 Project\n\nThis project consolidates my learning over the past weeks into a single production-ready Personal Blog Portfolio website.\n\n## Development Highlights:\n\n*   **Protected Admin Panels**: Routes like dashboard and add-blog require an authenticated session.\n*   **Storage Uploads**: Blog cover images are uploaded directly to Firebase Storage.\n*   **Markdown Rendering**: Articles render headings, checklists, code snippets, and tip alerts dynamically.`,
        imageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
        authorName: "Naveenkumar S",
        status: "Published"
      },
      {
        title: "My Career Goal as a Full Stack Developer",
        category: "Career Journey",
        shortDescription: "My roadmap as a BCA graduate aiming to contribute to real-world codebases in 2026.",
        content: `# My Career Goal as a Full Stack Developer\n\nGraduating with a BCA degree provided solid theoretical concepts, but practical engineering is where the real value lies.\n\n## My Roadmap for 2026:\n\n1.  **Refine Full Stack skills**: Write clean, optimized REST APIs and optimize database indexing rules.\n2.  **Learn Cloud Services**: Gain knowledge in AWS, Docker containers, and CI/CD pipelines.\n3.  **Contribute to Teams**: Secure a software developer job to collaborate with senior engineers on impactful codebases.`,
        imageUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
        authorName: "Naveenkumar S",
        status: "Published"
      }
    ];

    try {
      for (const blog of sampleBlogs) {
        const slug = blog.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');

        await addDoc(collection(db, 'blogs'), {
          ...blog,
          slug,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      toast.success('5 sample blogs added successfully!', { id: 'seed' });
      fetchBlogs(); // Reload list
    } catch (err) {
      console.error(err);
      toast.error('Failed to seed blogs: ' + err.message, { id: 'seed' });
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-200 dark:border-dark-800 border-t-brand-blue dark:border-t-brand-purple rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="relative pt-28 pb-20 px-6 min-h-screen">
      <div className="glow-orb glow-orb-blue top-20 left-10 w-96 h-96" />
      <div className="glow-orb glow-orb-purple bottom-10 right-10 w-80 h-80" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
          <SectionHeader title="Admin Dashboard" subtitle="Control Panel" align="left" />
          
          <div className="flex items-center gap-3 mt-4 sm:mt-0">
            {blogsList.length === 0 && (
              <button
                onClick={seedSampleBlogs}
                disabled={seeding}
                className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-md hover:scale-105 disabled:opacity-50 disabled:scale-100 transition-all duration-300 cursor-pointer"
              >
                <Database className="w-4.5 h-4.5" />
                {seeding ? 'Seeding...' : 'Seed Sample Blogs'}
              </button>
            )}

            <Link
              to="/admin/add"
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-md hover:scale-105 transition-all duration-300"
            >
              <PlusCircle className="w-4.5 h-4.5" />
              Add New Blog
            </Link>
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold border glass-panel hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 text-slate-600 dark:text-slate-300 transition-all duration-300 cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Analytics Counter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-brand-blue/10 text-brand-blue dark:bg-brand-purple/10 dark:text-brand-purple rounded-xl">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-800 dark:text-white">{blogsList.length}</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Total Articles</p>
            </div>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-brand-cyan/10 text-brand-cyan rounded-xl">
              <Eye className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-800 dark:text-white">
                {blogsList.reduce((sum, b) => sum + (b.viewsCount || 0), 0).toLocaleString()}
              </p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Total Views</p>
            </div>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-red-500/10 text-red-500 rounded-xl">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-800 dark:text-white">
                {blogsList.reduce((sum, b) => sum + (b.likesCount || 0), 0).toLocaleString()}
              </p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Likes Count</p>
            </div>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-brand-purple/10 text-brand-purple dark:bg-brand-magenta/10 dark:text-brand-magenta rounded-xl">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-800 dark:text-white">
                {blogsList.reduce((sum, b) => sum + (b.commentsCount || 0), 0).toLocaleString()}
              </p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Comments Received</p>
            </div>
          </div>
        </div>

        {/* Dashboard Blog Listings Table */}
        <section className="glass-panel p-6 rounded-3xl overflow-hidden shadow-xl">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white pb-3 border-b border-slate-200/50 dark:border-dark-700/50 flex items-center gap-2 mb-6">
            <FileText className="w-5 h-5 text-brand-blue dark:text-brand-purple" />
            Database Blog Listings
          </h3>

          <div className="overflow-x-auto">
            {blogsList.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-dark-700/50 text-xs font-bold text-slate-400 uppercase">
                    <th className="pb-4 pr-4">Post details</th>
                    <th className="pb-4 px-4">Category</th>
                    <th className="pb-4 px-4 text-center">Status</th>
                    <th className="pb-4 px-4">Date Created</th>
                    <th className="pb-4 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-dark-800">
                  {blogsList.map((blog) => (
                    <tr key={blog.id} className="text-sm">
                      <td className="py-4 pr-4 flex items-center gap-3">
                        <img
                          src={blog.imageUrl}
                          alt={blog.title}
                          className="w-16 h-10 object-cover rounded-lg border border-slate-200 dark:border-dark-700 flex-shrink-0"
                        />
                        <span className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1 min-w-[150px] max-w-[280px]">
                          {blog.title}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-500 dark:text-slate-400">
                        {blog.category}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${
                          blog.status === 'Published'
                            ? 'bg-green-500/10 border-green-500/20 text-green-500'
                            : 'bg-amber-500/10 border-amber-500/20 text-amber-500'
                        }`}>
                          {blog.status || 'Published'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-400 font-semibold text-xs">
                        {blog.createdAt?.seconds
                          ? new Date(blog.createdAt.seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                          : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        }
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/edit/${blog.id}`}
                            className="p-2 text-slate-400 hover:text-brand-blue dark:hover:text-brand-purple hover:bg-slate-100 dark:hover:bg-dark-800 rounded-lg transition-colors"
                            title="Edit Post"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDeletePost(blog.id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete Post"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-20 space-y-4">
                <p className="text-slate-500 dark:text-slate-400 font-bold">No articles found in Firestore</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Your Cloud Firestore database is currently empty. Click the **Seed Sample Blogs** button at the top to automatically insert the 5 required project blog posts!
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
