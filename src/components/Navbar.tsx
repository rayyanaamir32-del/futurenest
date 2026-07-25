import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, X } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

const categories = ['Home Decor', 'AI', 'Fashion', 'Makeup'];

export default function Navbar() {
  const { settings } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/search?q=${encodeURIComponent(search)}`);
      setSearch('');
      setIsOpen(false);
    }
  };

  return (
    <nav className="bg-warm-white sticky top-0 z-50 shadow-sm border-b border-blush-pink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-serif font-bold text-charcoal">
              {settings?.siteName || 'FutureNest'}
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {categories.map((cat) => (
              <Link 
                key={cat} 
                to={`/category/${cat.toLowerCase().replace(' ', '-')}`}
                className="text-sm font-medium hover:text-magenta transition-colors"
              >
                {cat.toUpperCase()}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-4">
            <form onSubmit={handleSearch} className="relative">
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inspiration..." 
                className="bg-blush-pink/30 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-magenta"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-charcoal/50" />
            </form>
            <Link to="/contact" className="bg-gradient-to-r from-rose-pink to-soft-purple text-white px-6 py-2 rounded-full font-medium text-sm hover:opacity-90 transition-opacity">
              CONTACT US
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-charcoal p-2">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-warm-white border-t border-blush-pink px-4 pt-2 pb-4 space-y-1">
          {categories.map((cat) => (
            <Link 
              key={cat} 
              to={`/category/${cat.toLowerCase().replace(' ', '-')}`}
              className="block px-3 py-2 text-base font-medium text-charcoal hover:bg-blush-pink/30 rounded-md"
              onClick={() => setIsOpen(false)}
            >
              {cat}
            </Link>
          ))}
          <div className="mt-4 pt-4 border-t border-blush-pink">
            <form onSubmit={handleSearch} className="relative mb-4">
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inspiration..." 
                className="w-full bg-blush-pink/30 rounded-full py-2 pl-10 pr-4 text-sm"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-charcoal/50" />
            </form>
            <Link to="/contact" className="block text-center w-full bg-gradient-to-r from-rose-pink to-soft-purple text-white px-6 py-2 rounded-full font-medium hover:opacity-90 transition-opacity">
              CONTACT US
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
