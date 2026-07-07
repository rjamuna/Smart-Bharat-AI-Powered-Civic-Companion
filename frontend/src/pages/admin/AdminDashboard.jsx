import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import { StatCard, StatusBadge, SkeletonCard } from '../../components/UI';
import api from '../../utils/api';
import { formatDate, getCategoryLabel } from '../../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#84cc16'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data: d }) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const categoryData = data?.categoryStats?.map(c => ({ name: getCategoryLabel(c._id), count: c.count })) || [];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Admin Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">Smart Bharat Platform Overview</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {loading ? Array(5).fill(0).map((_, i) => <SkeletonCard key={i} />) : (
            <>
              <StatCard icon="👥" label="Total Users" value={data?.stats?.totalUsers || 0} color="blue" />
              <StatCard icon="📋" label="Total Complaints" value={data?.stats?.totalComplaints || 0} color="purple" />
              <StatCard icon="⏳" label="Pending" value={data?.stats?.pendingComplaints || 0} color="yellow" />
              <StatCard icon="✅" label="Resolved" value={data?.stats?.resolvedComplaints || 0} color="green" />
              <StatCard icon="🏛️" label="Active Schemes" value={data?.stats?.totalSchemes || 0} color="blue" />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Category Bar Chart */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Complaints by Category</h2>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="h-48 flex items-center justify-center text-gray-400">No data yet</div>}
          </div>

          {/* Pie Chart */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Category Distribution</h2>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={categoryData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="h-48 flex items-center justify-center text-gray-400">No data yet</div>}
          </div>
        </div>

        {/* Recent Complaints */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100">Recent Complaints</h2>
            <Link to="/admin/complaints" className="text-primary-600 text-sm hover:text-primary-700">View All</Link>
          </div>
          {loading ? <SkeletonCard /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Title</th>
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Citizen</th>
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Category</th>
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Status</th>
                    <th className="text-left py-2 px-3 text-gray-500 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recentComplaints || []).map(c => (
                    <tr key={c._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="py-2 px-3"><Link to={`/complaints/${c._id}`} className="text-primary-600 hover:text-primary-700 font-medium truncate max-w-[150px] block">{c.title}</Link></td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{c.citizen?.name}</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{getCategoryLabel(c.category)}</td>
                      <td className="py-2 px-3"><StatusBadge status={c.status} /></td>
                      <td className="py-2 px-3 text-gray-400">{formatDate(c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!data?.recentComplaints?.length && <div className="text-center py-8 text-gray-400">No complaints yet</div>}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          {[{ to: '/admin/complaints', icon: '📋', label: 'Manage Complaints' }, { to: '/admin/schemes', icon: '🏛️', label: 'Manage Schemes' }, { to: '/admin/users', icon: '👥', label: 'Manage Users' }, { to: '/admin/announcements', icon: '📢', label: 'Announcements' }].map(item => (
            <Link key={item.to} to={item.to} className="card text-center hover:shadow-md transition-all hover:-translate-y-1">
              <div className="text-3xl mb-2">{item.icon}</div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">{item.label}</div>
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
