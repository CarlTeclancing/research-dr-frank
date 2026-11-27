import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import ContentIcon from '../components/ContentIcon';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';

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

const formatEventDate = (date, time) => {
  if (!date) return '';

  const dateValue = new Date(
    `${String(date).slice(0, 10)}T${time || '12:00:00'}`,
  );

  if (Number.isNaN(dateValue.getTime())) return '';

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Douala',
  }).format(dateValue);
};

const formatEventTime = (time) => {
  if (!time) return '';

  const [hours, minutes] = String(time).split(':');

  return new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Africa/Douala',
  }).format(new Date(`2000-01-01T${hours}:${minutes}:00`));
};

export default function ActivityDetailPage() {
  const { slug } = useParams();
  const shouldReduceMotion = useReducedMotion();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImage, setActiveImage] = useState(null);

  // Load event details.
  useEffect(() => {
    let active = true;

    const loadEvent = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get(
          `/activities/events/${encodeURIComponent(slug)}`,
        );

        if (!active) return;

        setEvent(response.data.event || null);
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.status === 404
            ? 'This activity could not be found or is no longer available.'
            : err.response?.data?.message ||
                'Unable to load this activity. Please try again.',
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadEvent();

    return () => {
      active = false;
    };
  }, [slug]);

  const images = event?.images || [];

  // Handle lightbox keyboard navigation.
  useEffect(() => {
    if (activeImage === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveImage(null);
      }

      if (e.key === 'ArrowRight' && images.length > 0) {
        setActiveImage((current) => (current + 1) % images.length);
      }

      if (e.key === 'ArrowLeft' && images.length > 0) {
        setActiveImage(
          (current) => (current - 1 + images.length) % images.length,
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeImage, images.length]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="min-h-screen flex items-center justify-center">
          <motion.div
            className="w-10 h-10 rounded-full border-2 animate-spin"
            style={{
              borderColor: '#45b85f',
              borderTopColor: 'transparent',
            }}
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </PublicLayout>
    );
  }

  if (error || !event) {
    return (
      <PublicLayout>
        <section className="min-h-screen flex items-center justify-center px-6">
          <motion.div
            className="text-center max-w-lg"
            {...getRevealAnimation(shouldReduceMotion, 0, 20)}
          >
            <motion.div
              className="w-16 h-16 mx-auto mb-5 flex items-center justify-center rounded-full"
              style={{ background: '#dcfce7', color: '#2b9348' }}
              initial={shouldReduceMotion ? false : { scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <ContentIcon icon="science" title="Activity unavailable" />
            </motion.div>

            <h1 className="font-display font-bold text-2xl mb-3">
              Activity Not Found
            </h1>

            <p className="mb-6" style={{ color: '#64748b' }}>
              {error || 'This activity is currently unavailable.'}
            </p>

            <Link to="/activities" className="btn-primary inline-flex">
              Back to Activities
            </Link>
          </motion.div>
        </section>
      </PublicLayout>
    );
  }

  const coverImage = event.cover_image_url;

  return (
    <PublicLayout>
      {/* HERO */}
      <section className="brand-hero relative pt-40 pb-16 overflow-hidden">
        <motion.div
          className="dot-bg absolute inset-0 opacity-50"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ duration: 1 }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-6">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
          >
            <Link
              to="/activities"
              className="inline-flex items-center gap-2 text-sm font-semibold mb-8"
              style={{ color: '#2b9348', textDecoration: 'none' }}
            >
              <span aria-hidden="true">←</span>
              Back to Activities
            </Link>
          </motion.div>

          {event.category_name && (
            <motion.span
              className="block text-xs font-mono tracking-widest uppercase mb-4"
              style={{ color: '#2b9348' }}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
            >
              {event.category_name}
            </motion.span>
          )}

          <motion.h1
            className="font-display font-black gradient-text mb-6"
            style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: 'easeOut' }}
          >
            {event.title}
          </motion.h1>

          {/* EVENT INFORMATION */}
          <motion.div
            className="flex flex-wrap items-center gap-x-7 gap-y-4 text-sm"
            style={{ color: '#475569' }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3 }}
          >
            {event.event_date && (
              <div className="inline-flex items-center gap-2">
                <span
                  className="flex items-center justify-center w-9 h-9 rounded-full shrink-0"
                  style={{ background: '#dcfce7', color: '#2b9348' }}
                >
                  <ContentIcon icon="calendar" title="Event date" />
                </span>

                <span>
                  {formatEventDate(event.event_date, event.event_time)}
                </span>
              </div>
            )}

            {event.event_time && (
              <div className="inline-flex items-center gap-2">
                <span
                  className="flex items-center justify-center w-9 h-9 rounded-full shrink-0"
                  style={{ background: '#dcfce7', color: '#2b9348' }}
                >
                  <ContentIcon icon="clock" title="Event time" />
                </span>

                <span>{formatEventTime(event.event_time)}</span>
              </div>
            )}

            {event.location && (
              <div className="inline-flex items-center gap-2">
                <span
                  className="flex items-center justify-center w-9 h-9 rounded-full shrink-0"
                  style={{ background: '#dcfce7', color: '#2b9348' }}
                >
                  <ContentIcon icon="location" title="Event location" />
                </span>

                <span>{event.location}</span>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* EVENT DETAILS */}
      <section className="public-section py-16">
        <div className="max-w-6xl mx-auto px-6">
          {/* COVER IMAGE */}
          {coverImage && (
            <motion.div
              className="mb-12 rounded-2xl overflow-hidden"
              {...getRevealAnimation(shouldReduceMotion, 0, 30)}
            >
              <motion.img
                src={getImageUrl(coverImage)}
                alt={event.title}
                className="w-full max-h-[520px] object-cover"
                initial={shouldReduceMotion ? false : { scale: 1.04 }}
                whileInView={shouldReduceMotion ? undefined : { scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
            </motion.div>
          )}

          {/* DESCRIPTION */}
          <motion.div
            className="max-w-4xl mx-auto mb-16"
            {...getRevealAnimation(shouldReduceMotion, 0, 25)}
          >
            <h2
              className="font-display font-bold text-2xl md:text-3xl mb-5"
              style={{ color: '#0f172a' }}
            >
              About This Activity
            </h2>

            <p
              className="text-base leading-8 whitespace-pre-line"
              style={{ color: '#475569' }}
            >
              {event.description || 'No description available.'}
            </p>

            {event.external_url && (
              <motion.a
                href={event.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-6 font-semibold"
                style={{ color: '#2b9348' }}
                whileHover={shouldReduceMotion ? undefined : { x: 4 }}
                transition={{ duration: 0.2 }}
              >
                Learn More
                <span aria-hidden="true">↗</span>
              </motion.a>
            )}
          </motion.div>

          {/* PHOTOGRAPH GALLERY */}
          <div>
            <motion.div
              className="mb-8"
              {...getRevealAnimation(shouldReduceMotion)}
            >
              <span
                className="text-xs font-mono tracking-widest uppercase"
                style={{ color: '#2b9348' }}
              >
                Moments Captured
              </span>

              <h2
                className="font-display font-bold text-3xl md:text-4xl mt-2 mb-3"
                style={{ color: '#0f172a' }}
              >
                Photo Gallery
              </h2>

              <p style={{ color: '#64748b' }}>
                Explore photographs from this activity.
              </p>
            </motion.div>

            {images.length === 0 ? (
              <motion.div
                className="text-center py-16 rounded-xl"
                style={{ background: '#f8fafc', color: '#94a3b8' }}
                {...getRevealAnimation(shouldReduceMotion)}
              >
                <ContentIcon icon="science" title="No photographs available" />

                <p className="mt-3">
                  No photographs have been added to this activity yet.
                </p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {images.map((image, index) => (
                  <motion.button
                    key={image.id}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className="group relative block w-full h-48 md:h-64 overflow-hidden rounded-xl text-left"
                    aria-label={`View photograph ${index + 1}`}
                    {...getRevealAnimation(
                      shouldReduceMotion,
                      (index % 6) * 0.08,
                      25,
                    )}
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : { y: -5, transition: { duration: 0.25 } }
                    }
                  >
                    <motion.img
                      src={getImageUrl(image.image_url)}
                      alt={image.alt_text || image.caption || event.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      whileHover={
                        shouldReduceMotion ? undefined : { scale: 1.07 }
                      }
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />

                    {image.caption && (
                      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 to-transparent">
                        <p className="text-white text-sm">{image.caption}</p>
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* BACK TO ACTIVITIES */}
          <motion.div
            className="text-center mt-16"
            {...getRevealAnimation(shouldReduceMotion, 0, 20)}
          >
            <Link to="/activities" className="btn-primary inline-flex">
              Explore More Activities
            </Link>
          </motion.div>
        </div>
      </section>

      {/* LIGHTBOX */}
      <AnimatePresence>
        {activeImage !== null && images[activeImage] && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.95)' }}
            role="dialog"
            aria-modal="true"
            aria-label="Photograph viewer"
            onClick={() => setActiveImage(null)}
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.button
              type="button"
              onClick={() => setActiveImage(null)}
              className="absolute top-5 right-5 text-white text-3xl"
              aria-label="Close photograph viewer"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
            >
              &times;
            </motion.button>

            {images.length > 1 && (
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImage(
                    (current) => (current - 1 + images.length) % images.length,
                  );
                }}
                className="absolute left-3 md:left-8 text-white text-4xl p-3"
                aria-label="Previous photograph"
                whileHover={shouldReduceMotion ? undefined : { scale: 1.15 }}
              >
                &#8249;
              </motion.button>
            )}

            <motion.div
              className="max-w-5xl max-h-[85vh] flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={
                shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94 }
              }
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <img
                src={getImageUrl(images[activeImage].image_url)}
                alt={
                  images[activeImage].alt_text ||
                  images[activeImage].caption ||
                  event.title
                }
                className="max-w-full max-h-[75vh] object-contain rounded-lg"
              />

              {images[activeImage].caption && (
                <p className="text-white text-center mt-4">
                  {images[activeImage].caption}
                </p>
              )}

              <p className="text-slate-400 text-sm mt-2">
                {activeImage + 1} of {images.length}
              </p>
            </motion.div>

            {images.length > 1 && (
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImage((current) => (current + 1) % images.length);
                }}
                className="absolute right-3 md:right-8 text-white text-4xl p-3"
                aria-label="Next photograph"
                whileHover={shouldReduceMotion ? undefined : { scale: 1.15 }}
              >
                &#8250;
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </PublicLayout>
  );
}
