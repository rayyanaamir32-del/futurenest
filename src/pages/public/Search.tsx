import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { safeGetDocs } from '../../lib/firestore-utils';

import { db } from '../../lib/firebase';
import { Post } from '../../types';
import { format } from 'date-fns';
import { Search as SearchIcon } from 'lucide-react';

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const [searchInput, setSearchInput] = useState(queryParam);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const searchPosts = async () => {
      if (!queryParam.trim()) {
        setPosts([]);
        return;
      }
      setLoading(true);
      try {
        // Firestore doesn't have native full-text search.
        // For a simple implementation, we'll fetch all published posts and filter client-side.
        // In a real production app, use Algolia or Typesense.
        const q = query(collection(db, 'posts'), where('status', '==', 'published'), orderBy('publishedAt', 'desc'));
        const snap = await safeGetDocs(q);
        const allPosts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
        
        const lowerQuery = queryParam.toLowerCase();
        const filtered = allPosts.filter(post => 
          post.title.toLowerCase().includes(lowerQuery) || 
          post.excerpt.toLowerCase().includes(lowerQuery) ||
          post.content.toLowerCase().includes(lowerQuery)
        );
        
        setPosts(filtered);
      } catch (error) {
        console.error("Error searching posts:", error);
      } finally {
        setLoading(false);
      }
    };
    
    searchPosts();
  }, [queryParam]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: searchInput });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      <div className="max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl font-serif font-bold text-charcoal mb-6 text-center">Search Inspiration</h1>
        <form onSubmit={handleSearch} className="relative">
          <input 
            type="text" 
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search for articles, trends, decor..." 
            className="w-full bg-white border-2 border-blush-pink rounded-full py-4 pl-12 pr-6 text-lg focus:outline-none focus:ring-2 focus:ring-magenta focus:border-transparent shadow-sm"
          />
          <SearchIcon className="absolute left-4 top-4 w-6 h-6 text-gray-400" />
          <button type="submit" className="absolute right-2 top-2 bottom-2 bg-gradient-to-r from-rose-pink to-soft-purple text-white px-6 rounded-full font-medium hover:opacity-90 transition-opacity">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Searching...</div>
      ) : queryParam ? (
        <div>
          <h2 className="text-xl text-gray-600 mb-8">
            Found {posts.length} result{posts.length !== 1 ? 's' : ''} for "<span className="text-charcoal font-semibold">{queryParam}</span>"
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map(post => (
              <Link key={post.id} to={`/blog/${post.slug}`} className="group flex flex-col">
                <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-sm mb-4">
                  <img src={post.coverImage} alt={post.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <span className="text-magenta text-xs font-medium mb-2 uppercase tracking-wider">{post.category}</span>
                <h3 className="text-xl font-serif font-bold text-charcoal leading-snug group-hover:text-magenta transition-colors line-clamp-2 mb-2">
                  {post.title}
                </h3>
                <p className="text-gray-500 text-sm line-clamp-2 mb-3">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
