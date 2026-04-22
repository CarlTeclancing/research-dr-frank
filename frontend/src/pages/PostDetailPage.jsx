import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';

const hasHtml = (value = '') => /<\/?[a-z][\s\S]*>/i.test(value);

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/posts/${id}`)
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
            <div className="w-10 h-10 rounded-full border-2 animate-spin" style={{ borderColor: '#45b85f', borderTopColor: 'transparent' }} />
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
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.25em] mb-4" style={{ color: '#0f172a', fontFamily: 'JetBrains Mono' }}>
            {post.category || 'Research'}
          </div>
          <h1 className="font-display font-black mb-5 gradient-text" style={{ fontSize: 'clamp(2.2rem,5vw,4rem)' }}>
            {post.title}
          </h1>
          <p className="text-sm" style={{ color: '#0f172a', fontFamily: 'JetBrains Mono' }}>
            {new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </section>

      <section className="public-section py-20">
        <article className="max-w-4xl mx-auto px-6">
          {post.image && (
            <img
              src={getImageUrl(post.image)}
              alt={post.title}
              className="w-full max-h-[440px] object-cover rounded-3xl mb-10 shadow-lg"
            />
          )}

          {post.excerpt && (
            <p className="text-xl leading-relaxed mb-10 font-medium" style={{ color: '#334155' }}>
              {post.excerpt}
            </p>
          )}

          {hasHtml(post.content) ? (
            <div className="post-content" dangerouslySetInnerHTML={{ __html: post.content }} />
          ) : (
            <div className="post-content whitespace-pre-wrap">
              {post.content}
            </div>
          )}

          <div className="mt-12 pt-8" style={{ borderTop: '1px solid rgba(43,147,72,0.16)' }}>
            <Link to="/research" className="btn-outline">
              Back to Research
            </Link>
          </div>
        </article>
      </section>
    </PublicLayout>
  );
}
