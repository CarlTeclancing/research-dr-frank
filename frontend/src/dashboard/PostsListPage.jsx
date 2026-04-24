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
    api
      .get('/posts')
      .then((r) => setPosts(r.data.posts || []))
      .catch(() => error('Failed to load posts'))
      .finally(() => setLoading(false));
  }, [error]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await api.delete(`/posts/${id}`);
      setPosts((prev) => prev.filter((post) => post.id !== id));
      success('Post deleted.');
    } catch {
      error('Failed to delete post.');
    } finally {
      setDeleting(null);
      setConfirmDelete(null);
    }
  };

  const filtered = posts.filter((post) => {
    const matchStatus = filter === 'all' || post.status === filter;
    const matchSearch = !search || post.title.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <DashboardLayout>
      <Toast toasts={toasts} />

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
              <button
                onClick={() => handleDelete(confirmDelete.id)}
                disabled={deleting === confirmDelete.id}
                className="flex-1 py-2 rounded-lg font-bold text-sm text-white transition-all"
                style={{ background: '#ef4444', border: 'none', cursor: 'pointer', opacity: deleting === confirmDelete.id ? 0.7 : 1 }}
              >
                {deleting === confirmDelete.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl" style={{ color: '#0f172a' }}>Posts</h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: '#94a3b8' }}>{posts.length} total posts</p>
        </div>
        <Link to="/dashboard/posts/new" className="btn-primary text-sm whitespace-nowrap">+ New Post</Link>
      </div>

      <div className="flex flex-col gap-3 mb-6">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <input className="input-light" placeholder="Search posts..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="flex gap-2 flex-shrink-0 flex-wrap">
            {['all', 'published', 'draft'].map((value) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className="px-3 sm:px-4 py-2 rounded-lg text-xs font-bold border transition-all capitalize whitespace-nowrap"
                style={{ background: filter === value ? '#2b9348' : 'white', color: filter === value ? 'white' : '#2b9348', borderColor: '#45b85f' }}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: '#45b85f', borderTopColor: 'transparent' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-flat p-12 text-center" style={{ background: '#f8fafc' }}>
          <p className="mb-4" style={{ color: '#94a3b8' }}>No posts found</p>
          <Link to="/dashboard/posts/new" className="btn-primary text-sm">Create First Post</Link>
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {filtered.map((post) => (
              <div key={post.id} className="card-flat p-4">
                <div className="flex items-start gap-3">
                  {post.image ? (
                    <img src={getImageUrl(post.image)} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg flex-shrink-0 flex items-center justify-center font-bold text-sm" style={{ background: '#dcfce7', color: '#2b9348' }}>P</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold break-words" style={{ color: '#0f172a' }}>{post.title}</p>
                    {post.excerpt && <p className="text-xs mt-1 break-words" style={{ color: '#94a3b8' }}>{post.excerpt}</p>}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs" style={{ color: '#64748b' }}>
                  <span className="font-mono">{post.category || '-'}</span>
                  <span>•</span>
                  <span>{new Date(post.created_at).toLocaleDateString()}</span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ background: '#e7f6ec', color: '#2b9348' }}>
                    {post.status}
                  </span>
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    <Link
                      to={`/dashboard/posts/edit/${post.id}`}
                      className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap"
                      style={{ color: '#2b9348', background: '#dcfce7', border: '1px solid #45b85f', textDecoration: 'none' }}
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => setConfirmDelete(post)}
                      className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap"
                      style={{ color: '#ef4444', background: '#fef2f2', border: '1px solid #fecaca', cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block card-flat overflow-hidden">
            <table className="w-full table-fixed text-sm">
              <colgroup>
                <col className="w-[42%]" />
                <col className="w-[14%]" />
                <col className="w-[12%]" />
                <col className="w-[12%]" />
                <col className="w-[20%]" />
              </colgroup>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Post', 'Category', 'Status', 'Date', 'Actions'].map((heading) => (
                    <th key={heading} className="text-left px-5 py-3 text-xs font-mono font-bold tracking-widest" style={{ color: '#94a3b8', letterSpacing: '0.1em' }}>
                      {heading.toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((post, index) => (
                  <tr key={post.id} style={{ borderBottom: index < filtered.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {post.image ? (
                          <img src={getImageUrl(post.image)} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center font-bold text-sm" style={{ background: '#dcfce7', color: '#2b9348' }}>P</div>
                        )}
                        <div className="min-w-0 flex-1 overflow-hidden">
                          <p className="text-sm font-semibold truncate" style={{ color: '#0f172a' }}>{post.title}</p>
                          {post.excerpt && <p className="text-xs truncate mt-0.5" style={{ color: '#94a3b8' }}>{post.excerpt}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="block truncate text-xs font-mono" style={{ color: '#64748b' }}>
                        {post.category || '-'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ background: '#e7f6ec', color: '#2b9348' }}>
                        {post.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="text-xs" style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
                        {new Date(post.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                        <Link
                          to={`/dashboard/posts/edit/${post.id}`}
                          className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap"
                          style={{ color: '#2b9348', background: '#dcfce7', border: '1px solid #45b85f', textDecoration: 'none' }}
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => setConfirmDelete(post)}
                          className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap"
                          style={{ color: '#ef4444', background: '#fef2f2', border: '1px solid #fecaca', cursor: 'pointer' }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
