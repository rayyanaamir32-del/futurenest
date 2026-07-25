import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { doc, collection } from 'firebase/firestore';
import { safeGetDoc, safeSetDoc, safeAddDoc } from '../../lib/firestore-utils';

import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../lib/firebase';
import { Post, Category } from '../../types';
import { Save, ArrowLeft, Image as ImageIcon, UploadCloud } from 'lucide-react';

const categories: Category[] = ['Home Decor', 'AI', 'Fashion', 'Makeup'];

export default function PostEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [post, setPost] = useState<Partial<Post>>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverImage: '',
    category: 'Home Decor',
    status: 'draft',
    seoTitle: '',
    seoDescription: '',
    externalLink: '',
    authorName: '',
    authorBio: '',
    authorAvatar: '',
  });

  useEffect(() => {
    if (id) {
      const fetchPost = async () => {
        const docRef = doc(db, 'posts', id);
        const docSnap = await safeGetDoc(docRef);
        if (docSnap.exists()) {
          setPost({ id: docSnap.id, ...docSnap.data() } as Partial<Post>);
        }
      };
      fetchPost();
    }
  }, [id]);

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setPost({ ...post, title, slug: generateSlug(title) });
  };

  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isCover: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `images/${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const storageRef = ref(storage, fileName);
      
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      
      if (isCover) {
        setPost(prev => ({ ...prev, coverImage: downloadURL }));
      } else {
        const markdownImage = `![${file.name}](${downloadURL})`;
        setPost(prev => ({ ...prev, content: prev.content ? `${prev.content}\n\n${markdownImage}` : markdownImage }));
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image. Make sure Firebase Storage is configured.");
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSave = async (status: 'draft' | 'published') => {
    setLoading(true);
    try {
      const postData = {
        ...post,
        status,
        updatedAt: Date.now(),
        publishedAt: status === 'published' && post.status !== 'published' ? Date.now() : post.publishedAt || null,
      };

      if (id) {
        await safeSetDoc(doc(db, 'posts', id), postData, { merge: true });
      } else {
        postData.createdAt = Date.now();
        await safeAddDoc(collection(db, 'posts'), postData);
      }
      navigate('/admin/posts');
    } catch (error) {
      console.error("Error saving post", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <button onClick={() => navigate('/admin/posts')} className="flex items-center text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Posts
        </button>
        <div className="space-x-4">
          <button 
            onClick={() => handleSave('draft')}
            disabled={loading}
            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Save Draft
          </button>
          <button 
            onClick={() => handleSave('published')}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-charcoal text-white rounded-lg hover:bg-black transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-2" />
            Publish
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input 
            type="text" 
            className="w-full text-xl font-medium px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
            value={post.title}
            onChange={handleTitleChange}
            placeholder="Post Title"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
            <input 
              type="text" 
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={post.slug}
              onChange={(e) => setPost({ ...post, slug: e.target.value })}
              placeholder="post-slug-url"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={post.category}
              onChange={(e) => setPost({ ...post, category: e.target.value as Category })}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image</label>
          <div className="flex space-x-4 mb-2">
            <input 
              type="text" 
              className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={post.coverImage}
              onChange={(e) => setPost({ ...post, coverImage: e.target.value })}
              placeholder="https://example.com/image.jpg"
            />
            <label className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <UploadCloud className="w-4 h-4 mr-2 text-gray-600" />
              <span className="text-sm text-gray-700 font-medium">Upload</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, true)} />
            </label>
          </div>
          {post.coverImage && (
            <img src={post.coverImage} alt="Cover Preview" className="mt-4 h-48 w-full object-cover rounded-lg border border-gray-200" />
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
          <textarea 
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
            value={post.excerpt}
            onChange={(e) => setPost({ ...post, excerpt: e.target.value })}
            placeholder="A short summary for the card..."
            rows={2}
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-medium text-gray-700">Content (Markdown or Plain Text)</label>
            <label className="flex items-center justify-center px-3 py-1.5 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors text-xs">
              <ImageIcon className="w-3.5 h-3.5 mr-1.5 text-gray-600" />
              <span className="text-gray-700 font-medium">Insert Image</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, false)} />
            </label>
          </div>
          <textarea 
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none font-mono text-sm"
            value={post.content}
            onChange={(e) => setPost({ ...post, content: e.target.value })}
            placeholder="Write your content here..."
            rows={15}
          />
        </div>

        <div className="pt-6 border-t border-gray-200">

        <div className="pt-6 border-t border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Author Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author Name (Optional)</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
                value={post.authorName || ''}
                onChange={(e) => setPost({ ...post, authorName: e.target.value })}
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author Bio (Optional)</label>
              <textarea 
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
                value={post.authorBio || ''}
                onChange={(e) => setPost({ ...post, authorBio: e.target.value })}
                placeholder="Content writer and reviewer..."
                rows={2}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author Avatar URL (Optional)</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
                value={post.authorAvatar || ''}
                onChange={(e) => setPost({ ...post, authorAvatar: e.target.value })}
                placeholder="https://example.com/avatar.jpg"
              />
            </div>
          </div>
        </div>
      </div>

        <div className="pt-6 border-t border-gray-200 mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">SEO & External Links</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SEO Title (Optional)</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
                value={post.seoTitle || ''}
                onChange={(e) => setPost({ ...post, seoTitle: e.target.value })}
                placeholder="Custom title for search engines"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SEO Description (Optional)</label>
              <textarea 
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
                value={post.seoDescription || ''}
                onChange={(e) => setPost({ ...post, seoDescription: e.target.value })}
                placeholder="Meta description for search results"
                rows={2}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">External Link (Optional)</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
                value={post.externalLink || ''}
                onChange={(e) => setPost({ ...post, externalLink: e.target.value })}
                placeholder="https://example.com/original-article"
              />
              <p className="text-xs text-gray-500 mt-1">If provided, users might be redirected or linked to this URL.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
