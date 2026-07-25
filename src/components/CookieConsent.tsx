import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Cookie } from 'lucide-react';

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      setShow(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    setShow(false);
    // Initialize analytics/tracking here in the future
  };

  const handleDecline = () => {
    localStorage.setItem('cookieConsent', 'declined');
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 pointer-events-none">
      <div className="max-w-4xl mx-auto bg-charcoal text-ivory rounded-2xl shadow-2xl p-6 pointer-events-auto border border-white/10 flex flex-col md:flex-row items-center gap-6">
        <div className="flex-shrink-0 bg-white/10 p-3 rounded-full hidden md:block">
          <Cookie className="w-8 h-8 text-ivory" />
        </div>
        <div className="flex-1 text-sm text-ivory/80 text-center md:text-left">
          <p className="mb-2">
            We use cookies to enhance your browsing experience, serve personalized ads or content, and analyze our traffic. By clicking "Accept All", you consent to our use of cookies.
          </p>
          <p>
            Read our <Link to="/privacy" className="text-ivory font-medium hover:underline">Privacy Policy</Link> for more details.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <button 
            onClick={handleDecline}
            className="px-6 py-2 rounded-full border border-ivory/20 hover:bg-white/10 transition-colors whitespace-nowrap text-sm font-medium"
          >
            Reject Non-Essential
          </button>
          <button 
            onClick={handleAccept}
            className="px-6 py-2 rounded-full bg-magenta text-white hover:bg-rose-pink transition-colors whitespace-nowrap text-sm font-medium"
          >
            Accept All
          </button>
          <button 
            onClick={() => setShow(false)}
            className="absolute top-2 right-2 md:hidden p-2 text-ivory/60 hover:text-ivory"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
