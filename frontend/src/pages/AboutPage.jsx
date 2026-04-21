import { useState, useEffect } from 'react';
import PublicLayout from '../components/PublicLayout';
import { loadTeam } from '../data/teamData';

const VALUES = [
  { title: 'Scientific Rigor', desc: 'We uphold the highest standards of research integrity, reproducibility, and methodological precision.', color: '#4194cb', bg: '#dce8f5' },
  { title: 'Intellectual Courage', desc: 'We pursue unconventional ideas and challenge established paradigms when evidence demands it.', color: '#2b9348', bg: '#ddf0e8' },
  { title: 'Collaborative Spirit', desc: 'Breakthrough discoveries emerge from diverse minds working toward shared goals.', color: '#4194cb', bg: '#e7f4fb' },
  { title: 'Open Knowledge', desc: 'We are committed to open science, sharing our findings freely with the global community.', color: '#2b9348', bg: '#e7f6ec' },
  { title: 'Ethical Research', desc: 'We conduct all research with deep consideration for societal and environmental implications.', color: '#4194cb', bg: '#dce8f5' },
];

export default function AboutPage() {
  const [team] = useState(() => loadTeam());
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Auto-scroll carousel
  useEffect(() => {
    if (team.length <= 4) return;
    
    const interval = setInterval(() => {
      setCarouselIndex(prev => (prev < team.length - 4 ? prev + 1 : 0));
    }, 3000); // Move every 3 seconds

    return () => clearInterval(interval);
  }, [team]);

  return (
    <PublicLayout>
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-50" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          {/* <div className="section-tag">About CoReCe</div> */}
          <h1 className="font-display font-black mb-6 gradient-text animate-fade-in-up" style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}>Who We Are</h1>
          <p className="text-lg max-w-2xl mx-auto animate-fade-in-up delay-100" style={{ color: '#475569' }}>The Continuum Research Center — where rigorous science meets bold imagination.</p>
        </div>
      </section>

      <section className="public-section py-20">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-8">
          <div className="card-flat p-10" style={{ borderColor: '#bae6fd' }}>
            {/* <div className="section-tag">Vision</div> */}
            <h2 className="font-display font-bold text-2xl mb-5" style={{ color: '#4194cb' }}>Our Vision</h2>
            <p className="leading-relaxed text-lg" style={{ color: '#475569' }}>To be the world's foremost center for continuum research, unlocking the hidden architecture of reality through rigorous scientific inquiry and transformative innovation.</p>
          </div>
          <div className="card-flat p-10" style={{ borderColor: '#bbf7d0' }}>
            <h2 className="font-display font-bold text-2xl mb-5" style={{ color: '#2b9348' }}>Our Mission</h2>
            <p className="leading-relaxed text-lg" style={{ color: '#475569' }}>We advance human knowledge by investigating the continuous nature of physical systems — from quantum fields to cosmic structures — and translate our discoveries into technologies that benefit society.</p>
          </div>
        </div>
      </section>

      <section className="public-section-alt py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            {/* <div className="section-tag">What Drives Us</div> */}
            <h2 className="font-display font-bold text-3xl md:text-4xl" style={{ color: '#0c4a6e' }}>Core Values</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VALUES.map(v => (
              <div key={v.title} className="card p-7">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg mb-4" style={{ background: v.bg, color: v.color }}>◎</div>
                <h3 className="font-semibold text-lg mb-2" style={{ color: '#0f172a' }}>{v.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#64748b' }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="public-section py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            {/* <div className="section-tag">Leadership</div> */}
            <h2 className="font-display font-bold text-3xl md:text-4xl" style={{ color: '#0c4a6e' }}>Research Leadership</h2>
          </div>
          {team.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <p style={{ color: '#64748b' }}>No team members found</p>
            </div>
          ) : (
            <div className="relative">
              {/* Carousel Container - Shows 4 cards at a time */}
              <div
                className="overflow-hidden"
                style={{ cursor: 'grab' }}
              >
                <div
                  className="flex gap-6 transition-transform duration-700 ease-out"
                  style={{
                    transform: `translateX(calc(-${carouselIndex} * (calc(100% / 4 + 1.5rem))))`
                  }}
                >
                  {team.map(m => (
                    <div key={m.id} className="card p-6 text-center flex-shrink-0" style={{ minWidth: 'calc(25% - 4.5px)' }}>
                      {m.image ? (
                        <img
                          src={m.image}
                          alt={m.name}
                          className="w-16 h-16 rounded-full mx-auto mb-4 object-cover"
                          style={{ border: `2px solid ${m.color}` }}
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center font-display font-bold text-xl"
                          style={{ background: m.color + '18', color: m.color, border: `2px solid ${m.color}30` }}>
                          {m.initials}
                        </div>
                      )}
                      <h3 className="font-semibold mb-1" style={{ color: '#0f172a' }}>{m.name}</h3>
                      <p className="text-xs leading-relaxed" style={{ color: '#64748b' }}>{m.role}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Indicator Dots */}
              {team.length > 4 && (
                <div className="flex justify-center gap-2 mt-8">
                  {[...Array(team.length - 3)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCarouselIndex(i)}
                      className="w-2 h-2 rounded-full transition-all"
                      style={{
                        background: carouselIndex === i ? '#4194cb' : '#cbd5e1',
                        width: carouselIndex === i ? '24px' : '8px'
                      }}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
