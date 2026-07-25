import { useSettings } from '../../contexts/SettingsContext';
import ReactMarkdown from 'react-markdown';

export default function About() {
  const { settings } = useSettings();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="order-2 lg:order-1">
          <div className="relative rounded-3xl overflow-hidden shadow-lg aspect-[4/5] md:aspect-[3/4]">
            {settings?.aboutImage ? (
              <img src={settings.aboutImage} alt="About Us" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 bg-blush-pink flex items-center justify-center">
                <span className="text-magenta/30 font-serif text-2xl">Image Placeholder</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="order-1 lg:order-2 lg:pl-10">
          <span className="text-magenta font-medium uppercase tracking-wider text-sm mb-4 block">Our Story</span>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-charcoal mb-8 leading-tight">
            Curating the best of <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-pink to-soft-purple">modern living.</span>
          </h1>
          
          <div className="prose prose-lg prose-pink max-w-none text-gray-600">
            {settings?.aboutText ? (
              <ReactMarkdown>{settings.aboutText}</ReactMarkdown>
            ) : (
              <p>Welcome to {settings?.siteName || 'FutureNest'}. We are dedicated to bringing you the finest curated content across home decor, AI, fashion, and makeup. Stay tuned as we build out our editorial platform.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
