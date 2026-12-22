import PhotoCarousel from '../components/PhotoCarousel';
import { communityPhotos, connectionPhotos } from '../data/seminarPhotos';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import ContentIcon from '../components/ContentIcon';
import PublicLayout from '../components/PublicLayout';
import api, { getImageUrl } from '../utils/api';
import usePageContent from '../hooks/usePageContent';

const PAGE_SIZE = 9;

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
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Douala',
  }).format(dateValue);
};

const EventImage = ({ event, className = '' }) => {
  const image = event.cover_image_url;

  if (!image) {
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{ background: '#dcfce7', color: '#2b9348' }}
      >
        <ContentIcon icon="science" title="Activity photograph unavailable" />
      </div>
    );
  }

  return (
    <img
      src={getImageUrl(image)}
      alt={event.title || 'CoReCe activity'}
      className={className}
      loading="lazy"
    />
  );
};

const EventCard = ({ event, ctaLabel = 'View Event', delay = 0 }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      className="card overflow-hidden group"
      {...getRevealAnimation(shouldReduceMotion, delay, 30)}
      whileHover={
        shouldReduceMotion
          ? undefined
          : { y: -6, transition: { duration: 0.25 } }
      }
    >
      <Link
        to={`/activities/${event.slug}`}
        className="block h-52 overflow-hidden"
        aria-label={`View ${event.title}`}
      >
        <motion.div
          className="w-full h-full"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <EventImage event={event} className="w-full h-full object-cover" />
        </motion.div>
      </Link>

      <div className="p-6">
        {event.category_name && (
          <span
            className="text-xs font-mono tracking-widest uppercase"
            style={{ color: '#2b9348' }}
          >
            {event.category_name}
          </span>
        )}

        <h3 className="font-display font-bold text-xl mt-2 mb-3 leading-snug">
          {event.title}
        </h3>

        {event.description && (
          <p
            className="text-sm leading-relaxed mb-4"
            style={{
              color: '#64748b',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {event.description.replace(/<[^>]*>/g, ' ')}
          </p>
        )}

        <div className="space-y-2 text-xs mb-5" style={{ color: '#64748b' }}>
          {event.event_date && (
            <div className="flex items-center gap-2">
              <ContentIcon icon="calendar" title="Event date" />
              <span>{formatEventDate(event.event_date, event.event_time)}</span>
            </div>
          )}

          {event.event_time && (
            <div className="flex items-center gap-2">
              <ContentIcon icon="clock" title="Event time" />
              <span>{event.event_time}</span>
            </div>
          )}

          {event.location && (
            <div className="flex items-center gap-2">
              <ContentIcon icon="location" title="Location" />
              <span>{event.location}</span>
            </div>
          )}
        </div>

        <Link
          to={`/activities/${event.slug}`}
          className="inline-flex items-center gap-2 text-sm font-bold"
          style={{ color: '#2b9348', textDecoration: 'none' }}
        >
          {ctaLabel}
          <motion.span
            aria-hidden="true"
            animate={shouldReduceMotion ? undefined : { x: [0, 4, 0] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            →
          </motion.span>
        </Link>
      </div>
    </motion.article>
  );
};

export default function ActivitiesPages() {
  const shouldReduceMotion = useReducedMotion();
  const { content } = usePageContent('activities');

  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loadingUpcoming, setLoadingUpcoming] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [year, setYear] = useState('');
  const [sort, setSort] = useState('newest');

  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);

  const hero = content.hero || {};
  const upcomingSection = content.upcoming_section || {};
  const gallerySection = content.gallery_section || {};

  // Load upcoming events and activity categories.
  useEffect(() => {
    let active = true;

    const loadInitialData = async () => {
      try {
        const [upcomingResponse, categoriesResponse] = await Promise.all([
          api.get('/activities/events/upcoming', {
            params: { limit: 3, offset: 0 },
          }),
          api.get('/activities/categories'),
        ]);

        if (!active) return;

        setUpcomingEvents(upcomingResponse.data.events || []);
        setCategories(categoriesResponse.data.categories || []);
      } catch (err) {
        if (active) {
          console.error('Unable to load Activities page data:', err);
        }
      } finally {
        if (active) setLoadingUpcoming(false);
      }
    };

    loadInitialData();

    return () => {
      active = false;
    };
  }, []);

  // Load completed events whenever filters or pagination change.
  useEffect(() => {
    let active = true;

    const loadEvents = async () => {
      setLoadingEvents(true);
      setError('');

      try {
        const response = await api.get('/activities/events', {
          params: {
            search: search.trim() || undefined,
            category: category || undefined,
            year: year || undefined,
            sort,
            limit: PAGE_SIZE,
            offset,
          },
        });

        if (!active) return;

        setEvents(response.data.events || []);
        setTotal(Number(response.data.total) || 0);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load activity photographs. Please try again.',
          );
        }
      } finally {
        if (active) setLoadingEvents(false);
      }
    };

    const timeout = setTimeout(loadEvents, 300);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [search, category, year, sort, offset]);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setYear('');
    setSort('newest');
    setOffset(0);
  };

  const hasActiveFilters = Boolean(search || category || year);

  const bannerImage = hero.banner_image ? getImageUrl(hero.banner_image) : '';

  return (
    <PublicLayout>
      {/* HERO */}
      <section
        className="brand-hero relative pt-40 pb-24 overflow-hidden"
        style={
          bannerImage
            ? {
                backgroundImage: `linear-gradient(rgba(255,255,255,0.88), rgba(255,255,255,0.92)), url("${bannerImage}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : {}
        }
      >
        <motion.div
          className="dot-bg absolute inset-0 opacity-50"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ duration: 1 }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <motion.h1
            className="font-display font-black mb-6 gradient-text"
            style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          >
            {hero.title || 'Our Activities'}
          </motion.h1>

          <motion.p
            className="text-lg max-w-2xl mx-auto"
            style={{ color: '#475569' }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: 'easeOut' }}
          >
            {hero.description ||
              'Discover our events, initiatives, and activities at CoReCe.'}
          </motion.p>
        </div>
      </section>

      <PhotoCarousel photos={[...communityPhotos, ...connectionPhotos]} title="Seminar in pictures" description="Bridging theory, computation, and applied innovation. Explore moments with the Continua Research Center community." />

      {/* UPCOMING EVENTS */}
      {!loadingUpcoming && upcomingEvents.length > 0 && (
        <motion.section
          className="public-section py-20"
          {...getRevealAnimation(shouldReduceMotion, 0, 20)}
        >
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              className="mb-10"
              {...getRevealAnimation(shouldReduceMotion)}
            >
              <span
                className="text-xs font-mono tracking-widest uppercase"
                style={{ color: '#2b9348' }}
              >
                What's Coming
              </span>

              <h2
                className="font-display font-bold text-3xl md:text-4xl mt-2 mb-3"
                style={{ color: '#0f172a' }}
              >
                {upcomingSection.title || 'Upcoming Events'}
              </h2>

              <p style={{ color: '#64748b' }}>
                {upcomingSection.description ||
                  'Explore our upcoming events and activities.'}
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map((event, index) => (
                <EventCard
                  key={event.id}
                  event={event}
                  delay={index * 0.12}
                  ctaLabel={gallerySection.cta_label || 'View Event'}
                />
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {/* ACTIVITY GALLERY */}
      <section className="public-section-alt py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="mb-10"
            {...getRevealAnimation(shouldReduceMotion)}
          >
            <span
              className="text-xs font-mono tracking-widest uppercase"
              style={{ color: '#2b9348' }}
            >
              Moments at CoReCe
            </span>

            <h2
              className="font-display font-bold text-3xl md:text-4xl mt-2 mb-3"
              style={{ color: '#0f172a' }}
            >
              {gallerySection.title || 'Activity Gallery'}
            </h2>

            <p style={{ color: '#64748b' }}>
              {gallerySection.description ||
                'Explore moments captured from our events and activities.'}
            </p>
          </motion.div>

          {/* SEARCH AND FILTERS */}
          <motion.div
            className="card-flat p-5 mb-10"
            {...getRevealAnimation(shouldReduceMotion, 0.1, 20)}
            whileHover={
              shouldReduceMotion
                ? undefined
                : { y: -2, transition: { duration: 0.25 } }
            }
          >
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="activity-search"
                  className="label-light block mb-2"
                >
                  Search activities
                </label>

                <input
                  id="activity-search"
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setOffset(0);
                  }}
                  placeholder="Search title, description or location..."
                  className="input-light w-full"
                />
              </div>

              <div>
                <label
                  htmlFor="activity-category"
                  className="label-light block mb-2"
                >
                  Category
                </label>

                <select
                  id="activity-category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setOffset(0);
                  }}
                  className="select-light w-full"
                >
                  <option value="">All categories</option>

                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="activity-year"
                  className="label-light block mb-2"
                >
                  Year
                </label>

                <input
                  id="activity-year"
                  type="number"
                  min="1900"
                  max="9999"
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    setOffset(0);
                  }}
                  placeholder="All years"
                  className="input-light w-full"
                />
              </div>

              <div>
                <label
                  htmlFor="activity-sort"
                  className="label-light block mb-2"
                >
                  Sort by
                </label>

                <select
                  id="activity-sort"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setOffset(0);
                  }}
                  className="select-light w-full"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <motion.div
                className="mt-4 flex justify-end"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sm font-semibold"
                  style={{ color: '#2b9348' }}
                >
                  Reset filters
                </button>
              </motion.div>
            )}
          </motion.div>

          {/* GALLERY RESULTS */}
          {loadingEvents ? (
            <motion.div
              className="flex justify-center py-16"
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div
                className="w-10 h-10 rounded-full border-2 animate-spin"
                style={{
                  borderColor: '#45b85f',
                  borderTopColor: 'transparent',
                }}
              />
            </motion.div>
          ) : error ? (
            <motion.div
              className="text-center py-16 rounded-xl"
              style={{ background: '#fff1f2', color: '#be123c' }}
              role="alert"
              {...getRevealAnimation(shouldReduceMotion)}
            >
              <p>{error}</p>

              <button
                type="button"
                onClick={() => setOffset((current) => current)}
                className="mt-4 font-bold underline"
              >
                Try again
              </button>
            </motion.div>
          ) : events.length === 0 ? (
            <motion.div
              className="text-center py-16"
              style={{ color: '#94a3b8' }}
              {...getRevealAnimation(shouldReduceMotion)}
            >
              <div
                className="w-14 h-14 mx-auto mb-4 flex items-center justify-center rounded-full"
                style={{ background: '#dcfce7', color: '#2b9348' }}
              >
                <ContentIcon icon="science" title="No activities available" />
              </div>

              <p className="font-semibold text-lg mb-2">
                {gallerySection.empty_state ||
                  'No activity photographs available yet.'}
              </p>

              <p className="text-sm">Please check back later for updates.</p>
            </motion.div>
          ) : (
            <>
              <motion.div
                className="flex items-center justify-between mb-6"
                {...getRevealAnimation(shouldReduceMotion, 0, 12)}
              >
                <p className="text-sm" style={{ color: '#64748b' }}>
                  Showing {offset + 1}–{Math.min(offset + events.length, total)}{' '}
                  of {total} activities
                </p>
              </motion.div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event, index) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    delay={index * 0.08}
                    ctaLabel={gallerySection.cta_label || 'View Event'}
                  />
                ))}
              </div>

              {/* PAGINATION */}
              {total > PAGE_SIZE && (
                <motion.div
                  className="flex justify-center items-center gap-4 mt-12"
                  {...getRevealAnimation(shouldReduceMotion, 0, 15)}
                >
                  <button
                    type="button"
                    disabled={offset === 0}
                    onClick={() =>
                      setOffset((current) => Math.max(0, current - PAGE_SIZE))
                    }
                    className="btn-outline disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>

                  <span className="text-sm" style={{ color: '#64748b' }}>
                    Page {Math.floor(offset / PAGE_SIZE) + 1} of{' '}
                    {Math.ceil(total / PAGE_SIZE)}
                  </span>

                  <button
                    type="button"
                    disabled={offset + PAGE_SIZE >= total}
                    onClick={() => setOffset((current) => current + PAGE_SIZE)}
                    className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </motion.div>
              )}
            </>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
