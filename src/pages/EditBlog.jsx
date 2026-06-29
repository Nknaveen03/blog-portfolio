import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db, storage } from '../firebase';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { ArrowLeft, Upload, FileText, CheckCircle, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionHeader } from '../components/SectionHeader';

export const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [shortDesc, setShortDesc] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('Published');
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Fetch current data on mount
  useEffect(() => {
    const fetchBlogData = async () => {
      try {
        const docRef = doc(db, 'blogs', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setTitle(data.title || '');
          setCategory(data.category || 'Web Development');
          setShortDesc(data.shortDescription || '');
          setContent(data.content || '');
          setStatus(data.status || 'Published');
          setCurrentImageUrl(data.imageUrl || '');
          setImageUrlInput(data.imageUrl || '');
        } else {
          toast.error('Article not found.');
          navigate('/admin');
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load article metadata.');
        navigate('/admin');
      } finally {
        setFetching(false);
      }
    };

    fetchBlogData();
  }, [id, navigate]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !shortDesc.trim() || !content.trim()) {
      toast.error('Please fill in all required text fields.');
      return;
    }

    setLoading(true);
    let imageUrl = imageUrlInput || currentImageUrl;

    try {
      // 1. Upload new image if chosen
      if (imageFile) {
        toast.loading('Uploading replacement cover image...', { id: 'upload' });
        const imageRef = ref(storage, `blogs/${Date.now()}_${imageFile.name}`);
        const snapshot = await uploadBytes(imageRef, imageFile);
        imageUrl = await getDownloadURL(snapshot.ref);
        toast.success('Replacement image uploaded!', { id: 'upload' });
      }

      // 2. Generate slug
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

      // 3. Update Firestore Document
      toast.loading('Saving changes in database...', { id: 'update' });
      const docRef = doc(db, 'blogs', id);
      await updateDoc(docRef, {
        title,
        slug,
        category,
        shortDescription: shortDesc,
        content,
        imageUrl,
        updatedAt: serverTimestamp(),
        status
      });

      toast.success('Article modifications saved!', { id: 'update' });
      navigate('/admin');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to update article.', { id: 'update' });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-200 dark:border-dark-800 border-t-brand-blue dark:border-t-brand-purple rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Fetching data from Cloud...</p>
      </div>
    );
  }

  return (
    <div className="relative pt-28 pb-20 px-6 min-h-screen">
      {/* Glow Orbs */}
      <div className="glow-orb glow-orb-purple top-20 right-10 w-96 h-96" />
      <div className="glow-orb glow-orb-blue bottom-10 left-10 w-80 h-80" />

      <div className="max-w-4xl mx-auto relative z-10">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-brand-blue dark:hover:text-brand-purple mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <SectionHeader title="Edit Blog Post" subtitle="Admin Portal" />

        <form onSubmit={handleSubmit} className="glass-panel p-6 md:p-8 rounded-3xl space-y-6 shadow-xl">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Blog Title</label>
            <input
              type="text"
              required
              placeholder="Blog title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full glass-input"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full glass-input pr-8 appearance-none bg-slate-50 dark:bg-dark-800"
              >
                <option>Web Development</option>
                <option>React JS</option>
                <option>MERN Stack</option>
                <option>JavaScript</option>
                <option>Career Journey</option>
                <option>Learning Notes</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full glass-input pr-8 appearance-none bg-slate-50 dark:bg-dark-800"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>

          {/* Cover Image edit layout */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Cover Image</label>
            
            <div className="flex flex-col md:flex-row items-center gap-6 p-6 border-2 border-dashed border-slate-300 dark:border-dark-700 rounded-2xl bg-slate-50/50 dark:bg-dark-800/10 hover:border-brand-blue/30 dark:hover:border-brand-purple/30 transition-colors">
              <div className="w-full md:w-48 h-32 rounded-lg overflow-hidden border border-slate-200 dark:border-dark-700">
                <img
                  src={imagePreview || currentImageUrl || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80'}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="text-center md:text-left space-y-2 flex-grow">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  Replace Header Cover Image
                </p>
                <p className="text-xs text-slate-400">
                  Leave empty to retain the current cover image. Uploads directly to Storage.
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-file-input"
                />
                <label
                  htmlFor="image-file-input"
                  className="inline-block px-4 py-2 text-xs font-bold rounded-lg border glass-panel hover:bg-slate-100 dark:hover:bg-dark-850 cursor-pointer transition-colors"
                >
                  Change Cover Image
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Or Replace Image URL</label>
            <input
              type="text"
              placeholder="e.g. https://images.unsplash.com/photo-..."
              value={imageUrlInput}
              onChange={(e) => {
                setImageUrlInput(e.target.value);
                setImagePreview(e.target.value);
              }}
              className="w-full glass-input"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Short Description</label>
            <input
              type="text"
              required
              placeholder="Provide a quick excerpt..."
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="w-full glass-input"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase flex justify-between">
              <span>Markdown Article Content</span>
              <span className="text-[10px] text-slate-400 lowercase italic">Supports # H1, ## H2, * Lists, ``` Code</span>
            </label>
            <textarea
              required
              rows="10"
              placeholder="Article body content..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full glass-input text-sm font-mono leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold bg-gradient-to-r from-brand-blue to-brand-cyan dark:from-brand-purple to-brand-magenta text-white shadow-lg disabled:opacity-50 disabled:scale-100 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Saving Changes...' : 'Save Blog Post Modifications'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditBlog;
