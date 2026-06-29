import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Mail, Send, Calendar } from 'lucide-react';

export const Sidebar = ({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  blogs,
  showSearch = true
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Calculate category counts
  const categoryCounts = blogs.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const uniqueCategories = Object.keys(categoryCounts);
  const totalBlogs = blogs.length;

  // Get 3 recent posts
  const recentPosts = [...blogs].slice(0, 3);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <aside className="space-y-8">
      {/* Search Bar */}
      {showSearch && (
        <div className="p-6 glass-panel rounded-2xl">
          <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Search Articles</h4>
          <div className="relative">
            <input
              type="text"
              placeholder="Search by keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-input pr-10"
            />
            <Search className="absolute right-3 top-3.5 w-5 h-5 text-slate-400" />
          </div>
        </div>
      )}

      {/* Categories Widget */}
      <div className="p-6 glass-panel rounded-2xl">
        <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Categories</h4>
        <div className="space-y-2">
          {setActiveCategory && (
            <button
              onClick={() => setActiveCategory('')}
              className={`w-full flex justify-between items-center text-left text-sm py-2 px-3 rounded-lg transition-colors ${
                activeCategory === ''
                  ? 'bg-brand-blue/10 dark:bg-brand-purple/10 text-brand-blue dark:text-brand-purple font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-800'
              }`}
            >
              <span>All Categories</span>
              <span className="text-xs px-2 py-0.5 bg-slate-200/50 dark:bg-dark-700/50 rounded-full">{totalBlogs}</span>
            </button>
          )}

          {uniqueCategories.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setActiveCategory && setActiveCategory(cat)}
              className={`w-full flex justify-between items-center text-left text-sm py-2 px-3 rounded-lg transition-colors ${
                activeCategory === cat
                  ? 'bg-brand-blue/10 dark:bg-brand-purple/10 text-brand-blue dark:text-brand-purple font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-800'
              }`}
            >
              <span>{cat}</span>
              <span className="text-xs px-2 py-0.5 bg-slate-200/50 dark:bg-dark-700/50 rounded-full">{categoryCounts[cat]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Posts Widget */}
      <div className="p-6 glass-panel rounded-2xl">
        <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Recent Posts</h4>
        <div className="space-y-4">
          {recentPosts.map((post) => (
            <div key={post.id} className="flex gap-3 items-start group">
              <img
                src={post.image}
                alt={post.title}
                className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
              />
              <div className="space-y-1">
                <Link
                  to={`/blog/${post.id}`}
                  className="text-sm font-bold text-slate-700 dark:text-slate-300 line-clamp-2 leading-snug group-hover:text-brand-blue dark:group-hover:text-brand-purple transition-colors duration-200"
                >
                  {post.title}
                </Link>
                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Calendar className="w-3 h-3" />
                  {post.date}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter Widget */}
      <div className="p-6 glass-panel rounded-2xl bg-gradient-to-br from-brand-blue/5 to-brand-cyan/5 dark:from-brand-purple/5 dark:to-brand-magenta/5 border border-brand-blue/10 dark:border-brand-purple/10">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 rounded-lg bg-brand-blue/10 dark:bg-brand-purple/10 text-brand-blue dark:text-brand-purple">
            <Mail className="w-5 h-5" />
          </div>
          <h4 className="text-base font-bold text-slate-800 dark:text-white">Newsletter</h4>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
          Subscribe to get notified about new tutorials, tech blogs, and project walkthroughs.
        </p>

        {subscribed ? (
          <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-semibold rounded-lg text-center animate-pulse">
            Thanks! You have subscribed successfully.
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              placeholder="Your email..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full glass-input text-xs py-2 px-3 focus:ring-1 focus:ring-brand-blue dark:focus:ring-brand-purple"
            />
            <button
              type="submit"
              className="px-3 rounded-lg bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white hover:shadow-lg hover:shadow-brand-blue/20 dark:hover:shadow-brand-purple/20 transition-all duration-300"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
