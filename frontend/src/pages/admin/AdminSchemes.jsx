import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { Spinner, Modal, ConfirmDialog } from '../../components/UI';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiExternalLink } from 'react-icons/fi';

const CATEGORIES = ['health', 'education', 'agriculture', 'employment', 'women_welfare', 'senior_citizen', 'disability', 'housing', 'finance', 'other'];

const emptyScheme = { name: '', description: '', benefits: '', eligibility: '', requiredDocuments: '', officialWebsite: '', category: 'health', targetGender: 'all', minAge: 0, maxAge: 100, applicationProcess: '' };

export default function AdminSchemes() {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editScheme, setEditScheme] = useState(null);
  const [form, setForm] = useState(emptyScheme);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { fetchSchemes(); }, [search, category]);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 50 });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      const { data } = await api.get(`/schemes?${params}`);
      setSchemes(data.schemes || []);
    } catch {} finally { setLoading(false); }
  };

  const openAdd = () => { setEditScheme(null); setForm(emptyScheme); setShowModal(true); };
  const openEdit = (s) => { setEditScheme(s); setForm({ ...s, requiredDocuments: s.requiredDocuments?.join(', ') || '' }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, requiredDocuments: form.requiredDocuments.split(',').map(d => d.trim()).filter(Boolean) };
      if (editScheme) await api.put(`/schemes/${editScheme._id}`, payload);
      else await api.post('/schemes', payload);
      toast.success(editScheme ? 'Scheme updated!' : 'Scheme created!');
      setShowModal(false);
      fetchSchemes();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/schemes/${deleteId}`);
      toast.success('Scheme deleted');
      setDeleteId(null);
      fetchSchemes();
    } catch { toast.error('Delete failed'); }
  };

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Manage Schemes</h1>
            <p className="text-gray-500 dark:text-gray-400">Add and manage government schemes</p>
          </div>
          <button onClick={openAdd} className="btn-primary flex items-center gap-2"><FiPlus size={16} /> Add Scheme</button>
        </div>

        {/* Search */}
        <div className="card mb-6 flex flex-wrap gap-3">
          <div className="flex-1 min-w-48 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="input pl-9" placeholder="Search schemes..." />
          </div>
          <select value={category} onChange={e => setCategory(e.target.value)} className="input w-auto">
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' ').replace(/\b\w/g, x => x.toUpperCase())}</option>)}
          </select>
        </div>

        {loading ? <div className="flex justify-center py-12"><Spinner size="lg" /></div> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schemes.map(s => (
              <div key={s._id} className="card hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-2">
                  <span className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs rounded-full">{s.category.replace('_', ' ')}</span>
                  <div className="flex gap-1">
                    {s.officialWebsite && <a href={s.officialWebsite} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 hover:text-primary-600 rounded"><FiExternalLink size={12} /></a>}
                    <button onClick={() => openEdit(s)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"><FiEdit2 size={12} /></button>
                    <button onClick={() => setDeleteId(s._id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"><FiTrash2 size={12} /></button>
                  </div>
                </div>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm mb-1 line-clamp-2">{s.name}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{s.benefits}</p>
              </div>
            ))}
            {schemes.length === 0 && <div className="col-span-3 text-center py-12 text-gray-400">No schemes found</div>}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editScheme ? 'Edit Scheme' : 'Add New Scheme'} size="xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div><label className="label">Scheme Name *</label><input type="text" value={form.name} onChange={set('name')} className="input" required /></div>
          <div><label className="label">Description *</label><textarea value={form.description} onChange={set('description')} className="input resize-none" rows={3} required /></div>
          <div><label className="label">Benefits *</label><textarea value={form.benefits} onChange={set('benefits')} className="input resize-none" rows={2} required /></div>
          <div><label className="label">Eligibility *</label><textarea value={form.eligibility} onChange={set('eligibility')} className="input resize-none" rows={2} required /></div>
          <div><label className="label">Required Documents (comma separated)</label><input type="text" value={form.requiredDocuments} onChange={set('requiredDocuments')} className="input" placeholder="Aadhaar, PAN, Income Certificate" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Category *</label>
              <select value={form.category} onChange={set('category')} className="input" required>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' ').replace(/\b\w/g, x => x.toUpperCase())}</option>)}
              </select>
            </div>
            <div><label className="label">Target Gender</label>
              <select value={form.targetGender} onChange={set('targetGender')} className="input">
                <option value="all">All</option><option value="male">Male</option><option value="female">Female</option>
              </select>
            </div>
          </div>
          <div><label className="label">Application Process</label><textarea value={form.applicationProcess} onChange={set('applicationProcess')} className="input resize-none" rows={2} /></div>
          <div><label className="label">Official Website</label><input type="url" value={form.officialWebsite} onChange={set('officialWebsite')} className="input" placeholder="https://..." /></div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">{saving ? <Spinner size="sm" /> : null}{editScheme ? 'Update' : 'Create'} Scheme</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Scheme" message="Are you sure you want to delete this scheme?" confirmText="Delete" danger />
    </Layout>
  );
}
