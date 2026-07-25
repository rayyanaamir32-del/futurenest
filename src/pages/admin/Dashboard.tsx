import { useEffect, useState } from 'react';
import { collection, query, where } from 'firebase/firestore';
import { safeGetDocs } from '../../lib/firestore-utils';

import { db } from '../../lib/firebase';
import { FileText, Users, Eye, TrendingUp } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 });
  const [loading, setLoading] = useState(true);
  const { settings } = useSettings();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const postsSnap = await safeGetDocs(collection(db, 'posts'));
        const total = postsSnap.size;
        let published = 0;
        let drafts = 0;
        postsSnap.forEach(doc => {
          if (doc.data().status === 'published') published++;
          if (doc.data().status === 'draft') drafts++;
        });
        setStats({ total, published, drafts });
      } catch (error) {
        console.error("Error fetching stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Posts', value: stats.total, icon: FileText, color: 'bg-blue-50 text-blue-600' },
    { label: 'Published', value: stats.published, icon: Eye, color: 'bg-green-50 text-green-600' },
    { label: 'Drafts', value: stats.drafts, icon: FileText, color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Page Views', value: '---', icon: TrendingUp, color: 'bg-purple-50 text-purple-600' },
  ];

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome back, Admin</h1>
      <p className="text-gray-500 mb-8">Here's what's happening on {settings?.siteName} today.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
              <div className={`p-4 rounded-full mr-4 ${stat.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
