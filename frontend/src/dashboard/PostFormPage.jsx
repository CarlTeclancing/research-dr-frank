import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api, { getImageUrl } from '../utils/api';

const CATEGORIES = ['General', 'Fundamental Science', 'Continuum Engineering', 'Computational Methods', 'Announcements', 'Publications'];

export default function PostFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { toasts, success, error } = useToast();
  const fileRef = useRef();

  const [form, setForm] = useState({ title: '', excerpt: '', content: '', category: 'General', status: 'published', image: '' });
  const [loadingPost, setLoadingPost] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/posts/${id}`)
      .then(r => {
        const p = r.data.post;
        setForm({ title: p.title || '', excerpt: p.excerpt || '', content: p.content || '', category: p.category || 'General', status: p.status || 'published', image: p.image || '' });
        if (p.image) setPreview(getImageUrl(p.image));
      })
      .catch(() => { error('Failed to load post.'); navigate('/dashboard/posts'); })
      .finally(() => setLoadingPost(false));
  }, [id]);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.content.trim()) e.content = 'Content is required';
    return e;
  };

  const handleImageUpload = async (file) => {
    if (!file) return;
    if (!['image/jpeg','image/png','image/gif','image/webp'].includes(file.type)) { error('Only image files allowed.'); return; }
    if (file.size > 10 * 1024 * 1024) { error('Image must be under 10MB.'); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm(f => ({ ...f, image: res.data.url }));
      setPreview(getImageUrl(res.data.url));
      success('Image uploaded.');
    } catch { error('Upload failed.'); }
    finally { setUploading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/posts/${id}`, form);
        success('Post updated.');
      } else {
        await api.post('/posts', form);
        success('Post created.');
        setTimeout(() => navigate('/dashboard/posts'), 1200);
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to save.');
    } finally { setSaving(false); }
  };

  if (loadingPost) return (
    <DashboardLayout>
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: '#45b85f', borderTopColor: 'transparent' }} />
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <Toast toasts={toasts} />
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-bold text-2xl" style={{ color: '#0f172a' }}>{isEdit ? 'Edit Post' : 'New Post'}</h1>
            <p className="text-sm mt-1" style={{ color: '#94a3b8' }}>{isEdit ? `Editing: ${form.title}` : 'Create a new publication or announcement'}</p>
          </div>
          <button onClick={() => navigate('/dashboard/posts')} className="btn-outline text-sm">Back</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
            {/* Main */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-5">
              <div className="card-flat p-6">
                <label className="label-light">Post Title *</label>
                <input className="input-light" style={{ fontSize: '1.05rem', fontWeight: 500 }} placeholder="Enter a compelling title..." value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                {errors.title && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.title}</p>}
              </div>

              <div className="card-flat p-6">
                <label className="label-light">Excerpt / Summary (optional)</label>
                <textarea className="textarea-light" rows={3} style={{ minHeight: '80px' }} placeholder="Optional short preview. If empty, the public pages will preview the content automatically..." value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} />
              </div>

              <div className="card-flat p-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="label-light" style={{ margin: 0 }}>Content *</label>
                  <span className="text-xs" style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>HTML supported</span>
                </div>
                <textarea className="textarea-light" rows={16} style={{ minHeight: '320px', fontFamily: 'JetBrains Mono', fontSize: '0.85rem', lineHeight: 1.7 }}
                  placeholder="Write content here. HTML tags like <p>, <h2>, <ul>, <strong> are supported..." value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} />
                {errors.content && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.content}</p>}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-5">
              <div className="card-flat p-5">
                <h3 className="label-light mb-4">Publish Settings</h3>
                <div className="space-y-4">
                  <div>
                    <label className="label-light">Status</label>
                    <select className="select-light" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-light">Category</label>
                    <select className="select-light" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <button type="submit" disabled={saving} className="btn-primary w-full justify-center mt-5 text-sm" style={{ opacity: saving ? 0.7 : 1 }}>
                  {saving ? 'Saving...' : isEdit ? 'Update Post' : 'Publish Post'}
                </button>
              </div>

              <div className="card-flat p-5">
                <h3 className="label-light mb-3">Featured Image</h3>
                {preview ? (
                  <div className="relative">
                    <img src={preview} alt="Preview" className="w-full h-40 object-cover rounded-lg mb-2" />
                    <button type="button" onClick={() => { setPreview(null); setForm(f => ({ ...f, image: '' })); }}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer' }}>x</button>
                  </div>
                ) : (
                  <div className="rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all"
                    style={{ borderColor: '#45b85f', background: '#f0fdf4' }}
                    onDrop={e => { e.preventDefault(); handleImageUpload(e.dataTransfer.files?.[0]); }}
                    onDragOver={e => e.preventDefault()}
                    onClick={() => fileRef.current?.click()}>
                    {uploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-7 h-7 rounded-full border-2 animate-spin" style={{ borderColor: '#45b85f', borderTopColor: 'transparent' }} />
                        <p className="text-xs" style={{ color: '#64748b' }}>Uploading...</p>
                      </div>
                    ) : (
                      <>
                        <div className="text-2xl mb-2" style={{ color: '#bae6fd' }}>+</div>
                        <p className="text-sm font-medium" style={{ color: '#64748b' }}>Drop image or click to upload</p>
                        <p className="text-xs mt-1" style={{ color: '#94a3b8' }}>JPG, PNG, GIF, WebP - max 10MB</p>
                      </>
                    )}
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e.target.files?.[0])} />
                <div className="mt-3">
                  <label className="label-light" style={{ fontSize: '0.68rem' }}>Or enter image URL</label>
                  <input className="input-light text-xs" placeholder="https://..." value={form.image.startsWith('/uploads') ? '' : form.image}
                    onChange={e => { setForm(f => ({ ...f, image: e.target.value })); setPreview(e.target.value || null); }} />
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
