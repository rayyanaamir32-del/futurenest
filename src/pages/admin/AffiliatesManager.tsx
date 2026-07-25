import { useEffect, useState } from 'react';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { safeGetDocs, safeAddDoc, safeSetDoc, safeDeleteDoc } from '../../lib/firestore-utils';
import { db, storage } from '../../lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Plus, Trash2, Link as LinkIcon, Edit, FileText, Image as ImageIcon, X } from 'lucide-react';
import { AffiliateLink, Post } from '../../types';

export default function AffiliatesManager() {
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentLink, setCurrentLink] = useState<Partial<AffiliateLink> | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [linksSnap, postsSnap] = await Promise.all([
        safeGetDocs(query(collection(db, 'affiliates'), orderBy('order', 'asc'), orderBy('createdAt', 'desc'))),
        safeGetDocs(query(collection(db, 'posts'), orderBy('createdAt', 'desc')))
      ]);
      setLinks(linksSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AffiliateLink)));
      setPosts(postsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post)));
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `affiliates/${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const storageRef = ref(storage, fileName);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      setCurrentLink(prev => prev ? { ...prev, imageUrl: downloadURL } : null);
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image.");
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLink?.title || !currentLink?.url) return;

    try {
      let url = currentLink.url;
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = `https://${url}`;
      }

      const linkData = {
        title: currentLink.title || '',
        description: currentLink.description || '',
        url,
        imageUrl: currentLink.imageUrl || '',
        ctaText: currentLink.ctaText || 'Buy Now',
        isActive: currentLink.isActive !== undefined ? currentLink.isActive : true,
        order: currentLink.order || 0,
        showOnHomepage: currentLink.showOnHomepage || false,
        assignedPosts: currentLink.assignedPosts || [],
        updatedAt: Date.now(),
      };

      if (currentLink.id) {
        await safeSetDoc(doc(db, 'affiliates', currentLink.id), linkData, { merge: true });
      } else {
        await safeAddDoc(collection(db, 'affiliates'), { ...linkData, createdAt: Date.now() });
      }

      setIsEditing(false);
      setCurrentLink(null);
      fetchData();
    } catch (error) {
      console.error("Error saving affiliate:", error);
    }
  };

  const confirmDelete = async (id: string) => {
    try {
      await safeDeleteDoc(doc(db, 'affiliates', id));
      setLinks(links.filter(l => l.id !== id));
      setPostToDelete(null);
    } catch (error) {
      console.error("Error deleting affiliate:", error);
    }
  };

  const openEditor = (link?: AffiliateLink) => {
    if (link) {
      setCurrentLink(link);
    } else {
      setCurrentLink({
        title: '',
        description: '',
        url: '',
        imageUrl: '',
        ctaText: 'Buy Now',
        isActive: true,
        order: 0,
        showOnHomepage: false,
        assignedPosts: [],
      });
    }
    setIsEditing(true);
  };

  const toggleAssignedPost = (postId: string) => {
    setCurrentLink(prev => {
      if (!prev) return prev;
      const assigned = prev.assignedPosts || [];
      if (assigned.includes(postId)) {
        return { ...prev, assignedPosts: assigned.filter(id => id !== postId) };
      } else {
        return { ...prev, assignedPosts: [...assigned, postId] };
      }
    });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Affiliate Links</h1>
          <p className="text-gray-500">Manage your affiliate products and where they appear.</p>
        </div>
        <button
          onClick={() => openEditor()}
          className="flex items-center px-4 py-2 bg-charcoal text-white rounded-lg hover:bg-black transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Link
        </button>
      </div>

      {isEditing && currentLink && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-full">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
              <h2 className="text-xl font-semibold">{currentLink.id ? 'Edit' : 'Add'} Affiliate Link</h2>
              <button onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <form id="affiliate-form" onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product Title *</label>
                    <input 
                      type="text" 
                      value={currentLink.title || ''}
                      onChange={e => setCurrentLink({ ...currentLink, title: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-charcoal outline-none"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Affiliate URL *</label>
                    <input 
                      type="text" 
                      value={currentLink.url || ''}
                      onChange={e => setCurrentLink({ ...currentLink, url: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-charcoal outline-none"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea 
                      value={currentLink.description || ''}
                      onChange={e => setCurrentLink({ ...currentLink, description: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-charcoal outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CTA Button Text</label>
                    <input 
                      type="text" 
                      value={currentLink.ctaText || ''}
                      onChange={e => setCurrentLink({ ...currentLink, ctaText: e.target.value })}
                      placeholder="Buy Now"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-charcoal outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                    <input 
                      type="number" 
                      value={currentLink.order || 0}
                      onChange={e => setCurrentLink({ ...currentLink, order: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-charcoal outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product Image</label>
                    <div className="flex items-center space-x-4">
                      {currentLink.imageUrl ? (
                        <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200">
                          <img src={currentLink.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                          <button 
                            type="button"
                            onClick={() => setCurrentLink({ ...currentLink, imageUrl: '' })}
                            className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-sm hover:text-red-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                          <ImageIcon className="w-6 h-6 text-gray-400 mb-1" />
                          <span className="text-xs text-gray-500">{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                        </label>
                      )}
                      <div className="flex-1">
                         <input 
                          type="text" 
                          value={currentLink.imageUrl || ''}
                          onChange={e => setCurrentLink({ ...currentLink, imageUrl: e.target.value })}
                          placeholder="Or paste image URL here"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-charcoal outline-none text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2 p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-4">
                    <h3 className="font-medium text-gray-900">Visibility & Placement</h3>
                    
                    <label className="flex items-center space-x-3">
                      <input 
                        type="checkbox" 
                        checked={currentLink.isActive || false}
                        onChange={e => setCurrentLink({ ...currentLink, isActive: e.target.checked })}
                        className="w-4 h-4 text-charcoal rounded focus:ring-charcoal"
                      />
                      <span className="text-sm font-medium text-gray-700">Published / Active</span>
                    </label>

                    <label className="flex items-center space-x-3">
                      <input 
                        type="checkbox" 
                        checked={currentLink.showOnHomepage || false}
                        onChange={e => setCurrentLink({ ...currentLink, showOnHomepage: e.target.checked })}
                        className="w-4 h-4 text-charcoal rounded focus:ring-charcoal"
                      />
                      <span className="text-sm font-medium text-gray-700">Show on Homepage</span>
                    </label>

                    <div className="pt-2">
                      <p className="text-sm font-medium text-gray-700 mb-2">Assign to Blog Posts</p>
                      <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg bg-white divide-y divide-gray-100">
                        {posts.length === 0 ? (
                          <div className="p-3 text-sm text-gray-500">No blog posts found.</div>
                        ) : (
                          posts.map(post => (
                            <label key={post.id} className="flex items-center p-3 hover:bg-gray-50 cursor-pointer">
                              <input 
                                type="checkbox"
                                checked={(currentLink.assignedPosts || []).includes(post.id)}
                                onChange={() => toggleAssignedPost(post.id)}
                                className="w-4 h-4 text-charcoal rounded focus:ring-charcoal mr-3"
                              />
                              <span className="text-sm text-gray-700 truncate">{post.title}</span>
                              <span className="ml-auto text-xs text-gray-400 capitalize">{post.status}</span>
                            </label>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3 shrink-0">
              <button 
                type="button" 
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-medium"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="affiliate-form"
                className="px-6 py-2 bg-charcoal text-white rounded-lg hover:bg-black font-medium"
              >
                Save Affiliate Link
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading links...</div>
        ) : links.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <LinkIcon className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p>No affiliate links found. Add your first link above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
                  <th className="px-6 py-4 font-medium w-16">Status</th>
                  <th className="px-6 py-4 font-medium">Product</th>
                  <th className="px-6 py-4 font-medium">Placement</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {links.map((link) => (
                  <tr key={link.id} className={`hover:bg-gray-50 ${!link.isActive ? 'opacity-60' : ''}`}>
                    <td className="px-6 py-4">
                      <span className={`inline-flex w-3 h-3 rounded-full ${link.isActive ? 'bg-green-500' : 'bg-gray-300'}`} title={link.isActive ? 'Published' : 'Draft'} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        {link.imageUrl ? (
                          <img src={link.imageUrl} alt="" className="w-10 h-10 rounded object-cover border border-gray-200" />
                        ) : (
                          <div className="w-10 h-10 rounded bg-gray-100 border border-gray-200 flex items-center justify-center">
                            <ImageIcon className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-gray-900">{link.title}</div>
                          <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs truncate max-w-xs inline-block">
                            {link.url}
                          </a>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {link.showOnHomepage && (
                          <span className="px-2 py-1 bg-magenta/10 text-magenta text-xs font-medium rounded-full">
                            Homepage
                          </span>
                        )}
                        {link.assignedPosts && link.assignedPosts.length > 0 && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full flex items-center">
                            <FileText className="w-3 h-3 mr-1" />
                            {link.assignedPosts.length} post(s)
                          </span>
                        )}
                        {!link.showOnHomepage && (!link.assignedPosts || link.assignedPosts.length === 0) && (
                          <span className="text-xs text-gray-400">Unassigned</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => openEditor(link)} className="inline-block p-2 text-gray-400 hover:text-charcoal transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      
                      {postToDelete === link.id ? (
                        <div className="inline-flex items-center space-x-2 bg-red-50 px-2 py-1 rounded">
                          <span className="text-xs text-red-600 font-medium">Sure?</span>
                          <button onClick={() => confirmDelete(link.id)} className="text-red-700 hover:text-red-900 text-xs font-bold">Yes</button>
                          <button onClick={() => setPostToDelete(null)} className="text-gray-500 hover:text-gray-700 text-xs font-bold">No</button>
                        </div>
                      ) : (
                        <button onClick={() => setPostToDelete(link.id)} className="inline-block p-2 text-gray-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
