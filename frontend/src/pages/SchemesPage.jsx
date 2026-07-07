import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Spinner, SkeletonCard, Modal } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { INDIAN_STATES } from '../utils/helpers';
import { FiSearch, FiStar, FiExternalLink } from 'react-icons/fi';

const CATEGORIES = ['health', 'education', 'agriculture', 'employment', 'women_welfare', 'senior_citizen', 'disability', 'housing', 'finance', 'other'];

export default function SchemesPage() {
  const { user } = useAuth();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showRecommend, setShowRecommend] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [recLoading, setRecLoading] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [profile, setProfile] = useState({ age: user?.age || '', occupation: user?.occupation || '', gender: user?.gender || '', income: user?.income || '', state: user?.state || '', category: user?.category || '', education: user?.education || '', disability: user?.disability || false });

  useEffect(() => { fetchSchemes(); }, [search, category, page]);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      const { data } = await api.get(`/schemes?${params}`);
      setSchemes(data.schemes || []);
      setTotalPages(data.pages || 1);
    } catch {} finally { setLoading(false); }
  };

  const getRecommendations = async () => {
    setRecLoading(true);
    try {
      const { data } = await api.post('/ai/recommend', profile);
      setRecommendations(data.recommendations || []);
    } catch (err) {
      toast.error('Failed to get recommendations');
    } finally { setRecLoading(false); }
  };

  const categoryColors = { health: 'bg-red-100 text-red-700', education: 'bg-blue-100 text-blue-700', agriculture: 'bg-green-100 text-green-700', employment: 'bg-yellow-100 text-yellow-700', women_welfare: 'bg-pink-100 text-pink-700', senior_citizen: 'bg-purple-100 text-purple-700', disability: 'bg-orange-100 text-orange-700', housing: 'bg-teal-100 text-teal-700', finance: 'bg-indigo-100 text-indigo-700', other: 'bg-gray-100 text-gray-700' };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Government Schemes</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Discover schemes you're eligible for</p>
          </div>
          <button onClick={() => setShowRecommend(true)} className="btn-primary flex items-center gap-2">
            <FiStar size={16} /> AI Recommend
          </button>
        </div>

        {/* Search & Filter */}
        <div className="card mb-6">
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-48 relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="input pl-9" placeholder="Search schemes..." />
            </div>
            <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }} className="input w-auto">
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' ').replace(/\b\w/g, x => x.toUpperCase())}</option>)}
            </select>
          </div>
        </div>

        {/* Schemes Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : schemes.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🏛️</div>
            <p className="text-gray-500">No schemes found. Try different filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schemes.map(s => (
              <div key={s._id} className="card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryColors[s.category] || 'bg-gray-100 text-gray-700'}`}>
                    {s.category.replace('_', ' ').replace(/\b\w/g, x => x.toUpperCase())}
                  </span>
                  {s.officialWebsite && (
                    <a href={s.officialWebsite} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary-600 transition-colors">
                      <FiExternalLink size={14} />
                    </a>
                  )}
                </div>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 line-clamp-2">{s.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-3 flex-1">{s.description}</p>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-2 mb-3">
                  <p className="text-xs font-medium text-green-700 dark:text-green-300">💰 Benefits</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 line-clamp-2">{s.benefits}</p>
                </div>
                <button onClick={() => setSelectedScheme(s)} className="btn-secondary w-full text-sm">View Details</button>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Previous</button>
            <span className="flex items-center px-4 text-sm text-gray-600 dark:text-gray-400">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary px-4 py-2 text-sm disabled:opacity-50">Next</button>
          </div>
        )}
      </div>

      {/* AI Recommendation Modal */}
      <Modal isOpen={showRecommend} onClose={() => setShowRecommend(false)} title="🤖 AI Scheme Recommendations" size="lg">
        {recommendations.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">Fill your profile to get personalized scheme recommendations</p>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label">Age</label><input type="number" value={profile.age} onChange={e => setProfile(p => ({ ...p, age: e.target.value }))} className="input" placeholder="25" /></div>
              <div><label className="label">Gender</label>
                <select value={profile.gender} onChange={e => setProfile(p => ({ ...p, gender: e.target.value }))} className="input">
                  <option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select>
              </div>
              <div><label className="label">Occupation</label><input type="text" value={profile.occupation} onChange={e => setProfile(p => ({ ...p, occupation: e.target.value }))} className="input" placeholder="Farmer, Student..." /></div>
              <div><label className="label">Annual Income</label>
                <select value={profile.income} onChange={e => setProfile(p => ({ ...p, income: e.target.value }))} className="input">
                  <option value="">Select</option><option value="below_1_lakh">Below ₹1 Lakh</option><option value="1_3_lakh">₹1-3 Lakh</option><option value="3_6_lakh">₹3-6 Lakh</option><option value="above_6_lakh">Above ₹6 Lakh</option>
                </select>
              </div>
              <div><label className="label">State</label>
                <select value={profile.state} onChange={e => setProfile(p => ({ ...p, state: e.target.value }))} className="input">
                  <option value="">Select State</option>{INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div><label className="label">Category</label>
                <select value={profile.category} onChange={e => setProfile(p => ({ ...p, category: e.target.value }))} className="input">
                  <option value="">Select</option><option value="General">General</option><option value="OBC">OBC</option><option value="SC">SC</option><option value="ST">ST</option>
                </select>
              </div>
              <div><label className="label">Education</label><input type="text" value={profile.education} onChange={e => setProfile(p => ({ ...p, education: e.target.value }))} className="input" placeholder="10th, Graduate..." /></div>
              <div className="flex items-center gap-2 pt-6">
                <input type="checkbox" id="disability" checked={profile.disability} onChange={e => setProfile(p => ({ ...p, disability: e.target.checked }))} className="w-4 h-4" />
                <label htmlFor="disability" className="text-sm text-gray-700 dark:text-gray-300">Person with Disability</label>
              </div>
            </div>
            <button onClick={getRecommendations} disabled={recLoading} className="btn-primary w-full flex items-center justify-center gap-2">
              {recLoading ? <Spinner size="sm" /> : '🤖'} Get AI Recommendations
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Found {recommendations.length} schemes for you</p>
              <button onClick={() => setRecommendations([])} className="text-sm text-primary-600 hover:text-primary-700">← Back</button>
            </div>
            {recommendations.map((r, i) => (
              <div key={i} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100">{r.name}</h3>
                  {r.officialWebsite && <a href={r.officialWebsite} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-700"><FiExternalLink size={14} /></a>}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{r.description}</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-green-50 dark:bg-green-900/20 rounded p-2"><span className="font-medium text-green-700 dark:text-green-300">Benefits: </span><span className="text-gray-600 dark:text-gray-400">{r.benefits}</span></div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded p-2"><span className="font-medium text-blue-700 dark:text-blue-300">Eligibility: </span><span className="text-gray-600 dark:text-gray-400">{r.eligibility}</span></div>
                </div>
                {r.requiredDocuments?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {r.requiredDocuments.map((d, j) => <span key={j} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded">{d}</span>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Scheme Detail Modal */}
      {selectedScheme && (
        <Modal isOpen={!!selectedScheme} onClose={() => setSelectedScheme(null)} title={selectedScheme.name} size="lg">
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-400">{selectedScheme.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                <p className="font-medium text-green-700 dark:text-green-300 text-sm mb-1">💰 Benefits</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{selectedScheme.benefits}</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                <p className="font-medium text-blue-700 dark:text-blue-300 text-sm mb-1">✅ Eligibility</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{selectedScheme.eligibility}</p>
              </div>
            </div>
            {selectedScheme.requiredDocuments?.length > 0 && (
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-2">📄 Required Documents</p>
                <div className="flex flex-wrap gap-2">
                  {selectedScheme.requiredDocuments.map((d, i) => <span key={i} className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full text-xs">{d}</span>)}
                </div>
              </div>
            )}
            {selectedScheme.applicationProcess && (
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300 text-sm mb-1">📝 How to Apply</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{selectedScheme.applicationProcess}</p>
              </div>
            )}
            {selectedScheme.officialWebsite && (
              <a href={selectedScheme.officialWebsite} target="_blank" rel="noopener noreferrer" className="btn-primary w-full flex items-center justify-center gap-2">
                <FiExternalLink size={14} /> Visit Official Website
              </a>
            )}
          </div>
        </Modal>
      )}
    </Layout>
  );
}
