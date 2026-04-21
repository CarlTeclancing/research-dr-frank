import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api, { getImageUrl } from '../utils/api';

export default function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/posts?limit=5'),
      api.get('/posts?status=published'),
      api.get('/posts?status=draft'),
    ])
      .then(([all, pub, draft]) => {
        setStats({ total: all.data.total || 0, published: pub.data.total || 0, draft: draft.data.total || 0 });
        setRecent(all.data.posts || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const STAT_CARDS = [
    { label: 'Total Posts',  value: stats.total,     color: '#4194cb', bg: '#dce8f5', icon: '◎' },
    { label: 'Published',    value: stats.published, color: '#2b9348', bg: '#e7f6ec', icon: '⬡' },
    { label: 'Drafts',       value: stats.draft,     color: '#4194cb', bg: '#e7f4fb', icon: '◈' },
    { label: 'Pages',        value: 2,               color: '#2b9348', bg: '#e7f6ec', icon: '⬢' },
  ];

  return (
    <DashboardLayout>
      <div className="mb-6 sm:mb-8">
        <h1 className="font-display font-bold text-xl sm:text-2xl mb-1" style={{ color: '#0c4a6e' }}>
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-xs sm:text-sm" style={{ color: '#94a3b8' }}>Here's what's happening at CoReCe today.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {STAT_CARDS.map(s => (
          <div key={s.label} className="card-flat p-5" style={{ borderColor: s.color + '30' }}>
            <div className="flex items-start justify-between mb-3">
              <span className="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style={{ background: s.bg, color: s.color }}>{s.icon}</span>
              <span className="text-xs font-mono font-bold" style={{ color: '#94a3b8', letterSpacing: '0.08em' }}>{s.label.toUpperCase()}</span>
            </div>
            <div className="font-display font-bold text-3xl" style={{ color: s.color }}>
              {loading ? '-' : s.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-1 order-2 lg:order-1">
          <h2 className="font-semibold text-xs mb-3 sm:mb-4 font-mono tracking-widest" style={{ color: '#94a3b8', letterSpacing: '0.12em' }}>QUICK ACTIONS</h2>
          <div className="space-y-2">
            {[
              { label: 'Create New Post',  to: '/dashboard/posts/new', color: '#4194cb', bg: '#dce8f5', icon: '+' },
              { label: 'Manage All Posts', to: '/dashboard/posts',     color: '#2b9348', bg: '#e7f6ec', icon: '=' },
              { label: 'Edit Pages',       to: '/dashboard/pages',     color: '#4194cb', bg: '#e7f4fb', icon: 'P' },
              { label: 'View Public Site', to: '/', external: true,    color: '#2b9348', bg: '#e7f6ec', icon: '>' },
            ].map(a => (
              <Link key={a.label} to={a.to} target={a.external ? '_blank' : undefined}
                className="flex items-center gap-3 p-3.5 rounded-xl border transition-all"
                style={{ background: 'white', borderColor: '#e2e8f0', textDecoration: 'none', color: '#0f172a' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = a.color; e.currentTarget.style.background = a.bg; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = 'white'; }}>
                <span className="w-8 h-8 rounded-lg flex items-center justify-center font-bold flex-shrink-0" style={{ background: a.bg, color: a.color }}>{a.icon}</span>
                <span className="text-sm font-medium">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 order-1 lg:order-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h2 className="font-semibold text-xs font-mono tracking-widest" style={{ color: '#94a3b8', letterSpacing: '0.12em' }}>RECENT POSTS</h2>
            <Link to="/dashboard/posts" className="text-xs font-semibold" style={{ color: '#4194cb' }}>View all</Link>
          </div>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#66b5de', borderTopColor: 'transparent' }} />
            </div>
          ) : recent.length === 0 ? (
            <div className="card-flat p-8 text-center" style={{ background: '#f8fafc' }}>
              <p className="text-sm mb-4" style={{ color: '#94a3b8' }}>No posts yet</p>
              <Link to="/dashboard/posts/new" className="btn-primary text-sm">Create First Post</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recent.map(post => (
                <div key={post.id} className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'white', border: '1px solid #e2e8f0' }}>
                  {post.image ? (
                    <img src={getImageUrl(post.image)} alt={post.title} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#dce8f5', color: '#4194cb' }}>P</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: '#0f172a' }}>{post.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs" style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>{new Date(post.created_at).toLocaleDateString()}</span>
                      <span style={{ color: '#cbd5e1' }}>·</span>
                      <span className="text-xs" style={{ color: '#64748b' }}>{post.category}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
                      style={{ background: post.status === 'published' ? '#e7f6ec' : '#e7f4fb', color: post.status === 'published' ? '#2b9348' : '#4194cb' }}>
                      {post.status}
                    </span>
                    <Link to={`/dashboard/posts/edit/${post.id}`}
                      className="text-xs px-3 py-1 rounded-lg font-semibold"
                      style={{ color: '#4194cb', background: '#dce8f5', border: '1px solid #66b5de', textDecoration: 'none' }}>
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
