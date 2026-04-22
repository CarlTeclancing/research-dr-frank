import { Link } from 'react-router-dom';
import { useState } from 'react';
import PublicLayout from '../components/PublicLayout';

const SERVICES = [
  {
    icon: '◎',
    title: 'Research Consulting',
    color: '#2b9348',
    bg: '#dcfce7',
    short: 'Expert guidance for complex scientific challenges.',
    coordinator: 'Dr. Mbieda Petmegni Duplex',
    desc: 'Our senior researchers provide in-depth consulting for projects in continuum mechanics, fluid dynamics, materials science, and related fields.',
    features: ['Project scoping & planning', 'Theoretical framework development', 'Experimental design support', 'Results interpretation', 'Technical report writing'],
    process: [
      { step: '01', title: 'Project Definition & Scoping', desc: 'We meet with your team to understand objectives, constraints, and success criteria, defining the exact scope of consulting engagement.' },
      { step: '02', title: 'Literature & State-of-Art Review', desc: 'Our researchers conduct comprehensive review of existing literature and cutting-edge methodologies relevant to your challenge.' },
      { step: '03', title: 'Theoretical Framework Development', desc: 'We develop tailored theoretical frameworks and mathematical models addressing your specific scientific questions.' },
      { step: '04', title: 'Technical Guidance & Support', desc: 'Ongoing consultation supporting your team through experimental design, computational setup, and methodology refinement.' },
      { step: '05', title: 'Results Interpretation & Analysis', desc: 'Expert analysis of your findings, identifying patterns, validating conclusions, and contextualizing results within broader research landscape.' },
      { step: '06', title: 'Comprehensive Technical Documentation', desc: 'Detailed reports, white papers, or publications capturing methodology, findings, and recommendations for future work.' }
    ]
  },
  {
    icon: '⬡',
    title: 'Data Analysis & Simulation',
    color: '#2b9348',
    bg: '#dcfce7',
    short: 'Transform raw data into scientific insight.',
    coordinator: 'Dr. Djomo Thierry',
    desc: 'From large-scale simulations to statistical analysis, our computational team leverages cutting-edge methods to extract maximum insight from your data.',
    features: ['High-fidelity numerical simulation', 'Statistical data analysis', 'Uncertainty quantification', 'Visualization & reporting', 'Model validation'],
    process: [
      { step: '01', title: 'Data Assessment & Quality Control', desc: 'We evaluate your dataset, identify gaps, check for anomalies, and prepare data for analysis using rigorous QA protocols.' },
      { step: '02', title: 'Analysis Strategy Development', desc: 'Custom design of statistical and computational approaches tailored to your data characteristics and research questions.' },
      { step: '03', title: 'High-Performance Simulation', desc: 'Execution of large-scale finite element, CFD, or molecular dynamics simulations on HPC infrastructure for rigorous results.' },
      { step: '04', title: 'Statistical Analysis & Validation', desc: 'Advanced statistical techniques including uncertainty quantification, sensitivity analysis, and rigorous hypothesis testing.' },
      { step: '05', title: 'Results Visualization & Interpretation', desc: 'Professional visualizations, interactive dashboards, and detailed interpretation of findings in context of your research goals.' },
      { step: '06', title: 'Deliverables & Technical Training', desc: 'Complete analysis reports, code/scripts for reproducibility, and training sessions to empower your team with new methodologies.' }
    ]
  },
  {
    icon: '◈',
    title: 'Technical Training',
    color: '#2b9348',
    bg: '#dcfce7',
    short: 'Build expertise in continuum science.',
    coordinator: 'Dr. Deussom Eric',
    desc: 'Specialized training programs for research teams, engineers, and graduate students combining theoretical foundations with hands-on practice.',
    features: ['Continuum mechanics fundamentals', 'Advanced FEM workshops', 'Computational methods courses', 'On-site & remote delivery', 'Customized curricula'],
    process: [
      { step: '01', title: 'Training Needs Assessment', desc: 'We assess your team\'s current skill level, learning objectives, and technical background to design targeted curriculum.' },
      { step: '02', title: 'Customized Curriculum Design', desc: 'Development of comprehensive training modules, exercises, and case studies aligned with your team\'s specific technical challenges.' },
      { step: '03', title: 'Theoretical Instruction', desc: 'Rigorous instruction in foundational concepts, advanced methods, and emerging techniques in continuum mechanics and computational science.' },
      { step: '04', title: 'Hands-On Workshops & Labs', desc: 'Practical sessions with industry-standard software (ANSYS, COMSOL, OpenFOAM, Python/NumPy stacks) and real-world problem solving.' },
      { step: '05', title: 'Mentoring & Support', desc: 'Individual and group mentoring, code review, and technical support during and after training delivery.' },
      { step: '06', title: 'Assessment & Certification', desc: 'Evaluation of learning outcomes, certification of mastery, and ongoing support resources for continued skill development.' }
    ]
  },
  {
    icon: '⬢',
    title: 'Collaborative Research',
    color: '#2b9348',
    bg: '#dcfce7',
    short: 'Partner with world-class researchers.',
    coordinator: 'Dr. Mbieda Petmegni Duplex',
    desc: 'Formal research partnerships with academic institutions, government laboratories, and industry R&D teams.',
    features: ['Joint research program design', 'Co-authorship & publications', 'Shared infrastructure access', 'IP framework agreements', 'Long-term research roadmaps'],
    process: [
      { step: '01', title: 'Partnership Strategy & Alignment', desc: 'Collaborative definition of research vision, shared objectives, complementary strengths, and alignment on innovation goals.' },
      { step: '02', title: 'IP & Legal Framework', desc: 'Establishment of intellectual property agreements, data ownership, publication rights, and commercial opportunity frameworks.' },
      { step: '03', title: 'Research Program Design', desc: 'Joint development of detailed research roadmaps, work packages, timelines, resource allocation, and success metrics.' },
      { step: '04', title: 'Execution & Regular Collaboration', desc: 'Integrated research teams executing jointly-designed studies with regular coordination meetings and shared infrastructure access.' },
      { step: '05', title: 'Results Analysis & Publication Planning', desc: 'Joint analysis of findings, collaborative interpretation, and planning of co-authored publications in high-impact journals.' },
      { step: '06', title: 'Long-term Partnership Development', desc: 'Continuous evaluation of partnership outcomes, expansion opportunities, and strategic planning for sustained collaboration.' }
    ]
  },
  {
    icon: '◇',
    title: 'Software Development',
    color: '#2b9348',
    bg: '#dcfce7',
    short: 'Custom scientific software solutions.',
    coordinator: 'Dr. Djomo Thierry',
    desc: 'Development of bespoke computational tools, simulation frameworks, and data processing pipelines for research and industrial applications.',
    features: ['Custom solver development', 'Pre/post-processing tools', 'API & pipeline integration', 'Documentation & training', 'Ongoing support'],
    process: [
      { step: '01', title: 'Requirements & Specification', desc: 'In-depth consultation to capture software requirements, performance specifications, integration constraints, and user interface needs.' },
      { step: '02', title: 'Architecture & Design Planning', desc: 'Development of robust software architecture, algorithm selection, computational strategy, and scalability planning.' },
      { step: '03', title: 'Core Development & Implementation', desc: 'Agile development of custom solvers, algorithms, and computational engines with rigorous testing and code review.' },
      { step: '04', title: 'Integration & Pre/Post-processing', desc: 'Development of input/output interfaces, visualization tools, data pipelines, and integration with existing systems.' },
      { step: '05', title: 'Validation, Testing & Documentation', desc: 'Comprehensive validation against benchmarks, stress testing, user documentation, and API reference guides.' },
      { step: '06', title: 'Deployment, Training & Support', desc: 'Production deployment, team training sessions, technical support, and ongoing maintenance and enhancement planning.' }
    ]
  },
  {
    icon: '⬟',
    title: 'Expert Review',
    color: '#2b9348',
    bg: '#dcfce7',
    short: 'Independent scientific review.',
    coordinator: 'Dr. Deussom Eric',
    desc: 'Independent expert review of research proposals, technical documents, simulation models, and experimental methodologies.',
    features: ['Proposal peer review', 'Technical document review', 'Simulation model validation', 'Methodology assessment', 'Regulatory compliance review'],
    process: [
      { step: '01', title: 'Scope Definition & Expert Assignment', desc: 'Clarification of review objectives and assignment of appropriate domain experts with relevant experience and publications.' },
      { step: '02', title: 'Initial Assessment', desc: 'Thorough review of submitted materials for completeness, scientific rigor, methodological soundness, and technical accuracy.' },
      { step: '03', title: 'Detailed Technical Evaluation', desc: 'In-depth analysis of methodology, assumptions, computational validation, and alignment with state-of-art scientific practices.' },
      { step: '04', title: 'Gap Analysis & Recommendations', desc: 'Identification of strengths and weaknesses with constructive feedback, specific recommendations, and suggested improvements.' },
      { step: '05', title: 'Follow-up Discussion', desc: 'Optional technical discussions with your team to clarify findings, discuss recommendations, and explore collaborative opportunities.' },
      { step: '06', title: 'Comprehensive Review Report', desc: 'Detailed review report covering assessment, findings, recommendations, and certification for publication/funding submission.' }
    ]
  }
];

export default function ServicesPage() {
  const [expandedService, setExpandedService] = useState(null);

  return (
    <PublicLayout>
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <div className="dot-bg absolute inset-0 opacity-50" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <h1 className="font-display font-black mb-6 gradient-text animate-fade-in-up" style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}>Comprehensive Research Solutions</h1>
          <p className="text-lg max-w-3xl mx-auto animate-fade-in-up delay-100" style={{ color: '#475569' }}>End-to-end scientific services from consulting and simulation to training and collaborative research partnerships.</p>
        </div>
      </section>

      <section className="public-section py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="space-y-6 lg:space-y-8">
            {SERVICES.map((service, idx) => (
              <div key={service.title} className="flex flex-col">
                {/* Service Card Summary */}
                <div
                  onClick={() => setExpandedService(expandedService === idx ? null : idx)}
                  className="cursor-pointer p-6 md:p-8 rounded-2xl border-2 transition-all hover:shadow-xl"
                  style={{
                    borderColor: service.color,
                    background: expandedService === idx ? service.bg : 'white',
                    borderLeft: '6px solid ' + service.color
                  }}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                        style={{ background: service.bg, color: service.color }}
                      >
                        {service.icon}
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
                      {expandedService === idx ? '−' : '+'}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm leading-relaxed mb-5" style={{ color: '#64748b' }}>
                    {service.desc}
                  </p>

                  <div
                    className="mb-5 rounded-xl px-4 py-3"
                    style={{ background: service.bg, border: `2px solid ${service.color}45`, boxShadow: '0 12px 28px rgba(43,147,72,0.10)' }}
                  >
                    <div className="text-xs font-mono font-bold tracking-widest uppercase mb-1" style={{ color: service.color, letterSpacing: '0.16em' }}>
                      Service Coordinator
                    </div>
                    <div className="font-display text-lg md:text-xl font-bold leading-snug" style={{ color: '#14532d' }}>
                      {service.coordinator}
                    </div>
                  </div>

                  {/* Features - as badges */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {service.features.map(f => (
                      <span
                        key={f}
                        className="text-xs px-2.5 py-1 rounded-full whitespace-nowrap"
                        style={{ background: service.bg, color: service.color }}
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  {/* CTA Button */}
                  <button
                    onClick={() => setExpandedService(expandedService === idx ? null : idx)}
                    className="btn-primary w-full md:w-auto justify-center text-sm py-2.5 px-6"
                  >
                    {expandedService === idx ? 'Hide Process' : 'View Process'}
                  </button>
                </div>

                {/* Expanded Process Section */}
                {expandedService === idx && (
                  <div
                    className="mt-4 p-6 md:p-8 rounded-2xl"
                    style={{ background: service.bg }}
                  >
                    <h4 className="font-display font-bold text-xl mb-6" style={{ color: '#0f172a' }}>
                      OUR PROCESS
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
                      {service.process.map((step, stepIdx) => (
                        <div key={stepIdx} className="bg-white rounded-xl p-5 md:p-6 border border-gray-100">
                          <div
                            className="text-3xl md:text-4xl font-bold mb-2"
                            style={{ color: service.color }}
                          >
                            {step.step}
                          </div>
                          <h5 className="font-display font-semibold text-sm md:text-base mb-2" style={{ color: '#0f172a' }}>
                            {step.title}
                          </h5>
                          <p className="text-xs md:text-sm leading-relaxed" style={{ color: '#64748b' }}>
                            {step.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                    <Link
                      to="/contact"
                      className="btn-primary inline-flex px-6 md:px-8 py-3"
                    >
                      Request Consultation →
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
            Need a Custom Solution?
          </h2>
          <p className="mb-8 text-lg" style={{ color: '#475569' }}>
            Our team will design a tailored research strategy for your unique scientific challenges.
          </p>
          <Link
            to="/contact"
            className="btn-primary inline-flex px-8 py-3"
          >
            Get Started
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
