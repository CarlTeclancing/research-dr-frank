import { Link } from 'react-router-dom';
import logoImg from '../assets/logo.PNG';
import usePageContent from '../hooks/usePageContent';

export default function Footer() {
  const { content } = usePageContent('site');
  const footerLinks = Array.isArray(content.navigation) ? content.navigation : [];
  const domains = Array.isArray(content.footer?.domains) ? content.footer.domains : [];

  return (
    <footer style={{ background: 'linear-gradient(145deg, #d1d5db 0%, #9ca3af 100%)', borderTop: '1px solid rgba(71,85,105,0.36)' }}>
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center mb-3">
              <img src={logoImg} alt="CoReCe Logo" className="w-56 h-20 object-cover object-center flex-shrink-0" />
            </div>
            <p className="text-sm leading-relaxed" style={{ color: '#334155' }}>
              {content.footer?.description}
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold mb-4 tracking-widest" style={{ color: '#2b9348', fontFamily: 'JetBrains Mono', letterSpacing: '0.2em' }}>NAVIGATION</h4>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm transition-colors hover:text-green-700" style={{ color: '#334155' }}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold mb-4 tracking-widest" style={{ color: '#2b9348', fontFamily: 'JetBrains Mono', letterSpacing: '0.2em' }}>RESEARCH DOMAINS</h4>
            <ul className="space-y-2">
              {domains.map(domain => (
                <li key={domain} className="text-sm" style={{ color: '#334155' }}>{domain}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs" style={{ borderTop: '1px solid rgba(100,116,139,0.24)', color: '#475569' }}>
          <span>(c) {new Date().getFullYear()} {content.footer?.copyright_label}</span>
          <span style={{ fontFamily: 'JetBrains Mono', color: '#2b9348' }}>{content.footer?.signature}</span>
        </div>
      </div>
    </footer>
  );
}
