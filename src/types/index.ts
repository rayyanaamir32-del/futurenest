export type Category = 'Home Decor' | 'AI' | 'Fashion' | 'Makeup';

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // Markdown
  coverImage: string;
  category: Category;
  status: 'draft' | 'published' | 'scheduled';
  publishedAt: number | null;
  createdAt: number;
  updatedAt: number;
  seoTitle?: string;
  seoDescription?: string;
  externalLink?: string;
  authorName?: string;
  authorBio?: string;
  authorAvatar?: string;
}

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  aboutText: string;
  aboutImage: string;
  heroHeadline: string;
  heroSubheadline: string;
  logoUrl?: string;
}

export interface User {
  uid: string;
  email: string;
}

export interface AffiliateLink {
  id: string;
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  ctaText: string;
  isActive: boolean;
  order: number;
  showOnHomepage: boolean;
  assignedPosts: string[]; // array of post IDs
  createdAt: number;
  updatedAt: number;
}
