import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { safeGetDoc, safeSetDoc } from '../../lib/firestore-utils';

import { auth, db } from '../../lib/firebase';
import { useSettings } from '../../contexts/SettingsContext';

export default function AdminLogin() {
  const [email, setEmail] = useState('admin@futurenest.com');
  const [password, setPassword] = useState('FutureNestAdmin123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAdminClaimed, setIsAdminClaimed] = useState<boolean | null>(null);
  const navigate = useNavigate();
  const { settings } = useSettings();

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const adminSnap = await safeGetDoc(doc(db, 'system', 'admin'));
        setIsAdminClaimed(adminSnap.exists());
      } catch (err) {
        console.error("Failed to check admin status", err);
        setIsAdminClaimed(false);
      }
    };
    checkAdmin();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isAdminClaimed === false) {
        // First user setup
        try {
          const result = await createUserWithEmailAndPassword(auth, email, password);
          await safeSetDoc(doc(db, 'system', 'admin'), { uid: result.user.uid, email: result.user.email });
          navigate('/admin');
        } catch (err: any) {
          if (err.code === 'auth/operation-not-allowed') {
            throw new Error('Email/Password auth is not enabled. Please enable it in the Firebase Console (Authentication > Sign-in method).');
          }
          throw err;
        }
      } else {
        // Login existing admin
        const result = await signInWithEmailAndPassword(auth, email, password);
        const adminSnap = await safeGetDoc(doc(db, 'system', 'admin'));
        
        if (adminSnap.exists() && adminSnap.data().uid !== result.user.uid) {
          await auth.signOut();
          throw new Error('Unauthorized: You are not the admin of this site.');
        }
        navigate('/admin');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-warm-white px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-blush-pink p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold text-charcoal mb-2">{settings?.siteName || 'FutureNest'}</h1>
          <p className="text-gray-500">
            {isAdminClaimed === false ? 'Admin Setup' : 'Admin Login'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input 
              type="email"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password"
              required
              minLength={6}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={loading || isAdminClaimed === null}
            className="w-full bg-charcoal text-white py-3 rounded-lg font-medium hover:bg-black transition-colors disabled:opacity-50 mt-4"
          >
            {loading ? 'Processing...' : (isAdminClaimed === false ? 'Setup Admin Account' : 'Login')}
          </button>
        </form>
        
        {isAdminClaimed === false && (
          <p className="text-xs text-gray-400 mt-6 text-center">
            You are the first user. Setting up this account will lock it as the sole administrator.
          </p>
        )}
      </div>
    </div>
  );
}
