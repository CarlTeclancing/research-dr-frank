import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import usePageContent from '../hooks/usePageContent';

const logoImg = '/brand.svg';

export default function Footer() {
  const shouldReduceMotion = useReducedMotion();

  const { content } = usePageContent('site');

  const footerLinks = Array.isArray(content.navigation)
    ? content.navigation
    : [];

  const domains = Array.isArray(content.footer?.domains)
    ? content.footer.domains
    : [];

  const revealAnimation = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 25 },
    whileInView: shouldReduceMotion
      ? undefined
      : {
          opacity: 1,
          y: 0,
        },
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

  return (
    <footer
      style={{
        background: 'linear-gradient(145deg, #d1d5db 0%, #9ca3af 100%)',
        borderTop: '1px solid rgba(71,85,105,0.36)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* FOOTER COLUMNS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* BRAND INFORMATION */}
          <motion.div {...revealAnimation(0)}>
            <div className="flex items-center mb-3">
              <motion.img
                src={logoImg}
                alt="Continua Research Center (CoReCe)"
                className="w-56 h-20 object-contain object-center flex-shrink-0"
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
                transition={{ duration: 0.25 }}
              />
            </div>

            <p className="text-sm leading-relaxed" style={{ color: '#334155' }}>
              {content.footer?.description}
            </p>
          </motion.div>

          {/* NAVIGATION LINKS */}
          <motion.div {...revealAnimation(0.15)}>
            <h4
              className="text-xs font-bold mb-4 tracking-widest"
              style={{
                color: '#2b9348',
                fontFamily: 'JetBrains Mono',
                letterSpacing: '0.2em',
              }}
            >
              NAVIGATION
            </h4>

            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <motion.li
                  key={link.to}
                  whileHover={shouldReduceMotion ? undefined : { x: 5 }}
                  transition={{ duration: 0.2 }}
                >
                  <Link
                    to={link.to}
                    className="text-sm transition-colors hover:text-green-700"
                    style={{ color: '#334155' }}
                  >
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* RESEARCH DOMAINS */}
          <motion.div {...revealAnimation(0.3)}>
            <h4
              className="text-xs font-bold mb-4 tracking-widest"
              style={{
                color: '#2b9348',
                fontFamily: 'JetBrains Mono',
                letterSpacing: '0.2em',
              }}
            >
              RESEARCH DOMAINS
            </h4>

            <ul className="space-y-2">
              {domains.map((domain) => (
                <motion.li
                  key={domain}
                  className="text-sm"
                  style={{ color: '#334155' }}
                  whileHover={shouldReduceMotion ? undefined : { x: 5 }}
                  transition={{ duration: 0.2 }}
                >
                  {domain}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* COPYRIGHT AND SIGNATURE */}
        <motion.div
          className="pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs"
          style={{
            borderTop: '1px solid rgba(100,116,139,0.24)',
            color: '#475569',
          }}
          {...revealAnimation(0.2)}
        >
          <span>
            (c) {new Date().getFullYear()} {content.footer?.copyright_label}
          </span>

          <motion.span
            style={{
              fontFamily: 'JetBrains Mono',
              color: '#2b9348',
            }}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
            transition={{ duration: 0.2 }}
          >
            {content.footer?.signature}
          </motion.span>
        </motion.div>
      </div>
    </footer>
  );
}
