import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { StatusBadge, PriorityBadge, EmptyState, Spinner } from '../components/UI';
import api from '../utils/api';
import { formatDate, getCategoryLabel, getCategoryIcon } from '../utils/helpers';
import { FiPlus, FiFilter, FiSearch } from 'react-icons/fi';

export default function ComplaintHistory() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', category: '', priority: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchComplaints();
  }, [filters, page]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) });
      const { data } = await api.get(`/complaints?${params}`);
      setComplaints(data.complaints || []);
      setTotalPages(data.pages || 1);
    } catch {} finally { setLoading(false); }
  };

  const setFilter = (key) => (e) => { setFilters(p => ({ ...p, [key]: e.target.value })); setPage(1); };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Complaints</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Track all your filed complaints</p>
          </div>
          <Link to="/complaints/new" className="btn-primary flex items-center gap-2">
            <FiPlus size={16} /> New Complaint
          </Link>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex flex-wrap gap-3 items-center">
            <FiFilter className="text-gray-400" />
            <select value={filters.status} onChange={setFilter('status')} className="input w-auto text-sm">
              <option value="">All Status</option>
              {['pending', 'assigned', 'in_progress', 'resolved', 'rejected'].map(s => (
                <option key={s} value={s}>{s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
              ))}
            </select>
            <select value={filters.category} onChange={setFilter('category')} className="input w-auto text-sm">
              <option value="">All Categories</option>
              {['road', 'street_light', 'garbage', 'water_supply', 'electricity', 'drainage', 'traffic', 'pollution', 'public_transport', 'health', 'education', 'other'].map(c => (
                <option key={c} value={c}>{getCategoryLabel(c)}</option>
              ))}
            </select>
            <select value={filters.priority} onChange={setFilter('priority')} className="input w-auto text-sm">
              <option value="">All Priority</option>
              {['low', 'medium', 'high', 'urgent'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
            {(filters.status || filters.category || filters.priority) && (
              <button onClick={() => setFilters({ status: '', category: '', priority: '' })} className="text-sm text-red-500 hover:text-red-700">Clear Filters</button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : complaints.length === 0 ? (
          <EmptyState icon="📭" title="No complaints found" description="You haven't filed any complaints yet or no complaints match your filters."
            action={<Link to="/complaints/new" className="btn-primary inline-flex items-center gap-2"><FiPlus size={14} /> File First Complaint</Link>} />
        ) : (
          <div className="space-y-3">
            {complaints.map(c => (
              <Link key={c._id} to={`/complaints/${c._id}`} className="card hover:shadow-md transition-all block">
                <div className="flex items-start gap-4">
                  <span className="text-3xl flex-shrink-0">{getCategoryIcon(c.category)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-gray-800 dark:text-gray-100 truncate">{c.title}</h3>
                      <div className="flex gap-2 flex-shrink-0">
                        <StatusBadge status={c.status} />
                        <PriorityBadge priority={c.priority} />
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{c.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span>{getCategoryLabel(c.category)}</span>
                      <span>•</span>
                      <span>{formatDate(c.createdAt)}</span>
                      {c.location?.city && <><span>•</span><span>📍 {c.location.city}</span></>}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Previous</button>
            <span className="flex items-center px-4 text-sm text-gray-600 dark:text-gray-400">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Next</button>
          </div>
        )}
      </div>
    </Layout>
  );
}
