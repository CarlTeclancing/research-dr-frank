import { useEffect, useState } from 'react';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api from '../utils/api';

const PAGE_DEFS = [
  {
    name: 'home', label: 'Homepage', color: '#2b9348', bg: '#dcfce7', icon: 'H',
    description: 'Edit the hero title, subtitle, and description shown on the public homepage.',
    fields: [
      { key: 'hero.title',       label: 'Hero Title',       type: 'input',    path: ['hero', 'title'] },
      { key: 'hero.subtitle',    label: 'Hero Subtitle',    type: 'input',    path: ['hero', 'subtitle'] },
      { key: 'hero.description', label: 'Hero Description', type: 'textarea', path: ['hero', 'description'] },
    ],
  },
  {
    name: 'about', label: 'About Page', color: '#2b9348', bg: '#ddf0e8', icon: 'A',
    description: 'Edit the vision and mission statements shown on the About page.',
    fields: [
      { key: 'vision',  label: 'Vision Statement',  type: 'textarea', path: ['vision'] },
      { key: 'mission', label: 'Mission Statement', type: 'textarea', path: ['mission'] },
    ],
  },
];

function getNestedValue(obj, path) {
  return path.reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ''), obj);
}
function setNestedValue(obj, path, value) {
  const clone = JSON.parse(JSON.stringify(obj));
  let ref = clone;
  for (let i = 0; i < path.length - 1; i++) { if (!ref[path[i]]) ref[path[i]] = {}; ref = ref[path[i]]; }
  ref[path[path.length - 1]] = value;
  return clone;
}

function PageEditor({ pageDef }) {
  const { toasts, success, error } = useToast();
  const [content, setContent] = useState(null);
  const [title, setTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/pages/${pageDef.name}`)
      .then(r => {
        const page = r.data.page;
        setContent(typeof page.content === 'object' ? page.content : {});
        setTitle(page.title || '');
        setMetaDesc(page.meta_description || '');
      })
      .catch(() => error(`Failed to load ${pageDef.label}`))
      .finally(() => setLoading(false));
  }, [pageDef.name]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/pages/${pageDef.name}`, { title, content, meta_description: metaDesc });
      success(`${pageDef.label} saved successfully!`);
    } catch { error('Failed to save page.'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: pageDef.color, borderTopColor: 'transparent' }} />
    </div>
  );

  return (
    <>
      <Toast toasts={toasts} />
      <div className="space-y-5 max-w-3xl">
        <div className="card-flat p-5">
          <h4 className="label-light mb-4">SEO / Meta</h4>
          <div className="space-y-4">
            <div>
              <label className="label-light">Page Title</label>
              <input className="input-light" value={title} onChange={e => setTitle(e.target.value)} placeholder="Page title..." />
            </div>
            <div>
              <label className="label-light">Meta Description</label>
              <input className="input-light" value={metaDesc} onChange={e => setMetaDesc(e.target.value)} placeholder="Short description for search engines..." />
            </div>
          </div>
        </div>

        <div className="card-flat p-5">
          <h4 className="label-light mb-4">Page Content</h4>
          <div className="space-y-4">
            {pageDef.fields.map(field => (
              <div key={field.key}>
                <label className="label-light">{field.label}</label>
                {field.type === 'textarea' ? (
                  <textarea className="textarea-light" rows={4} value={content ? getNestedValue(content, field.path) : ''} onChange={e => setContent(prev => setNestedValue(prev, field.path, e.target.value))} placeholder={`Enter ${field.label.toLowerCase()}...`} />
                ) : (
                  <input className="input-light" value={content ? getNestedValue(content, field.path) : ''} onChange={e => setContent(prev => setNestedValue(prev, field.path, e.target.value))} placeholder={`Enter ${field.label.toLowerCase()}...`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card-flat p-5" style={{ background: '#f8fafc' }}>
          <h4 className="label-light mb-1">Advanced: Raw JSON</h4>
          <p className="text-xs mb-3" style={{ color: '#94a3b8' }}>Edit the full page content as JSON. Invalid JSON will not be saved.</p>
          <textarea className="textarea-light" rows={10} style={{ fontFamily: 'JetBrains Mono', fontSize: '0.8rem' }}
            value={JSON.stringify(content, null, 2)}
            onChange={e => { try { setContent(JSON.parse(e.target.value)); } catch {} }} />
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ opacity: saving ? 0.7 : 1 }}>
          {saving ? 'Saving...' : `Save ${pageDef.label}`}
        </button>
      </div>
    </>
  );
}

export default function PagesEditorPage() {
  const [activeTab, setActiveTab] = useState('home');
  const activePage = PAGE_DEFS.find(p => p.name === activeTab);

  return (
    <DashboardLayout>
      <div className="mb-6 sm:mb-8">
        <h1 className="font-display font-bold text-xl sm:text-2xl" style={{ color: '#0f172a' }}>Pages Editor</h1>
        <p className="text-xs sm:text-sm mt-1" style={{ color: '#94a3b8' }}>Edit content for public-facing pages of the CoReCe website.</p>
      </div>

      <div className="flex gap-2 mb-6 sm:mb-8 overflow-x-auto pb-2">
        {PAGE_DEFS.map(p => (
          <button key={p.name} onClick={() => setActiveTab(p.name)}
            className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl border font-semibold text-xs sm:text-sm transition-all flex-shrink-0"
            style={{
              background: activeTab === p.name ? p.bg : 'white',
              border: `1.5px solid ${activeTab === p.name ? p.color + '50' : '#e2e8f0'}`,
              color: activeTab === p.name ? p.color : '#64748b',
              cursor: 'pointer',
            }}>
            <span className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold" style={{ background: activeTab === p.name ? p.color : '#f1f5f9', color: activeTab === p.name ? 'white' : '#94a3b8' }}>{p.icon}</span>
            {p.label}
          </button>
        ))}
      </div>

      {activePage && (
        <div className="mb-5 px-4 py-3 rounded-xl text-sm" style={{ background: activePage.bg, border: `1px solid ${activePage.color}30`, color: '#475569' }}>
          <span style={{ color: activePage.color, fontWeight: 700 }}>Info: </span>{activePage.description}
        </div>
      )}

      {activePage && <PageEditor key={activePage.name} pageDef={activePage} />}
    </DashboardLayout>
  );
}
