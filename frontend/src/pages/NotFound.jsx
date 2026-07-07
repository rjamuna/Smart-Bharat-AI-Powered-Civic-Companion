import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

export default function NotFound() {
  return (
    <Layout>
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-8xl mb-6">🇮🇳</div>
          <h1 className="text-6xl font-bold text-primary-600 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Page Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">The page you're looking for doesn't exist or has been moved.</p>
          <div className="flex gap-4 justify-center">
            <Link to="/" className="btn-primary px-6 py-3">Go Home</Link>
            <Link to="/dashboard" className="btn-secondary px-6 py-3">Dashboard</Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
