import { Link } from 'react-router-dom';
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import PublicLayout from '../components/PublicLayout';
import ContentIcon from '../components/ContentIcon';
import usePageContent from '../hooks/usePageContent';

export default function ServicesPage() {
  const [expandedService, setExpandedService] = useState(null);
  const shouldReduceMotion = useReducedMotion();

  const { content } = usePageContent('services');
  const hero = content.hero || {};
  const services = Array.isArray(content.services) ? content.services : [];
  const cta = content.cta || {};

  const getRevealAnimation = (delay = 0, y = 24) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y },
    whileInView: shouldReduceMotion ? undefined : { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.6,
      delay: shouldReduceMotion ? 0 : delay,
      ease: 'easeOut',
    },
  });

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-50" />

        <motion.div
          className="relative z-10 max-w-7xl mx-auto px-6 text-center"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.7,
            ease: 'easeOut',
          }}
        >
          <motion.h1
            className="font-display font-black mb-6 gradient-text"
            style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.7,
              delay: shouldReduceMotion ? 0 : 0.1,
            }}
          >
            {hero.title}
          </motion.h1>

          <motion.p
            className="text-lg max-w-3xl mx-auto"
            style={{ color: '#475569' }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.7,
              delay: shouldReduceMotion ? 0 : 0.2,
            }}
          >
            {hero.description}
          </motion.p>
        </motion.div>
      </section>

      {/* Services Section */}
      <section className="public-section py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="space-y-6 lg:space-y-8">
            {services.map((service, idx) => (
              <motion.div
                key={service.title}
                className="flex flex-col"
                {...getRevealAnimation(Math.min(idx * 0.08, 0.4), 30)}
              >
                <motion.div
                  onClick={() =>
                    setExpandedService(expandedService === idx ? null : idx)
                  }
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: -3,
                          boxShadow: '0 18px 35px rgba(15, 23, 42, 0.10)',
                        }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.25,
                  }}
                  className="cursor-pointer p-6 md:p-8 rounded-2xl border-2 transition-colors hover:shadow-xl"
                  style={{
                    borderColor: service.color,
                    background: expandedService === idx ? service.bg : 'white',
                    borderLeft: `6px solid ${service.color}`,
                  }}
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <motion.div
                        className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                        style={{
                          background: service.bg,
                          color: service.color,
                        }}
                        whileHover={
                          shouldReduceMotion
                            ? undefined
                            : { scale: 1.08, rotate: 5 }
                        }
                        transition={{ duration: 0.25 }}
                      >
                        <ContentIcon
                          icon={service.icon}
                          title={service.title}
                        />
                      </motion.div>

                      <div className="flex-1">
                        <h3
                          className="font-display font-bold text-xl md:text-2xl mb-2"
                          style={{ color: '#0f172a' }}
                        >
                          {service.title}
                        </h3>

                        <p
                          className="text-sm font-semibold"
                          style={{ color: service.color }}
                        >
                          {service.short}
                        </p>
                      </div>
                    </div>

                    <motion.div
                      className="text-2xl flex-shrink-0 md:hidden"
                      style={{ color: service.color }}
                      animate={{
                        rotate: expandedService === idx ? 45 : 0,
                      }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.2,
                      }}
                    >
                      {expandedService === idx ? '-' : '+'}
                    </motion.div>
                  </div>

                  <p
                    className="text-sm leading-relaxed mb-5"
                    style={{ color: '#64748b' }}
                  >
                    {service.description}
                  </p>

                  {/* Service Coordinator */}
                  <div
                    className="mb-5 rounded-xl px-4 py-3"
                    style={{
                      background: service.bg,
                      border: `2px solid ${service.color}45`,
                      boxShadow: '0 12px 28px rgba(43,147,72,0.10)',
                    }}
                  >
                    <div
                      className="text-xs font-mono font-bold tracking-widest uppercase mb-1"
                      style={{
                        color: service.color,
                        letterSpacing: '0.16em',
                      }}
                    >
                      Service Coordinator
                    </div>

                    <div
                      className="font-display text-lg md:text-xl font-bold leading-snug"
                      style={{ color: '#14532d' }}
                    >
                      {service.coordinator}
                    </div>
                  </div>

                  {/* Service Features */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {(service.features || []).map((feature, featureIdx) => (
                      <motion.span
                        key={feature}
                        initial={
                          shouldReduceMotion
                            ? false
                            : { opacity: 0, scale: 0.9 }
                        }
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.3,
                          delay: shouldReduceMotion
                            ? 0
                            : Math.min(featureIdx * 0.04, 0.3),
                        }}
                        className="text-xs px-2.5 py-1 rounded-full whitespace-nowrap"
                        style={{
                          background: service.bg,
                          color: service.color,
                        }}
                      >
                        {feature}
                      </motion.span>
                    ))}
                  </div>

                  {/* Expand Button */}
                  <motion.button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setExpandedService(expandedService === idx ? null : idx);
                    }}
                    whileHover={
                      shouldReduceMotion ? undefined : { scale: 1.03 }
                    }
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    aria-expanded={expandedService === idx}
                    className="btn-primary w-full md:w-auto justify-center text-sm py-2.5 px-6"
                  >
                    {expandedService === idx ? 'Hide Process' : 'View Process'}
                  </motion.button>
                </motion.div>

                {/* Expandable Process Section */}
                <AnimatePresence initial={false}>
                  {expandedService === idx && (
                    <motion.div
                      key={`process-${service.title}`}
                      initial={
                        shouldReduceMotion
                          ? false
                          : { opacity: 0, height: 0, y: -12 }
                      }
                      animate={{
                        opacity: 1,
                        height: 'auto',
                        y: 0,
                      }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, height: 0, y: -12 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.4,
                        ease: 'easeInOut',
                      }}
                      className="mt-4 rounded-2xl overflow-hidden"
                      style={{ background: service.bg }}
                    >
                      <div className="p-6 md:p-8">
                        <motion.h4
                          className="font-display font-bold text-xl mb-6"
                          style={{ color: '#0f172a' }}
                          initial={
                            shouldReduceMotion ? false : { opacity: 0, y: 10 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.35,
                          }}
                        >
                          OUR PROCESS
                        </motion.h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
                          {(service.process || []).map((step, stepIdx) => (
                            <motion.div
                              key={`${service.title}-${step.step}`}
                              initial={
                                shouldReduceMotion
                                  ? false
                                  : { opacity: 0, y: 20 }
                              }
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: shouldReduceMotion ? 0 : 0.4,
                                delay: shouldReduceMotion
                                  ? 0
                                  : Math.min(stepIdx * 0.1, 0.4),
                              }}
                              whileHover={
                                shouldReduceMotion ? undefined : { y: -4 }
                              }
                              className="bg-white rounded-xl p-5 md:p-6 border border-gray-100"
                            >
                              <div
                                className="text-3xl md:text-4xl font-bold mb-2"
                                style={{ color: service.color }}
                              >
                                {step.step}
                              </div>

                              <h5
                                className="font-display font-semibold text-sm md:text-base mb-2"
                                style={{ color: '#0f172a' }}
                              >
                                {step.title}
                              </h5>

                              <p
                                className="text-xs md:text-sm leading-relaxed"
                                style={{ color: '#64748b' }}
                              >
                                {step.description}
                              </p>
                            </motion.div>
                          ))}
                        </div>

                        <motion.div
                          initial={
                            shouldReduceMotion ? false : { opacity: 0, y: 10 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.4,
                            delay: shouldReduceMotion ? 0 : 0.2,
                          }}
                        >
                          <Link
                            to="/contact"
                            className="btn-primary inline-flex px-6 md:px-8 py-3"
                          >
                            Request Consultation {'->'}
                          </Link>
                        </motion.div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="public-section-cta py-20">
        <motion.div
          className="relative z-10 max-w-3xl mx-auto px-6 text-center"
          {...getRevealAnimation(0, 25)}
        >
          <motion.h2
            className="font-display font-bold text-3xl mb-4"
            style={{ color: '#0f172a' }}
          >
            {cta.title}
          </motion.h2>

          <p className="mb-8 text-lg" style={{ color: '#475569' }}>
            {cta.description}
          </p>

          <motion.div
            whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="inline-flex"
          >
            <Link
              to={cta.link || '/contact'}
              className="btn-primary inline-flex px-8 py-3"
            >
              {cta.label || 'Get Started'}
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </PublicLayout>
  );
}
