import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';
import usePageContent from '../hooks/usePageContent';

export default function ResearchersListPage() {
  const [researchers, setResearchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { content } = usePageContent('researchers');

  useEffect(() => {
    api.get('/researchers')
      .then(r => {
        setResearchers(r.data.researchers || []);
        setError('');
      })
      .catch(() => setError(content.error_state || 'Failed to load researchers. Please try again later.'))
      .finally(() => setLoading(false));
  }, [content.error_state]);

  return (
    <PublicLayout>
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-50" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <h1 className="font-display font-black mb-6 gradient-text animate-fade-in-up" style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}>{content.hero?.title}</h1>
          <p className="text-lg max-w-2xl mx-auto animate-fade-in-up delay-100" style={{ color: '#475569' }}>{content.hero?.description}</p>
        </div>
      </section>

      <section className="public-section py-20">
        <div className="max-w-6xl mx-auto px-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="spinner" style={{ width: '40px', height: '40px', borderRadius: '50%', border: '4px solid #e2e8f0', borderTopColor: '#2b9348', animation: 'spin 1s linear infinite' }} />
            </div>
          ) : error ? (
            <div className="text-center py-12" style={{ color: '#991b1b' }}>
              <p>{error}</p>
            </div>
          ) : researchers.length === 0 ? (
            <div className="text-center py-12" style={{ color: '#94a3b8' }}>
              <p>{content.empty_state}</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {researchers.map(researcher => (
                <Link
                  key={researcher.id}
                  to={`/researcher/${researcher.id}`}
                  className="group card-flat p-6 hover:shadow-lg transition-all cursor-pointer flex flex-col h-full"
                  style={{ borderColor: '#e2e8f0' }}
                >
                  {/* Profile Image */}
                  {researcher.image ? (
                    <div className="mx-auto mb-5 w-32 h-32 sm:w-36 sm:h-36 rounded-full p-1 transition-transform group-hover:scale-105" style={{ background: 'linear-gradient(135deg, #2b9348, #2b9348)' }}>
                      <img
                        src={getImageUrl(researcher.image)}
                        alt={researcher.name}
                        className="w-full h-full object-cover rounded-full border-4 border-white"
                      />
                    </div>
                  ) : (
                    <div className="mx-auto mb-5 w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center" style={{ background: '#f0fdf4', border: '4px solid white', boxShadow: '0 0 0 1px #dcfce7' }}>
                      <span className="text-5xl font-bold" style={{ color: '#2b9348' }}>
                        {researcher.name[0]}
                      </span>
                    </div>
                  )}

                  <h3 className="font-display font-bold text-xl mb-1 group-hover:text-green-700 transition-colors text-center" style={{ color: '#0f172a' }}>
                    {researcher.name}
                  </h3>
                  <p className="font-semibold mb-2 text-center" style={{ color: '#2b9348' }}>{researcher.title}</p>
                  {researcher.specialization && (
                    <p className="text-sm mb-3 text-center" style={{ color: '#94a3b8' }}>{researcher.specialization}</p>
                  )}
                  <p className="text-sm flex-1 line-clamp-3" style={{ color: '#64748b' }}>
                    {researcher.about || 'No description available'}
                  </p>

                  <div className="mt-4 pt-4 border-t" style={{ borderColor: '#e2e8f0' }}>
                    <div className="text-xs font-mono" style={{ color: '#2b9348' }}>{content.profile_cta}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(20px); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .gradient-text {
          background: linear-gradient(135deg, #2b9348 0%, #2b9348 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .dot-bg {
          background-image: radial-gradient(circle, #2b9348 1px, transparent 1px);
          background-size: 30px 30px;
        }
        .card-flat {
          border: 1px solid;
          background: white;
          border-radius: 0.5rem;
        }
      `}</style>
    </PublicLayout>
  );
}
