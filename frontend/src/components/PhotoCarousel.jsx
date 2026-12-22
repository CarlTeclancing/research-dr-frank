import { useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export default function PhotoCarousel({ photos, title, description, compact = false }) {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const touchStart = useRef(null);

  useEffect(() => {
    if (!playing || interacting || reduceMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(current => (current + 1) % photos.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [playing, interacting, reduceMotion, photos.length]);

  const move = (step) => setIndex(current => (current + step + photos.length) % photos.length);

  return (
    <motion.section
      className={`photo-showcase ${compact ? 'photo-showcase--compact' : ''}`}
      aria-labelledby={id}
      aria-roledescription="carousel"
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: reduceMotion ? 0 : 0.6 }}
    >
      <div className="photo-showcase__heading">
        <p className="photo-showcase__eyebrow">Life at CoReCe</p>
        <h2 id={id}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <div
        className="photo-carousel"
        onMouseEnter={() => setInteracting(true)}
        onMouseLeave={() => setInteracting(false)}
        onFocusCapture={() => setInteracting(true)}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
        }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            move(event.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        <div
          className={`photo-carousel__stage ${photos[index].portrait ? 'photo-carousel__stage--portrait' : ''}`}
          onTouchStart={event => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
          onTouchEnd={event => {
            if (!touchStart.current) return;
            const dx = event.changedTouches[0].clientX - touchStart.current.x;
            const dy = event.changedTouches[0].clientY - touchStart.current.y;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
            touchStart.current = null;
          }}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          {photos.map((photo, position) => (
            <figure key={photo.src} className={`photo-carousel__slide ${position === index ? 'is-active' : ''}`}
              aria-hidden={position !== index} role="group" aria-roledescription="slide"
              aria-label={`${position + 1} of ${photos.length}`}>
              <img src={photo.src} alt={photo.alt} loading={compact && position === 0 ? 'eager' : 'lazy'}
                fetchPriority={compact && position === 0 ? 'high' : 'auto'}
                width={photo.portrait ? 960 : 1280} height={photo.portrait ? 1280 : 960} />
            </figure>
          ))}
        </div>
        <div className="photo-carousel__toolbar">
          <p aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
            <span className="photo-carousel__count">{String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
            <span className="photo-carousel__caption">{photos[index].alt}</span>
          </p>
          <div className="photo-carousel__controls">
            {!reduceMotion && <button type="button" onClick={() => setPlaying(value => !value)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}>{playing ? 'Pause' : 'Play'}</button>}
            <button type="button" onClick={() => move(-1)} aria-label="Previous photo">←</button>
            <button type="button" onClick={() => move(1)} aria-label="Next photo">→</button>
          </div>
        </div>
        {!compact && <div className="photo-carousel__thumbnails" aria-label="Choose a photo">
          {photos.map((photo, position) => (
            <button key={photo.src} type="button" onClick={() => setIndex(position)}
              aria-label={`Show photo ${position + 1}: ${photo.alt}`} aria-pressed={position === index}>
              <img src={photo.src} alt="" loading="lazy" width="96" height="72" />
            </button>
          ))}
        </div>}
      </div>
    </motion.section>
  );
}
