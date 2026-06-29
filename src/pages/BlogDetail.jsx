import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { 
  doc, 
  getDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  limit, 
  updateDoc, 
  increment, 
  arrayUnion, 
  arrayRemove, 
  addDoc, 
  serverTimestamp, 
  onSnapshot, 
  orderBy 
} from 'firebase/firestore';
import { Calendar, Clock, ArrowLeft, Heart, Bookmark, Copy, Check, MessageSquare, ArrowRight, Eye } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { Sidebar } from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentBlogs, setRecentBlogs] = useState([]);

  const [likes, setLikes] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [hasBookmarked, setHasBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);

  // 1. Fetch Blog and Recent Articles
  useEffect(() => {
    const fetchBlogData = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, 'blogs', id);
        
        // Optimistically increment viewsCount in background
        await updateDoc(docRef, {
          viewsCount: increment(1)
        }).catch(err => console.log('Silent view increment fail:', err));

        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const blogData = docSnap.data();
          setBlog({ id: docSnap.id, ...blogData });
          setLikes(blogData.likesCount || 0);
          
          if (user && blogData.likedBy && blogData.likedBy.includes(user.uid)) {
            setHasLiked(true);
          } else {
            setHasLiked(false);
          }
        } else {
          toast.error('Article not found.');
        }

        // Fetch recent posts for Sidebar, ordered by date, filtered locally
        const blogsRef = collection(db, 'blogs');
        const q = query(blogsRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const list = [];
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (docSnap.id !== id && data.status === 'Published') {
            list.push({ id: docSnap.id, ...data });
          }
        });
        setRecentBlogs(list.slice(0, 3));
      } catch (err) {
        console.error(err);
        toast.error('Failed to load article detail.');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogData();
    window.scrollTo(0, 0);
  }, [id]);

  // Sync like state when user auth state updates or blog changes
  useEffect(() => {
    if (blog && user) {
      setHasLiked(blog.likedBy ? blog.likedBy.includes(user.uid) : false);
    } else {
      setHasLiked(false);
    }
  }, [blog, user]);

  // 2. Real-time comments listener
  useEffect(() => {
    const commentsRef = collection(db, 'blogs', id, 'comments');
    const q = query(commentsRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setComments(list);
    }, (error) => {
      console.error("Comments subscription error:", error);
    });

    return () => unsubscribe();
  }, [id]);

  // 3. Handle Likes Toggle
  const handleLike = async () => {
    if (!user) {
      toast.error('You must be logged in to like this article!');
      navigate('/login');
      return;
    }

    const docRef = doc(db, 'blogs', id);

    try {
      if (hasLiked) {
        setLikes(prev => Math.max(0, prev - 1));
        setHasLiked(false);
        await updateDoc(docRef, {
          likesCount: increment(-1),
          likedBy: arrayRemove(user.uid)
        });
      } else {
        setLikes(prev => prev + 1);
        setHasLiked(true);
        await updateDoc(docRef, {
          likesCount: increment(1),
          likedBy: arrayUnion(user.uid)
        });
      }
    } catch (err) {
      console.error("Like toggle fail:", err);
      toast.error('Failed to update likes.');
      // Rollback
      if (blog) {
        setLikes(blog.likesCount || 0);
        setHasLiked(blog.likedBy ? blog.likedBy.includes(user.uid) : false);
      }
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success('Share link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  // 4. Submit Comment to Firestore
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('You must be logged in to comment!');
      navigate('/login');
      return;
    }

    if (!commentText.trim()) return;

    try {
      const commentsRef = collection(db, 'blogs', id, 'comments');
      await addDoc(commentsRef, {
        userId: user.uid,
        userName: user.displayName || 'Visitor',
        text: commentText.trim(),
        createdAt: serverTimestamp()
      });
      
      // Increment commentsCount field on parent blog post document
      await updateDoc(doc(db, 'blogs', id), {
        commentsCount: increment(1)
      }).catch(e => console.log('Silent commentsCount increment fail:', e));

      setCommentText('');
      toast.success('Comment posted successfully!');
    } catch (err) {
      console.error("Comment submit fail:", err);
      toast.error('Failed to save comment.');
    }
  };

  // Helper to parse inline styles: bold (**text**) and code (`code`)
  const parseInlineStyles = (line) => {
    const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g;
    const segments = line.split(regex);

    return segments.map((seg, idx) => {
      if (seg.startsWith('`') && seg.endsWith('`')) {
        return (
          <code key={idx} className="px-1.5 py-0.5 bg-slate-100 dark:bg-dark-800 text-brand-purple dark:text-brand-magenta font-mono rounded text-sm">
            {seg.slice(1, -1)}
          </code>
        );
      }
      if (seg.startsWith('**') && seg.endsWith('**')) {
        return (
          <strong key={idx} className="font-extrabold text-slate-900 dark:text-white">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return seg;
    });
  };

  // Markdown parsing engine
  const renderMarkdown = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    const elements = [];
    let inCodeBlock = false;
    let codeLines = [];
    let listItems = [];
    let inList = false;

    const flushList = (keyIndex) => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`list-${keyIndex}`} className="list-disc pl-6 mb-4 space-y-2 text-slate-700 dark:text-slate-300">
            {listItems}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.trim().startsWith('```')) {
        flushList(i);
        if (inCodeBlock) {
          elements.push(
            <pre key={`code-${i}`} className="bg-slate-950 text-slate-200 p-4 rounded-xl overflow-x-auto my-6 border border-slate-800 font-mono text-sm leading-relaxed">
              <code>{codeLines.join('\n')}</code>
            </pre>
          );
          codeLines = [];
          inCodeBlock = false;
        } else {
          inCodeBlock = true;
        }
        continue;
      }

      if (inCodeBlock) {
        codeLines.push(line);
        continue;
      }

      if (line.startsWith('# ')) {
        flushList(i);
        elements.push(<h1 key={i} className="text-3xl font-extrabold text-slate-900 dark:text-white mt-8 mb-4 border-b border-slate-200 dark:border-dark-700 pb-2">{line.substring(2)}</h1>);
        continue;
      }
      if (line.startsWith('## ')) {
        flushList(i);
        elements.push(<h2 key={i} className="text-2xl font-bold text-slate-900 dark:text-white mt-6 mb-3">{line.substring(3)}</h2>);
        continue;
      }
      if (line.startsWith('### ')) {
        flushList(i);
        elements.push(<h3 key={i} className="text-xl font-semibold text-slate-900 dark:text-white mt-4 mb-2">{line.substring(4)}</h3>);
        continue;
      }

      if (line.startsWith('> ')) {
        flushList(i);
        let quoteContent = line.substring(2);
        let alertType = '';
        if (quoteContent.startsWith('[!TIP]')) {
          alertType = 'TIP';
          quoteContent = quoteContent.replace('[!TIP]', '').trim();
        } else if (quoteContent.startsWith('[!IMPORTANT]')) {
          alertType = 'IMPORTANT';
          quoteContent = quoteContent.replace('[!IMPORTANT]', '').trim();
        } else if (quoteContent.startsWith('[!WARNING]')) {
          alertType = 'WARNING';
          quoteContent = quoteContent.replace('[!WARNING]', '').trim();
        }

        elements.push(
          <blockquote key={i} className={`border-l-4 ${
            alertType === 'TIP'
              ? 'border-green-500 bg-green-500/5'
              : alertType === 'IMPORTANT'
                ? 'border-brand-purple bg-brand-purple/5'
                : alertType === 'WARNING'
                  ? 'border-amber-500 bg-amber-500/5'
                  : 'border-slate-400 bg-slate-100 dark:bg-dark-800/40'
          } px-4 py-3 rounded-r-lg my-6 text-slate-600 dark:text-slate-400 italic`}>
            {alertType && <span className="block not-italic font-bold text-xs uppercase mb-1">{alertType}</span>}
            {parseInlineStyles(quoteContent)}
          </blockquote>
        );
        continue;
      }

      if (line.startsWith('* ') || line.startsWith('- ')) {
        inList = true;
        listItems.push(
          <li key={i} className="leading-relaxed">
            {parseInlineStyles(line.substring(2))}
          </li>
        );
        continue;
      }

      if (line.trim() === '') {
        flushList(i);
        continue;
      }

      flushList(i);
      elements.push(
        <p key={i} className="text-slate-700 dark:text-slate-300 leading-relaxed mb-4 text-justify">
          {parseInlineStyles(line)}
        </p>
      );
    }

    flushList(lines.length);
    return elements;
  };

  // Convert Firestore date snapshot or strings
  const formatDate = (createdAt) => {
    if (createdAt?.seconds) {
      return new Date(createdAt.seconds * 1000).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }
    return new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const mappedRecentBlogs = recentBlogs.map(b => ({
    id: b.id,
    title: b.title,
    category: b.category,
    image: b.imageUrl,
    date: formatDate(b.createdAt)
  }));

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-200 dark:border-dark-800 border-t-brand-blue dark:border-t-brand-purple rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Querying Cloud Firestore...</p>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="pt-32 pb-20 px-6 text-center max-w-xl mx-auto min-h-[60vh] flex flex-col justify-center items-center">
        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Article Not Found</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">The article you are trying to view does not exist or may have been deleted.</p>
        <Link to="/blog" className="px-6 py-2.5 rounded-xl font-bold bg-brand-blue dark:bg-brand-purple text-white shadow-md">
          Back to Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="relative pt-28 pb-20 px-6 min-h-screen">
      {/* Glow Orbs */}
      <div className="glow-orb glow-orb-purple top-20 right-10 w-96 h-96" />
      <div className="glow-orb glow-orb-blue bottom-10 left-10 w-80 h-80" />

      <div className="max-w-7xl mx-auto relative z-10">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-brand-blue dark:hover:text-brand-purple mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blogs
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Article Content */}
          <main className="lg:col-span-8 space-y-8">
            <article className="glass-panel p-6 md:p-10 rounded-3xl overflow-hidden shadow-xl">
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-brand-blue/10 text-brand-blue dark:bg-brand-purple/10 dark:text-brand-purple border border-brand-blue/20 dark:border-brand-purple/20 mb-4 inline-block">
                {blog.category}
              </span>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-800 dark:text-white leading-tight mb-6">
                {blog.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pb-6 border-b border-slate-200/50 dark:border-dark-700/50 mb-8">
                <span>By <strong className="text-slate-700 dark:text-slate-200">{blog.authorName || 'Naveenkumar S'}</strong></span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(blog.createdAt)}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {blog.readTime || '5 min read'}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {blog.viewsCount || 0} views
                </span>
              </div>

              <div className="w-full h-64 md:h-96 rounded-2xl overflow-hidden mb-8">
                <img
                  src={blog.imageUrl}
                  alt={blog.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="prose-markdown select-text">
                {renderMarkdown(blog.content)}
              </div>

              {/* Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-200/50 dark:border-dark-700/50 mt-12">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleLike}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                      hasLiked
                        ? 'bg-red-500/10 border-red-500/30 text-red-500 shadow-sm'
                        : 'glass-panel text-slate-500 dark:text-slate-400 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${hasLiked ? 'fill-red-500' : ''}`} />
                    {likes} Likes
                  </button>

                  <button
                    onClick={() => setHasBookmarked(!hasBookmarked)}
                    className={`p-2 rounded-full border transition-all cursor-pointer ${
                      hasBookmarked
                        ? 'bg-brand-blue/10 border-brand-blue/30 text-brand-blue dark:bg-brand-purple/10 dark:border-brand-purple/30'
                        : 'glass-panel text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${hasBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-full border glass-panel text-slate-500 dark:text-slate-400 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Share Link
                    </>
                  )}
                </button>
              </div>
            </article>

            {/* Discussion / Comments Section */}
            <section className="glass-panel p-6 md:p-8 rounded-3xl space-y-6 shadow-xl">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-brand-blue dark:text-brand-purple" />
                Discussion ({comments.length})
              </h3>

              <div className="space-y-4">
                {comments.length > 0 ? (
                  comments.map((comment) => (
                    <div key={comment.id} className="p-4 bg-slate-50 dark:bg-dark-800/40 border border-slate-200/50 dark:border-dark-700/50 rounded-xl space-y-1 text-sm animate-fade-in">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-800 dark:text-white">{comment.userName}</span>
                        <span className="text-slate-400">
                          {comment.createdAt?.seconds
                            ? new Date(comment.createdAt.seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                            : 'Just now'}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-justify">
                        {comment.text}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic py-2">No comments yet. Be the first to share your thoughts!</p>
                )}
              </div>

              {user ? (
                <form onSubmit={handleCommentSubmit} className="space-y-4 pt-4 border-t border-slate-200/50 dark:border-dark-700/50 animate-fade-in">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Write a comment</label>
                    <textarea
                      rows="3"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      required
                      placeholder="Join the discussion..."
                      className="w-full glass-input text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl text-xs font-bold bg-brand-blue dark:bg-brand-purple text-white shadow-md cursor-pointer hover:scale-105 active:scale-95 transition-all"
                  >
                    Post Comment
                  </button>
                </form>
              ) : (
                <div className="pt-6 border-t border-slate-200/50 dark:border-dark-700/50 text-center space-y-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">
                    You must be logged in to participate in the discussion.
                  </p>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-md hover:scale-105 transition-all duration-300"
                  >
                    Log In / Sign Up
                  </Link>
                </div>
              )}
            </section>
          </main>

          {/* Right Sidebar Widget Column */}
          <div className="lg:col-span-4">
            <Sidebar blogs={mappedRecentBlogs} showSearch={false} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;
