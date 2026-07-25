import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { safeGetDocs } from '../../lib/firestore-utils';

import { db } from '../../lib/firebase';
import { Post } from '../../types';
import { useSettings } from '../../contexts/SettingsContext';
import { format } from 'date-fns';
import { ArrowRight, Star } from 'lucide-react';
import AffiliateSection from '../../components/AffiliateSection';
import { AffiliateLink } from '../../types';

export default function Home() {
  const { settings } = useSettings();
  const [featured, setFeatured] = useState<Post[]>([]);
  const [trending, setTrending] = useState<Post[]>([]);
  const [latest, setLatest] = useState<Post[]>([]);
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const q = query(collection(db, 'posts'), where('status', '==', 'published'), orderBy('publishedAt', 'desc'));
        const snap = await safeGetDocs(q);
        const allPosts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
        
        // Split for demo purposes
        setFeatured(allPosts.slice(0, 4));
        setTrending(allPosts.slice(4, 8));
        setLatest(allPosts.slice(8, 14));
      } catch (error) {
        console.error("Error fetching posts:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-20">
        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="flex items-center space-x-2 text-sm text-gray-500 mb-6 uppercase tracking-wider font-medium">
            <span className="text-magenta">Create</span>
            <span>&bull;</span>
            <span className="text-magenta">Inspire</span>
            <span>&bull;</span>
            <span className="text-magenta">Elevate</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-charcoal leading-tight mb-6">
            {settings?.heroHeadline}
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-md">
            {settings?.heroSubheadline}
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/category/home-decor" className="bg-gradient-to-r from-rose-pink to-soft-purple text-white px-8 py-3 rounded-full font-medium hover:opacity-90 transition-opacity text-sm">
              EXPLORE DECOR
            </Link>
            <Link to="/about" className="bg-white border-2 border-blush-pink text-charcoal px-8 py-3 rounded-full font-medium hover:bg-blush-pink/10 transition-colors text-sm">
              OUR STORY
            </Link>
          </div>
        </div>

        {/* Featured Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-4">
          {featured.length > 0 ? (
            <>
              {/* Large Card */}
              <Link to={`/blog/${featured[0].slug}`} className="md:col-span-2 md:row-span-2 relative rounded-3xl overflow-hidden group block shadow-md h-[400px] md:h-auto">
                <img src={featured[0].coverImage} alt={featured[0].title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-md p-2 rounded-full">
                  <Star className="w-5 h-5 text-white" />
                </div>
                <div className="absolute bottom-6 left-6 right-6">
                  <h3 className="text-white text-2xl font-serif font-bold mb-2 leading-snug">{featured[0].title}</h3>
                </div>
              </Link>

              {/* Smaller Cards */}
              {featured.slice(1).map(post => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="relative rounded-3xl overflow-hidden group block shadow-md h-48">
                  <img src={post.coverImage} alt={post.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-white text-sm font-medium leading-tight line-clamp-2">{post.title}</h3>
                  </div>
                </Link>
              ))}
            </>
          ) : (
            <div className="md:col-span-3 flex items-center justify-center bg-gray-50 rounded-3xl h-full border border-dashed border-gray-200">
              <p className="text-gray-400">No featured posts yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Affiliate Links Section */}
      {affiliates.length > 0 && (
        <AffiliateSection links={affiliates} className="mb-20" />
      )}

      {/* Trending Section */}
      <div className="mb-20">
        <div className="flex justify-between items-end mb-8 border-l-4 border-rose-pink pl-4">
          <h2 className="text-2xl font-bold text-charcoal">Trending Reviews</h2>
          <Link to="/blog" className="text-sm font-medium text-gray-500 hover:text-magenta flex items-center">
            ALL TRENDING REVIEWS <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {trending.length > 0 ? trending.map((post, idx) => (
            <Link key={post.id} to={`/blog/${post.slug}`} className="group flex flex-col sm:flex-row xl:flex-col gap-4">
              <div className="relative w-full sm:w-1/3 xl:w-full aspect-[4/3] rounded-2xl overflow-hidden shrink-0">
                <img src={post.coverImage} alt={post.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-2 right-2 bg-rose-pink text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold z-10">
                  {idx + 1}
                </div>
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-magenta text-xs font-medium mb-1 uppercase">{post.category}</span>
                <h3 className="text-charcoal font-bold leading-snug group-hover:text-magenta transition-colors line-clamp-2 mb-2">
                  {post.title}
                </h3>
                <span className="text-gray-400 text-xs flex items-center">
                   {post.publishedAt ? format(post.publishedAt, 'MMMM d, yyyy') : 'No date'}
                </span>
              </div>
            </Link>
          )) : (
            <p className="text-gray-500 col-span-full">No trending posts yet.</p>
          )}
        </div>
      </div>

      {/* What's New Today */}
      <div>
        <div className="flex justify-between items-end mb-8 border-l-4 border-soft-purple pl-4">
          <h2 className="text-2xl font-bold text-charcoal">What's New Today</h2>
          <Link to="/blog" className="text-sm font-medium text-gray-500 hover:text-magenta flex items-center">
            VIEW ALL <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {latest.length > 0 ? (
            <>
              {latest[0] && (
                <Link to={`/blog/${latest[0].slug}`} className="lg:col-span-2 relative rounded-3xl overflow-hidden group shadow-md aspect-[16/9] lg:aspect-auto h-full min-h-[300px]">
                  <img src={latest[0].coverImage} alt={latest[0].title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <span className="inline-block px-2 py-1 bg-white/20 backdrop-blur-sm rounded text-white text-xs font-medium mb-3">
                      {latest[0].category}
                    </span>
                    <h3 className="text-white text-2xl font-serif font-bold mb-2 leading-snug">{latest[0].title}</h3>
                    <p className="text-white/80 text-sm">
                      {latest[0].publishedAt ? format(latest[0].publishedAt, 'MMMM d, yyyy') : ''}
                    </p>
                  </div>
                </Link>
              )}
              
              <div className="lg:col-span-1 flex flex-col gap-6">
                {latest.slice(1, 3).map(post => (
                  <Link key={post.id} to={`/blog/${post.slug}`} className="flex gap-4 group h-full">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 shadow-sm relative">
                       <img src={post.coverImage} alt={post.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="flex flex-col justify-center">
                      <span className="text-magenta text-xs font-medium mb-1 uppercase">{post.category}</span>
                      <h3 className="text-charcoal font-bold text-sm leading-snug group-hover:text-magenta transition-colors line-clamp-2 mb-1">
                        {post.title}
                      </h3>
                      <span className="text-gray-400 text-xs">
                         {post.publishedAt ? format(post.publishedAt, 'MMMM d, yyyy') : ''}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {latest[3] && (
                 <Link to={`/blog/${latest[3].slug}`} className="lg:col-span-1 relative rounded-3xl overflow-hidden group shadow-md aspect-square lg:aspect-auto h-full min-h-[300px]">
                  <img src={latest[3].coverImage} alt={latest[3].title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-magenta/90 via-magenta/30 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <span className="inline-block px-2 py-1 bg-white/20 backdrop-blur-sm rounded text-white text-xs font-medium mb-3">
                      {latest[3].category}
                    </span>
                    <h3 className="text-white text-lg font-bold mb-2 leading-snug">{latest[3].title}</h3>
                    <p className="text-white/80 text-xs">
                      {latest[3].publishedAt ? format(latest[3].publishedAt, 'MMMM d, yyyy') : ''}
                    </p>
                  </div>
                </Link>
              )}
            </>
          ) : (
            <p className="text-gray-500 col-span-full">No new posts yet.</p>
          )}
        </div>
      </div>
      
    </div>
  );
}
