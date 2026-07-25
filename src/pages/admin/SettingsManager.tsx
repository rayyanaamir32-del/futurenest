import { useState, useEffect } from 'react';
import { doc } from 'firebase/firestore';
import { safeGetDoc, safeSetDoc } from '../../lib/firestore-utils';

import { db } from '../../lib/firebase';
import { defaultSettings } from '../../contexts/SettingsContext';
import { SiteSettings } from '../../types';
import { Save } from 'lucide-react';

export default function SettingsManager() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'global');
        const docSnap = await safeGetDoc(docRef);
        if (docSnap.exists()) {
          setSettings({ ...defaultSettings, ...docSnap.data() } as SiteSettings);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      await safeSetDoc(doc(db, 'settings', 'global'), settings);
      setMessage('Settings saved successfully!');
      // Reload page to update context
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error("Error saving settings:", error);
      setMessage('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  if (loading) return <div>Loading settings...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Site Settings</h1>
          <p className="text-gray-500">Manage global website content and SEO.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="flex items-center px-4 py-2 bg-charcoal text-white rounded-lg hover:bg-black transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {message && (
        <div className={`p-4 mb-6 rounded-lg text-sm ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
        <h2 className="text-lg font-bold text-gray-900 border-b pb-2">General</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Site Name</label>
            <input 
              type="text" 
              name="siteName"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={settings.siteName}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Site Description (SEO)</label>
            <input 
              type="text" 
              name="siteDescription"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={settings.siteDescription}
              onChange={handleChange}
            />
          </div>
        </div>

        <h2 className="text-lg font-bold text-gray-900 border-b pb-2 mt-8">Homepage Hero</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hero Headline</label>
            <input 
              type="text" 
              name="heroHeadline"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={settings.heroHeadline}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hero Subheadline</label>
            <textarea 
              name="heroSubheadline"
              rows={2}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={settings.heroSubheadline}
              onChange={handleChange}
            />
          </div>
        </div>

        <h2 className="text-lg font-bold text-gray-900 border-b pb-2 mt-8">About Page Content</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">About Text (Markdown)</label>
            <textarea 
              name="aboutText"
              rows={6}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none font-mono text-sm"
              value={settings.aboutText}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">About Image URL</label>
            <input 
              type="text" 
              name="aboutImage"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-magenta focus:border-transparent outline-none"
              value={settings.aboutImage}
              onChange={handleChange}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
