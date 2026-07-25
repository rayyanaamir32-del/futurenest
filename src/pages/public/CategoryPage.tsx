import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { safeGetDocs } from '../../lib/firestore-utils';

import { db } from '../../lib/firebase';
import { Post } from '../../types';
import { format } from 'date-fns';

export default function CategoryPage() {
  const { category } = useParams();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  // Convert slug back to title case, e.g. home-decor -> Home Decor
  const categoryTitle = category ? category.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'posts'), 
          where('status', '==', 'published'),
          where('category', '==', categoryTitle),
          orderBy('publishedAt', 'desc')
        );
        const snap = await safeGetDocs(q);
        setPosts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post)));
      } catch (error) {
        console.error("Error fetching category posts:", error);
      } finally {
        setLoading(false);
      }
    };
    if (categoryTitle) fetchPosts();
  }, [categoryTitle]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-serif font-bold text-charcoal mb-4">{categoryTitle}</h1>
        <p className="text-gray-500">Explore our curated collection of {categoryTitle.toLowerCase()} articles.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map(post => (
          <Link key={post.id} to={`/blog/${post.slug}`} className="group flex flex-col">
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-sm mb-4">
              <img src={post.coverImage} alt={post.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <h3 className="text-xl font-serif font-bold text-charcoal leading-snug group-hover:text-magenta transition-colors line-clamp-2 mb-2">
              {post.title}
            </h3>
            <p className="text-gray-500 text-sm line-clamp-2 mb-3">{post.excerpt}</p>
            <span className="text-gray-400 text-xs mt-auto">
               {post.publishedAt ? format(post.publishedAt, 'MMMM d, yyyy') : ''}
            </span>
          </Link>
        ))}
      </div>
      
      {posts.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          No articles published in this category yet.
        </div>
      )}
    </div>
  );
}
