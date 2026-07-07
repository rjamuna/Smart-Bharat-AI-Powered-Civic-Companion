import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🇮🇳</span>
              <div>
                <div className="font-bold text-white text-lg">Smart Bharat</div>
                <div className="text-xs text-gray-400">AI-Powered Civic Companion</div>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">Empowering Indian citizens with AI-powered access to government services, schemes, and civic assistance.</p>
            <div className="mt-4 flex gap-2">
              <span className="px-2 py-1 bg-orange-500 text-white text-xs rounded">🇮🇳 Made in India</span>
              <span className="px-2 py-1 bg-primary-700 text-white text-xs rounded">Digital India</span>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {[['/', 'Home'], ['/about', 'About'], ['/schemes', 'Schemes'], ['/ai-assistant', 'AI Assistant'], ['/contact', 'Contact']].map(([to, label]) => (
                <li key={to}><Link to={to} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Government Links</h4>
            <ul className="space-y-2 text-sm">
              {[['https://india.gov.in', 'India.gov.in'], ['https://mygov.in', 'MyGov'], ['https://digilocker.gov.in', 'DigiLocker'], ['https://umang.gov.in', 'UMANG'], ['https://pgportal.gov.in', 'PG Portal']].map(([href, label]) => (
                <li key={href}><a href={href} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">{label}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-gray-500">
          <span>© 2024 Smart Bharat. All rights reserved.</span>
          <span>Helpline: 1800-11-0001 | support@smartbharat.gov.in</span>
        </div>
      </div>
    </footer>
  );
}
