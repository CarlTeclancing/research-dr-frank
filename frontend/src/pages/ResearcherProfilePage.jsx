import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
AnimatePresence,
motion,
useReducedMotion,
} from 'motion/react';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';

const getRevealAnimation = (shouldReduceMotion, delay = 0, y = 24) => ({
initial: shouldReduceMotion ? false : { opacity: 0, y },
animate: shouldReduceMotion ? undefined : { opacity: 1, y: 0 },
transition: {
duration: 0.55,
delay,
ease: 'easeOut',
},
});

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

const parseContributions = (value) => {
if (Array.isArray(value)) return value;
if (!value) return [];

try {
const parsed = JSON.parse(value);
return Array.isArray(parsed) ? parsed : [];
} catch {
return [];
}
};

export default function ResearcherProfilePage() {
const shouldReduceMotion = useReducedMotion();

const { id } = useParams();
const navigate = useNavigate();

const [researcher, setResearcher] = useState(null);
const [loading, setLoading] = useState(true);
const [activeTab, setActiveTab] = useState('about');

useEffect(() => {
if (id) {
api
  .get(`/researchers/${id}`)
  .then((response) => setResearcher(response.data.researcher))
  .catch(() => navigate('/researchers'))
  .finally(() => setLoading(false));
}
}, [id, navigate]);

if (loading) {
return (
<PublicLayout>
<motion.div
className="flex items-center justify-center py-12 min-h-screen"
initial={shouldReduceMotion ? false : { opacity: 0 }}
animate={shouldReduceMotion ? undefined : { opacity: 1 }}
transition={{ duration: 0.4 }}
>
<div
className="spinner"
style={{
width: '40px',
height: '40px',
borderRadius: '50%',
border: '4px solid #e2e8f0',
borderTopColor: '#2b9348',
animation: 'spin 1s linear infinite',
}}
/>
</motion.div>
</PublicLayout>
);
}

if (!researcher) {
return (
<PublicLayout>
<motion.div
className="py-20 text-center"
{...getRevealAnimation(shouldReduceMotion)}
>
<p style={{ color: '#94a3b8' }}>Researcher not found</p>
</motion.div>
</PublicLayout>
);
}

const education = parseEducationText(researcher.education);
const contributions = parseContributions(researcher.contributions);
const cvUrl = getImageUrl(researcher.cv_url);
const imageUrl = getImageUrl(researcher.image);

const tabs = [
{ id: 'about', label: 'About' },
{ id: 'education', label: 'Education' },
{ id: 'contributions', label: 'Works & Contributions' },
];

return (
<PublicLayout>
{/* Hero Section */}
<section className="brand-hero relative pt-32 pb-20 overflow-hidden">
<div className="dot-bg absolute inset-0 opacity-30" />

    <div className="relative z-10 max-w-6xl mx-auto px-6">
      <motion.button
        type="button"
        onClick={() => navigate('/researchers')}
        className="inline-flex items-center gap-2 rounded-full px-4 py-2 mb-8 text-sm font-semibold transition-colors"
        style={{
          background: 'rgba(255,255,255,0.92)',
          color: '#176534',
          border: '1px solid rgba(255,255,255,0.7)',
          boxShadow: '0 12px 28px rgba(0,0,0,0.12)',
        }}
        {...getRevealAnimation(shouldReduceMotion, 0, 15)}
        whileHover={
          shouldReduceMotion ? undefined : { y: -3, scale: 1.02 }
        }
        whileTap={
          shouldReduceMotion ? undefined : { scale: 0.97 }
        }
      >
        <span aria-hidden="true">←</span>
        <span>Back to Researchers</span>
      </motion.button>

      <div className="grid md:grid-cols-3 gap-8 items-start">
        {/* Profile Image */}
        <motion.div
          className="flex justify-center md:justify-start"
          {...getRevealAnimation(shouldReduceMotion, 0.1, 30)}
        >
          {researcher.image ? (
            <motion.div
              className="w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-full p-1.5 shadow-xl"
              style={{
                background:
                  'linear-gradient(135deg, #2b9348, #2b9348)',
              }}
              whileHover={
                shouldReduceMotion ? undefined : { scale: 1.04 }
              }
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              <img
                src={imageUrl}
                alt={researcher.name || 'Researcher'}
                className="w-full h-full rounded-full object-cover border-4 border-white"
              />
            </motion.div>
          ) : (
            <motion.div
              className="w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-full shadow-xl flex items-center justify-center text-6xl font-bold"
              style={{
                background: '#dcfce7',
                color: '#2b9348',
                border: '6px solid white',
              }}
              whileHover={
                shouldReduceMotion ? undefined : { scale: 1.04 }
              }
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              {researcher.name?.[0] || '?'}
            </motion.div>
          )}
        </motion.div>

        {/* Profile Info */}
        <motion.div
          className="md:col-span-2"
          {...getRevealAnimation(shouldReduceMotion, 0.2, 25)}
        >
          <h1
            className="font-display font-black text-4xl mb-2"
            style={{
              color: 'white',
              textShadow: '0 10px 28px rgba(0,0,0,0.22)',
            }}
          >
            {researcher.name}
          </h1>

          <p
            className="text-2xl font-semibold mb-2"
            style={{ color: '#0f172a' }}
          >
            {researcher.title}
          </p>

          {researcher.specialization && (
            <p
              className="text-lg mb-6"
              style={{ color: '#0f172a' }}
            >
              {researcher.specialization}
            </p>
          )}

          {cvUrl && (
            <motion.a
              href={cvUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 mb-8 font-bold"
              style={{
                background: 'white',
                color: '#176534',
                border: '2px solid rgba(255,255,255,0.65)',
                boxShadow: '0 16px 34px rgba(0,0,0,0.18)',
              }}
              whileHover={
                shouldReduceMotion ? undefined : { y: -3, scale: 1.03 }
              }
              whileTap={
                shouldReduceMotion ? undefined : { scale: 0.97 }
              }
            >
              View CV
            </motion.a>
          )}
        </motion.div>
      </div>
    </div>
  </section>

  {/* Tabs */}
  <section
    className="sticky top-16 z-20 border-b"
    style={{
      background: 'rgba(255,255,255,0.94)',
      borderColor: 'rgba(43,147,72,0.16)',
      backdropFilter: 'blur(12px)',
    }}
  >
    <div className="max-w-6xl mx-auto px-6 flex gap-8 overflow-x-auto">
      {tabs.map((tab, idx) => (
        <motion.button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className="relative py-4 px-1 border-b-2 font-semibold whitespace-nowrap transition-colors"
          style={{
            borderColor:
              activeTab === tab.id ? '#2b9348' : 'transparent',
            color: activeTab === tab.id ? '#2b9348' : '#94a3b8',
          }}
          {...getRevealAnimation(
            shouldReduceMotion,
            idx * 0.06,
            10
          )}
          whileHover={
            shouldReduceMotion ? undefined : { y: -2 }
          }
          whileTap={
            shouldReduceMotion ? undefined : { scale: 0.97 }
          }
        >
          {tab.label}

          {activeTab === tab.id && (
            <motion.span
              layoutId="researcher-active-tab"
              className="absolute bottom-0 left-0 right-0 h-0.5"
              style={{ background: '#2b9348' }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.3,
              }}
            />
          )}
        </motion.button>
      ))}
    </div>
  </section>

  {/* Content */}
  <section className="public-section py-12">
    <div className="max-w-6xl mx-auto px-6">
      <AnimatePresence mode="wait" initial={false}>
        {/* About */}
        {activeTab === 'about' && (
          <motion.div
            key="about"
            {...getRevealAnimation(shouldReduceMotion, 0, 15)}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, y: -10 }
            }
          >
            <h2
              className="font-display font-bold text-3xl mb-6"
              style={{ color: '#0f172a' }}
            >
              About
            </h2>

            {researcher.about ? (
              <p
                className="leading-relaxed text-lg whitespace-pre-wrap"
                style={{ color: '#475569' }}
              >
                {researcher.about}
              </p>
            ) : (
              <p style={{ color: '#94a3b8' }}>
                No information available
              </p>
            )}
          </motion.div>
        )}

        {/* Education */}
        {activeTab === 'education' && (
          <motion.div
            key="education"
            {...getRevealAnimation(shouldReduceMotion, 0, 15)}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, y: -10 }
            }
          >
            <h2
              className="font-display font-bold text-3xl mb-6"
              style={{ color: '#0f172a' }}
            >
              Educational Background
            </h2>

            {education ? (
              <motion.div
                className="p-5 rounded-lg"
                style={{
                  background: '#f8fafc',
                  borderLeft: '4px solid #2b9348',
                }}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, x: -15 }
                }
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { opacity: 1, x: 0 }
                }
                transition={{ duration: 0.45 }}
              >
                <p
                  className="leading-relaxed whitespace-pre-wrap"
                  style={{ color: '#475569' }}
                >
                  {education}
                </p>
              </motion.div>
            ) : (
              <p style={{ color: '#94a3b8' }}>
                No educational background listed
              </p>
            )}
          </motion.div>
        )}

        {/* Contributions & Works */}
        {activeTab === 'contributions' && (
          <motion.div
            key="contributions"
            {...getRevealAnimation(shouldReduceMotion, 0, 15)}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, y: -10 }
            }
          >
            <h2
              className="font-display font-bold text-3xl mb-6"
              style={{ color: '#0f172a' }}
            >
              Works & Contributions
            </h2>

            {contributions.length > 0 ? (
              <ul className="space-y-4">
                {contributions.map((contrib, idx) => (
                  <motion.li
                    key={idx}
                    className="flex gap-4 p-4 rounded-lg"
                    style={{
                      background: '#f8fafc',
                      borderLeft: '4px solid #2b9348',
                    }}
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, x: -15 }
                    }
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : { opacity: 1, x: 0 }
                    }
                    transition={{
                      duration: 0.4,
                      delay: shouldReduceMotion ? 0 : idx * 0.07,
                    }}
                  >
                    <span
                      style={{ color: '#2b9348' }}
                      className="text-xl flex-shrink-0"
                    >
                      ✓
                    </span>

                    <p style={{ color: '#475569' }}>{contrib}</p>
                  </motion.li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#94a3b8' }}>
                No contributions listed
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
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