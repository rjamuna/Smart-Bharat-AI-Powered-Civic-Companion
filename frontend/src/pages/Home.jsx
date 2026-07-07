import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { FiArrowRight, FiShield, FiMessageSquare, FiFileText, FiAlertCircle } from 'react-icons/fi';

const features = [
  { icon: '🤖', title: 'AI Civic Assistant', desc: 'Get instant answers about government schemes, documents, and services powered by Google Gemini AI.', link: '/ai-assistant', color: 'from-blue-500 to-cyan-500' },
  { icon: '📋', title: 'File Complaints', desc: 'Report civic issues like road damage, water supply problems, and more with photo uploads.', link: '/complaints/new', color: 'from-orange-500 to-red-500' },
  { icon: '🏛️', title: 'Government Schemes', desc: 'Discover and apply for government schemes tailored to your profile with AI recommendations.', link: '/schemes', color: 'from-green-500 to-emerald-500' },
  { icon: '📄', title: 'Document Assistant', desc: 'Know exactly what documents you need for any government service or application.', link: '/documents', color: 'from-purple-500 to-pink-500' }
];

const stats = [
  { value: '500+', label: 'Government Schemes' },
  { value: '28+', label: 'States Covered' },
  { value: '8', label: 'Languages Supported' },
  { value: '24/7', label: 'AI Assistance' }
];

const schemes = [
  { name: 'PM-KISAN', desc: '₹6000/year for farmers', icon: '🌾', color: 'bg-green-100 dark:bg-green-900/30' },
  { name: 'Ayushman Bharat', desc: '₹5 lakh health coverage', icon: '🏥', color: 'bg-blue-100 dark:bg-blue-900/30' },
  { name: 'PM Awas Yojana', desc: 'Housing for all', icon: '🏠', color: 'bg-orange-100 dark:bg-orange-900/30' },
  { name: 'MGNREGA', desc: '100 days employment', icon: '👷', color: 'bg-yellow-100 dark:bg-yellow-900/30' },
  { name: 'Beti Bachao', desc: 'Girl child welfare', icon: '👧', color: 'bg-pink-100 dark:bg-pink-900/30' },
  { name: 'PM Mudra', desc: 'Business loans up to ₹10L', icon: '💼', color: 'bg-purple-100 dark:bg-purple-900/30' }
];

export default function Home() {
  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-bg text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm mb-6">
            <span>🇮🇳</span> <span>Powered by Google Gemini AI</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Smart Bharat<br />
            <span className="text-yellow-300">AI-Powered Civic Companion</span>
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Your intelligent gateway to government services, schemes, and civic assistance. Empowering every Indian citizen with AI.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-primary-700 font-semibold px-8 py-3 rounded-xl hover:bg-blue-50 transition-all flex items-center gap-2 justify-center">
              Get Started Free <FiArrowRight />
            </Link>
            <Link to="/ai-assistant" className="border-2 border-white/50 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition-all flex items-center gap-2 justify-center">
              <span>🤖</span> Try AI Assistant
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white dark:bg-gray-800 py-12 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">{s.value}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-4">Everything You Need</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">One platform for all your civic needs, powered by artificial intelligence</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(f => (
              <Link key={f.title} to={f.link} className="card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl mb-4`}>{f.icon}</div>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2 group-hover:text-primary-600 transition-colors">{f.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{f.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Schemes */}
      <section className="py-16 px-4 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Popular Government Schemes</h2>
            <Link to="/schemes" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">View All <FiArrowRight size={14} /></Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {schemes.map(s => (
              <Link key={s.name} to="/schemes" className={`${s.color} rounded-xl p-4 text-center hover:shadow-md transition-all hover:-translate-y-1`}>
                <div className="text-3xl mb-2">{s.icon}</div>
                <div className="font-semibold text-sm text-gray-800 dark:text-gray-200">{s.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.desc}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 gradient-bg text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-blue-100 mb-8">Join thousands of citizens already using Smart Bharat for their civic needs.</p>
          <Link to="/register" className="bg-white text-primary-700 font-semibold px-8 py-3 rounded-xl hover:bg-blue-50 transition-all inline-flex items-center gap-2">
            Create Free Account <FiArrowRight />
          </Link>
        </div>
      </section>
    </Layout>
  );
}
