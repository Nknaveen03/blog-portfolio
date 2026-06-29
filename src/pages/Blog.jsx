import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { SectionHeader } from '../components/SectionHeader';
import { BlogCard } from '../components/BlogCard';
import { Sidebar } from '../components/Sidebar';
import toast from 'react-hot-toast';

export const Blog = () => {
  const [blogsList, setBlogsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 4;

  useEffect(() => {
    const fetchBlogs = async () => {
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
        setBlogsList(list);
      } catch (err) {
        console.error(err);
        toast.error('Failed to query articles from database.');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeCategory]);

  // Client-side quick filter
  const filteredBlogs = blogsList.filter(blog => {
    const titleMatch = (blog.title || '').toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = (blog.shortDescription || '').toLowerCase().includes(searchQuery.toLowerCase());
    const contentMatch = (blog.content || '').toLowerCase().includes(searchQuery.toLowerCase());
    const categoryMatch = (blog.category || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSearch = titleMatch || descMatch || contentMatch || categoryMatch;
    const matchesCategory = activeCategory === '' || blog.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  // Pagination index calculations
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredBlogs.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(filteredBlogs.length / postsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sidebar specific structures
  // Map fields from firestore results dynamically for counts
  const mappedBlogsForSidebar = blogsList.map(b => ({
    id: b.id,
    title: b.title,
    category: b.category,
    image: b.imageUrl,
    date: b.createdAt?.seconds 
      ? new Date(b.createdAt.seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }));

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-200 dark:border-dark-800 border-t-brand-blue dark:border-t-brand-purple rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Querying Cloud Firestore...</p>
      </div>
    );
  }

  return (
    <div className="relative pt-28 pb-20 px-6 min-h-screen">
      <div className="glow-orb glow-orb-purple top-20 right-10 w-96 h-96" />
      <div className="glow-orb glow-orb-blue bottom-10 left-10 w-80 h-80" />

      <div className="max-w-7xl mx-auto relative z-10">
        <SectionHeader title="Technical Blog" subtitle="Knowledge Sharing" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-12">
          {/* Main Blogs List Area */}
          <main className="lg:col-span-8 space-y-8">
            
            {/* Category Filter Capsules on Mobile / Small screens */}
            <div className="flex flex-wrap gap-2 pb-4 border-b border-slate-200/50 dark:border-dark-700/50 lg:hidden">
              <button
                onClick={() => setActiveCategory('')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeCategory === ''
                    ? 'bg-brand-blue dark:bg-brand-purple text-white'
                    : 'bg-slate-100 dark:bg-dark-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                All
              </button>
              {Array.from(new Set(blogsList.map(b => b.category))).map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                    activeCategory === cat
                      ? 'bg-brand-blue dark:bg-brand-purple text-white'
                      : 'bg-slate-100 dark:bg-dark-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Filter headers */}
            {(searchQuery || activeCategory) && (
              <div className="flex items-center justify-between p-4 glass-panel rounded-xl">
                <span className="text-xs font-bold text-slate-400">
                  Showing {filteredBlogs.length} results
                  {activeCategory && ` in "${activeCategory}"`}
                  {searchQuery && ` matching "${searchQuery}"`}
                </span>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('');
                  }}
                  className="text-xs font-bold text-brand-blue dark:text-brand-purple hover:underline"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* Grid listings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <AnimatePresence mode="popLayout">
                {currentPosts.length > 0 ? (
                  currentPosts.map((blog) => (
                    <motion.div
                      key={blog.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                    >
                      {/* Adapt standard card with dynamic Firestore metadata fields */}
                      <BlogCard
                        blog={{
                          id: blog.id,
                          title: blog.title,
                          excerpt: blog.shortDescription,
                          category: blog.category,
                          tags: blog.tags || [],
                          image: blog.imageUrl,
                          author: blog.authorName || 'Naveenkumar S',
                          readTime: blog.readTime || '5 min read',
                          viewsCount: blog.viewsCount || 0,
                          likesCount: blog.likesCount || 0,
                          commentsCount: blog.commentsCount || 0,
                          date: blog.createdAt?.seconds
                            ? new Date(blog.createdAt.seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                            : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        }}
                      />
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-2 text-center py-20 p-8 glass-panel rounded-2xl">
                    <p className="text-slate-500 dark:text-slate-400 font-bold mb-2">No articles found</p>
                    <p className="text-xs text-slate-400">Try modifying search tags or selecting a different category.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-6">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-xs font-bold rounded-lg glass-panel hover:bg-slate-100 dark:hover:bg-dark-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Prev
                </button>

                {Array.from({ length: totalPages }, (_, idx) => {
                  const pageNumber = idx + 1;
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => handlePageChange(pageNumber)}
                      className={`w-9 h-9 text-xs font-bold rounded-lg transition-all ${
                        currentPage === pageNumber
                          ? 'bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white'
                          : 'glass-panel text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-800'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-xs font-bold rounded-lg glass-panel hover:bg-slate-100 dark:hover:bg-dark-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Next
                </button>
              </div>
            )}
          </main>

          {/* Right Sidebar Widget Column */}
          <div className="lg:col-span-4">
            <Sidebar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
              blogs={mappedBlogsForSidebar}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blog;
