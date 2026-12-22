import PhotoCarousel from '../components/PhotoCarousel';
import { connectionPhotos } from '../data/seminarPhotos';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import ContentIcon from '../components/ContentIcon';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';
import usePageContent from '../hooks/usePageContent';

function normalizeTeamMember(member) {
  return {
    ...member,
    initials:
      member.initials ||
      member.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    color: member.color || '#2b9348',
  };
}

export default function AboutPage() {
  const shouldReduceMotion = useReducedMotion();

  const { content } = usePageContent('about');

  const [team, setTeam] = useState([]);

  const leadershipScrollerRef = useRef(null);
  const autoScrollPausedRef = useRef(false);
  const pauseTimeoutRef = useRef(null);
  const animationFrameRef = useRef(null);
  const lastFrameTimeRef = useRef(null);

  const leadershipCards = team.length > 1 ? [...team, ...team, ...team] : team;

  // Common scroll animation settings
  const getScrollAnimation = (delay = 0, y = 30) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y },
    whileInView: shouldReduceMotion ? undefined : { opacity: 1, y: 0 },
    viewport: {
      once: true,
      amount: 0.15,
    },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.7,
      delay: shouldReduceMotion ? 0 : delay,
      ease: 'easeOut',
    },
  });

  useEffect(() => {
    api
      .get('/team')
      .then((response) => {
        const members = (response.data.team || []).map(normalizeTeamMember);
        setTeam(members);
      })
      .catch(() => {
        setTeam([]);
      });
  }, []);

  const normalizeLeadershipScroll = useCallback(() => {
    const scroller = leadershipScrollerRef.current;
    if (!scroller || team.length <= 1) return;

    const loopWidth = scroller.scrollWidth / 3;
    if (loopWidth <= scroller.clientWidth) return;

    if (scroller.scrollLeft >= loopWidth * 2) {
      scroller.scrollLeft -= loopWidth;
    } else if (scroller.scrollLeft <= 0) {
      scroller.scrollLeft += loopWidth;
    }
  }, [team.length]);

  const pauseLeadershipAutoScroll = () => {
    autoScrollPausedRef.current = true;

    window.clearTimeout(pauseTimeoutRef.current);

    pauseTimeoutRef.current = window.setTimeout(() => {
      autoScrollPausedRef.current = false;
    }, 4500);
  };

  const scrollLeadership = (direction) => {
    const scroller = leadershipScrollerRef.current;
    if (!scroller) return;

    pauseLeadershipAutoScroll();

    const amount = Math.min(scroller.clientWidth * 0.85, 720);

    if (direction < 0 && scroller.scrollLeft <= 4 && team.length > 1) {
      scroller.scrollLeft = scroller.scrollWidth / 3;
    }

    scroller.scrollBy({
      left: direction * amount,
      behavior: 'smooth',
    });
  };

  // Leadership carousel automatic scrolling
  useEffect(() => {
    if (team.length <= 1 || shouldReduceMotion) return undefined;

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
      lastFrameTimeRef.current = null;
    };
  }, [team.length, normalizeLeadershipScroll, shouldReduceMotion]);

  const hero = content.hero || {};
  const values = Array.isArray(content.values) ? content.values : [];

  return (
    <PublicLayout>
      {/* HERO SECTION */}
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-50" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <motion.h1
            className="font-display font-black mb-6 gradient-text"
            style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}
            {...getScrollAnimation(0, 30)}
          >
            {hero.title}
          </motion.h1>

          <motion.p
            className="text-lg max-w-2xl mx-auto"
            style={{ color: '#475569' }}
            {...getScrollAnimation(0.15, 25)}
          >
            {hero.description}
          </motion.p>
        </div>
      </section>

      {/* VISION AND MISSION */}
      <section className="public-section py-20">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-8">
          <motion.div
            className="card-flat p-10"
            style={{ borderColor: '#bae6fd' }}
            {...getScrollAnimation(0, 35)}
            whileHover={shouldReduceMotion ? undefined : { y: -5 }}
          >
            <h2
              className="font-display font-bold text-2xl mb-5"
              style={{ color: '#2b9348' }}
            >
              Our Vision
            </h2>

            <p className="leading-relaxed text-lg" style={{ color: '#475569' }}>
              {content.vision}
            </p>
          </motion.div>

          <motion.div
            className="card-flat p-10"
            style={{ borderColor: '#bbf7d0' }}
            {...getScrollAnimation(0.15, 35)}
            whileHover={shouldReduceMotion ? undefined : { y: -5 }}
          >
            <h2
              className="font-display font-bold text-2xl mb-5"
              style={{ color: '#2b9348' }}
            >
              Our Mission
            </h2>

            <p className="leading-relaxed text-lg" style={{ color: '#475569' }}>
              {content.mission}
            </p>
          </motion.div>
        </div>
      </section>

      {/* CORE VALUES */}
      <section className="public-section-alt py-14">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-8"
            {...getScrollAnimation(0, 25)}
          >
            <h2
              className="font-display font-bold text-3xl md:text-4xl"
              style={{ color: '#0f172a' }}
            >
              {content.values_section_title}
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {values.map((value, idx) => (
              <motion.div
                key={value.title}
                className="h-full"
                {...getScrollAnimation(idx * 0.12, 35)}
                whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.3,
                }}
              >
                <div className="card p-7 h-full">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                    style={{
                      background: value.bg,
                      color: value.color,
                    }}
                  >
                    <ContentIcon icon={value.icon} title={value.title} />
                  </div>

                  <h3
                    className="font-semibold text-lg mb-2"
                    style={{ color: '#0f172a' }}
                  >
                    {value.title}
                  </h3>

                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: '#64748b' }}
                  >
                    {value.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* LEADERSHIP TEAM */}
      <section className="public-section py-14">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="text-center mb-8"
            {...getScrollAnimation(0, 25)}
          >
            <h2
              className="font-display font-bold text-3xl md:text-4xl"
              style={{ color: '#0f172a' }}
            >
              {content.leadership_title}
            </h2>
          </motion.div>

          {team.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <p style={{ color: '#64748b' }}>No team members found</p>
            </div>
          ) : (
            <div className="relative">
              {/* CAROUSEL CONTROLS */}
              {team.length > 1 && (
                <motion.div
                  className="mb-4 flex justify-end gap-2"
                  {...getScrollAnimation(0, 15)}
                >
                  <button
                    type="button"
                    onClick={() => scrollLeadership(-1)}
                    className="w-10 h-10 rounded-full border flex items-center justify-center transition-all hover:-translate-y-0.5"
                    style={{
                      borderColor: '#9bd6ad',
                      color: '#176534',
                      background: 'white',
                    }}
                    aria-label="Scroll leadership cards left"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollLeadership(1)}
                    className="w-10 h-10 rounded-full border flex items-center justify-center transition-all hover:-translate-y-0.5"
                    style={{
                      borderColor: '#9bd6ad',
                      color: '#176534',
                      background: 'white',
                    }}
                    aria-label="Scroll leadership cards right"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </motion.div>
              )}

              {/* LEADERSHIP CARDS */}
              <div
                ref={leadershipScrollerRef}
                className="leadership-scroller overflow-x-auto pb-5"
                onPointerDown={pauseLeadershipAutoScroll}
                onWheel={pauseLeadershipAutoScroll}
                onTouchStart={pauseLeadershipAutoScroll}
                onScroll={normalizeLeadershipScroll}
                style={{
                  scrollSnapType: 'x mandatory',
                  scrollbarWidth: 'none',
                }}
              >
                <div className="flex gap-6 pr-6">
                  {leadershipCards.map((member, idx) => (
                    <motion.div
                      key={`${member.id}-${idx}`}
                      className="card p-6 text-center flex-shrink-0"
                      style={{
                        width: 'min(86vw, 360px)',
                        scrollSnapAlign: 'start',
                      }}
                      {...getScrollAnimation((idx % team.length) * 0.1, 25)}
                      whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                    >
                      {member.image ? (
                        <motion.img
                          src={getImageUrl(member.image)}
                          alt={member.name}
                          className="w-16 h-16 rounded-full mx-auto mb-4 object-cover"
                          style={{
                            border: `2px solid ${member.color}`,
                          }}
                          whileHover={
                            shouldReduceMotion ? undefined : { scale: 1.08 }
                          }
                          transition={{ duration: 0.25 }}
                        />
                      ) : (
                        <div
                          className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center font-display font-bold text-xl"
                          style={{
                            background: `${member.color}18`,
                            color: member.color,
                            border: `2px solid ${member.color}30`,
                          }}
                        >
                          {member.initials}
                        </div>
                      )}

                      <h3
                        className="font-semibold mb-1"
                        style={{ color: '#0f172a' }}
                      >
                        {member.name}
                      </h3>

                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: '#64748b' }}
                      >
                        {member.role}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <PhotoCarousel photos={connectionPhotos} title="A community built on connection" description="Faces and moments from our seminar, bringing people together around scientific discovery." />

      <style>{`
        .leadership-scroller::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </PublicLayout>
  );
}
