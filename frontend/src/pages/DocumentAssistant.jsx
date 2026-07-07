import { useState } from 'react';
import Layout from '../components/Layout';
import { Spinner } from '../components/UI';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { DOCUMENT_SERVICES } from '../utils/helpers';
import { FiExternalLink, FiPhone } from 'react-icons/fi';

const SERVICE_ICONS = { 'Passport': '🛂', 'Driving License': '🚗', 'Aadhaar': '🪪', 'PAN': '💳', 'Birth Certificate': '👶', 'Income Certificate': '💰', 'Caste Certificate': '📜', 'Marriage Certificate': '💍', 'Property Registration': '🏠' };

export default function DocumentAssistant() {
  const [selected, setSelected] = useState('');
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const getInfo = async (service) => {
    setSelected(service);
    setLoading(true);
    setInfo(null);
    try {
      const { data } = await api.post('/ai/documents', { service });
      setInfo(data.info);
    } catch (err) {
      toast.error('Failed to fetch document info');
    } finally { setLoading(false); }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Document Assistant</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Get AI-powered guidance on documents required for any government service</p>
        </div>

        {/* Service Selection */}
        <div className="card mb-8">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Select a Service</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {DOCUMENT_SERVICES.map(service => (
              <button key={service} onClick={() => getInfo(service)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all hover:shadow-md ${selected === service ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-primary-300'}`}>
                <span className="text-3xl">{SERVICE_ICONS[service] || '📄'}</span>
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300 text-center leading-tight">{service}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="card text-center py-12">
            <Spinner size="lg" className="mx-auto mb-4" />
            <p className="text-gray-500">🤖 AI is fetching document information...</p>
          </div>
        )}

        {/* Info Display */}
        {info && !loading && (
          <div className="animate-fade-in space-y-6">
            <div className="card">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-4xl">{SERVICE_ICONS[info.service] || '📄'}</span>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{info.service}</h2>
                  <p className="text-sm text-gray-500">Complete guide for {info.service} application</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Required Documents */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                  <h3 className="font-semibold text-blue-700 dark:text-blue-300 mb-3 flex items-center gap-2">📄 Required Documents</h3>
                  <ul className="space-y-2">
                    {(info.requiredDocuments || []).map((doc, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <span className="w-5 h-5 bg-blue-200 dark:bg-blue-800 rounded-full flex items-center justify-center text-xs font-bold text-blue-700 dark:text-blue-300 flex-shrink-0">{i + 1}</span>
                        {doc}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Eligibility */}
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4">
                  <h3 className="font-semibold text-green-700 dark:text-green-300 mb-3">✅ Eligibility</h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{info.eligibility}</p>
                </div>

                {/* Application Process */}
                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4">
                  <h3 className="font-semibold text-orange-700 dark:text-orange-300 mb-3">📝 Application Process</h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{info.applicationProcess}</p>
                </div>

                {/* Fees & Time */}
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
                  <h3 className="font-semibold text-purple-700 dark:text-purple-300 mb-3">💰 Fees & Timeline</h3>
                  <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <p><strong>Fees:</strong> {info.fees}</p>
                    <p><strong>Processing Time:</strong> {info.processingTime}</p>
                  </div>
                </div>
              </div>

              {/* Links */}
              <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                {info.officialWebsite && (
                  <a href={info.officialWebsite} target="_blank" rel="noopener noreferrer" className="btn-primary flex items-center gap-2 text-sm">
                    <FiExternalLink size={14} /> Official Website
                  </a>
                )}
                {info.helpline && (
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-lg">
                    <FiPhone size={14} /> Helpline: {info.helpline}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!selected && !loading && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📄</div>
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Select a Service</h3>
            <p className="text-gray-500 dark:text-gray-400">Choose a government service above to get AI-powered document guidance</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
