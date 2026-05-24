import { useEffect, useState } from 'react';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api from '../utils/api';
import { deepMerge, getDefaultPage } from '../content/pageDefaults';

const PAGE_DEFS = [
  {
    name: 'home', label: 'Homepage', color: '#2b9348', bg: '#dcfce7', icon: 'H',
    description: 'Edit the homepage hero, homepage cards, calls to action, and homepage section copy.',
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
  {
    name: 'research', label: 'Research Page', color: '#2b9348', bg: '#e7f6ec', icon: 'R',
    description: 'Edit research page headings and research domains. Use the raw JSON editor below for the full domains list.',
    fields: [
      { key: 'hero.title', label: 'Hero Title', type: 'input', path: ['hero', 'title'] },
      { key: 'hero.description', label: 'Hero Description', type: 'textarea', path: ['hero', 'description'] },
      { key: 'latest_research_title', label: 'Latest Research Title', type: 'input', path: ['latest_research_title'] },
    ],
  },
  {
    name: 'services', label: 'Services Page', color: '#2b9348', bg: '#dcfce7', icon: 'S',
    description: 'Edit services page hero text and CTA. Use the raw JSON editor below for all service cards and process steps.',
    fields: [
      { key: 'hero.title', label: 'Hero Title', type: 'input', path: ['hero', 'title'] },
      { key: 'hero.description', label: 'Hero Description', type: 'textarea', path: ['hero', 'description'] },
      { key: 'cta.title', label: 'CTA Title', type: 'input', path: ['cta', 'title'] },
      { key: 'cta.description', label: 'CTA Description', type: 'textarea', path: ['cta', 'description'] },
    ],
  },
  {
    name: 'contact', label: 'Contact Page', color: '#2b9348', bg: '#ddf0e8', icon: 'C',
    description: 'Edit contact page headings, contact info text, and message form copy.',
    fields: [
      { key: 'hero.title', label: 'Hero Title', type: 'input', path: ['hero', 'title'] },
      { key: 'hero.description', label: 'Hero Description', type: 'textarea', path: ['hero', 'description'] },
      { key: 'info_title', label: 'Info Section Title', type: 'input', path: ['info_title'] },
      { key: 'form_title', label: 'Form Title', type: 'input', path: ['form_title'] },
    ],
  },
  {
    name: 'researchers', label: 'Researchers Page', color: '#2b9348', bg: '#dcfce7', icon: 'U',
    description: 'Edit the public researchers page hero text and list-page helper copy.',
    fields: [
      { key: 'hero.title', label: 'Hero Title', type: 'input', path: ['hero', 'title'] },
      { key: 'hero.description', label: 'Hero Description', type: 'textarea', path: ['hero', 'description'] },
      { key: 'empty_state', label: 'Empty State Text', type: 'input', path: ['empty_state'] },
    ],
  },
  {
    name: 'site', label: 'Site Settings', color: '#2b9348', bg: '#e7f6ec', icon: 'G',
    description: 'Edit shared site settings such as footer copy, footer domains, and navigation labels.',
    fields: [
      { key: 'footer.description', label: 'Footer Description', type: 'textarea', path: ['footer', 'description'] },
      { key: 'contact_button_label', label: 'Navbar Contact Button', type: 'input', path: ['contact_button_label'] },
      { key: 'footer.signature', label: 'Footer Signature', type: 'input', path: ['footer', 'signature'] },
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

function normalizeResearchDomains(domains = []) {
  return domains.map((domain) => ({
    title: domain.title || '',
    heads: Array.isArray(domain.heads) && domain.heads.length > 0
      ? domain.heads
      : (domain.head ? [domain.head] : ['']),
    color: domain.color || '#2b9348',
    bg: domain.bg || '#dcfce7',
    description: domain.description || '',
    topics: Array.isArray(domain.topics) && domain.topics.length > 0 ? domain.topics : [''],
  }));
}

function ResearchDomainsEditor({ content, setContent }) {
  const domains = normalizeResearchDomains(content?.domains || []);

  const updateDomains = (nextDomains) => {
    setContent((prev) => ({ ...prev, domains: nextDomains }));
  };

  const updateDomain = (domainIndex, key, value) => {
    const nextDomains = domains.map((domain, index) => (
      index === domainIndex ? { ...domain, [key]: value } : domain
    ));
    updateDomains(nextDomains);
  };

  const addDomain = () => {
    updateDomains([
      ...domains,
      {
        title: '',
        heads: [''],
        color: '#2b9348',
        bg: '#dcfce7',
        description: '',
        topics: [''],
      },
    ]);
  };

  const removeDomain = (domainIndex) => {
    updateDomains(domains.filter((_, index) => index !== domainIndex));
  };

  const updateHead = (domainIndex, headIndex, value) => {
    const nextHeads = [...domains[domainIndex].heads];
    nextHeads[headIndex] = value;
    updateDomain(domainIndex, 'heads', nextHeads);
  };

  const addHead = (domainIndex) => {
    updateDomain(domainIndex, 'heads', [...domains[domainIndex].heads, '']);
  };

  const removeHead = (domainIndex, headIndex) => {
    const nextHeads = domains[domainIndex].heads.filter((_, index) => index !== headIndex);
    updateDomain(domainIndex, 'heads', nextHeads.length > 0 ? nextHeads : ['']);
  };

  const updateTopic = (domainIndex, topicIndex, value) => {
    const nextTopics = [...domains[domainIndex].topics];
    nextTopics[topicIndex] = value;
    updateDomain(domainIndex, 'topics', nextTopics);
  };

  const addTopic = (domainIndex) => {
    updateDomain(domainIndex, 'topics', [...domains[domainIndex].topics, '']);
  };

  const removeTopic = (domainIndex, topicIndex) => {
    const nextTopics = domains[domainIndex].topics.filter((_, index) => index !== topicIndex);
    updateDomain(domainIndex, 'topics', nextTopics.length > 0 ? nextTopics : ['']);
  };

  return (
    <div className="card-flat p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="label-light mb-1">Research Domains</h4>
          <p className="text-xs" style={{ color: '#94a3b8' }}>Add domains, list one or more domain heads, and manage the topic bullets shown on the public research page.</p>
        </div>
        <button type="button" onClick={addDomain} className="btn-primary text-sm">
          + Add Domain
        </button>
      </div>

      <div className="space-y-5">
        {domains.map((domain, domainIndex) => (
          <div key={`domain-${domainIndex}`} className="rounded-xl border p-4" style={{ borderColor: '#dbe4ee', background: '#fcfdfd' }}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h5 className="font-semibold" style={{ color: '#0f172a' }}>Domain {domainIndex + 1}</h5>
              <button type="button" onClick={() => removeDomain(domainIndex)} className="text-sm px-3 py-1 rounded-lg" style={{ background: '#fef2f2', color: '#b91c1c' }}>
                Remove
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label-light">Domain Title</label>
                <input className="input-light" value={domain.title} onChange={(e) => updateDomain(domainIndex, 'title', e.target.value)} placeholder="Domain title..." />
              </div>
              <div>
                <label className="label-light">Description</label>
                <textarea className="textarea-light" rows={3} value={domain.description} onChange={(e) => updateDomain(domainIndex, 'description', e.target.value)} placeholder="Describe this domain..." />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label-light">Primary Color</label>
                <input className="input-light" value={domain.color} onChange={(e) => updateDomain(domainIndex, 'color', e.target.value)} placeholder="#2b9348" />
              </div>
              <div>
                <label className="label-light">Background Color</label>
                <input className="input-light" value={domain.bg} onChange={(e) => updateDomain(domainIndex, 'bg', e.target.value)} placeholder="#dcfce7" />
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between gap-3 mb-2">
                <label className="label-light mb-0">Domain Heads</label>
                <button type="button" onClick={() => addHead(domainIndex)} className="text-sm px-3 py-1 rounded-lg" style={{ background: '#dcfce7', color: '#166534' }}>
                  + Add Head
                </button>
              </div>
              <div className="space-y-2">
                {domain.heads.map((head, headIndex) => (
                  <div key={`domain-${domainIndex}-head-${headIndex}`} className="flex gap-2">
                    <input className="input-light flex-1" value={head} onChange={(e) => updateHead(domainIndex, headIndex, e.target.value)} placeholder={`Domain head ${headIndex + 1}...`} />
                    <button type="button" onClick={() => removeHead(domainIndex, headIndex)} className="text-sm px-3 py-2 rounded-lg" style={{ background: '#f8fafc', color: '#64748b' }}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <label className="label-light mb-0">Topics</label>
                <button type="button" onClick={() => addTopic(domainIndex)} className="text-sm px-3 py-1 rounded-lg" style={{ background: '#dcfce7', color: '#166534' }}>
                  + Add Topic
                </button>
              </div>
              <div className="space-y-2">
                {domain.topics.map((topic, topicIndex) => (
                  <div key={`domain-${domainIndex}-topic-${topicIndex}`} className="flex gap-2">
                    <input className="input-light flex-1" value={topic} onChange={(e) => updateTopic(domainIndex, topicIndex, e.target.value)} placeholder={`Topic ${topicIndex + 1}...`} />
                    <button type="button" onClick={() => removeTopic(domainIndex, topicIndex)} className="text-sm px-3 py-2 rounded-lg" style={{ background: '#f8fafc', color: '#64748b' }}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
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
        const defaults = getDefaultPage(pageDef.name);
        const parsedContent = typeof page.content === 'object' ? page.content : {};
        setContent(deepMerge(defaults.content, parsedContent));
        setTitle(page.title || defaults.title || '');
        setMetaDesc(page.meta_description || defaults.meta_description || '');
      })
      .catch(() => {
        const defaults = getDefaultPage(pageDef.name);
        setContent(defaults.content);
        setTitle(defaults.title || '');
        setMetaDesc(defaults.meta_description || '');
      })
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

        {pageDef.name === 'research' && content && (
          <ResearchDomainsEditor content={content} setContent={setContent} />
        )}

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
