import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import { StatusBadge, PriorityBadge, Spinner } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatDateTime, getCategoryLabel, getCategoryIcon } from '../utils/helpers';
import { FiArrowLeft, FiMapPin, FiCalendar, FiUser } from 'react-icons/fi';

export default function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [adminForm, setAdminForm] = useState({ status: '', adminRemarks: '' });
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    api.get(`/complaints/${id}`)
      .then(({ data }) => { setComplaint(data.complaint); setAdminForm({ status: data.complaint.status, adminRemarks: data.complaint.adminRemarks || '' }); })
      .catch(() => navigate('/complaints'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const { data } = await api.put(`/complaints/${id}`, adminForm);
      setComplaint(data.complaint);
      toast.success('Complaint updated!');
    } catch (err) {
      toast.error('Update failed');
    } finally { setUpdating(false); }
  };

  if (loading) return <Layout><div className="flex justify-center py-20"><Spinner size="lg" /></div></Layout>;
  if (!complaint) return null;

  const statusColors = { pending: 'bg-yellow-500', assigned: 'bg-purple-500', in_progress: 'bg-blue-500', resolved: 'bg-green-500', rejected: 'bg-red-500' };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-6 transition-colors">
          <FiArrowLeft /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{getCategoryIcon(complaint.category)}</span>
                  <div>
                    <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">{complaint.title}</h1>
                    <p className="text-sm text-gray-500">{getCategoryLabel(complaint.category)}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <StatusBadge status={complaint.status} />
                  <PriorityBadge priority={complaint.priority} />
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">{complaint.description}</p>

              {complaint.aiSummary && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-4">
                  <p className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1">🤖 AI Summary</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{complaint.aiSummary}</p>
                </div>
              )}

              {complaint.adminRemarks && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">📝 Admin Remarks</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{complaint.adminRemarks}</p>
                </div>
              )}

              {complaint.location?.address && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <FiMapPin size={14} />
                  <span>{[complaint.location.address, complaint.location.city, complaint.location.state, complaint.location.pincode].filter(Boolean).join(', ')}</span>
                </div>
              )}

              {/* Images */}
              {complaint.images?.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Attached Images</p>
                  <div className="flex gap-2 flex-wrap">
                    {complaint.images.map((img, i) => (
                      <img key={i} src={img} alt="" onClick={() => setSelectedImage(img)} className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-gray-200 dark:border-gray-700" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="card">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Status Timeline</h2>
              <div className="relative">
                {complaint.timeline?.map((t, i) => (
                  <div key={i} className="flex gap-4 mb-4 last:mb-0">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${statusColors[t.status] || 'bg-gray-400'} flex-shrink-0 mt-1`} />
                      {i < complaint.timeline.length - 1 && <div className="w-0.5 bg-gray-200 dark:bg-gray-700 flex-1 mt-1" />}
                    </div>
                    <div className="pb-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={t.status} />
                        <span className="text-xs text-gray-400">{formatDateTime(t.date)}</span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{t.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="card">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Complaint Info</h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <FiCalendar size={14} />
                  <span>Filed: {formatDateTime(complaint.createdAt)}</span>
                </div>
                {complaint.resolvedAt && (
                  <div className="flex items-center gap-2 text-green-600">
                    <span>✅</span>
                    <span>Resolved: {formatDateTime(complaint.resolvedAt)}</span>
                  </div>
                )}
                {complaint.citizen && (
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <FiUser size={14} />
                    <span>{complaint.citizen.name}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-gray-100 dark:border-gray-700">
                  <p className="text-xs text-gray-400 font-mono">ID: {complaint._id}</p>
                </div>
              </div>
            </div>

            {/* Admin Update */}
            {isAdmin && (
              <div className="card">
                <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Update Status</h2>
                <form onSubmit={handleUpdate} className="space-y-3">
                  <div>
                    <label className="label">Status</label>
                    <select value={adminForm.status} onChange={e => setAdminForm(p => ({ ...p, status: e.target.value }))} className="input">
                      {['pending', 'assigned', 'in_progress', 'resolved', 'rejected'].map(s => (
                        <option key={s} value={s}>{s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Remarks</label>
                    <textarea value={adminForm.adminRemarks} onChange={e => setAdminForm(p => ({ ...p, adminRemarks: e.target.value }))} className="input resize-none" rows={3} placeholder="Add admin remarks..." />
                  </div>
                  <button type="submit" disabled={updating} className="btn-primary w-full flex items-center justify-center gap-2">
                    {updating ? <Spinner size="sm" /> : 'Update'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image lightbox */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
          <img src={selectedImage} alt="" className="max-w-full max-h-full rounded-lg" />
        </div>
      )}
    </Layout>
  );
}
