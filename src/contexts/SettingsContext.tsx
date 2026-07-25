import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc } from 'firebase/firestore';
import { safeGetDoc } from '../lib/firestore-utils';

import { db } from '../lib/firebase';
import { SiteSettings } from '../types';

interface SettingsContextType {
  settings: SiteSettings | null;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextType>({ settings: null, loading: true });

export const defaultSettings: SiteSettings = {
  siteName: 'FutureNest',
  siteDescription: 'A premium editorial blogging and content platform.',
  aboutText: '',
  aboutImage: '',
  heroHeadline: 'Elevate your everyday spaces.',
  heroSubheadline: 'Discover curated home decor inspiration, smart tech reviews, and aesthetic finds to make your nest uniquely yours.',
};

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'global');
        const docSnap = await safeGetDoc(docRef);
        if (docSnap.exists()) {
          setSettings({ ...defaultSettings, ...docSnap.data() } as SiteSettings);
        } else {
          setSettings(defaultSettings);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
        setSettings(defaultSettings);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
