import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, query, where, limit, orderBy } from 'firebase/firestore';
import { safeGetDocs } from '../../lib/firestore-utils';

import { db } from '../../lib/firebase';
import { Post } from '../../types';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import AffiliateSection from '../../components/AffiliateSection';
import { AffiliateLink } from '../../types';
import { useSEO } from '../../hooks/useSEO';
import AdPlacement from '../../components/AdPlacement';
import { Link } from 'react-router-dom';

export default function BlogDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [relatedPosts, setRelatedPosts] = useState<Post[]>([]);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const q = query(collection(db, 'posts'), where('slug', '==', slug), limit(1));
        const snap = await safeGetDocs(q);
        if (!snap.empty) {
          const fetchedPost = { id: snap.docs[0].id, ...snap.docs[0].data() } as Post;
          setPost(fetchedPost);
          
          // Fetch related posts
          try {
            const rq = query(collection(db, 'posts'), where('status', '==', 'published'), where('category', '==', fetchedPost.category), limit(4));
            const rSnap = await safeGetDocs(rq);
            const rPosts = rSnap.docs
              .map(doc => ({ id: doc.id, ...doc.data() } as Post))
              .filter(p => p.id !== fetchedPost.id)
              .slice(0, 3);
            setRelatedPosts(rPosts);
          } catch(error) {
            console.error("Error fetching related posts:", error);
          }

          // Fetch assigned affiliates
          try {
            const aq = query(collection(db, 'affiliates'), where('isActive', '==', true), where('assignedPosts', 'array-contains', fetchedPost.id));
            const aSnap = await safeGetDocs(aq);
            let aff = aSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AffiliateLink));
            // Sort client side because we can't do equality, array-contains, and orderBy on a different field without a composite index, 
            // and we want to avoid requiring the user to build a composite index for this.
            aff.sort((a, b) => (a.order || 0) - (b.order || 0));
            setAffiliates(aff);
          } catch(error) {
            console.error("Error fetching affiliates:", error);
          }
        }
      } catch (error) {
        console.error("Error fetching post:", error);
      } finally {
        setLoading(false);
      }
    };
    
    if (slug) {
      fetchPost();
    }
    
    
  }, [slug]);

// Add Structured Data
  useEffect(() => {
    if (post) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": post.title,
        "image": [post.coverImage],
        "datePublished": post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
        "dateModified": post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
        "author": [{
            "@type": "Person",
            "name": post.authorName || 'Admin'
        }]
      });
      document.head.appendChild(script);
      return () => {
        document.head.removeChild(script);
      }
    }
  }, [post]);

  useSEO({
    title: post ? (post.seoTitle || post.title) : 'FutureNest',
    description: post ? (post.seoDescription || post.excerpt) : '',
    canonical: typeof window !== 'undefined' ? window.location.href : '',
    image: post?.coverImage,
    type: 'article'
  });

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-serif font-bold text-charcoal mb-4">Post Not Found</h1>
        <button onClick={() => navigate('/blog')} className="text-magenta hover:underline">
          Return to Blog
        </button>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button onClick={() => navigate(-1)} className="flex items-center text-sm font-medium text-gray-500 hover:text-charcoal mb-8">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </button>

      <div className="mb-10 text-center">
        <span className="inline-block text-magenta text-sm font-bold uppercase tracking-wider mb-4">
          {post.category}
        </span>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-charcoal leading-tight mb-6">
          {post.title}
        </h1>
        <p className="text-gray-500 text-sm">
          Published on {post.publishedAt ? format(post.publishedAt, 'MMMM d, yyyy') : 'Draft'}
        </p>
      </div>

      {post.externalLink && (
        <div className="mb-10 text-center">
          <a 
            href={post.externalLink.startsWith('http') ? post.externalLink : `https://${post.externalLink}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-charcoal hover:bg-black transition-colors"
          >
            Read Full Original Article
          </a>
        </div>
      )}

      <div className="w-full aspect-[16/9] md:aspect-[21/9] rounded-3xl overflow-hidden mb-12 shadow-md">
        <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
      </div>

      <div className="max-w-2xl mx-auto mb-20">
        <p className="text-xl text-black font-serif not-italic font-bold mb-10 leading-relaxed text-center">
          {post.excerpt}
        </p>
        
        {affiliates.length > 0 && (
          <AffiliateSection links={affiliates} className="mb-10" />
        )}
        
        <div className="prose prose-lg prose-pink max-w-none text-charcoal whitespace-pre-wrap mb-16">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
        
        <AdPlacement format="rectangle" className="mb-16" />

        {/* Author Bio */}
        {(post.authorName || post.authorBio) && (
          <div className="bg-white border border-gray-100 rounded-2xl p-8 mb-16 flex flex-col sm:flex-row items-center sm:items-start gap-6 shadow-sm">
            {post.authorAvatar ? (
              <img src={post.authorAvatar} alt={post.authorName} className="w-24 h-24 rounded-full object-cover border border-gray-200 shrink-0" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200">
                <span className="text-3xl text-gray-400 font-serif">{post.authorName?.charAt(0) || 'A'}</span>
              </div>
            )}
            <div className="text-center sm:text-left">
              <h4 className="text-xl font-bold text-charcoal mb-2">Written by {post.authorName}</h4>
              {post.authorBio && <p className="text-gray-600">{post.authorBio}</p>}
            </div>
          </div>
        )}

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="border-t border-gray-200 pt-16">
            <h3 className="text-3xl font-serif font-bold text-charcoal mb-8 text-center sm:text-left">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map(rp => (
                <Link key={rp.id} to={`/blog/${rp.slug}`} className="group block">
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden mb-4 shadow-sm">
                    <img src={rp.coverImage} alt={rp.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <h4 className="font-bold text-charcoal group-hover:text-magenta transition-colors line-clamp-2">{rp.title}</h4>
                </Link>
              ))}
            </div>
          </div>
        )}
        
        
      </div>
    </article>
  );
}
