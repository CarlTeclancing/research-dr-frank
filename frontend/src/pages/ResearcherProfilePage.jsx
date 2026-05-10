import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';

export default function ResearcherProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [researcher, setResearcher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    if (id) {
      api.get(`/researchers/${id}`)
        .then(r => setResearcher(r.data.researcher))
        .catch(() => navigate('/researchers'))
        .finally(() => setLoading(false));
    }
  }, [id, navigate]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center py-12 min-h-screen">
          <div className="spinner" style={{ width: '40px', height: '40px', borderRadius: '50%', border: '4px solid #e2e8f0', borderTopColor: '#2b9348', animation: 'spin 1s linear infinite' }} />
        </div>
      </PublicLayout>
    );
  }

  if (!researcher) {
    return (
      <PublicLayout>
        <div className="py-20 text-center">
          <p style={{ color: '#94a3b8' }}>Researcher not found</p>
        </div>
      </PublicLayout>
    );
  }

  const parseEducationText = (value) => {
    if (Array.isArray(value)) return value.join('\n');
    if (!value) return '';

    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.join('\n');
      return typeof parsed === 'string' ? parsed : '';
    } catch {
      return value;
    }
  };

  const education = parseEducationText(researcher.education);
  const contributions = Array.isArray(researcher.contributions)
    ? researcher.contributions
    : (researcher.contributions ? JSON.parse(researcher.contributions) : []);
  const cvUrl = getImageUrl(researcher.cv_url);
  const imageUrl = getImageUrl(researcher.image);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="brand-hero relative pt-32 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-30" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <button
            type="button"
            onClick={() => navigate('/researchers')}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 mb-8 text-sm font-semibold transition-all hover:-translate-y-0.5"
            style={{
              background: 'rgba(255,255,255,0.92)',
              color: '#176534',
              border: '1px solid rgba(255,255,255,0.7)',
              boxShadow: '0 12px 28px rgba(0,0,0,0.12)',
            }}
          >
            <span aria-hidden="true">←</span>
            <span>Back to Researchers</span>
          </button>

          <div className="grid md:grid-cols-3 gap-8 items-start">
            {/* Profile Image */}
            <div className="flex justify-center md:justify-start">
              {researcher.image ? (
                <div className="w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-full p-1.5 shadow-xl" style={{ background: 'linear-gradient(135deg, #2b9348, #2b9348)' }}>
                  <img
                    src={imageUrl}
                    alt={researcher.name}
                    className="w-full h-full rounded-full object-cover border-4 border-white"
                  />
                </div>
              ) : (
                <div className="w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-full shadow-xl flex items-center justify-center text-6xl font-bold" style={{ background: '#dcfce7', color: '#2b9348', border: '6px solid white' }}>
                  {researcher.name[0]}
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="md:col-span-2">
              <h1 className="font-display font-black text-4xl mb-2" style={{ color: 'white', textShadow: '0 10px 28px rgba(0,0,0,0.22)' }}>{researcher.name}</h1>
              <p className="text-2xl font-semibold mb-2" style={{ color: '#0f172a' }}>{researcher.title}</p>
              {researcher.specialization && (
                <p className="text-lg mb-6" style={{ color: '#0f172a' }}>{researcher.specialization}</p>
              )}

              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-3 mb-8 font-bold transition-all hover:-translate-y-0.5"
                  style={{
                    background: 'white',
                    color: '#176534',
                    border: '2px solid rgba(255,255,255,0.65)',
                    boxShadow: '0 16px 34px rgba(0,0,0,0.18)',
                  }}
                >
                  View CV
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="sticky top-16 z-20 border-b" style={{ background: 'rgba(255,255,255,0.94)', borderColor: 'rgba(43,147,72,0.16)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-6xl mx-auto px-6 flex gap-8 overflow-x-auto">
          {[
            { id: 'about', label: 'About' },
            { id: 'education', label: 'Education' },
            { id: 'contributions', label: 'Works & Contributions' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="py-4 px-1 border-b-2 font-semibold whitespace-nowrap transition-colors"
              style={{
                borderColor: activeTab === tab.id ? '#2b9348' : 'transparent',
                color: activeTab === tab.id ? '#2b9348' : '#94a3b8'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Content */}
      <section className="public-section py-12">
        <div className="max-w-6xl mx-auto px-6">
          {/* About */}
          {activeTab === 'about' && (
            <div>
              <h2 className="font-display font-bold text-3xl mb-6" style={{ color: '#0f172a' }}>About</h2>
              {researcher.about ? (
                <p className="leading-relaxed text-lg whitespace-pre-wrap" style={{ color: '#475569' }}>
                  {researcher.about}
                </p>
              ) : (
                <p style={{ color: '#94a3b8' }}>No information available</p>
              )}
            </div>
          )}

          {/* Education */}
          {activeTab === 'education' && (
            <div>
              <h2 className="font-display font-bold text-3xl mb-6" style={{ color: '#0f172a' }}>Educational Background</h2>
              {education ? (
                <div className="p-5 rounded-lg" style={{ background: '#f8fafc', borderLeft: '4px solid #2b9348' }}>
                  <p className="leading-relaxed whitespace-pre-wrap" style={{ color: '#475569' }}>{education}</p>
                </div>
              ) : (
                <p style={{ color: '#94a3b8' }}>No educational background listed</p>
              )}
            </div>
          )}

          {/* Contributions & Works */}
          {activeTab === 'contributions' && (
            <div>
              <h2 className="font-display font-bold text-3xl mb-6" style={{ color: '#0f172a' }}>Works & Contributions</h2>
              {contributions.length > 0 ? (
                <ul className="space-y-4">
                  {contributions.map((contrib, idx) => (
                    <li key={idx} className="flex gap-4 p-4 rounded-lg" style={{ background: '#f8fafc', borderLeft: '4px solid #2b9348' }}>
                      <span style={{ color: '#2b9348' }} className="text-xl flex-shrink-0">✓</span>
                      <p style={{ color: '#475569' }}>{contrib}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: '#94a3b8' }}>No contributions listed</p>
              )}
            </div>
          )}

        </div>
      </section>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .dot-bg {
          background-image: radial-gradient(circle, #2b9348 1px, transparent 1px);
          background-size: 30px 30px;
        }
      `}</style>
    </PublicLayout>
  );
}
