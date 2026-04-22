import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';
import heroLabImage from '../assets/labbg.png';

const DOMAINS = [
  { title: 'Fundamental Continuum Science', desc: 'Exploring the mathematical foundations that govern continuous systems across all scales of reality.', color: '#2b9348', bg: '#e7f6ec', icon: '⬡' },
  { title: 'Continuum Engineering', desc: 'Applying continuum principles to engineer novel solutions for complex real-world challenges.', color: '#2b9348', bg: '#e7f6ec', icon: '◈' },
  { title: 'Computational Methods', desc: 'Developing cutting-edge numerical and computational techniques for modeling continuum phenomena.', color: '#2b9348', bg: '#e7f6ec', icon: '◎' },
];

const SERVICES = [
  { title: 'Research Consulting', desc: 'Expert guidance on continuum mechanics, fluid dynamics, and materials science.', icon: '◎', color: '#2b9348' },
  { title: 'Data Analysis', desc: 'Advanced computational analysis of complex continuous systems.', icon: '⬡', color: '#2b9348' },
  { title: 'Technical Training', desc: 'Specialized workshops on continuum theory and applications.', icon: '◈', color: '#2b9348' },
  { title: 'Collaborative Research', desc: 'Joint research partnerships with academic and industry leaders.', icon: '⬢', color: '#2b9348' },
];

const STATS = [
  { n: '30+', l: 'Active Projects', icon: 'projects' },
  { n: '12', l: 'Countries', icon: 'countries' },
  { n: '180+', l: 'Publications', icon: 'publications' },
  { n: '12', l: 'Researchers', icon: 'researchers' },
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

const StatIcon = ({ type }) => {
  const commonProps = {
    width: '28',
    height: '28',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  const icons = {
    projects: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M4 7h16" />
        <path d="M4 17h16" />
        <path d="M7 4v16" />
        <path d="M17 4v16" />
        <rect x="3" y="5" width="18" height="14" rx="2" />
      </svg>
    ),
    countries: (
      <svg {...commonProps} aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3a14 14 0 0 1 0 18" />
        <path d="M12 3a14 14 0 0 0 0 18" />
      </svg>
    ),
    publications: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" />
        <path d="M8 8h7" />
        <path d="M8 12h7" />
        <path d="M8 16h5" />
      </svg>
    ),
    researchers: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M10 21h4" />
        <path d="M12 17v4" />
        <path d="M7 4h10" />
        <path d="M9 4v5.5a3 3 0 0 1-.58 1.78L5 16.5A1 1 0 0 0 5.84 18h12.32A1 1 0 0 0 19 16.5l-3.42-5.22A3 3 0 0 1 15 9.5V4" />
      </svg>
    ),
  };

  return icons[type] || null;
};

export default function HomePage() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api.get('/posts?limit=3&status=published').then(r => setPosts(r.data.posts || [])).catch(() => {});
  }, []);

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="hero-section home-hero relative flex items-center overflow-hidden">
        <div className="dot-bg absolute inset-0" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-10 md:pt-24 md:pb-12 w-full">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left: Content */}
            <div className="max-w-2xl">
              <h1 className="mb-6 leading-tight opacity-0 animate-fade-in-up delay-100"
                style={{ fontSize: 'clamp(2.35rem,4.7vw,4rem)', color: 'white', lineHeight: 1.06, fontFamily: 'Poppins', fontWeight: 800, letterSpacing: '-0.02em', textShadow: '0 12px 32px rgba(0,0,0,0.16)' }}>
                The Architecture of Unbroken Reality
              </h1>
              <p className="text-lg leading-relaxed mb-8 opacity-0 animate-fade-in-up delay-200"
                style={{ color: '#475569', fontWeight: 400 }}>
                CoReCe is a pioneering scientific institution dedicated to exploring the fundamental nature of continuous reality. We bridge theoretical frameworks with experimental methodologies to advance humanity's understanding of the universe at every scale.
              </p>
              <div className="flex flex-wrap gap-4 opacity-0 animate-fade-in-up delay-300">
                <Link to="/research" className="btn-primary">Explore Research →</Link>
                <Link to="/about" className="btn-outline">About CoReCe</Link>
              </div>
            </div>

            {/* Right: Image */}
            <div className="opacity-0 animate-fade-in-up delay-200">
              <div className="relative h-60 md:h-72 rounded-2xl overflow-hidden shadow-2xl border-2" style={{ borderColor: 'rgba(255,255,255,0.45)' }}>
                <img 
                  src={heroLabImage} 
                  alt="CoReCe Research Laboratory" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextElementSibling.style.display = 'flex';
                  }}
                />
                <div className="absolute inset-0" 
                  style={{ background: 'linear-gradient(135deg, #dcfce7 0%, #ddf0e8 100%)', display: 'none', alignItems: 'center', justifyContent: 'center' }}>
                  <div className="text-center">
                    <div className="text-6xl mb-4" style={{ color: '#2b9348' }}>◎</div>
                    <p className="text-xl font-semibold" style={{ color: '#14532d' }}>Research Lab Imagery</p>
                    <p className="text-sm mt-2" style={{ color: '#64748b' }}>Add your lab image at: src/assets/hero-lab-image.jpg</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards - Below Content */}
          <div className="mt-10 flex flex-wrap gap-5 opacity-0 animate-fade-in-up delay-500">
            {STATS.map((s, idx) => (
              <div key={idx} className="stat-box flex-1 min-w-[200px]">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: '#e7f6ec', color: '#2b9348' }}>
                  <StatIcon type={s.icon} />
                </div>
                <div className="stat-number">{s.n}</div>
                <div className="stat-label">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Research Domains */}
      <section className="public-section py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 style={{ color: '#0f172a', fontFamily: 'Poppins', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 800, letterSpacing: '-0.04em' }}>Fields of Investigation</h2>
            <p style={{ color: '#64748b', fontSize: '1.05rem', marginTop: '1rem' }}>Pioneering research across multiple domains of continuum science</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {DOMAINS.map((d) => (
              <div key={d.title} className="card-premium p-8">
                <div className="w-16 h-16 rounded-xl mb-6 flex items-center justify-center text-3xl transition-transform duration-300 hover:scale-110"
                  style={{ background: d.bg, color: d.color }}>{d.icon}</div>
                <h3 style={{ color: '#0f172a', fontSize: '1.4rem', fontWeight: 700, marginBottom: '1rem', fontFamily: 'Poppins' }}>{d.title}</h3>
                <p className="text-base leading-relaxed mb-6" style={{ color: '#64748b' }}>{d.desc}</p>
                <Link to="/research" style={{ color: d.color, fontSize: '0.95rem', fontWeight: 600, textDecoration: 'none', transition: 'all 0.3s' }} 
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateX(4px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}>
                  Learn more →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="public-section-alt py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <h2 style={{ color: '#0f172a', fontFamily: 'Poppins', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 800, letterSpacing: '-0.04em' }}>Our Services</h2>
              <p style={{ color: '#64748b', fontSize: '1.05rem', marginTop: '0.5rem' }}>Comprehensive solutions for scientific challenges</p>
            </div>
            <Link to="/services" className="btn-outline text-sm">View All Services →</Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES.map(s => (
              <div key={s.title} className="card-premium p-7 border-l-4" style={{ borderLeftColor: s.color }}>
                <div className="text-3xl mb-5" style={{ color: s.color }}>{s.icon}</div>
                <h3 style={{ color: '#0f172a', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', fontFamily: 'Poppins' }}>{s.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#64748b' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Posts */}
      {posts.length > 0 && (
        <section className="public-section py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <h2 style={{ color: '#0f172a', fontFamily: 'Poppins', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 800, letterSpacing: '-0.04em' }}>Research News</h2>
                <p style={{ color: '#64748b', fontSize: '1.05rem', marginTop: '0.5rem' }}>Latest discoveries and publications</p>
              </div>
              <Link to="/research" className="btn-outline text-sm">All Publications →</Link>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {posts.map(post => (
                <article key={post.id} className="card-premium overflow-hidden group h-full flex flex-col">
                  {post.image && (
                    <div className="h-56 overflow-hidden bg-gradient-to-br from-green-50 to-green-50">
                      <img src={getImageUrl(post.image)} alt={post.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"/>
                    </div>
                  )}
                  <div className="p-7 flex flex-col flex-1">
                    <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#2b9348' }}>{post.category}</span>
                    <h3 className="font-semibold text-lg mt-3 mb-4 leading-snug" style={{ color: '#0f172a', fontFamily: 'Poppins' }}>{post.title}</h3>
                    {getPostPreview(post) && <p className="text-sm leading-relaxed mb-auto" style={{ color: '#64748b' }}>{getPostPreview(post)}</p>}
                    <div className="flex items-center justify-between gap-3 text-xs mt-5" style={{ color: '#94a3b8', fontFamily: 'Inter' }}>
                      <span>{new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      <Link to={`/posts/${post.id}`} className="font-bold" style={{ color: '#2b9348', textDecoration: 'none' }}>
                        Read More
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="public-section-cta py-20">
        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <h2 style={{ color: '#0f172a', fontFamily: 'Poppins', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '1.5rem' }}>Ready to Collaborate?</h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto" style={{ color: '#475569', lineHeight: 1.8 }}>
            Join us at the frontier of continuum science. Whether you're a researcher, engineer, or institution — let's advance knowledge together.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/contact" className="btn-primary">Start a Conversation</Link>
            <Link to="/research" className="btn-outline">View Our Research</Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
