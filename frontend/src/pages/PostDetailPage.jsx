import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';

const hasHtml = (value = '') => /<\/?[a-z][\s\S]*>/i.test(value);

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

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/posts/${id}`)
      .then((response) => {
        const loadedPost = response.data.post;

        if (!loadedPost || loadedPost.status !== 'published') {
          navigate('/research', { replace: true });
          return;
        }

        setPost(loadedPost);
      })
      .catch(() => navigate('/research', { replace: true }))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) {
    return (
      <PublicLayout>
        <section className="public-section py-32">
          <div className="flex justify-center">
            <div
              className={`w-10 h-10 rounded-full border-2 ${
                shouldReduceMotion ? '' : 'animate-spin'
              }`}
              style={{
                borderColor: '#45b85f',
                borderTopColor: 'transparent',
              }}
            />
          </div>
        </section>
      </PublicLayout>
    );
  }

  if (!post) return null;

  return (
    <PublicLayout>
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-50" />

        <motion.div
          className="relative z-10 max-w-4xl mx-auto px-6 text-center"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <motion.div
            className="text-xs font-bold uppercase tracking-[0.25em] mb-4"
            style={{
              color: '#0f172a',
              fontFamily: 'JetBrains Mono',
            }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {post.category || 'Research'}
          </motion.div>

          <motion.h1
            className="font-display font-black mb-5 gradient-text"
            style={{ fontSize: 'clamp(2.2rem,5vw,4rem)' }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {post.title}
          </motion.h1>

          <motion.p
            className="text-sm"
            style={{
              color: '#0f172a',
              fontFamily: 'JetBrains Mono',
            }}
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={shouldReduceMotion ? undefined : { opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
          >
            {new Date(post.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </motion.p>
        </motion.div>
      </section>

      <section className="public-section py-20">
        <article className="max-w-4xl mx-auto px-6">
          {post.image && (
            <motion.img
              src={getImageUrl(post.image)}
              alt={post.title}
              className="w-full max-h-[440px] object-cover rounded-3xl mb-10 shadow-lg"
              {...getRevealAnimation(shouldReduceMotion, 0, 30)}
            />
          )}

          {post.excerpt && (
            <motion.p
              className="text-xl leading-relaxed mb-10 font-medium"
              style={{ color: '#334155' }}
              {...getRevealAnimation(shouldReduceMotion, 0.1)}
            >
              {post.excerpt}
            </motion.p>
          )}

          <motion.div
            className="post-content"
            {...getRevealAnimation(shouldReduceMotion, 0.15)}
          >
            {hasHtml(post.content) ? (
              <div dangerouslySetInnerHTML={{ __html: post.content }} />
            ) : (
              <div className="whitespace-pre-wrap">{post.content}</div>
            )}
          </motion.div>

          <motion.div
            className="mt-12 pt-8"
            style={{ borderTop: '1px solid rgba(43,147,72,0.16)' }}
            {...getRevealAnimation(shouldReduceMotion, 0.1)}
          >
            <Link to="/research" className="btn-outline">
              Back to Research
            </Link>
          </motion.div>
        </article>
      </section>
    </PublicLayout>
  );
}
