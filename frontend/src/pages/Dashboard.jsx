import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { StatCard, StatusBadge, SkeletonCard } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatDate, getCategoryLabel, getCategoryIcon } from '../utils/helpers';
import { FiPlus, FiArrowRight } from 'react-icons/fi';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, complaintsRes, schemesRes, annRes] = await Promise.all([
          api.get('/complaints/stats'),
          api.get('/complaints?limit=5'),
          api.get('/schemes?limit=4'),
          api.get('/announcements')
        ]);
        setStats(statsRes.data.stats);
        setComplaints(complaintsRes.data.complaints || []);
        setSchemes(schemesRes.data.schemes || []);
        setAnnouncements(annRes.data.announcements?.slice(0, 3) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const quickActions = [
    { icon: '📋', label: 'File Complaint', to: '/complaints/new', color: 'bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/40 text-orange-700 dark:text-orange-300' },
    { icon: '🤖', label: 'AI Assistant', to: '/ai-assistant', color: 'bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300' },
    { icon: '🏛️', label: 'Find Schemes', to: '/schemes', color: 'bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 text-green-700 dark:text-green-300' },
    { icon: '📄', label: 'Documents', to: '/documents', color: 'bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/40 text-purple-700 dark:text-purple-300' }
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="gradient-bg rounded-2xl p-6 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Namaste, {user?.name?.split(' ')[0]}! 🙏</h1>
              <p className="text-blue-100 mt-1">Welcome to Smart Bharat – Your AI Civic Companion</p>
              {user?.state && <p className="text-blue-200 text-sm mt-1">📍 {user.city ? `${user.city}, ` : ''}{user.state}</p>}
            </div>
            <div className="hidden md:block text-6xl opacity-80">🇮🇳</div>
          </div>
        </div>

        {/* Announcements */}
        {announcements.length > 0 && (
          <div className="mb-8">
            {announcements.map(ann => (
              <div key={ann._id} className={`flex items-start gap-3 p-4 rounded-xl mb-2 ${ann.type === 'urgent' ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' : 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'}`}>
                <span className="text-xl">{ann.type === 'urgent' ? '🚨' : ann.type === 'scheme' ? '🏛️' : '📢'}</span>
                <div>
                  <p className="font-medium text-sm text-gray-800 dark:text-gray-200">{ann.title}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{ann.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {loading ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />) : (
            <>
              <StatCard icon="📋" label="Total Complaints" value={stats?.total || 0} color="blue" />
              <StatCard icon="⏳" label="Pending" value={stats?.pending || 0} color="yellow" />
              <StatCard icon="🔄" label="In Progress" value={stats?.inProgress || 0} color="purple" />
              <StatCard icon="✅" label="Resolved" value={stats?.resolved || 0} color="green" />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {quickActions.map(a => (
                  <Link key={a.to} to={a.to} className={`${a.color} rounded-xl p-4 text-center transition-all hover:shadow-md`}>
                    <div className="text-2xl mb-2">{a.icon}</div>
                    <div className="text-xs font-medium">{a.label}</div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Complaints */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-800 dark:text-gray-100">Recent Complaints</h2>
                <Link to="/complaints" className="text-primary-600 text-sm flex items-center gap-1 hover:text-primary-700">View All <FiArrowRight size={14} /></Link>
              </div>
              {loading ? <SkeletonCard /> : complaints.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">📭</div>
                  <p className="text-gray-500 text-sm">No complaints yet</p>
                  <Link to="/complaints/new" className="btn-primary mt-3 inline-flex items-center gap-2 text-sm"><FiPlus size={14} /> File Complaint</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {complaints.map(c => (
                    <Link key={c._id} to={`/complaints/${c._id}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border border-gray-100 dark:border-gray-700">
                      <span className="text-2xl">{getCategoryIcon(c.category)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-800 dark:text-gray-200 truncate">{c.title}</p>
                        <p className="text-xs text-gray-500">{getCategoryLabel(c.category)} • {formatDate(c.createdAt)}</p>
                      </div>
                      <StatusBadge status={c.status} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Your Profile</h2>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white text-lg font-bold overflow-hidden">
                  {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-200">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                {user?.phone && <div className="flex justify-between"><span className="text-gray-500">Phone</span><span className="text-gray-700 dark:text-gray-300">{user.phone}</span></div>}
                {user?.state && <div className="flex justify-between"><span className="text-gray-500">State</span><span className="text-gray-700 dark:text-gray-300">{user.state}</span></div>}
              </div>
              <Link to="/profile" className="btn-secondary w-full text-center mt-4 text-sm block">Edit Profile</Link>
            </div>

            {/* Recommended Schemes */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-800 dark:text-gray-100">Schemes for You</h2>
                <Link to="/schemes" className="text-primary-600 text-xs hover:text-primary-700">View All</Link>
              </div>
              {schemes.map(s => (
                <div key={s._id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors mb-2">
                  <span className="text-xl">🏛️</span>
                  <div>
                    <p className="font-medium text-sm text-gray-800 dark:text-gray-200">{s.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{s.benefits}</p>
                  </div>
                </div>
              ))}
              <Link to="/schemes" className="text-primary-600 text-sm flex items-center gap-1 mt-2 hover:text-primary-700">
                Get AI Recommendations <FiArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
