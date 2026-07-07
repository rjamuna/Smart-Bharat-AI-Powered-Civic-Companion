import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Spinner } from '../components/UI';
import api from '../utils/api';
import { formatDate } from '../utils/helpers';

const TYPE_CONFIG = {
  general: { icon: '📢', color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800', badge: 'bg-blue-100 text-blue-700' },
  urgent: { icon: '🚨', color: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800', badge: 'bg-red-100 text-red-700' },
  scheme: { icon: '🏛️', color: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800', badge: 'bg-green-100 text-green-700' },
  maintenance: { icon: '🔧', color: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800', badge: 'bg-yellow-100 text-yellow-700' }
};

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/announcements')
      .then(({ data }) => setAnnouncements(data.announcements || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Announcements</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Latest updates and notifications from Smart Bharat</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-gray-500">No announcements at this time</p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map(ann => {
              const config = TYPE_CONFIG[ann.type] || TYPE_CONFIG.general;
              return (
                <div key={ann._id} className={`border rounded-xl p-5 ${config.color}`}>
                  <div className="flex items-start gap-4">
                    <span className="text-3xl flex-shrink-0">{config.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-800 dark:text-gray-100">{ann.title}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${config.badge}`}>{ann.type}</span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{ann.content}</p>
                      <p className="text-xs text-gray-400 mt-3">{formatDate(ann.createdAt)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
