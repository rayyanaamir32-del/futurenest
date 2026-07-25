import { Link } from 'react-router-dom';
import { useSettings } from '../contexts/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="bg-charcoal text-ivory py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-2xl font-serif font-bold mb-4">{settings?.siteName || 'FutureNest'}</h3>
            <p className="text-ivory/80 text-sm max-w-sm">
              {settings?.siteDescription || 'A premium editorial blogging and content platform.'}
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-4 text-rose-pink">Categories</h4>
            <ul className="space-y-2 text-sm text-ivory/80">
              <li><Link to="/category/home-decor" className="hover:text-ivory transition-colors">Home Decor</Link></li>
              <li><Link to="/category/ai" className="hover:text-ivory transition-colors">AI</Link></li>
              <li><Link to="/category/fashion" className="hover:text-ivory transition-colors">Fashion</Link></li>
              <li><Link to="/category/makeup" className="hover:text-ivory transition-colors">Makeup</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4 text-rose-pink">Legal</h4>
            <ul className="space-y-2 text-sm text-ivory/80">
              <li><Link to="/about" className="hover:text-ivory transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-ivory transition-colors">Contact Us</Link></li>
              <li><Link to="/privacy" className="hover:text-ivory transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-ivory transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/admin/login" className="hover:text-ivory transition-colors">Admin Login</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-ivory/10 mt-12 pt-8 text-center text-sm text-ivory/60">
          <p>&copy; {new Date().getFullYear()} {settings?.siteName || 'FutureNest'}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
