import { useEffect, useState } from 'react';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api from '../utils/api';
import { deepMerge, getDefaultPage } from '../content/pageDefaults';

const PAGE_DEFS = [
  {
    name: 'home',
    label: 'Homepage',
    color: '#2b9348',
    bg: '#dcfce7',
    icon: 'H',
    description:
      'Edit the homepage hero, homepage cards, calls to action, and homepage section copy.',
    fields: [
      {
        key: 'hero.title',
        label: 'Hero Title',
        type: 'input',
        path: ['hero', 'title'],
      },
      {
        key: 'hero.subtitle',
        label: 'Hero Subtitle',
        type: 'input',
        path: ['hero', 'subtitle'],
      },
      {
        key: 'hero.description',
        label: 'Hero Description',
        type: 'textarea',
        path: ['hero', 'description'],
      },
      {
        key: 'hero.primary_cta_label',
        label: 'Primary CTA Label',
        type: 'input',
        path: ['hero', 'primary_cta_label'],
      },
      {
        key: 'hero.primary_cta_link',
        label: 'Primary CTA Link',
        type: 'input',
        path: ['hero', 'primary_cta_link'],
      },
      {
        key: 'hero.secondary_cta_label',
        label: 'Secondary CTA Label',
        type: 'input',
        path: ['hero', 'secondary_cta_label'],
      },
      {
        key: 'hero.secondary_cta_link',
        label: 'Secondary CTA Link',
        type: 'input',
        path: ['hero', 'secondary_cta_link'],
      },
      {
        key: 'domains_section.title',
        label: 'Domains Section Title',
        type: 'input',
        path: ['domains_section', 'title'],
      },
      {
        key: 'domains_section.description',
        label: 'Domains Section Description',
        type: 'textarea',
        path: ['domains_section', 'description'],
      },
      {
        key: 'services_section.title',
        label: 'Services Section Title',
        type: 'input',
        path: ['services_section', 'title'],
      },
      {
        key: 'services_section.description',
        label: 'Services Section Description',
        type: 'textarea',
        path: ['services_section', 'description'],
      },
      {
        key: 'services_section.cta_label',
        label: 'Services CTA Label',
        type: 'input',
        path: ['services_section', 'cta_label'],
      },
      {
        key: 'services_section.cta_link',
        label: 'Services CTA Link',
        type: 'input',
        path: ['services_section', 'cta_link'],
      },
      {
        key: 'news_section.title',
        label: 'News Section Title',
        type: 'input',
        path: ['news_section', 'title'],
      },
      {
        key: 'news_section.description',
        label: 'News Section Description',
        type: 'textarea',
        path: ['news_section', 'description'],
      },
      {
        key: 'news_section.cta_label',
        label: 'News CTA Label',
        type: 'input',
        path: ['news_section', 'cta_label'],
      },
      {
        key: 'news_section.cta_link',
        label: 'News CTA Link',
        type: 'input',
        path: ['news_section', 'cta_link'],
      },
      {
        key: 'cta.title',
        label: 'Bottom CTA Title',
        type: 'input',
        path: ['cta', 'title'],
      },
      {
        key: 'cta.description',
        label: 'Bottom CTA Description',
        type: 'textarea',
        path: ['cta', 'description'],
      },
      {
        key: 'cta.primary_label',
        label: 'Bottom Primary CTA Label',
        type: 'input',
        path: ['cta', 'primary_label'],
      },
      {
        key: 'cta.primary_link',
        label: 'Bottom Primary CTA Link',
        type: 'input',
        path: ['cta', 'primary_link'],
      },
      {
        key: 'cta.secondary_label',
        label: 'Bottom Secondary CTA Label',
        type: 'input',
        path: ['cta', 'secondary_label'],
      },
      {
        key: 'cta.secondary_link',
        label: 'Bottom Secondary CTA Link',
        type: 'input',
        path: ['cta', 'secondary_link'],
      },
    ],
  },
  {
    name: 'about',
    label: 'About Page',
    color: '#2b9348',
    bg: '#ddf0e8',
    icon: 'A',
    description:
      'Edit the hero, mission, vision, core values, and leadership section labels.',
    fields: [
      {
        key: 'hero.title',
        label: 'Hero Title',
        type: 'input',
        path: ['hero', 'title'],
      },
      {
        key: 'hero.description',
        label: 'Hero Description',
        type: 'textarea',
        path: ['hero', 'description'],
      },
      {
        key: 'vision',
        label: 'Vision Statement',
        type: 'textarea',
        path: ['vision'],
      },
      {
        key: 'mission',
        label: 'Mission Statement',
        type: 'textarea',
        path: ['mission'],
      },
      {
        key: 'values_section_title',
        label: 'Values Section Title',
        type: 'input',
        path: ['values_section_title'],
      },
      {
        key: 'leadership_title',
        label: 'Leadership Section Title',
        type: 'input',
        path: ['leadership_title'],
      },
    ],
  },
  {
    name: 'research',
    label: 'Research Page',
    color: '#2b9348',
    bg: '#e7f6ec',
    icon: 'R',
    description:
      'Edit research page headings and manage research domains with plain text forms.',
    fields: [
      {
        key: 'hero.title',
        label: 'Hero Title',
        type: 'input',
        path: ['hero', 'title'],
      },
      {
        key: 'hero.description',
        label: 'Hero Description',
        type: 'textarea',
        path: ['hero', 'description'],
      },
      {
        key: 'latest_research_title',
        label: 'Latest Research Title',
        type: 'input',
        path: ['latest_research_title'],
      },
    ],
  },
  {
    name: 'services',
    label: 'Services Page',
    color: '#2b9348',
    bg: '#dcfce7',
    icon: 'S',
    description:
      'Edit services page hero text, services catalog, and call to action.',
    fields: [
      {
        key: 'hero.title',
        label: 'Hero Title',
        type: 'input',
        path: ['hero', 'title'],
      },
      {
        key: 'hero.description',
        label: 'Hero Description',
        type: 'textarea',
        path: ['hero', 'description'],
      },
      {
        key: 'cta.title',
        label: 'CTA Title',
        type: 'input',
        path: ['cta', 'title'],
      },
      {
        key: 'cta.description',
        label: 'CTA Description',
        type: 'textarea',
        path: ['cta', 'description'],
      },
      {
        key: 'cta.label',
        label: 'CTA Button Label',
        type: 'input',
        path: ['cta', 'label'],
      },
      {
        key: 'cta.link',
        label: 'CTA Button Link',
        type: 'input',
        path: ['cta', 'link'],
      },
    ],
  },
  {
    name: 'contact',
    label: 'Contact Page',
    color: '#2b9348',
    bg: '#ddf0e8',
    icon: 'C',
    description:
      'Edit contact page hero, contact info cards, form text, and success message copy.',
    fields: [
      {
        key: 'hero.title',
        label: 'Hero Title',
        type: 'input',
        path: ['hero', 'title'],
      },
      {
        key: 'hero.description',
        label: 'Hero Description',
        type: 'textarea',
        path: ['hero', 'description'],
      },
      {
        key: 'info_title',
        label: 'Info Section Title',
        type: 'input',
        path: ['info_title'],
      },
      {
        key: 'info_description',
        label: 'Info Section Description',
        type: 'textarea',
        path: ['info_description'],
      },
      {
        key: 'highlight.title',
        label: 'Highlight Box Title',
        type: 'input',
        path: ['highlight', 'title'],
      },
      {
        key: 'highlight.description',
        label: 'Highlight Box Description',
        type: 'textarea',
        path: ['highlight', 'description'],
      },
      {
        key: 'form_title',
        label: 'Form Title',
        type: 'input',
        path: ['form_title'],
      },
      {
        key: 'success_title',
        label: 'Success Title',
        type: 'input',
        path: ['success_title'],
      },
      {
        key: 'success_message',
        label: 'Success Message',
        type: 'textarea',
        path: ['success_message'],
      },
      {
        key: 'resend_label',
        label: 'Send Another Label',
        type: 'input',
        path: ['resend_label'],
      },
      {
        key: 'submit_label',
        label: 'Submit Button Label',
        type: 'input',
        path: ['submit_label'],
      },
      {
        key: 'submitting_label',
        label: 'Submitting Label',
        type: 'input',
        path: ['submitting_label'],
      },
    ],
  },
  {
    name: 'researchers',
    label: 'Researchers Page',
    color: '#2b9348',
    bg: '#dcfce7',
    icon: 'U',
    description: 'Edit the public researchers page hero text and helper copy.',
    fields: [
      {
        key: 'hero.title',
        label: 'Hero Title',
        type: 'input',
        path: ['hero', 'title'],
      },
      {
        key: 'hero.description',
        label: 'Hero Description',
        type: 'textarea',
        path: ['hero', 'description'],
      },
      {
        key: 'empty_state',
        label: 'Empty State Text',
        type: 'input',
        path: ['empty_state'],
      },
      {
        key: 'error_state',
        label: 'Error State Text',
        type: 'input',
        path: ['error_state'],
      },
      {
        key: 'profile_cta',
        label: 'Profile CTA Label',
        type: 'input',
        path: ['profile_cta'],
      },
    ],
  },
  {
    name: 'site',
    label: 'Site Settings',
    color: '#2b9348',
    bg: '#e7f6ec',
    icon: 'G',
    description:
      'Edit shared site settings such as navigation labels, footer copy, and footer domain names.',
    fields: [
      {
        key: 'contact_button_label',
        label: 'Navbar Contact Button',
        type: 'input',
        path: ['contact_button_label'],
      },
      {
        key: 'footer.description',
        label: 'Footer Description',
        type: 'textarea',
        path: ['footer', 'description'],
      },
      {
        key: 'footer.signature',
        label: 'Footer Signature',
        type: 'input',
        path: ['footer', 'signature'],
      },
      {
        key: 'footer.copyright_label',
        label: 'Footer Copyright Label',
        type: 'input',
        path: ['footer', 'copyright_label'],
      },
    ],
  },
  {
    name: 'activities',
    label: 'Activities Page',
    color: '#2b9348',
    bg: '#dcfce7',
    icon: 'E',
    description:
      'Edit the Activities page hero, upcoming events introduction, and activity gallery content.',
    fields: [
      {
        key: 'hero.title',
        label: 'Hero Title',
        type: 'input',
        path: ['hero', 'title'],
      },
      {
        key: 'hero.description',
        label: 'Hero Description',
        type: 'textarea',
        path: ['hero', 'description'],
      },
      {
        key: 'hero.banner_image',
        label: 'Hero Banner Image URL',
        type: 'input',
        path: ['hero', 'banner_image'],
      },
      {
        key: 'upcoming_section.title',
        label: 'Upcoming Events Title',
        type: 'input',
        path: ['upcoming_section', 'title'],
      },
      {
        key: 'upcoming_section.description',
        label: 'Upcoming Events Description',
        type: 'textarea',
        path: ['upcoming_section', 'description'],
      },
      {
        key: 'gallery_section.title',
        label: 'Gallery Title',
        type: 'input',
        path: ['gallery_section', 'title'],
      },
      {
        key: 'gallery_section.description',
        label: 'Gallery Description',
        type: 'textarea',
        path: ['gallery_section', 'description'],
      },
      {
        key: 'gallery_section.empty_state',
        label: 'Gallery Empty State Message',
        type: 'textarea',
        path: ['gallery_section', 'empty_state'],
      },
      {
        key: 'gallery_section.cta_label',
        label: 'Event Button Label',
        type: 'input',
        path: ['gallery_section', 'cta_label'],
      },
    ],
  },
];

function getNestedValue(obj, path) {
  return path.reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ''), obj);
}

function setNestedValue(obj, path, value) {
  const clone = JSON.parse(JSON.stringify(obj));
  let ref = clone;
  for (let i = 0; i < path.length - 1; i += 1) {
    if (!ref[path[i]]) ref[path[i]] = {};
    ref = ref[path[i]];
  }
  ref[path[path.length - 1]] = value;
  return clone;
}

function SectionCard({ title, description, action, children }) {
  return (
    <div className="card-flat p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h4 className="label-light mb-1">{title}</h4>
          {description && <p className="text-xs" style={{ color: '#94a3b8' }}>{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function ActionButton({ onClick, children, tone = 'soft' }) {
  const styles = tone === 'danger'
    ? { background: '#fef2f2', color: '#b91c1c' }
    : { background: '#dcfce7', color: '#166534' };

  return (
    <button type="button" onClick={onClick} className="text-sm px-3 py-1 rounded-lg" style={styles}>
      {children}
    </button>
  );
}

function updateArrayItem(items, index, nextValue) {
  return items.map((item, itemIndex) => (itemIndex === index ? nextValue : item));
}

function normalizeTextItems(items = [], fallback = '') {
  return Array.isArray(items) && items.length > 0 ? items : [fallback];
}

const STAT_ICON_OPTIONS = [
  { value: 'projects', label: 'Projects' },
  { value: 'countries', label: 'Countries / Globe' },
  { value: 'publications', label: 'Publications / Book' },
  { value: 'researchers', label: 'Researchers / Lab' },
];

const CONTENT_ICON_OPTIONS = [
  { value: 'science', label: 'Science' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'computational', label: 'Computational' },
  { value: 'analysis', label: 'Analysis / Data' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'training', label: 'Training' },
  { value: 'collaboration', label: 'Collaboration' },
  { value: 'software', label: 'Software / Code' },
  { value: 'communication', label: 'Communication / Contact' },
  { value: 'integrity', label: 'Integrity / Ethics' },
  { value: 'insight', label: 'Insight / Knowledge' },
];

function normalizeIconValue(value = '') {
  const raw = String(value).toLowerCase();

  if (raw.includes('projects')) return 'projects';
  if (raw.includes('countries') || raw.includes('globe')) return 'countries';
  if (raw.includes('publications') || raw.includes('book')) return 'publications';
  if (raw.includes('researchers') || raw.includes('lab')) return 'researchers';
  if (raw.includes('()') || raw.includes('consult')) return 'consulting';
  if (raw.includes('[]') || raw.includes('analysis') || raw.includes('simulation') || raw.includes('data')) return 'analysis';
  if (raw.includes('<>') || raw.includes('training') || raw.includes('workshop')) return 'training';
  if (raw.includes('{}') || raw.includes('collabor') || raw.includes('partner')) return 'collaboration';
  if (raw.includes('engineer')) return 'engineering';
  if (raw.includes('comput') || raw.includes('method')) return 'computational';
  if (raw.includes('science') || raw.includes('research') || raw.includes('[r]')) return 'science';
  if (raw.includes('software') || raw.includes('code')) return 'software';
  if (raw.includes('contact') || raw.includes('message') || raw.includes('mail') || raw.includes('press') || raw.includes('[@]') || raw.includes('[p]')) return 'communication';
  if (raw.includes('ethic') || raw.includes('integrity') || raw.includes('!!')) return 'integrity';
  if (raw.includes('knowledge') || raw.includes('open') || raw.includes('rigor') || raw.includes('insight')) return 'insight';

  return value || '';
}

function IconSelect({ value, onChange, options, placeholder = 'Select an icon...' }) {
  const normalizedValue = normalizeIconValue(value);

  return (
    <select className="input-light" value={normalizedValue} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  );
}

function TextListEditor({ title, description, items, onChange, addLabel, placeholder }) {
  const normalizedItems = normalizeTextItems(items);

  return (
    <SectionCard
      title={title}
      description={description}
      action={<ActionButton onClick={() => onChange([...normalizedItems, ''])}>{addLabel}</ActionButton>}
    >
      <div className="space-y-2">
        {normalizedItems.map((item, index) => (
          <div key={`${title}-${index}`} className="flex gap-2">
            <input className="input-light flex-1" value={item} onChange={(e) => onChange(updateArrayItem(normalizedItems, index, e.target.value))} placeholder={`${placeholder} ${index + 1}...`} />
            <ActionButton tone="danger" onClick={() => onChange(normalizedItems.filter((_, itemIndex) => itemIndex !== index).length ? normalizedItems.filter((_, itemIndex) => itemIndex !== index) : [''])}>Remove</ActionButton>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function normalizeHomeStats(stats = []) {
  return stats.map((stat) => ({
    value: stat.value || stat.n || '',
    label: stat.label || stat.l || '',
    icon: normalizeIconValue(stat.icon || ''),
  }));
}

function HomeStatsEditor({ content, setContent }) {
  const stats = normalizeHomeStats(content?.stats || []);
  const updateStats = (nextStats) => setContent((prev) => ({ ...prev, stats: nextStats }));

  return (
    <SectionCard
      title="Homepage Stats"
      description="Edit the number cards shown under the homepage hero."
      action={<ActionButton onClick={() => updateStats([...stats, { value: '', label: '', icon: '' }])}>+ Add Stat</ActionButton>}
    >
      <div className="space-y-4">
        {stats.map((stat, index) => (
          <div key={`stat-${index}`} className="rounded-xl border p-4" style={{ borderColor: '#dbe4ee', background: '#fcfdfd' }}>
            <div className="flex items-center justify-between mb-3">
              <h5 className="font-semibold" style={{ color: '#0f172a' }}>Stat {index + 1}</h5>
              <ActionButton tone="danger" onClick={() => updateStats(stats.filter((_, itemIndex) => itemIndex !== index))}>Remove</ActionButton>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <input className="input-light" value={stat.value} onChange={(e) => updateStats(updateArrayItem(stats, index, { ...stat, value: e.target.value }))} placeholder="Value..." />
              <input className="input-light" value={stat.label} onChange={(e) => updateStats(updateArrayItem(stats, index, { ...stat, label: e.target.value }))} placeholder="Label..." />
              <IconSelect value={stat.icon} onChange={(nextIcon) => updateStats(updateArrayItem(stats, index, { ...stat, icon: nextIcon }))} options={STAT_ICON_OPTIONS} placeholder="Select a stat icon..." />
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function normalizeSimpleCards(items = [], template = {}) {
  return items.map((item) => ({ ...template, ...item }));
}

function HomeDomainsEditor({ content, setContent }) {
  const domains = normalizeSimpleCards(content?.domains || [], { title: '', description: '', color: '#2b9348', bg: '#e7f6ec', icon: '' }).map((domain) => ({ ...domain, icon: normalizeIconValue(domain.icon) }));
  const updateDomains = (nextDomains) => setContent((prev) => ({ ...prev, domains: nextDomains }));

  return (
    <SectionCard
      title="Homepage Domains"
      description="Manage the domain cards shown on the homepage."
      action={<ActionButton onClick={() => updateDomains([...domains, { title: '', description: '', color: '#2b9348', bg: '#e7f6ec', icon: '' }])}>+ Add Domain</ActionButton>}
    >
      <div className="space-y-4">
        {domains.map((domain, index) => (
          <div key={`home-domain-${index}`} className="rounded-xl border p-4" style={{ borderColor: '#dbe4ee', background: '#fcfdfd' }}>
            <div className="flex items-center justify-between mb-3">
              <h5 className="font-semibold" style={{ color: '#0f172a' }}>Domain {index + 1}</h5>
              <ActionButton tone="danger" onClick={() => updateDomains(domains.filter((_, itemIndex) => itemIndex !== index))}>Remove</ActionButton>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 mb-3">
              <input className="input-light" value={domain.title} onChange={(e) => updateDomains(updateArrayItem(domains, index, { ...domain, title: e.target.value }))} placeholder="Domain title..." />
              <IconSelect value={domain.icon} onChange={(nextIcon) => updateDomains(updateArrayItem(domains, index, { ...domain, icon: nextIcon }))} options={CONTENT_ICON_OPTIONS} />
              <input className="input-light" value={domain.color} onChange={(e) => updateDomains(updateArrayItem(domains, index, { ...domain, color: e.target.value }))} placeholder="Primary color..." />
              <input className="input-light" value={domain.bg} onChange={(e) => updateDomains(updateArrayItem(domains, index, { ...domain, bg: e.target.value }))} placeholder="Background color..." />
            </div>
            <textarea className="textarea-light" rows={3} value={domain.description} onChange={(e) => updateDomains(updateArrayItem(domains, index, { ...domain, description: e.target.value }))} placeholder="Domain description..." />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function HomeServicesEditor({ content, setContent }) {
  const services = normalizeSimpleCards(content?.services || [], { title: '', description: '', icon: '', color: '#2b9348' }).map((service) => ({ ...service, icon: normalizeIconValue(service.icon) }));
  const updateServices = (nextServices) => setContent((prev) => ({ ...prev, services: nextServices }));

  return (
    <SectionCard
      title="Homepage Services"
      description="Manage the service preview cards on the homepage."
      action={<ActionButton onClick={() => updateServices([...services, { title: '', description: '', icon: '', color: '#2b9348' }])}>+ Add Service</ActionButton>}
    >
      <div className="space-y-4">
        {services.map((service, index) => (
          <div key={`home-service-${index}`} className="rounded-xl border p-4" style={{ borderColor: '#dbe4ee', background: '#fcfdfd' }}>
            <div className="flex items-center justify-between mb-3">
              <h5 className="font-semibold" style={{ color: '#0f172a' }}>Service {index + 1}</h5>
              <ActionButton tone="danger" onClick={() => updateServices(services.filter((_, itemIndex) => itemIndex !== index))}>Remove</ActionButton>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 mb-3">
              <input className="input-light" value={service.title} onChange={(e) => updateServices(updateArrayItem(services, index, { ...service, title: e.target.value }))} placeholder="Service title..." />
              <IconSelect value={service.icon} onChange={(nextIcon) => updateServices(updateArrayItem(services, index, { ...service, icon: nextIcon }))} options={CONTENT_ICON_OPTIONS} />
              <input className="input-light" value={service.color} onChange={(e) => updateServices(updateArrayItem(services, index, { ...service, color: e.target.value }))} placeholder="Primary color..." />
            </div>
            <textarea className="textarea-light" rows={3} value={service.description} onChange={(e) => updateServices(updateArrayItem(services, index, { ...service, description: e.target.value }))} placeholder="Service description..." />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function AboutValuesEditor({ content, setContent }) {
  const values = normalizeSimpleCards(content?.values || [], { title: '', description: '', color: '#2b9348', bg: '#dcfce7', icon: '' }).map((value) => ({ ...value, icon: normalizeIconValue(value.icon) }));
  const updateValues = (nextValues) => setContent((prev) => ({ ...prev, values: nextValues }));

  return (
    <SectionCard
      title="Core Values"
      description="Manage the values cards shown on the About page."
      action={<ActionButton onClick={() => updateValues([...values, { title: '', description: '', color: '#2b9348', bg: '#dcfce7', icon: '' }])}>+ Add Value</ActionButton>}
    >
      <div className="space-y-4">
        {values.map((value, index) => (
          <div key={`value-${index}`} className="rounded-xl border p-4" style={{ borderColor: '#dbe4ee', background: '#fcfdfd' }}>
            <div className="flex items-center justify-between mb-3">
              <h5 className="font-semibold" style={{ color: '#0f172a' }}>Value {index + 1}</h5>
              <ActionButton tone="danger" onClick={() => updateValues(values.filter((_, itemIndex) => itemIndex !== index))}>Remove</ActionButton>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 mb-3">
              <input className="input-light" value={value.title} onChange={(e) => updateValues(updateArrayItem(values, index, { ...value, title: e.target.value }))} placeholder="Value title..." />
              <IconSelect value={value.icon} onChange={(nextIcon) => updateValues(updateArrayItem(values, index, { ...value, icon: nextIcon }))} options={CONTENT_ICON_OPTIONS} />
              <input className="input-light" value={value.color} onChange={(e) => updateValues(updateArrayItem(values, index, { ...value, color: e.target.value }))} placeholder="Primary color..." />
              <input className="input-light" value={value.bg} onChange={(e) => updateValues(updateArrayItem(values, index, { ...value, bg: e.target.value }))} placeholder="Background color..." />
            </div>
            <textarea className="textarea-light" rows={3} value={value.description} onChange={(e) => updateValues(updateArrayItem(values, index, { ...value, description: e.target.value }))} placeholder="Value description..." />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function normalizeResearchDomains(domains = []) {
  return domains.map((domain) => ({
    title: domain.title || '',
    heads: Array.isArray(domain.heads) && domain.heads.length > 0 ? domain.heads : (domain.head ? [domain.head] : ['']),
    color: domain.color || '#2b9348',
    bg: domain.bg || '#dcfce7',
    description: domain.description || '',
    topics: Array.isArray(domain.topics) && domain.topics.length > 0
      ? domain.topics.map((topic) => (
          typeof topic === 'string'
            ? { label: topic, icon: '' }
            : { label: topic.label || topic.title || '', icon: normalizeIconValue(topic.icon || '') }
        ))
      : [{ label: '', icon: '' }],
  }));
}

function ResearchDomainsEditor({ content, setContent }) {
  const domains = normalizeResearchDomains(content?.domains || []);
  const updateDomains = (nextDomains) => setContent((prev) => ({ ...prev, domains: nextDomains }));
  const updateDomain = (domainIndex, key, value) => updateDomains(updateArrayItem(domains, domainIndex, { ...domains[domainIndex], [key]: value }));

  return (
    <SectionCard
      title="Research Domains"
      description="Add domains, list one or more domain heads, and manage the topic bullets shown on the public research page."
      action={<ActionButton onClick={() => updateDomains([...domains, { title: '', heads: [''], color: '#2b9348', bg: '#dcfce7', description: '', topics: [{ label: '', icon: '' }] }])}>+ Add Domain</ActionButton>}
    >
      <div className="space-y-5">
        {domains.map((domain, domainIndex) => (
          <div key={`domain-${domainIndex}`} className="rounded-xl border p-4" style={{ borderColor: '#dbe4ee', background: '#fcfdfd' }}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h5 className="font-semibold" style={{ color: '#0f172a' }}>Domain {domainIndex + 1}</h5>
              <ActionButton tone="danger" onClick={() => updateDomains(domains.filter((_, index) => index !== domainIndex))}>Remove</ActionButton>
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
                <ActionButton onClick={() => updateDomain(domainIndex, 'heads', [...domain.heads, ''])}>+ Add Head</ActionButton>
              </div>
              <div className="space-y-2">
                {domain.heads.map((head, headIndex) => (
                  <div key={`domain-${domainIndex}-head-${headIndex}`} className="flex gap-2">
                    <input className="input-light flex-1" value={head} onChange={(e) => updateDomain(domainIndex, 'heads', updateArrayItem(domain.heads, headIndex, e.target.value))} placeholder={`Domain head ${headIndex + 1}...`} />
                    <ActionButton tone="danger" onClick={() => updateDomain(domainIndex, 'heads', domain.heads.filter((_, index) => index !== headIndex).length ? domain.heads.filter((_, index) => index !== headIndex) : [''])}>Remove</ActionButton>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <label className="label-light mb-0">Topics</label>
                <ActionButton onClick={() => updateDomain(domainIndex, 'topics', [...domain.topics, { label: '', icon: '' }])}>+ Add Topic</ActionButton>
              </div>
              <div className="space-y-2">
                {domain.topics.map((topic, topicIndex) => (
                  <div key={`domain-${domainIndex}-topic-${topicIndex}`} className="grid sm:grid-cols-[minmax(0,1fr)_220px_auto] gap-2 items-center">
                    <input
                      className="input-light"
                      value={topic.label}
                      onChange={(e) => updateDomain(domainIndex, 'topics', updateArrayItem(domain.topics, topicIndex, { ...topic, label: e.target.value }))}
                      placeholder={`Topic ${topicIndex + 1}...`}
                    />
                    <IconSelect
                      value={topic.icon}
                      onChange={(nextIcon) => updateDomain(domainIndex, 'topics', updateArrayItem(domain.topics, topicIndex, { ...topic, icon: nextIcon }))}
                      options={CONTENT_ICON_OPTIONS}
                      placeholder="Default icon"
                    />
                    <ActionButton
                      tone="danger"
                      onClick={() => updateDomain(domainIndex, 'topics', domain.topics.filter((_, index) => index !== topicIndex).length ? domain.topics.filter((_, index) => index !== topicIndex) : [{ label: '', icon: '' }])}
                    >
                      Remove
                    </ActionButton>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function normalizeServicesCatalog(services = []) {
  return services.map((service) => ({
    icon: normalizeIconValue(service.icon || ''),
    title: service.title || '',
    color: service.color || '#2b9348',
    bg: service.bg || '#dcfce7',
    short: service.short || '',
    coordinator: service.coordinator || '',
    description: service.description || service.desc || '',
    features: Array.isArray(service.features) && service.features.length > 0 ? service.features : [''],
    process: Array.isArray(service.process) && service.process.length > 0
      ? service.process.map((step) => ({
          step: step.step || '',
          title: step.title || '',
          description: step.description || step.desc || '',
        }))
      : [{ step: '', title: '', description: '' }],
  }));
}

function ServicesCatalogEditor({ content, setContent }) {
  const services = normalizeServicesCatalog(content?.services || []);
  const updateServices = (nextServices) => setContent((prev) => ({ ...prev, services: nextServices }));
  const updateService = (serviceIndex, key, value) => updateServices(updateArrayItem(services, serviceIndex, { ...services[serviceIndex], [key]: value }));

  return (
    <SectionCard
      title="Services Catalog"
      description="Manage the full services list shown on the Services page."
      action={<ActionButton onClick={() => updateServices([...services, { icon: '', title: '', color: '#2b9348', bg: '#dcfce7', short: '', coordinator: '', description: '', features: [''], process: [{ step: '', title: '', description: '' }] }])}>+ Add Service</ActionButton>}
    >
      <div className="space-y-5">
        {services.map((service, serviceIndex) => (
          <div key={`catalog-service-${serviceIndex}`} className="rounded-xl border p-4" style={{ borderColor: '#dbe4ee', background: '#fcfdfd' }}>
            <div className="flex items-center justify-between mb-4">
              <h5 className="font-semibold" style={{ color: '#0f172a' }}>Service {serviceIndex + 1}</h5>
              <ActionButton tone="danger" onClick={() => updateServices(services.filter((_, itemIndex) => itemIndex !== serviceIndex))}>Remove</ActionButton>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 mb-3">
              <input className="input-light" value={service.title} onChange={(e) => updateService(serviceIndex, 'title', e.target.value)} placeholder="Title..." />
              <input className="input-light" value={service.short} onChange={(e) => updateService(serviceIndex, 'short', e.target.value)} placeholder="Short summary..." />
              <input className="input-light" value={service.coordinator} onChange={(e) => updateService(serviceIndex, 'coordinator', e.target.value)} placeholder="Coordinator..." />
              <IconSelect value={service.icon} onChange={(nextIcon) => updateService(serviceIndex, 'icon', nextIcon)} options={CONTENT_ICON_OPTIONS} />
              <input className="input-light" value={service.color} onChange={(e) => updateService(serviceIndex, 'color', e.target.value)} placeholder="Primary color..." />
              <input className="input-light" value={service.bg} onChange={(e) => updateService(serviceIndex, 'bg', e.target.value)} placeholder="Background color..." />
            </div>
            <textarea className="textarea-light mb-4" rows={3} value={service.description} onChange={(e) => updateService(serviceIndex, 'description', e.target.value)} placeholder="Description..." />

            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="label-light mb-0">Features</label>
                <ActionButton onClick={() => updateService(serviceIndex, 'features', [...service.features, ''])}>+ Add Feature</ActionButton>
              </div>
              <div className="space-y-2">
                {service.features.map((feature, featureIndex) => (
                  <div key={`feature-${serviceIndex}-${featureIndex}`} className="flex gap-2">
                    <input className="input-light flex-1" value={feature} onChange={(e) => updateService(serviceIndex, 'features', updateArrayItem(service.features, featureIndex, e.target.value))} placeholder={`Feature ${featureIndex + 1}...`} />
                    <ActionButton tone="danger" onClick={() => updateService(serviceIndex, 'features', service.features.filter((_, itemIndex) => itemIndex !== featureIndex).length ? service.features.filter((_, itemIndex) => itemIndex !== featureIndex) : [''])}>Remove</ActionButton>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="label-light mb-0">Process Steps</label>
                <ActionButton onClick={() => updateService(serviceIndex, 'process', [...service.process, { step: '', title: '', description: '' }])}>+ Add Step</ActionButton>
              </div>
              <div className="space-y-3">
                {service.process.map((step, stepIndex) => (
                  <div key={`step-${serviceIndex}-${stepIndex}`} className="rounded-lg border p-3" style={{ borderColor: '#e2e8f0' }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold" style={{ color: '#0f172a' }}>Step {stepIndex + 1}</span>
                      <ActionButton tone="danger" onClick={() => updateService(serviceIndex, 'process', service.process.filter((_, itemIndex) => itemIndex !== stepIndex).length ? service.process.filter((_, itemIndex) => itemIndex !== stepIndex) : [{ step: '', title: '', description: '' }])}>Remove</ActionButton>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2 mb-2">
                      <input className="input-light" value={step.step} onChange={(e) => updateService(serviceIndex, 'process', updateArrayItem(service.process, stepIndex, { ...step, step: e.target.value }))} placeholder="01" />
                      <input className="input-light" value={step.title} onChange={(e) => updateService(serviceIndex, 'process', updateArrayItem(service.process, stepIndex, { ...step, title: e.target.value }))} placeholder="Step title..." />
                    </div>
                    <textarea className="textarea-light" rows={3} value={step.description} onChange={(e) => updateService(serviceIndex, 'process', updateArrayItem(service.process, stepIndex, { ...step, description: e.target.value }))} placeholder="Step description..." />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function ContactItemsEditor({ content, setContent }) {
  const items = normalizeSimpleCards(content?.contact_items || [], { label: '', value: '', color: '#2b9348', bg: '#dcfce7', icon: '' }).map((item) => ({ ...item, icon: normalizeIconValue(item.icon) }));
  const updateItems = (nextItems) => setContent((prev) => ({ ...prev, contact_items: nextItems }));

  return (
    <SectionCard
      title="Contact Information Cards"
      description="Manage the contact info cards on the Contact page."
      action={<ActionButton onClick={() => updateItems([...items, { label: '', value: '', color: '#2b9348', bg: '#dcfce7', icon: '' }])}>+ Add Contact Item</ActionButton>}
    >
      <div className="space-y-4">
        {items.map((item, index) => (
          <div key={`contact-item-${index}`} className="rounded-xl border p-4" style={{ borderColor: '#dbe4ee', background: '#fcfdfd' }}>
            <div className="flex items-center justify-between mb-3">
              <h5 className="font-semibold" style={{ color: '#0f172a' }}>Item {index + 1}</h5>
              <ActionButton tone="danger" onClick={() => updateItems(items.filter((_, itemIndex) => itemIndex !== index))}>Remove</ActionButton>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input className="input-light" value={item.label} onChange={(e) => updateItems(updateArrayItem(items, index, { ...item, label: e.target.value }))} placeholder="Label..." />
              <input className="input-light" value={item.value} onChange={(e) => updateItems(updateArrayItem(items, index, { ...item, value: e.target.value }))} placeholder="Value..." />
              <IconSelect value={item.icon} onChange={(nextIcon) => updateItems(updateArrayItem(items, index, { ...item, icon: nextIcon }))} options={CONTENT_ICON_OPTIONS} />
              <input className="input-light" value={item.color} onChange={(e) => updateItems(updateArrayItem(items, index, { ...item, color: e.target.value }))} placeholder="Primary color..." />
              <input className="input-light sm:col-span-2" value={item.bg} onChange={(e) => updateItems(updateArrayItem(items, index, { ...item, bg: e.target.value }))} placeholder="Background color..." />
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function SiteSettingsEditor({ content, setContent }) {
  const navigation = normalizeSimpleCards(content?.navigation || [], { label: '', to: '' });
  const footerDomains = normalizeTextItems(content?.footer?.domains || [], '');
  const updateNavigation = (nextNavigation) => setContent((prev) => ({ ...prev, navigation: nextNavigation }));
  const updateFooterDomains = (nextDomains) => setContent((prev) => ({ ...prev, footer: { ...prev.footer, domains: nextDomains } }));

  return (
    <>
      <SectionCard
        title="Navigation Links"
        description="Manage the public site navigation items."
        action={<ActionButton onClick={() => updateNavigation([...navigation, { label: '', to: '' }])}>+ Add Link</ActionButton>}
      >
        <div className="space-y-3">
          {navigation.map((item, index) => (
            <div key={`nav-item-${index}`} className="rounded-xl border p-4" style={{ borderColor: '#dbe4ee', background: '#fcfdfd' }}>
              <div className="flex items-center justify-between mb-3">
                <h5 className="font-semibold" style={{ color: '#0f172a' }}>Link {index + 1}</h5>
                <ActionButton tone="danger" onClick={() => updateNavigation(navigation.filter((_, itemIndex) => itemIndex !== index))}>Remove</ActionButton>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input className="input-light" value={item.label} onChange={(e) => updateNavigation(updateArrayItem(navigation, index, { ...item, label: e.target.value }))} placeholder="Label..." />
                <input className="input-light" value={item.to} onChange={(e) => updateNavigation(updateArrayItem(navigation, index, { ...item, to: e.target.value }))} placeholder="/path" />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <TextListEditor
        title="Footer Domains"
        description="Manage the domain names shown in the footer."
        items={footerDomains}
        onChange={updateFooterDomains}
        addLabel="+ Add Footer Domain"
        placeholder="Footer domain"
      />
    </>
  );
}

function PageEditor({ pageDef }) {
  const { toasts, success, error } = useToast();
  const [content, setContent] = useState(null);
  const [title, setTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);

  useEffect(() => {
    api.get(`/pages/${pageDef.name}`)
      .then((response) => {
        const page = response.data.page;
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
    } catch {
      error('Failed to save page.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: pageDef.color, borderTopColor: 'transparent' }} />
      </div>
    );
  }

  return (
    <>
      <Toast toasts={toasts} />
      <div className="space-y-5 max-w-4xl">
        <SectionCard title="SEO / Meta">
          <div className="space-y-4">
            <div>
              <label className="label-light">Page Title</label>
              <input
                className="input-light"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Page title..."
              />
            </div>
            <div>
              <label className="label-light">Meta Description</label>
              <input
                className="input-light"
                value={metaDesc}
                onChange={(e) => setMetaDesc(e.target.value)}
                placeholder="Short description for search engines..."
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Page Content"
          description="These are the main text fields for this page."
        >
          <div className="space-y-4">
            {pageDef.fields.map((field) => (
              <div key={field.key}>
                <label className="label-light">{field.label}</label>
                {field.type === 'textarea' ? (
                  <textarea
                    className="textarea-light"
                    rows={4}
                    value={content ? getNestedValue(content, field.path) : ''}
                    onChange={(e) =>
                      setContent((prev) =>
                        setNestedValue(prev, field.path, e.target.value),
                      )
                    }
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                  />
                ) : (
                  <input
                    className="input-light"
                    value={content ? getNestedValue(content, field.path) : ''}
                    onChange={(e) =>
                      setContent((prev) =>
                        setNestedValue(prev, field.path, e.target.value),
                      )
                    }
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                  />
                )}
              </div>
            ))}
          </div>
        </SectionCard>

        {pageDef.name === 'home' && content && (
          <>
            <HomeStatsEditor content={content} setContent={setContent} />
            <HomeDomainsEditor content={content} setContent={setContent} />
            <HomeServicesEditor content={content} setContent={setContent} />
          </>
        )}

        {pageDef.name === 'about' && content && (
          <AboutValuesEditor content={content} setContent={setContent} />
        )}

        {pageDef.name === 'research' && content && (
          <ResearchDomainsEditor content={content} setContent={setContent} />
        )}

        {pageDef.name === 'services' && content && (
          <ServicesCatalogEditor content={content} setContent={setContent} />
        )}

        {pageDef.name === 'contact' && content && (
          <ContactItemsEditor content={content} setContent={setContent} />
        )}

        {pageDef.name === 'site' && content && (
          <SiteSettingsEditor content={content} setContent={setContent} />
        )}

        <div className="card-flat p-5" style={{ background: '#f8fafc' }}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="label-light mb-1">Advanced: Raw JSON</h4>
              <p className="text-xs" style={{ color: '#94a3b8' }}>
                Optional for advanced edits. You can keep this hidden and manage
                content using the plain text form sections above.
              </p>
            </div>
            <ActionButton onClick={() => setShowRawJson((prev) => !prev)}>
              {showRawJson ? 'Hide JSON' : 'Show JSON'}
            </ActionButton>
          </div>

          {showRawJson && (
            <div className="mt-4">
              <textarea
                className="textarea-light"
                rows={12}
                style={{ fontFamily: 'JetBrains Mono', fontSize: '0.8rem' }}
                value={JSON.stringify(content, null, 2)}
                onChange={(e) => {
                  try {
                    setContent(JSON.parse(e.target.value));
                  } catch {
                    // Keep the current content until valid JSON is entered.
                  }
                }}
              />
            </div>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary"
          style={{ opacity: saving ? 0.7 : 1 }}
        >
          {saving ? 'Saving...' : `Save ${pageDef.label}`}
        </button>
      </div>
    </>
  );
}

export default function PagesEditorPage() {
  const [activeTab, setActiveTab] = useState('home');
  const activePage = PAGE_DEFS.find((page) => page.name === activeTab);

  return (
    <DashboardLayout>
      <div className="mb-6 sm:mb-8">
        <h1 className="font-display font-bold text-xl sm:text-2xl" style={{ color: '#0f172a' }}>Pages Editor</h1>
        <p className="text-xs sm:text-sm mt-1" style={{ color: '#94a3b8' }}>Edit content for public-facing pages of the CoReCe website using plain text forms, with JSON available as an optional advanced view.</p>
      </div>

      <div className="flex gap-2 mb-6 sm:mb-8 overflow-x-auto pb-2">
        {PAGE_DEFS.map((page) => (
          <button
            key={page.name}
            onClick={() => setActiveTab(page.name)}
            className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl border font-semibold text-xs sm:text-sm transition-all flex-shrink-0"
            style={{
              background: activeTab === page.name ? page.bg : 'white',
              border: `1.5px solid ${activeTab === page.name ? `${page.color}50` : '#e2e8f0'}`,
              color: activeTab === page.name ? page.color : '#64748b',
              cursor: 'pointer',
            }}
          >
            <span className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold" style={{ background: activeTab === page.name ? page.color : '#f1f5f9', color: activeTab === page.name ? 'white' : '#94a3b8' }}>{page.icon}</span>
            {page.label}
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
