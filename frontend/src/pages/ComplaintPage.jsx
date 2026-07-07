import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Spinner } from '../components/UI';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { INDIAN_STATES } from '../utils/helpers';
import { FiUpload, FiX, FiMapPin } from 'react-icons/fi';

const CATEGORIES = [
  { value: 'road', label: 'Road', icon: '🛣️' }, { value: 'street_light', label: 'Street Light', icon: '💡' },
  { value: 'garbage', label: 'Garbage', icon: '🗑️' }, { value: 'water_supply', label: 'Water Supply', icon: '💧' },
  { value: 'electricity', label: 'Electricity', icon: '⚡' }, { value: 'drainage', label: 'Drainage', icon: '🌊' },
  { value: 'traffic', label: 'Traffic', icon: '🚦' }, { value: 'pollution', label: 'Pollution', icon: '🌫️' },
  { value: 'public_transport', label: 'Public Transport', icon: '🚌' }, { value: 'health', label: 'Health', icon: '🏥' },
  { value: 'education', label: 'Education', icon: '🎓' }, { value: 'other', label: 'Other', icon: '📋' }
];

export default function ComplaintPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category: '', priority: 'medium', location: { address: '', city: '', state: '', pincode: '' } });
  const [aiSuggestion, setAiSuggestion] = useState(null);

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));
  const setLoc = (field) => (e) => setForm(p => ({ ...p, location: { ...p.location, [field]: e.target.value } }));

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) { toast.error('Max 5 images allowed'); return; }
    setImages(prev => [...prev, ...files]);
    files.forEach(f => {
      const reader = new FileReader();
      reader.onload = (ev) => setPreviews(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(f);
    });
  };

  const removeImage = (i) => {
    setImages(prev => prev.filter((_, idx) => idx !== i));
    setPreviews(prev => prev.filter((_, idx) => idx !== i));
  };

  const getAISuggestion = async () => {
    if (!form.description || !form.category) { toast.error('Please fill description and category first'); return; }
    setAiLoading(true);
    try {
      const { data } = await api.post('/ai/summarize', { description: form.description, category: form.category });
      setAiSuggestion(data);
      if (data.priority) setForm(p => ({ ...p, priority: data.priority }));
      toast.success('AI analysis complete!');
    } catch { toast.error('AI analysis failed'); }
    finally { setAiLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) { toast.error('Please select a category'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'location') formData.append(k, JSON.stringify(v));
        else formData.append(k, v);
      });
      images.forEach(img => formData.append('images', img));

      const { data } = await api.post('/complaints', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Complaint filed successfully!');
      navigate(`/complaints/${data.complaint._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to file complaint');
    } finally { setLoading(false); }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">File a Complaint</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Report civic issues to your local authorities</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Select Category *</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {CATEGORIES.map(cat => (
                <button key={cat.value} type="button" onClick={() => setForm(p => ({ ...p, category: cat.value }))}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${form.category === cat.value ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-primary-300'}`}>
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300 text-center leading-tight">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100">Complaint Details</h2>
            <div>
              <label className="label">Title *</label>
              <input type="text" value={form.title} onChange={set('title')} className="input" placeholder="Brief title of the issue" required />
            </div>
            <div>
              <label className="label">Description *</label>
              <textarea value={form.description} onChange={set('description')} className="input min-h-[100px] resize-none" placeholder="Describe the issue in detail..." required rows={4} />
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="label">Priority</label>
                <select value={form.priority} onChange={set('priority')} className="input">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="pt-6">
                <button type="button" onClick={getAISuggestion} disabled={aiLoading} className="btn-secondary flex items-center gap-2 text-sm">
                  {aiLoading ? <Spinner size="sm" /> : '🤖'} AI Analyze
                </button>
              </div>
            </div>
            {aiSuggestion && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-sm">
                <p className="font-medium text-blue-700 dark:text-blue-300 mb-1">🤖 AI Analysis</p>
                <p className="text-gray-600 dark:text-gray-400"><strong>Summary:</strong> {aiSuggestion.summary}</p>
                <p className="text-gray-600 dark:text-gray-400"><strong>Suggested Priority:</strong> {aiSuggestion.priority}</p>
                <p className="text-gray-600 dark:text-gray-400"><strong>Sentiment:</strong> {aiSuggestion.sentiment}</p>
              </div>
            )}
          </div>

          {/* Location */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2"><FiMapPin /> Location</h2>
            <div>
              <label className="label">Address</label>
              <input type="text" value={form.location.address} onChange={setLoc('address')} className="input" placeholder="Street address or landmark" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">City</label>
                <input type="text" value={form.location.city} onChange={setLoc('city')} className="input" placeholder="City" />
              </div>
              <div>
                <label className="label">State</label>
                <select value={form.location.state} onChange={setLoc('state')} className="input">
                  <option value="">Select State</option>
                  {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Pincode</label>
                <input type="text" value={form.location.pincode} onChange={setLoc('pincode')} className="input" placeholder="400001" maxLength={6} />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Upload Images (Optional)</h2>
            <div className="flex flex-wrap gap-3 mb-3">
              {previews.map((src, i) => (
                <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600">
                    <FiX size={10} />
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <label className="w-20 h-20 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 transition-colors">
                  <FiUpload className="text-gray-400" size={20} />
                  <span className="text-xs text-gray-400 mt-1">Add</span>
                  <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
                </label>
              )}
            </div>
            <p className="text-xs text-gray-400">Max 5 images, 5MB each. Supported: JPG, PNG, WebP</p>
          </div>

          <div className="flex gap-4">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <Spinner size="sm" /> : '📋'} Submit Complaint
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
