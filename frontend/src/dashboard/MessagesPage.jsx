import { useEffect, useState } from 'react';
import DashboardLayout from './DashboardLayout';
import api from '../utils/api';

const statusStyles = {
  new: { label: 'New', bg: '#dcfce7', color: '#2b9348' },
  read: { label: 'Read', bg: '#f1f5f9', color: '#64748b' },
  replied: { label: 'Replied', bg: '#e7f6ec', color: '#2b9348' },
};

const buildReplyLink = (message) => {
  const subject = encodeURIComponent(`Re: ${message.subject}`);
  const body = encodeURIComponent(`Hello ${message.name},\n\n\n\n--- Original message ---\n${message.message}`);
  return `mailto:${message.email}?subject=${subject}&body=${body}`;
};

export default function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const response = await api.get('/contact');
      setMessages(response.data.messages || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/contact/${id}/status`, { status });
      setMessages(prev => prev.map(message => (
        message.id === id ? { ...message, status } : message
      )));
    } catch {
      setError('Failed to update message status');
    }
  };

  const deleteMessage = async (id) => {
    if (!confirm('Delete this message?')) return;

    try {
      await api.delete(`/contact/${id}`);
      setMessages(prev => prev.filter(message => message.id !== id));
    } catch {
      setError('Failed to delete message');
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display font-bold text-3xl" style={{ color: '#0f172a' }}>Messages</h1>
          <p className="text-sm mt-1" style={{ color: '#64748b' }}>Contact messages submitted from the public website.</p>
        </div>
        <div className="px-4 py-2 rounded-xl text-sm font-bold" style={{ background: '#e7f6ec', color: '#2b9348' }}>
          {messages.length} Total
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-lg" style={{ background: '#fee2e2', color: '#991b1b', borderLeft: '4px solid #dc2626' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: '#2b9348', borderTopColor: 'transparent' }} />
        </div>
      ) : messages.length === 0 ? (
        <div className="card-flat p-10 text-center" style={{ background: '#f8fafc' }}>
          <h2 className="font-semibold mb-2" style={{ color: '#0f172a' }}>No messages yet</h2>
          <p className="text-sm" style={{ color: '#64748b' }}>Messages from the contact page will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {messages.map(message => {
            const status = statusStyles[message.status] || statusStyles.new;

            return (
              <article key={message.id} className="card-flat p-5" style={{ borderColor: message.status === 'new' ? '#2b934855' : '#e2e8f0' }}>
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h2 className="font-display font-bold text-xl" style={{ color: '#0f172a' }}>{message.subject}</h2>
                      <span className="text-xs px-2.5 py-1 rounded-full font-bold" style={{ background: status.bg, color: status.color }}>
                        {status.label}
                      </span>
                    </div>
                    <div className="text-sm mb-4" style={{ color: '#64748b' }}>
                      From <strong style={{ color: '#0f172a' }}>{message.name}</strong> ·{' '}
                      <a href={`mailto:${message.email}`} style={{ color: '#2b9348' }}>{message.email}</a> ·{' '}
                      {new Date(message.created_at).toLocaleString()}
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed" style={{ color: '#334155' }}>{message.message}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2 lg:w-44">
                    <a
                      href={buildReplyLink(message)}
                      onClick={() => updateStatus(message.id, 'replied')}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-center"
                      style={{ background: 'linear-gradient(135deg, #2b9348, #2b9348)', color: 'white' }}
                    >
                      Reply by Email
                    </a>
                    <button
                      type="button"
                      onClick={() => updateStatus(message.id, message.status === 'read' ? 'new' : 'read')}
                      className="px-4 py-2 rounded-lg text-sm font-semibold border"
                      style={{ color: '#2b9348', borderColor: '#bbf7d0', background: '#f0fdf4' }}
                    >
                      {message.status === 'read' ? 'Mark New' : 'Mark Read'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMessage(message.id)}
                      className="px-4 py-2 rounded-lg text-sm font-semibold border"
                      style={{ color: '#b91c1c', borderColor: '#fecaca', background: '#fef2f2' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
