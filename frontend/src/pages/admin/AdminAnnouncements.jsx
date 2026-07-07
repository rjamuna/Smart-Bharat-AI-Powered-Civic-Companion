import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { Spinner, Modal, ConfirmDialog } from '../../components/UI';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/helpers';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';

const TYPE_ICONS = { general: '📢', urgent: '🚨', scheme: '🏛️', maintenance: '🔧' };
const TYPE_COLORS = { general: 'bg-blue-100 text-blue-700', urgent: 'bg-red-100 text-red-700', scheme: 'bg-green-100 text-green-700', maintenance: 'bg-yellow-100 text-yellow-700' };

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', type: 'general', isActive: true });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { fetchAnnouncements(); }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/announcements');
      setAnnouncements(data.announcements || []);
    } catch {} finally { setLoading(false); }
  };

  const openAdd = () => { setEditItem(null); setForm({ title: '', content: '', type: 'general', isActive: true }); setShowModal(true); };
  const openEdit = (a) => { setEditItem(a); setForm({ title: a.title, content: a.content, type: a.type, isActive: a.isActive }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editItem) await api.put(`/announcements/${editItem._id}`, form);
      else await api.post('/announcements', form);
      toast.success(editItem ? 'Announcement updated!' : 'Announcement created!');
      setShowModal(false);
      fetchAnnouncements();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/announcements/${deleteId}`);
      toast.success('Announcement deleted');
      setDeleteId(null);
      fetchAnnouncements();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Announcements</h1>
            <p className="text-gray-500 dark:text-gray-400">Manage platform announcements</p>
          </div>
          <button onClick={openAdd} className="btn-primary flex items-center gap-2"><FiPlus size={16} /> New Announcement</button>
        </div>

        {loading ? <div className="flex justify-center py-12"><Spinner size="lg" /></div> : (
          <div className="space-y-4">
            {announcements.map(ann => (
              <div key={ann._id} className="card hover:shadow-md transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <span className="text-2xl">{TYPE_ICONS[ann.type] || '📢'}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-800 dark:text-gray-100">{ann.title}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[ann.type] || 'bg-gray-100 text-gray-700'}`}>{ann.type}</span>
                        {!ann.isActive && <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500">Inactive</span>}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{ann.content}</p>
                      <p className="text-xs text-gray-400 mt-2">{formatDate(ann.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button onClick={() => openEdit(ann)} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"><FiEdit2 size={14} /></button>
                    <button onClick={() => setDeleteId(ann._id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"><FiTrash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))}
            {announcements.length === 0 && (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">📢</div>
                <p className="text-gray-500">No announcements yet. Create your first one!</p>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Edit Announcement' : 'New Announcement'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div><label className="label">Title *</label><input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="input" required /></div>
          <div><label className="label">Content *</label><textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} className="input resize-none" rows={4} required /></div>
          <div><label className="label">Type</label>
            <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="input">
              <option value="general">General</option><option value="urgent">Urgent</option><option value="scheme">Scheme</option><option value="maintenance">Maintenance</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="isActive" checked={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} className="w-4 h-4" />
            <label htmlFor="isActive" className="text-sm text-gray-700 dark:text-gray-300">Active (visible to users)</label>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">{saving ? <Spinner size="sm" /> : null}{editItem ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Announcement" message="Are you sure you want to delete this announcement?" confirmText="Delete" danger />
    </Layout>
  );
}
