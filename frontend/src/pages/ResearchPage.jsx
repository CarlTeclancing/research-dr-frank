import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import ContentIcon from '../components/ContentIcon';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';
import usePageContent from '../hooks/usePageContent';

const getRevealAnimation = (shouldReduceMotion, delay = 0, y = 24) => ({
  initial: shouldReduceMotion ? false : { opacity: 0, y },
  whileInView: shouldReduceMotion ? undefined : { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: {
    duration: 0.65,
    delay,
    ease: 'easeOut',
  },
});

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
  const shouldReduceMotion = useReducedMotion();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const { content } = usePageContent('research');

  const categories = [
    'all',
    ...new Set(posts.map((post) => post.category).filter(Boolean)),
  ];

  useEffect(() => {
    api
      .get('/posts?status=published')
      .then((response) => setPosts(response.data.posts || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    filter === 'all' ? posts : posts.filter((post) => post.category === filter);

  const hero = content.hero || {};
  const domains = Array.isArray(content.domains) ? content.domains : [];

  const getDomainHeads = (domain) => {
    if (Array.isArray(domain.heads) && domain.heads.length > 0) {
      return domain.heads;
    }

    if (domain.head) return [domain.head];

    return [];
  };

  const getDomainTopics = (domain) => {
    if (!Array.isArray(domain.topics)) return [];

    return domain.topics
      .map((topic) => {
        if (typeof topic === 'string') {
          return { label: topic, icon: '' };
        }

        if (topic && typeof topic === 'object') {
          return {
            label: topic.label || topic.title || '',
            icon: topic.icon || '',
          };
        }

        return { label: '', icon: '' };
      })
      .filter((topic) => topic.label);
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-50" />

        <motion.div
          className="relative z-10 max-w-7xl mx-auto px-6 text-center"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <h1
            className="font-display font-black mb-6 gradient-text"
            style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}
          >
            {hero.title}
          </h1>

          <p className="text-lg max-w-2xl mx-auto" style={{ color: '#475569' }}>
            {hero.description}
          </p>
        </motion.div>
      </section>

      {/* Research Domains */}
      <section className="public-section py-16">
        <div className="max-w-7xl mx-auto px-6 space-y-6">
          {domains.map((domain, idx) => (
            <motion.div
              key={domain.title}
              className="card-flat p-8 md:p-10"
              style={{ borderColor: `${domain.color}30` }}
              {...getRevealAnimation(shouldReduceMotion, idx * 0.08, 30)}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: -4,
                      transition: { duration: 0.25 },
                    }
              }
            >
              <div className="grid md:grid-cols-5 gap-8">
                <div className="md:col-span-3">
                  <motion.div
                    className="inline-block text-xs font-mono tracking-widest mb-3 px-3 py-1 rounded-full"
                    style={{
                      color: domain.color,
                      background: domain.bg,
                      border: `1px solid ${domain.color}30`,
                    }}
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }
                    }
                    whileInView={
                      shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }
                    }
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                  >
                    DOMAIN {String(idx + 1).padStart(2, '0')}
                  </motion.div>

                  <h2
                    className="font-display font-bold text-2xl md:text-3xl mb-5"
                    style={{ color: domain.color }}
                  >
                    {domain.title}
                  </h2>

                  <div
                    className="mb-5 rounded-xl px-4 py-3"
                    style={{
                      background: domain.bg,
                      border: `2px solid ${domain.color}45`,
                      boxShadow: '0 12px 28px rgba(43,147,72,0.10)',
                    }}
                  >
                    <div
                      className="text-xs font-mono font-bold tracking-widest uppercase mb-1"
                      style={{
                        color: domain.color,
                        letterSpacing: '0.16em',
                      }}
                    >
                      Domain Heads
                    </div>

                    <div className="space-y-2">
                      {getDomainHeads(domain).map((head, headIdx) => (
                        <motion.div
                          key={`${domain.title}-head-${headIdx}`}
                          className="font-display text-lg md:text-xl font-bold leading-snug"
                          style={{ color: '#14532d' }}
                          {...getRevealAnimation(
                            shouldReduceMotion,
                            headIdx * 0.08,
                            12,
                          )}
                        >
                          {headIdx + 1}. {head}
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <p className="leading-relaxed" style={{ color: '#475569' }}>
                    {domain.description}
                  </p>
                </div>

                <div className="md:col-span-2">
                  <h4
                    className="text-xs font-mono tracking-widest mb-4"
                    style={{
                      color: '#94a3b8',
                      letterSpacing: '0.15em',
                    }}
                  >
                    RESEARCH TOPICS
                  </h4>

                  <ul className="space-y-2">
                    {getDomainTopics(domain).map((topic, topicIdx) => (
                      <motion.li
                        key={`${domain.title}-${topic.label}`}
                        className="flex items-center gap-2 text-sm"
                        style={{ color: '#475569' }}
                        {...getRevealAnimation(
                          shouldReduceMotion,
                          topicIdx * 0.05,
                          10,
                        )}
                      >
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{
                            background: domain.bg,
                            color: domain.color,
                          }}
                        >
                          <ContentIcon
                            icon={topic.icon || 'science'}
                            title={topic.label}
                          />
                        </span>

                        {topic.label}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Latest Research */}
      <section className="public-section-alt py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4"
            {...getRevealAnimation(shouldReduceMotion, 0, 20)}
          >
            <div>
              <h2
                className="font-display font-bold text-3xl"
                style={{ color: '#0f172a' }}
              >
                {content.latest_research_title}
              </h2>
            </div>

            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat, idx) => (
                  <motion.button
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className="text-xs font-mono px-3 py-1.5 rounded-full border transition-all capitalize"
                    style={{
                      background: filter === cat ? '#2b9348' : 'white',
                      color: filter === cat ? 'white' : '#2b9348',
                      borderColor: '#9bd6ad',
                    }}
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -2, scale: 1.04 }
                    }
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                    {...getRevealAnimation(shouldReduceMotion, idx * 0.04, 10)}
                  >
                    {cat}
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>

          {loading ? (
            <motion.div
              className="flex justify-center py-16"
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={shouldReduceMotion ? undefined : { opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <div
                className="w-10 h-10 rounded-full border-2 animate-spin"
                style={{
                  borderColor: '#45b85f',
                  borderTopColor: 'transparent',
                }}
              />
            </motion.div>
          ) : filtered.length === 0 ? (
            <motion.div
              className="text-center py-16"
              style={{ color: '#94a3b8' }}
              {...getRevealAnimation(shouldReduceMotion, 0, 15)}
            >
              <div
                className="w-12 h-12 mx-auto mb-4 flex items-center justify-center"
                style={{ color: '#2b9348' }}
              >
                <ContentIcon icon="science" title="No publications" />
              </div>

              <p>No publications found.</p>
            </motion.div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((post, idx) => (
                <motion.article
                  key={post.id}
                  className="card overflow-hidden group"
                  {...getRevealAnimation(
                    shouldReduceMotion,
                    (idx % 3) * 0.08,
                    25,
                  )}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: -6,
                          transition: { duration: 0.25 },
                        }
                  }
                >
                  {post.image && (
                    <div className="h-44 overflow-hidden">
                      <motion.img
                        src={getImageUrl(post.image)}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        whileHover={
                          shouldReduceMotion ? undefined : { scale: 1.05 }
                        }
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                      />
                    </div>
                  )}

                  <div className="p-6">
                    <span
                      className="text-xs font-mono tracking-widest"
                      style={{ color: '#2b9348' }}
                    >
                      {post.category}
                    </span>

                    <h3
                      className="font-semibold text-lg mt-2 mb-3 leading-snug"
                      style={{ color: '#0f172a' }}
                    >
                      {post.title}
                    </h3>

                    {getPostPreview(post) && (
                      <p
                        className="text-sm leading-relaxed mb-4"
                        style={{ color: '#64748b' }}
                      >
                        {getPostPreview(post)}
                      </p>
                    )}

                    <div
                      className="flex items-center justify-between text-xs"
                      style={{
                        color: '#94a3b8',
                        fontFamily: 'JetBrains Mono',
                      }}
                    >
                      <span>
                        {new Date(post.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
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
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
