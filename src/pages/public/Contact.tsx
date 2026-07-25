import { useState } from 'react';
import { collection } from 'firebase/firestore';
import { safeAddDoc } from '../../lib/firestore-utils';

import { db } from '../../lib/firebase';
import { Mail, MessageSquare, Send } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    
    setStatus('submitting');
    try {
      await safeAddDoc(collection(db, 'contacts'), {
        ...formData,
        createdAt: Date.now(),
        read: false
      });
      setStatus('success');
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      console.error("Error submitting contact form:", error);
      setStatus('error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-20">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif font-bold text-charcoal mb-4">Get in Touch</h1>
        <p className="text-gray-500">Have a question or want to work together? Send us a message.</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-blush-pink">
        {status === 'success' ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-charcoal mb-2">Message Sent!</h3>
            <p className="text-gray-500 mb-6">Thank you for reaching out. We'll get back to you shortly.</p>
            <button onClick={() => setStatus('idle')} className="text-magenta hover:underline font-medium">
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 bg-warm-white border border-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-magenta focus:bg-white transition-colors"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 bg-warm-white border border-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-magenta focus:bg-white transition-colors"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder="jane@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea
                required
                rows={5}
                className="w-full px-4 py-3 bg-warm-white border border-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-magenta focus:bg-white transition-colors"
                value={formData.message}
                onChange={e => setFormData({ ...formData, message: e.target.value })}
                placeholder="How can we help you?"
              ></textarea>
            </div>
            {status === 'error' && (
              <p className="text-red-500 text-sm">There was an error sending your message. Please try again.</p>
            )}
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-charcoal hover:bg-black focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-charcoal disabled:opacity-50 transition-colors"
            >
              {status === 'submitting' ? 'Sending...' : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
