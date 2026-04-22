import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';

const AREAS = [
  { title: 'Fundamental Continuum Science', head: 'Dr. Mbieda Petmegni Duplex', color: '#2b9348', bg: '#dcfce7', desc: 'At the heart of CoReCe lies the investigation of continuous physical systems at their most fundamental level. Our researchers explore field theories, fluid dynamics, solid mechanics, and thermodynamics.', topics: ['Continuum Field Theory', 'Non-linear Elasticity', 'Thermodynamic Continua', 'Relativistic Fluid Dynamics', 'Quantum-Classical Interface'] },
  { title: 'Continuum Engineering', head: 'Dr. Deussom Eric', color: '#2b9348', bg: '#ddf0e8', desc: 'Our engineering division applies continuum principles to solve real-world challenges in materials science, structural analysis, biomechanics, and aerospace.', topics: ['Smart Materials Design', 'Bio-inspired Structures', 'Fluid-Structure Interaction', 'Multi-scale Mechanics', 'Topology Optimization'] },
  { title: 'Computational Continuum Methods', head: 'Dr. Djomo Thierry', color: '#2b9348', bg: '#e7f6ec', desc: 'From high-order finite element methods to machine-learning accelerated simulation, we push the boundary of what can be computed.', topics: ['High-Order FEM', 'Meshfree Methods', 'ML-Enhanced Simulation', 'Adaptive Algorithms', 'Uncertainty Quantification'] },
];

const METHODOLOGIES = [
  { title: 'Theoretical Modeling', desc: 'Rigorous mathematical frameworks for describing continuum phenomena', icon: '∫' },
  { title: 'Numerical Simulation', desc: 'State-of-the-art computational methods for solving complex systems', icon: '◊' },
  { title: 'Experimental Validation', desc: 'Controlled experiments to verify theoretical predictions', icon: '⬡' },
  { title: 'Machine Learning Integration', desc: 'AI-accelerated discovery and model optimization', icon: '⬢' },
];

const RECENT_BREAKTHROUGHS = [
  { year: 2024, title: 'Non-linear Wave Propagation in Metamaterials', desc: 'Discovered novel wave propagation mechanisms in engineered continua with potential applications in seismic shielding.', authors: 'Dr. Elena Marchetti & team' },
  { year: 2024, title: 'Multi-scale Biomechanics Framework', desc: 'Developed unified framework bridging molecular, cellular, and tissue-level mechanics in biological systems.', authors: 'Prof. Kai Nakamura & team' },
  { year: 2023, title: 'Physics-Informed Neural Networks v3.0', desc: 'Advanced PINN architecture achieving 10x faster convergence for coupled multi-physics problems.', authors: 'Dr. Sofia Reyes & team' },
  { year: 2023, title: 'Topology Optimization for Extreme Conditions', desc: 'New algorithm for designing structures optimal under simultaneous thermal, mechanical, and fluid loads.', authors: 'Research Team' },
];

const getPostPreview = (post, maxLength = 170) => {
  const rawText = post.excerpt || post.content || '';
  const cleanText = rawText
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleanText.length <= maxLength) return cleanText;
  return `${cleanText.slice(0, maxLength).trim()}...`;
};

export default function ResearchPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const categories = ['all', ...new Set(posts.map(p => p.category).filter(Boolean))];

  useEffect(() => {
    api.get('/posts?status=published').then(r => setPosts(r.data.posts || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? posts : posts.filter(p => p.category === filter);

  return (
    <PublicLayout>
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-50" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          {/* <div className="section-tag">Research</div> */}
          <h1 className="font-display font-black mb-6 gradient-text animate-fade-in-up" style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}>Research Domains</h1>
          <p className="text-lg max-w-2xl mx-auto animate-fade-in-up delay-100" style={{ color: '#475569' }}>Three interconnected pillars form the foundation of CoReCe's scientific program.</p>
        </div>
      </section>

      <section className="public-section py-16">
        <div className="max-w-7xl mx-auto px-6 space-y-6">
          {AREAS.map((area, idx) => (
            <div key={area.title} className="card-flat p-8 md:p-10" style={{ borderColor: area.color + '30' }}>
              <div className="grid md:grid-cols-5 gap-8">
                <div className="md:col-span-3">
                  <div className="inline-block text-xs font-mono tracking-widest mb-3 px-3 py-1 rounded-full" style={{ color: area.color, background: area.bg, border: `1px solid ${area.color}30` }}>
                    DOMAIN {String(idx + 1).padStart(2, '0')}
                  </div>
                  <h2 className="font-display font-bold text-2xl md:text-3xl mb-5" style={{ color: area.color }}>{area.title}</h2>
                  <div
                    className="mb-5 rounded-xl px-4 py-3"
                    style={{ background: area.bg, border: `2px solid ${area.color}45`, boxShadow: '0 12px 28px rgba(43,147,72,0.10)' }}
                  >
                    <div className="text-xs font-mono font-bold tracking-widest uppercase mb-1" style={{ color: area.color, letterSpacing: '0.16em' }}>
                      Domain Head
                    </div>
                    <div className="font-display text-lg md:text-xl font-bold leading-snug" style={{ color: '#14532d' }}>
                      {area.head}
                    </div>
                  </div>
                  <p className="leading-relaxed" style={{ color: '#475569' }}>{area.desc}</p>
                </div>
                <div className="md:col-span-2">
                  <h4 className="text-xs font-mono tracking-widest mb-4" style={{ color: '#94a3b8', letterSpacing: '0.15em' }}>RESEARCH TOPICS</h4>
                  <ul className="space-y-2">
                    {area.topics.map(t => (
                      <li key={t} className="flex items-center gap-2 text-sm" style={{ color: '#475569' }}>
                        <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0" style={{ background: area.bg, color: area.color }}>◎</span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="public-section-alt py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              {/* <div className="section-tag">Publications</div> */}
              <h2 className="font-display font-bold text-3xl" style={{ color: '#0f172a' }}>Latest Research</h2>
            </div>
            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button key={cat} onClick={() => setFilter(cat)}
                    className="text-xs font-mono px-3 py-1.5 rounded-full border transition-all capitalize"
                    style={{ background: filter === cat ? '#2b9348' : 'white', color: filter === cat ? 'white' : '#2b9348', borderColor: '#9bd6ad' }}>
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: '#45b85f', borderTopColor: 'transparent' }} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16" style={{ color: '#94a3b8' }}>
              <div className="text-4xl mb-4">◎</div><p>No publications found.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(post => (
                <article key={post.id} className="card overflow-hidden group">
                  {post.image && <div className="h-44 overflow-hidden"><img src={getImageUrl(post.image)} alt={post.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/></div>}
                  <div className="p-6">
                    <span className="text-xs font-mono tracking-widest" style={{ color: '#2b9348' }}>{post.category}</span>
                    <h3 className="font-semibold text-lg mt-2 mb-3 leading-snug" style={{ color: '#0f172a' }}>{post.title}</h3>
                    {getPostPreview(post) && <p className="text-sm leading-relaxed mb-4" style={{ color: '#64748b' }}>{getPostPreview(post)}</p>}
                    <div className="flex items-center justify-between text-xs" style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
                      <span>{new Date(post.created_at).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' })}</span>
                      <Link to={`/posts/${post.id}`} className="font-bold" style={{ color: '#2b9348', textDecoration: 'none' }}>
                        Read More
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
