import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {  motion, AnimatePresence, useReducedMotion } from 'motion/react';
import usePageContent from '../hooks/usePageContent';

const logoImg = '/brand.svg';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  const { content } = usePageContent('site');

  const navLinks =
    Array.isArray(content.navigation) && content.navigation.length > 0
      ? content.navigation
      : [];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);

    window.addEventListener('scroll', onScroll);

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll to top and close mobile menu on route change
 useEffect(() => {
   window.scrollTo(0, 0);
 }, [location.pathname]);

  const handleNavLinkClick = () => {
    setMenuOpen(false);
  };

  const isActive = (to) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  const headerVariants = {
    hidden: {
      y: shouldReduceMotion ? 0 : -80,
      opacity: shouldReduceMotion ? 1 : 0,
    },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.6,
        ease: 'easeOut',
      },
    },
  };

  const navContainerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.08,
        delayChildren: shouldReduceMotion ? 0 : 0.2,
      },
    },
  };

  const navItemVariants = {
    hidden: {
      opacity: shouldReduceMotion ? 1 : 0,
      y: shouldReduceMotion ? 0 : -10,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.35,
        ease: 'easeOut',
      },
    },
  };

  const mobileMenuVariants = {
    hidden: {
      height: 0,
      opacity: 0,
    },
    visible: {
      height: 'auto',
      opacity: 1,
      transition: {
        height: { duration: 0.3, ease: 'easeInOut' },
        opacity: { duration: 0.2 },
      },
    },
    exit: {
      height: 0,
      opacity: 0,
      transition: {
        height: { duration: 0.25, ease: 'easeInOut' },
        opacity: { duration: 0.15 },
      },
    },
  };

  const mobileLinkVariants = {
    hidden: {
      opacity: shouldReduceMotion ? 1 : 0,
      x: shouldReduceMotion ? 0 : -12,
    },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.25,
      },
    },
  };

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50"
      variants={headerVariants}
      initial="hidden"
      animate="visible"
      style={{
        background: scrolled
          ? 'rgba(209,213,219,0.98)'
          : 'rgba(229,231,235,0.95)',
        borderBottom: '1px solid rgba(71,85,105,0.28)',
        backdropFilter: 'blur(18px)',
        boxShadow: scrolled ? '0 12px 36px rgba(15,23,42,0.10)' : 'none',
        transition: 'background 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 flex items-center justify-between h-20">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center overflow-hidden w-48 h-20 sm:w-56 shrink-0"
          aria-label="CoReCe homepage"
        >
          <motion.img
            src={logoImg}
            alt="Continua Research Center (CoReCe)"
            className="w-full h-full object-contain"
            style={{ objectPosition: 'center 47%' }}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
            transition={{ duration: 0.25 }}
          />
        </Link>

        {/* Desktop navigation */}
        <motion.nav
          className="hidden xl:flex items-center gap-1"
          variants={navContainerVariants}
          initial="hidden"
          animate="visible"
        >
          {navLinks.map((link) => {
            const active = isActive(link.to);

            return (
              <motion.div key={link.to} variants={navItemVariants}>
                <Link
                  to={link.to}
                  className="relative block px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200"
                  style={{
                    color: active ? '#166534' : '#334155',
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.background =
                        'rgba(255,255,255,0.62)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-active-nav"
                      className="absolute inset-0 rounded-lg"
                      style={{
                        background: 'rgba(255,255,255,0.78)',
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 350,
                        damping: 30,
                      }}
                    />
                  )}

                  <span className="relative z-10">{link.label}</span>
                </Link>
              </motion.div>
            );
          })}
        </motion.nav>

        {/* Desktop contact button */}
        <motion.div
          className="hidden xl:flex items-center gap-3"
          initial={{
            opacity: shouldReduceMotion ? 1 : 0,
            x: shouldReduceMotion ? 0 : 15,
          }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.4,
            delay: shouldReduceMotion ? 0 : 0.4,
          }}
        >
          <motion.div
            whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
          >
            <Link to="/contact" className="btn-primary text-sm py-2 px-5">
              {content.contact_button_label || 'Contact Us'}
            </Link>
          </motion.div>
        </motion.div>

        {/* Mobile menu toggle */}
        <motion.button
          type="button"
          className="xl:hidden p-2 rounded-lg"
          style={{ background: '#e7f6ec' }}
          onClick={() => setMenuOpen(!menuOpen)}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
          aria-label={
            menuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2b9348"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {menuOpen ? (
              <>
                <motion.line
                  x1="18"
                  y1="6"
                  x2="6"
                  y2="18"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.2 }}
                />
                <motion.line
                  x1="6"
                  y1="6"
                  x2="18"
                  y2="18"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.2 }}
                />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </motion.button>
      </div>

      {/* Mobile navigation */}
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            className="xl:hidden overflow-hidden"
            variants={mobileMenuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              background: '#d1d5db',
              borderTop: '1px solid rgba(71,85,105,0.28)',
            }}
          >
            <motion.nav
              className="px-6 py-4 flex flex-col gap-1"
              variants={navContainerVariants}
              initial="hidden"
              animate="visible"
            >
              {navLinks.map((link) => {
                const active = isActive(link.to);

                return (
                  <motion.div key={link.to} variants={mobileLinkVariants}>
                    <Link
                      to={link.to}
                      onClick={handleNavLinkClick}
                      className="block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors"
                      style={{
                        color: active ? '#166534' : '#334155',
                        background: active
                          ? 'rgba(255,255,255,0.78)'
                          : 'transparent',
                      }}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}

              <motion.div variants={mobileLinkVariants}>
                <Link
                  to="/contact"
                  onClick={handleNavLinkClick}
                  className="btn-primary text-sm mt-2 justify-center"
                >
                  {content.contact_button_label || 'Contact Us'}
                </Link>
              </motion.div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
