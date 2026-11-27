import { useEffect, useState } from 'react';
import {  motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import ContentIcon from '../components/ContentIcon';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';
import heroLabImage from '../assets/im1.png';
import usePageContent from '../hooks/usePageContent';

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
  const shouldReduceMotion = useReducedMotion();

  const [posts, setPosts] = useState([]);
  const { content } = usePageContent('home');

  useEffect(() => {
    api
      .get('/posts?limit=3&status=published')
      .then((r) => setPosts(r.data.posts || []))
      .catch(() => {});
  }, []);

  const hero = content.hero || {};
  const stats = Array.isArray(content.stats) ? content.stats : [];
  const domains = Array.isArray(content.domains) ? content.domains : [];
  const services = Array.isArray(content.services) ? content.services : [];

  const domainsSection = content.domains_section || {};
  const servicesSection = content.services_section || {};
  const newsSection = content.news_section || {};
  const cta = content.cta || {};

  // Common scroll animation settings
  const scrollViewport = {
    once: false,
    amount: 0.15,
  };

  const getScrollAnimation = (delay = 0, y = 30) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y },
    whileInView: shouldReduceMotion ? undefined : { opacity: 1, y: 0 },
    viewport: scrollViewport,
    transition: {
      duration: 0.7,
      delay: shouldReduceMotion ? 0 : delay,
      ease: 'easeOut',
    },
  });

  return (
    <PublicLayout>
      {/* HERO SECTION */}
      <section className="hero-section home-hero relative flex items-center overflow-hidden">
        <div className="dot-bg absolute inset-0" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-10 md:pt-24 md:pb-12 w-full">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="max-w-2xl">
              {hero.subtitle && (
                <p
                  className="mb-4 text-sm font-mono tracking-[0.2em] uppercase opacity-0 animate-fade-in-up delay-100"
                  style={{ color: '#dcfce7' }}
                >
                  {hero.subtitle}
                </p>
              )}

              <h1
                className="mb-6 leading-tight opacity-0 animate-fade-in-up delay-100"
                style={{
                  fontSize: 'clamp(2.35rem,4.7vw,4rem)',
                  color: 'white',
                  lineHeight: 1.06,
                  fontFamily: 'Poppins',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  textShadow: '0 12px 32px rgba(0,0,0,0.16)',
                }}
              >
                {hero.title}
              </h1>

              <p
                className="text-lg leading-relaxed mb-8 opacity-0 animate-fade-in-up delay-200"
                style={{ color: '#475569', fontWeight: 400 }}
              >
                {hero.description}
              </p>

              <div className="flex flex-wrap gap-4 opacity-0 animate-fade-in-up delay-300">
                <Link
                  to={hero.primary_cta_link || '/research'}
                  className="btn-primary"
                >
                  {hero.primary_cta_label || 'Explore Research ->'}
                </Link>

                <Link
                  to={hero.secondary_cta_link || '/about'}
                  className="btn-outline"
                >
                  {hero.secondary_cta_label || 'About CoReCe'}
                </Link>
              </div>
            </div>

            <div className="opacity-0 animate-fade-in-up delay-200">
              <div
                className="relative h-60 md:h-72 rounded-2xl overflow-hidden shadow-2xl border-2"
                style={{ borderColor: 'rgba(255,255,255,0.45)' }}
              >
                <img
                  src={heroLabImage}
                  alt="CoReCe Research Laboratory"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextElementSibling.style.display = 'flex';
                  }}
                />

                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(135deg, #dcfce7 0%, #ddf0e8 100%)',
                    display: 'none',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div className="text-center">
                    <div
                      className="w-20 h-20 mx-auto mb-4 flex items-center justify-center"
                      style={{ color: '#2b9348' }}
                    >
                      <ContentIcon icon="science" title="Research Laboratory" />
                    </div>

                    <p
                      className="text-xl font-semibold"
                      style={{ color: '#14532d' }}
                    >
                      Research Lab Imagery
                    </p>

                    <p className="text-sm mt-2" style={{ color: '#64748b' }}>
                      Add your lab image at: src/assets/hero-lab-image.jpg
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STATISTICS */}
          <div className="mt-10 flex flex-wrap gap-5">
            {stats.map((stat, idx) => (
              <motion.div
                key={`${stat.label}-${idx}`}
                className="flex-1 min-w-[200px]"
                {...getScrollAnimation(idx * 0.12, 25)}
              >
                <div className="stat-box h-full">
                  <div
                    className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                    style={{ background: '#e7f6ec', color: '#2b9348' }}
                  >
                    <StatIcon type={stat.icon} />
                  </div>

                  <div className="stat-number">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* RESEARCH DOMAINS */}
      <section className="public-section py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-12"
            {...getScrollAnimation(0, 25)}
          >
            <h2
              style={{
                color: '#0f172a',
                fontFamily: 'Poppins',
                fontSize: 'clamp(2rem,4vw,3rem)',
                fontWeight: 800,
                letterSpacing: '-0.04em',
              }}
            >
              {domainsSection.title}
            </h2>

            <p
              style={{
                color: '#64748b',
                fontSize: '1.05rem',
                marginTop: '1rem',
              }}
            >
              {domainsSection.description}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {domains.map((domain, idx) => (
              <motion.div
                key={domain.title}
                {...getScrollAnimation(idx * 0.15, 35)}
              >
                <div className="card-premium p-8 h-full">
                  <div
                    className="w-16 h-16 rounded-xl mb-6 flex items-center justify-center text-3xl transition-transform duration-300 hover:scale-110"
                    style={{
                      background: domain.bg,
                      color: domain.color,
                    }}
                  >
                    <ContentIcon icon={domain.icon} title={domain.title} />
                  </div>

                  <h3
                    style={{
                      color: '#0f172a',
                      fontSize: '1.4rem',
                      fontWeight: 700,
                      marginBottom: '1rem',
                      fontFamily: 'Poppins',
                    }}
                  >
                    {domain.title}
                  </h3>

                  <p
                    className="text-base leading-relaxed mb-6"
                    style={{ color: '#64748b' }}
                  >
                    {domain.description}
                  </p>

                  <Link
                    to="/research"
                    style={{
                      color: domain.color,
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      textDecoration: 'none',
                      transition: 'all 0.3s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateX(4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateX(0)';
                    }}
                  >
                    Learn more {'->'}
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="public-section-alt py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4"
            {...getScrollAnimation(0, 25)}
          >
            <div>
              <h2
                style={{
                  color: '#0f172a',
                  fontFamily: 'Poppins',
                  fontSize: 'clamp(2rem,4vw,3rem)',
                  fontWeight: 800,
                  letterSpacing: '-0.04em',
                }}
              >
                {servicesSection.title}
              </h2>

              <p
                style={{
                  color: '#64748b',
                  fontSize: '1.05rem',
                  marginTop: '0.5rem',
                }}
              >
                {servicesSection.description}
              </p>
            </div>

            <Link
              to={servicesSection.cta_link || '/services'}
              className="btn-outline text-sm"
            >
              {servicesSection.cta_label || 'View All Services ->'}
            </Link>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, idx) => (
              <motion.div
                key={service.title}
                className="h-full"
                {...getScrollAnimation(idx * 0.12, 35)}
              >
                <div
                  className="card-premium p-7 border-l-4 h-full"
                  style={{ borderLeftColor: service.color }}
                >
                  <div
                    className="w-12 h-12 mb-5 flex items-center justify-center"
                    style={{ color: service.color }}
                  >
                    <ContentIcon icon={service.icon} title={service.title} />
                  </div>

                  <h3
                    style={{
                      color: '#0f172a',
                      fontSize: '1.1rem',
                      fontWeight: 700,
                      marginBottom: '0.75rem',
                      fontFamily: 'Poppins',
                    }}
                  >
                    {service.title}
                  </h3>

                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: '#64748b' }}
                  >
                    {service.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PUBLICATIONS */}
      {posts.length > 0 && (
        <section className="public-section py-20">
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4"
              {...getScrollAnimation(0, 25)}
            >
              <div>
                <h2
                  style={{
                    color: '#0f172a',
                    fontFamily: 'Poppins',
                    fontSize: 'clamp(2rem,4vw,3rem)',
                    fontWeight: 800,
                    letterSpacing: '-0.04em',
                  }}
                >
                  {newsSection.title}
                </h2>

                <p
                  style={{
                    color: '#64748b',
                    fontSize: '1.05rem',
                    marginTop: '0.5rem',
                  }}
                >
                  {newsSection.description}
                </p>
              </div>

              <Link
                to={newsSection.cta_link || '/research'}
                className="btn-outline text-sm"
              >
                {newsSection.cta_label || 'All Publications ->'}
              </Link>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {posts.map((post, idx) => (
                <motion.div
                  key={post.id}
                  className="h-full"
                  {...getScrollAnimation(idx * 0.15, 35)}
                >
                  <article className="card-premium overflow-hidden group h-full flex flex-col">
                    {post.image && (
                      <div className="h-56 overflow-hidden bg-gradient-to-br from-green-50 to-green-50">
                        <img
                          src={getImageUrl(post.image)}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                    )}

                    <div className="p-7 flex flex-col flex-1">
                      <span
                        className="text-xs font-semibold tracking-widest uppercase"
                        style={{ color: '#2b9348' }}
                      >
                        {post.category}
                      </span>

                      <h3
                        className="font-semibold text-lg mt-3 mb-4 leading-snug"
                        style={{ color: '#0f172a', fontFamily: 'Poppins' }}
                      >
                        {post.title}
                      </h3>

                      {getPostPreview(post) && (
                        <p
                          className="text-sm leading-relaxed mb-auto"
                          style={{ color: '#64748b' }}
                        >
                          {getPostPreview(post)}
                        </p>
                      )}

                      <div
                        className="flex items-center justify-between gap-3 text-xs mt-5"
                        style={{ color: '#94a3b8', fontFamily: 'Inter' }}
                      >
                        <span>
                          {new Date(post.created_at).toLocaleDateString(
                            'en-US',
                            {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            },
                          )}
                        </span>

                        <Link
                          to={`/posts/${post.id}`}
                          className="font-bold"
                          style={{
                            color: '#2b9348',
                            textDecoration: 'none',
                          }}
                        >
                          Read More
                        </Link>
                      </div>
                    </div>
                  </article>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CALL TO ACTION */}
      <section className="public-section-cta py-20">
        <motion.div
          className="relative z-10 max-w-3xl mx-auto px-6 text-center"
          {...getScrollAnimation(0, 40)}
        >
          <h2
            style={{
              color: '#0f172a',
              fontFamily: 'Poppins',
              fontSize: 'clamp(2rem,4vw,3rem)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              marginBottom: '1.5rem',
            }}
          >
            {cta.title}
          </h2>

          <p
            className="text-lg mb-8 max-w-2xl mx-auto"
            style={{ color: '#475569', lineHeight: 1.8 }}
          >
            {cta.description}
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <Link to={cta.primary_link || '/contact'} className="btn-primary">
              {cta.primary_label || 'Start a Conversation'}
            </Link>

            <Link
              to={cta.secondary_link || '/research'}
              className="btn-outline"
            >
              {cta.secondary_label || 'View Our Research'}
            </Link>
          </div>
        </motion.div>
      </section>
    </PublicLayout>
  );
}
