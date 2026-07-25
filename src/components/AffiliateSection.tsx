import { ExternalLink, ShoppingBag } from 'lucide-react';
import { AffiliateLink } from '../types';

interface AffiliateSectionProps {
  links: AffiliateLink[];
  title?: string;
  className?: string;
}

export default function AffiliateSection({ links, title = "Recommended Products", className = "" }: AffiliateSectionProps) {
  if (!links || links.length === 0) return null;

  return (
    <div className={`my-8 bg-white border border-gray-100 rounded-2xl shadow-sm p-6 sm:p-8 ${className}`}>
      <div className="flex items-center space-x-3 mb-6 border-b border-gray-100 pb-4">
        <div className="w-10 h-10 rounded-full bg-magenta/10 flex items-center justify-center text-magenta">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <h3 className="text-xl sm:text-2xl font-serif font-bold text-charcoal">{title}</h3>
      </div>
      
      <p className="text-xs text-gray-400 italic mb-6">
        This page may contain affiliate links. If you purchase through these links, we may earn a commission at no additional cost to you.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {links.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-5 bg-warm-white border border-blush-pink p-5 rounded-xl hover:shadow-md transition-all duration-300 transform hover:-translate-y-1"
          >
            {link.imageUrl ? (
              <div className="w-32 h-32 shrink-0 rounded-lg overflow-hidden border border-gray-200">
                <img src={link.imageUrl} alt={link.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
            ) : (
              <div className="w-32 h-32 shrink-0 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-200">
                <ShoppingBag className="w-8 h-8 text-gray-300" />
              </div>
            )}
            
            <div className="flex-1 flex flex-col text-center sm:text-left h-full">
              <h4 className="font-bold text-gray-900 mb-1 group-hover:text-magenta transition-colors line-clamp-2">{link.title}</h4>
              {link.description && (
                <p className="text-sm text-gray-500 mb-3 line-clamp-3">{link.description}</p>
              )}
              <div className="mt-auto pt-2 flex items-center justify-center sm:justify-start">
                <span className="inline-flex items-center px-4 py-2 bg-charcoal text-white text-sm font-medium rounded-full group-hover:bg-magenta transition-colors">
                  {link.ctaText || "View Product"}
                  <ExternalLink className="w-4 h-4 ml-2" />
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
