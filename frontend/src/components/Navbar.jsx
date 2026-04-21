import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logoImg from '../assets/lap.png';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Research', to: '/research' },
  { label: 'Researchers', to: '/researchers' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleNavLinkClick = () => {
    setMenuOpen(false);
  };

  const isActive = (to) => to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(229,231,235,0.97)' : 'rgba(243,244,246,0.92)',
        borderBottom: '1px solid rgba(100,116,139,0.24)',
        backdropFilter: 'blur(18px)',
        boxShadow: scrolled ? '0 12px 36px rgba(15,23,42,0.10)' : 'none',
      }}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          {/* Logo image */}
          <img src={logoImg} alt="CoReCe Logo" className="w-10 h-10 object-contain transition-all duration-300 group-hover:shadow-lg" />
          <div>
            <span className="font-semibold text-base" style={{ color: '#0c4a6e', letterSpacing: '0.05em' }}>CoReCe</span>
            <div className="text-xs leading-none hidden sm:block" style={{ color: '#4194cb' }}>Research Center</div>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to}
              className="relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200"
              style={{
                color: isActive(link.to) ? '#166534' : '#334155',
                background: isActive(link.to) ? 'rgba(255,255,255,0.78)' : 'transparent',
              }}
              onMouseEnter={e => { if (!isActive(link.to)) e.currentTarget.style.background = 'rgba(255,255,255,0.62)'; }}
              onMouseLeave={e => { if (!isActive(link.to)) e.currentTarget.style.background = 'transparent'; }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right */}
        <div className="hidden md:flex items-center gap-3">
          <Link to="/contact" className="btn-primary text-sm py-2 px-5">Contact Us</Link>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2 rounded-lg" style={{ background: '#e7f6ec' }} onClick={() => setMenuOpen(!menuOpen)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2b9348" strokeWidth="2">
            {menuOpen
              ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
              : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      <div className="md:hidden overflow-hidden transition-all duration-300"
        style={{ maxHeight: menuOpen ? '360px' : '0', background: '#e5e7eb', borderTop: menuOpen ? '1px solid rgba(100,116,139,0.24)' : 'none' }}>
        <nav className="px-6 py-4 flex flex-col gap-1">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} onClick={handleNavLinkClick} className="py-2.5 px-3 rounded-lg text-sm font-medium transition-colors"
              style={{ color: isActive(link.to) ? '#166534' : '#334155', background: isActive(link.to) ? 'rgba(255,255,255,0.78)' : 'transparent' }}>
              {link.label}
            </Link>
          ))}
          <Link to="/contact" onClick={handleNavLinkClick} className="btn-primary text-sm mt-2 justify-center">Contact Us</Link>
        </nav>
      </div>
    </header>
  );
}
