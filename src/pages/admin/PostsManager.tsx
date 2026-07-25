import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { safeGetDocs, safeDeleteDoc } from '../../lib/firestore-utils';

import { db } from '../../lib/firebase';
import { Post } from '../../types';
import { Edit, Trash2, Plus, Eye, FileText } from 'lucide-react';
import { format } from 'date-fns';

export default function PostsManager() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
      const snap = await safeGetDocs(q);
      setPosts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post)));
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async (id: string) => {
    try {
      await safeDeleteDoc(doc(db, 'posts', id));
      setPosts(posts.filter(p => p.id !== id));
      setPostToDelete(null);
    } catch (error: any) {
      console.error("Error deleting post:", error);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Posts</h1>
          <p className="text-gray-500">Manage your blog articles here.</p>
        </div>
        <Link 
          to="/admin/posts/new" 
          className="flex items-center px-4 py-2 bg-charcoal text-white rounded-lg hover:bg-black transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Post
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p>No posts found. Create your first post to get started.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
                <th className="px-6 py-4 font-medium">Title</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{post.title}</div>
                    <div className="text-sm text-gray-500 truncate max-w-xs">{post.slug}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                      {post.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      post.status === 'published' ? 'bg-green-100 text-green-800' :
                      post.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {post.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {format(post.createdAt, 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link to={`/blog/${post.slug}`} className="inline-block p-2 text-gray-400 hover:text-blue-600">
                      <Eye className="w-4 h-4" />
                    </Link>
                    <Link to={`/admin/posts/edit/${post.id}`} className="inline-block p-2 text-gray-400 hover:text-charcoal">
                      <Edit className="w-4 h-4" />
                    </Link>
                    {postToDelete === post.id ? (
                      <div className="inline-flex items-center space-x-2 bg-red-50 px-2 py-1 rounded">
                        <span className="text-xs text-red-600 font-medium">Sure?</span>
                        <button onClick={() => confirmDelete(post.id)} className="text-red-700 hover:text-red-900 text-xs font-bold">Yes</button>
                        <button onClick={() => setPostToDelete(null)} className="text-gray-500 hover:text-gray-700 text-xs font-bold">No</button>
                      </div>
                    ) : (
                      <button onClick={() => setPostToDelete(post.id)} className="inline-block p-2 text-gray-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
