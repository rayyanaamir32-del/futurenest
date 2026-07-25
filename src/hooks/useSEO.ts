import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  image?: string;
  type?: 'website' | 'article';
}

export function useSEO({ title, description, canonical, image, type = 'website' }: SEOProps) {
  useEffect(() => {
    if (title) {
      document.title = title;
      setMetaTag('property="og:title"', title);
      setMetaTag('name="twitter:title"', title);
    }
    
    if (description) {
      setMetaTag('name="description"', description);
      setMetaTag('property="og:description"', description);
      setMetaTag('name="twitter:description"', description);
    }

    if (canonical) {
      setCanonical(canonical);
      setMetaTag('property="og:url"', canonical);
    }

    if (image) {
      setMetaTag('property="og:image"', image);
      setMetaTag('name="twitter:image"', image);
      setMetaTag('name="twitter:card"', 'summary_large_image');
    }

    setMetaTag('property="og:type"', type);
    
  }, [title, description, canonical, image, type]);
}

function setMetaTag(attr: string, content: string) {
  let element = document.querySelector(`meta[${attr}]`);
  if (!element) {
    element = document.createElement('meta');
    // We split on '=' to set the attribute
    const [key, val] = attr.split('=');
    element.setAttribute(key, val.replace(/"/g, ''));
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setCanonical(href: string) {
  let element = document.querySelector(`link[rel="canonical"]`);
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}
