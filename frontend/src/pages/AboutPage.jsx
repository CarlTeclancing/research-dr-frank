import { useEffect, useRef, useState } from 'react';
import PublicLayout from '../components/PublicLayout';
import { loadTeam } from '../data/teamData';

const VALUES = [
  { title: 'Scientific Rigor', desc: 'We uphold the highest standards of research integrity, reproducibility, and methodological precision.', color: '#2b9348', bg: '#dcfce7' },
  { title: 'Intellectual Courage', desc: 'We pursue unconventional ideas and challenge established paradigms when evidence demands it.', color: '#2b9348', bg: '#ddf0e8' },
  { title: 'Collaborative Spirit', desc: 'Breakthrough discoveries emerge from diverse minds working toward shared goals.', color: '#2b9348', bg: '#e7f6ec' },
  { title: 'Open Knowledge', desc: 'We are committed to open science, sharing our findings freely with the global community.', color: '#2b9348', bg: '#e7f6ec' },
  { title: 'Ethical Research', desc: 'We conduct all research with deep consideration for societal and environmental implications.', color: '#2b9348', bg: '#dcfce7' },
];

export default function AboutPage() {
  const [team] = useState(() => loadTeam());
  const leadershipScrollerRef = useRef(null);
  const autoScrollPausedRef = useRef(false);
  const pauseTimeoutRef = useRef(null);
  const animationFrameRef = useRef(null);
  const lastFrameTimeRef = useRef(null);
  const leadershipCards = team.length > 1 ? [...team, ...team, ...team] : team;

  const normalizeLeadershipScroll = () => {
    const scroller = leadershipScrollerRef.current;
    if (!scroller || team.length <= 1) return;

    const loopWidth = scroller.scrollWidth / 3;
    if (loopWidth <= scroller.clientWidth) return;

    if (scroller.scrollLeft >= loopWidth * 2) {
      scroller.scrollLeft -= loopWidth;
    } else if (scroller.scrollLeft <= 0) {
      scroller.scrollLeft += loopWidth;
    }
  };

  const scrollLeadership = (direction) => {
    const scroller = leadershipScrollerRef.current;
    if (!scroller) return;

    pauseLeadershipAutoScroll();
    const amount = Math.min(scroller.clientWidth * 0.85, 720);

    if (direction < 0 && scroller.scrollLeft <= 4 && team.length > 1) {
      scroller.scrollLeft = scroller.scrollWidth / 3;
    }

    scroller.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  const pauseLeadershipAutoScroll = () => {
    autoScrollPausedRef.current = true;
    window.clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = window.setTimeout(() => {
      autoScrollPausedRef.current = false;
    }, 4500);
  };

  useEffect(() => {
    if (team.length <= 1) return undefined;

    const resetToMiddleSet = () => {
      const scroller = leadershipScrollerRef.current;
      if (!scroller) return;

      const loopWidth = scroller.scrollWidth / 3;
      if (loopWidth > scroller.clientWidth) {
        scroller.scrollLeft = loopWidth;
      }
    };

    const animate = (timestamp) => {
      const scroller = leadershipScrollerRef.current;
      if (!scroller) return;

      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = timestamp;
      }

      const elapsed = timestamp - lastFrameTimeRef.current;
      lastFrameTimeRef.current = timestamp;

      if (!autoScrollPausedRef.current) {
        scroller.scrollLeft += elapsed * 0.045;
        normalizeLeadershipScroll();
      }

      animationFrameRef.current = window.requestAnimationFrame(animate);
    };

    const startFrame = window.requestAnimationFrame(() => {
      resetToMiddleSet();
      animationFrameRef.current = window.requestAnimationFrame(animate);
    });

    return () => {
      window.cancelAnimationFrame(startFrame);
      window.cancelAnimationFrame(animationFrameRef.current);
      window.clearTimeout(pauseTimeoutRef.current);
    };
  }, [team.length]);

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
            <h2 className="font-display font-bold text-2xl mb-5" style={{ color: '#2b9348' }}>Our Vision</h2>
            <p className="leading-relaxed text-lg" style={{ color: '#475569' }}>To be the world's foremost center for continuum research, unlocking the hidden architecture of reality through rigorous scientific inquiry and transformative innovation.</p>
          </div>
          <div className="card-flat p-10" style={{ borderColor: '#bbf7d0' }}>
            <h2 className="font-display font-bold text-2xl mb-5" style={{ color: '#2b9348' }}>Our Mission</h2>
            <p className="leading-relaxed text-lg" style={{ color: '#475569' }}>We advance human knowledge by investigating the continuous nature of physical systems — from quantum fields to cosmic structures — and translate our discoveries into technologies that benefit society.</p>
          </div>
        </div>
      </section>

      <section className="public-section-alt py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            {/* <div className="section-tag">What Drives Us</div> */}
            <h2 className="font-display font-bold text-3xl md:text-4xl" style={{ color: '#0f172a' }}>Core Values</h2>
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

      <section className="public-section py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            {/* <div className="section-tag">Leadership</div> */}
            <h2 className="font-display font-bold text-3xl md:text-4xl" style={{ color: '#0f172a' }}>Research Leadership</h2>
          </div>
          {team.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <p style={{ color: '#64748b' }}>No team members found</p>
            </div>
          ) : (
            <div className="relative">
              {team.length > 1 && (
                <div className="mb-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => scrollLeadership(-1)}
                    className="w-10 h-10 rounded-full border flex items-center justify-center transition-all hover:-translate-y-0.5"
                    style={{ borderColor: '#9bd6ad', color: '#176534', background: 'white' }}
                    aria-label="Scroll leadership cards left"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollLeadership(1)}
                    className="w-10 h-10 rounded-full border flex items-center justify-center transition-all hover:-translate-y-0.5"
                    style={{ borderColor: '#9bd6ad', color: '#176534', background: 'white' }}
                    aria-label="Scroll leadership cards right"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              )}

              <div
                ref={leadershipScrollerRef}
                className="leadership-scroller overflow-x-auto pb-5"
                onPointerDown={pauseLeadershipAutoScroll}
                onWheel={pauseLeadershipAutoScroll}
                onTouchStart={pauseLeadershipAutoScroll}
                onScroll={normalizeLeadershipScroll}
                style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}
              >
                <div className="flex gap-6 pr-6">
                  {leadershipCards.map((m, idx) => (
                    <div
                      key={`${m.id}-${idx}`}
                      className="card p-6 text-center flex-shrink-0"
                      style={{ width: 'min(86vw, 360px)', scrollSnapAlign: 'start' }}
                    >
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
            </div>
          )}
        </div>
      </section>

      <style>{`
        .leadership-scroller::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </PublicLayout>
  );
}
