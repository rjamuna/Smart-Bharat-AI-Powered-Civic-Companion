import Layout from '../components/Layout';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="text-6xl mb-4">🇮🇳</div>
          <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">About Smart Bharat</h1>
          <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">AI-Powered Civic Companion for every Indian citizen</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-3">Our Mission</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Smart Bharat aims to bridge the gap between Indian citizens and government services using the power of Artificial Intelligence. We make government schemes accessible, complaints trackable, and civic information available in multiple languages.</p>
          </div>
          <div className="card">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-3">Our Vision</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">A digitally empowered India where every citizen can easily access government services, understand their rights, and participate in civic processes regardless of language or technical barriers.</p>
          </div>
        </div>

        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6 text-center">Key Features</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[['🤖', 'AI Assistant', 'Powered by Google Gemini'], ['📋', 'Complaint System', 'Track civic issues'], ['🏛️', 'Govt Schemes', '500+ schemes database'], ['🌐', 'Multilingual', '8 Indian languages']].map(([icon, title, desc]) => (
              <div key={title} className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <div className="text-3xl mb-2">{icon}</div>
                <div className="font-semibold text-sm text-gray-800 dark:text-gray-200">{title}</div>
                <div className="text-xs text-gray-500 mt-1">{desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Link to="/register" className="btn-primary px-8 py-3 text-lg">Get Started Today</Link>
        </div>
      </div>
    </Layout>
  );
}
