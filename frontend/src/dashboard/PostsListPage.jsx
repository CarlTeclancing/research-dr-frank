import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api, { getImageUrl } from '../utils/api';

export default function PostsListPage() {
  const { toasts, success, error } = useToast();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchPosts = useCallback(() => {
    setLoading(true);
    api.get('/posts').then(r => setPosts(r.data.posts || [])).catch(() => error('Failed to load posts')).finally(() => setLoading(false));
  }, [error]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await api.delete(`/posts/${id}`);
      setPosts(p => p.filter(x => x.id !== id));
      success('Post deleted.');
    } catch { error('Failed to delete post.'); }
    finally { setDeleting(null); setConfirmDelete(null); }
  };

  const filtered = posts.filter(p => {
    const matchStatus = filter === 'all' || p.status === filter;
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <DashboardLayout>
      <Toast toasts={toasts} />

      {/* Confirm delete modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(15,23,42,0.5)' }}>
          <div className="card-flat p-8 max-w-sm w-full text-center" style={{ borderColor: '#fecaca' }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl" style={{ background: '#fef2f2', color: '#ef4444' }}>!</div>
            <h3 className="font-display font-semibold text-lg mb-2" style={{ color: '#0f172a' }}>Delete Post?</h3>
            <p className="text-sm mb-6" style={{ color: '#64748b' }}>
              "<strong>{confirmDelete.title}</strong>" will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="btn-outline flex-1 justify-center text-sm">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete.id)} disabled={deleting === confirmDelete.id}
                className="flex-1 py-2 rounded-lg font-bold text-sm text-white transition-all"
                style={{ background: '#ef4444', border: 'none', cursor: 'pointer', opacity: deleting === confirmDelete.id ? 0.7 : 1 }}>
                {deleting === confirmDelete.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl" style={{ color: '#0c4a6e' }}>Posts</h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: '#94a3b8' }}>{posts.length} total posts</p>
        </div>
        <Link to="/dashboard/posts/new" className="btn-primary text-sm whitespace-nowrap">+ New Post</Link>
      </div>

      <div className="flex flex-col gap-3 mb-6 overflow-x-auto">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <input className="input-light" placeholder="Search posts..." value={search} onChange={e => setSearch(e.target.value)} />
          <div className="flex gap-2 flex-shrink-0">
            {['all', 'published', 'draft'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="px-3 sm:px-4 py-2 rounded-lg text-xs font-bold border transition-all capitalize whitespace-nowrap"
                style={{ background: filter === f ? '#4194cb' : 'white', color: filter === f ? 'white' : '#4194cb', borderColor: '#66b5de' }}>
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: '#66b5de', borderTopColor: 'transparent' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-flat p-12 text-center" style={{ background: '#f8fafc' }}>
          <p className="mb-4" style={{ color: '#94a3b8' }}>No posts found</p>
          <Link to="/dashboard/posts/new" className="btn-primary text-sm">Create First Post</Link>
        </div>
      ) : (
        <div className="card-flat overflow-hidden overflow-x-auto" style={{ scrollbarGutter: 'stable' }}>
          <div className="min-w-full">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Post', 'Category', 'Status', 'Date', 'Actions'].map((h, idx) => (
                    <th key={h} className={`text-left px-3 sm:px-5 py-3 text-xs font-mono font-bold tracking-widest ${idx > 1 ? 'hidden sm:table-cell' : ''}`} style={{ color: '#94a3b8', letterSpacing: '0.1em' }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((post, i) => (
                  <tr key={post.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                    <td className="px-3 sm:px-5 py-3 sm:py-4">
                      <div className="flex items-center gap-2 sm:gap-3">
                        {post.image ? (
                          <img src={getImageUrl(post.image)} alt="" className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex-shrink-0 flex items-center justify-center font-bold text-xs sm:text-sm" style={{ background: '#dce8f5', color: '#4194cb' }}>P</div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-semibold truncate" style={{ color: '#0f172a' }}>{post.title}</p>
                          {post.excerpt && <p className="text-xs truncate mt-0.5" style={{ color: '#94a3b8' }}>{post.excerpt}</p>}
                          <p className="text-xs sm:hidden mt-0.5" style={{ color: '#64748b' }}>{post.status} · {new Date(post.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 sm:px-5 py-3 sm:py-4 hidden sm:table-cell"><span className="text-xs font-mono" style={{ color: '#64748b' }}>{post.category || '-'}</span></td>
                    <td className="px-3 sm:px-5 py-3 sm:py-4 hidden sm:table-cell">
                      <span className="text-xs px-2 sm:px-2.5 py-1 rounded-full font-semibold"
                        style={{ background: post.status === 'published' ? '#e7f6ec' : '#e7f4fb', color: post.status === 'published' ? '#2b9348' : '#4194cb' }}>
                        {post.status}
                      </span>
                    </td>
                    <td className="px-3 sm:px-5 py-3 sm:py-4 hidden sm:table-cell"><span className="text-xs" style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>{new Date(post.created_at).toLocaleDateString()}</span></td>
                    <td className="px-3 sm:px-5 py-3 sm:py-4">
                      <div className="flex items-center gap-1 sm:gap-2">
                        <Link to={`/dashboard/posts/edit/${post.id}`}
                          className="text-xs px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap"
                          style={{ color: '#4194cb', background: '#dce8f5', border: '1px solid #66b5de', textDecoration: 'none' }}>
                          Edit
                        </Link>
                        <button onClick={() => setConfirmDelete(post)}
                          className="text-xs px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap"
                          style={{ color: '#ef4444', background: '#fef2f2', border: '1px solid #fecaca', cursor: 'pointer' }}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
