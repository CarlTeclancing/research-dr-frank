import { Link } from 'react-router-dom';
import { useState } from 'react';
import PublicLayout from '../components/PublicLayout';
import ContentIcon from '../components/ContentIcon';
import usePageContent from '../hooks/usePageContent';

export default function ServicesPage() {
  const [expandedService, setExpandedService] = useState(null);
  const { content } = usePageContent('services');
  const hero = content.hero || {};
  const services = Array.isArray(content.services) ? content.services : [];
  const cta = content.cta || {};

  return (
    <PublicLayout>
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-50" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <h1 className="font-display font-black mb-6 gradient-text animate-fade-in-up" style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}>{hero.title}</h1>
          <p className="text-lg max-w-3xl mx-auto animate-fade-in-up delay-100" style={{ color: '#475569' }}>{hero.description}</p>
        </div>
      </section>

      <section className="public-section py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="space-y-6 lg:space-y-8">
            {services.map((service, idx) => (
              <div key={service.title} className="flex flex-col">
                <div
                  onClick={() => setExpandedService(expandedService === idx ? null : idx)}
                  className="cursor-pointer p-6 md:p-8 rounded-2xl border-2 transition-all hover:shadow-xl"
                  style={{
                    borderColor: service.color,
                    background: expandedService === idx ? service.bg : 'white',
                    borderLeft: `6px solid ${service.color}`,
                  }}
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: service.bg, color: service.color }}>
                        <ContentIcon icon={service.icon} title={service.title} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-display font-bold text-xl md:text-2xl mb-2" style={{ color: '#0f172a' }}>
                          {service.title}
                        </h3>
                        <p className="text-sm font-semibold" style={{ color: service.color }}>
                          {service.short}
                        </p>
                      </div>
                    </div>
                    <div className="text-2xl flex-shrink-0 md:hidden" style={{ color: service.color }}>
                      {expandedService === idx ? '-' : '+'}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed mb-5" style={{ color: '#64748b' }}>
                    {service.description}
                  </p>

                  <div className="mb-5 rounded-xl px-4 py-3" style={{ background: service.bg, border: `2px solid ${service.color}45`, boxShadow: '0 12px 28px rgba(43,147,72,0.10)' }}>
                    <div className="text-xs font-mono font-bold tracking-widest uppercase mb-1" style={{ color: service.color, letterSpacing: '0.16em' }}>
                      Service Coordinator
                    </div>
                    <div className="font-display text-lg md:text-xl font-bold leading-snug" style={{ color: '#14532d' }}>
                      {service.coordinator}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {(service.features || []).map(feature => (
                      <span key={feature} className="text-xs px-2.5 py-1 rounded-full whitespace-nowrap" style={{ background: service.bg, color: service.color }}>
                        {feature}
                      </span>
                    ))}
                  </div>

                  <button onClick={() => setExpandedService(expandedService === idx ? null : idx)} className="btn-primary w-full md:w-auto justify-center text-sm py-2.5 px-6">
                    {expandedService === idx ? 'Hide Process' : 'View Process'}
                  </button>
                </div>

                {expandedService === idx && (
                  <div className="mt-4 p-6 md:p-8 rounded-2xl" style={{ background: service.bg }}>
                    <h4 className="font-display font-bold text-xl mb-6" style={{ color: '#0f172a' }}>
                      OUR PROCESS
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
                      {(service.process || []).map((step) => (
                        <div key={`${service.title}-${step.step}`} className="bg-white rounded-xl p-5 md:p-6 border border-gray-100">
                          <div className="text-3xl md:text-4xl font-bold mb-2" style={{ color: service.color }}>
                            {step.step}
                          </div>
                          <h5 className="font-display font-semibold text-sm md:text-base mb-2" style={{ color: '#0f172a' }}>
                            {step.title}
                          </h5>
                          <p className="text-xs md:text-sm leading-relaxed" style={{ color: '#64748b' }}>
                            {step.description}
                          </p>
                        </div>
                      ))}
                    </div>
                    <Link to="/contact" className="btn-primary inline-flex px-6 md:px-8 py-3">
                      Request Consultation {'->'}
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="public-section-cta py-20">
        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-display font-bold text-3xl mb-4" style={{ color: '#0f172a' }}>
            {cta.title}
          </h2>
          <p className="mb-8 text-lg" style={{ color: '#475569' }}>
            {cta.description}
          </p>
          <Link to={cta.link || '/contact'} className="btn-primary inline-flex px-8 py-3">
            {cta.label || 'Get Started'}
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
