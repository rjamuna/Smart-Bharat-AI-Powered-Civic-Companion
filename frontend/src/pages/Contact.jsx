import { useState } from 'react';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Message sent! We will get back to you within 24 hours.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">Contact Us</h1>
          <p className="text-gray-500 dark:text-gray-400">We're here to help. Reach out to us anytime.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-4">
            {[{ icon: <FiPhone />, title: 'Helpline', info: '1800-11-0001', sub: 'Mon-Sat, 9AM-6PM' }, { icon: <FiMail />, title: 'Email', info: 'support@smartbharat.gov.in', sub: 'Response within 24 hours' }, { icon: <FiMapPin />, title: 'Address', info: 'Ministry of Electronics & IT', sub: 'New Delhi, India 110001' }].map(item => (
              <div key={item.title} className="card flex items-start gap-4">
                <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-primary-600">{item.icon}</div>
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-100">{item.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{item.info}</p>
                  <p className="text-xs text-gray-400">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2 card">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Send a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Name</label><input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input" required /></div>
                <div><label className="label">Email</label><input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className="input" required /></div>
              </div>
              <div><label className="label">Subject</label><input type="text" value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} className="input" required /></div>
              <div><label className="label">Message</label><textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} className="input resize-none" rows={5} required /></div>
              <button type="submit" className="btn-primary">Send Message</button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
