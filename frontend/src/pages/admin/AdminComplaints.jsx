import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import { StatusBadge, PriorityBadge, Spinner, ConfirmDialog } from '../../components/UI';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { formatDate, getCategoryLabel, getCategoryIcon } from '../../utils/helpers';
import { FiFilter, FiTrash2, FiEye } from 'react-icons/fi';

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', category: '', priority: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { fetchComplaints(); }, [filters, page]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) });
      const { data } = await api.get(`/complaints?${params}`);
      setComplaints(data.complaints || []);
      setTotalPages(data.pages || 1);
    } catch {} finally { setLoading(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/complaints/${deleteId}`);
      toast.success('Complaint deleted');
      setDeleteId(null);
      fetchComplaints();
    } catch { toast.error('Delete failed'); }
  };

  const setFilter = (key) => (e) => { setFilters(p => ({ ...p, [key]: e.target.value })); setPage(1); };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Manage Complaints</h1>
          <p className="text-gray-500 dark:text-gray-400">View and manage all citizen complaints</p>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex flex-wrap gap-3 items-center">
            <FiFilter className="text-gray-400" />
            <select value={filters.status} onChange={setFilter('status')} className="input w-auto text-sm">
              <option value="">All Status</option>
              {['pending', 'assigned', 'in_progress', 'resolved', 'rejected'].map(s => <option key={s} value={s}>{s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
            </select>
            <select value={filters.category} onChange={setFilter('category')} className="input w-auto text-sm">
              <option value="">All Categories</option>
              {['road', 'street_light', 'garbage', 'water_supply', 'electricity', 'drainage', 'traffic', 'pollution', 'public_transport', 'health', 'education', 'other'].map(c => <option key={c} value={c}>{getCategoryLabel(c)}</option>)}
            </select>
            <select value={filters.priority} onChange={setFilter('priority')} className="input w-auto text-sm">
              <option value="">All Priority</option>
              {['low', 'medium', 'high', 'urgent'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
            {(filters.status || filters.category || filters.priority) && (
              <button onClick={() => setFilters({ status: '', category: '', priority: '' })} className="text-sm text-red-500">Clear</button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Complaint</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Citizen</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Category</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Priority</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Date</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span>{getCategoryIcon(c.category)}</span>
                        <span className="font-medium text-gray-800 dark:text-gray-200 max-w-[180px] truncate">{c.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{c.citizen?.name}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{getCategoryLabel(c.category)}</td>
                    <td className="py-3 px-4"><PriorityBadge priority={c.priority} /></td>
                    <td className="py-3 px-4"><StatusBadge status={c.status} /></td>
                    <td className="py-3 px-4 text-gray-400">{formatDate(c.createdAt)}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <Link to={`/complaints/${c._id}`} className="p-1.5 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"><FiEye size={14} /></Link>
                        <button onClick={() => setDeleteId(c._id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"><FiTrash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {complaints.length === 0 && <div className="text-center py-12 text-gray-400">No complaints found</div>}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Previous</button>
            <span className="flex items-center px-4 text-sm text-gray-600 dark:text-gray-400">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Next</button>
          </div>
        )}
      </div>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Complaint" message="Are you sure you want to delete this complaint? This action cannot be undone." confirmText="Delete" danger />
    </Layout>
  );
}
