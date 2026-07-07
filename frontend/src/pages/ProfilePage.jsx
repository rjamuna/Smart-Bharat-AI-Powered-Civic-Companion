import { useState } from 'react';
import Layout from '../components/Layout';
import { Spinner } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { INDIAN_STATES } from '../utils/helpers';
import { FiCamera, FiSave, FiLock } from 'react-icons/fi';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', state: user?.state || '', city: user?.city || '', age: user?.age || '', gender: user?.gender || '', occupation: user?.occupation || '', income: user?.income || '', category: user?.category || '', education: user?.education || '', disability: user?.disability || false });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      const reader = new FileReader();
      reader.onload = (ev) => setAvatarPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (avatar) formData.append('avatar', avatar);
      const { data } = await api.put('/auth/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (passForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setPassLoading(true);
    try {
      await api.put('/auth/change-password', { currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success('Password changed successfully!');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally { setPassLoading(false); }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">My Profile</h1>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 mb-6 w-fit">
          {[['profile', '👤 Profile'], ['password', '🔒 Password']].map(([tab, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab ? 'bg-white dark:bg-gray-700 shadow text-gray-800 dark:text-gray-100' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'profile' && (
          <form onSubmit={handleProfileSave} className="space-y-6">
            {/* Avatar */}
            <div className="card flex items-center gap-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-primary-600 flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
                  {avatarPreview ? <img src={avatarPreview} alt="" className="w-full h-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
                </div>
                <label className="absolute bottom-0 right-0 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors">
                  <FiCamera size={12} className="text-white" />
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>
              <div>
                <p className="font-semibold text-gray-800 dark:text-gray-100">{user?.name}</p>
                <p className="text-sm text-gray-500">{user?.email}</p>
                <p className="text-xs text-gray-400 mt-1">Click camera icon to change photo</p>
              </div>
            </div>

            {/* Personal Info */}
            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Personal Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="label">Full Name</label><input type="text" value={form.name} onChange={set('name')} className="input" required /></div>
                <div><label className="label">Phone</label><input type="tel" value={form.phone} onChange={set('phone')} className="input" /></div>
                <div><label className="label">Age</label><input type="number" value={form.age} onChange={set('age')} className="input" min="1" max="120" /></div>
                <div><label className="label">Gender</label>
                  <select value={form.gender} onChange={set('gender')} className="input">
                    <option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                  </select>
                </div>
                <div><label className="label">State</label>
                  <select value={form.state} onChange={set('state')} className="input">
                    <option value="">Select State</option>{INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div><label className="label">City</label><input type="text" value={form.city} onChange={set('city')} className="input" /></div>
              </div>
            </div>

            {/* Additional Info */}
            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Additional Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="label">Occupation</label><input type="text" value={form.occupation} onChange={set('occupation')} className="input" placeholder="Farmer, Student, etc." /></div>
                <div><label className="label">Annual Income</label>
                  <select value={form.income} onChange={set('income')} className="input">
                    <option value="">Select</option><option value="below_1_lakh">Below ₹1 Lakh</option><option value="1_3_lakh">₹1-3 Lakh</option><option value="3_6_lakh">₹3-6 Lakh</option><option value="above_6_lakh">Above ₹6 Lakh</option>
                  </select>
                </div>
                <div><label className="label">Category</label>
                  <select value={form.category} onChange={set('category')} className="input">
                    <option value="">Select</option><option value="General">General</option><option value="OBC">OBC</option><option value="SC">SC</option><option value="ST">ST</option>
                  </select>
                </div>
                <div><label className="label">Education</label><input type="text" value={form.education} onChange={set('education')} className="input" placeholder="10th, Graduate, etc." /></div>
                <div className="flex items-center gap-2 pt-2">
                  <input type="checkbox" id="disability" checked={form.disability} onChange={e => setForm(p => ({ ...p, disability: e.target.checked }))} className="w-4 h-4" />
                  <label htmlFor="disability" className="text-sm text-gray-700 dark:text-gray-300">Person with Disability</label>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading ? <Spinner size="sm" /> : <FiSave size={16} />} Save Changes
            </button>
          </form>
        )}

        {activeTab === 'password' && (
          <form onSubmit={handlePasswordChange} className="card space-y-4 max-w-md">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2"><FiLock /> Change Password</h2>
            <div><label className="label">Current Password</label><input type="password" value={passForm.currentPassword} onChange={e => setPassForm(p => ({ ...p, currentPassword: e.target.value }))} className="input" required /></div>
            <div><label className="label">New Password</label><input type="password" value={passForm.newPassword} onChange={e => setPassForm(p => ({ ...p, newPassword: e.target.value }))} className="input" required minLength={6} /></div>
            <div><label className="label">Confirm New Password</label><input type="password" value={passForm.confirmPassword} onChange={e => setPassForm(p => ({ ...p, confirmPassword: e.target.value }))} className="input" required /></div>
            <button type="submit" disabled={passLoading} className="btn-primary flex items-center gap-2">
              {passLoading ? <Spinner size="sm" /> : <FiLock size={16} />} Change Password
            </button>
          </form>
        )}
      </div>
    </Layout>
  );
}
