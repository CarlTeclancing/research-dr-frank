import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/lap.png';

const NAV = [
  { label: 'Overview', to: '/dashboard', exact: true, icon: '⬡' },
  { label: 'All Posts', to: '/dashboard/posts', exact: true, icon: '◎' },
  { label: 'New Post', to: '/dashboard/posts/new', exact: true, icon: '+' },
  { label: 'Pages', to: '/dashboard/pages', exact: true, icon: '◈' },
  { label: 'Team', to: '/dashboard/team', exact: true, icon: 'team' },
  { label: 'Researchers', to: '/dashboard/researchers', exact: true, icon: '◉' },
];

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (to, exact) => exact ? location.pathname === to : location.pathname.startsWith(to);
  const handleLogout = () => { logout(); navigate('/dashboard/login'); };

  return (
    <div className="min-h-screen flex" style={{ background: 'radial-gradient(circle at top left, rgba(43,147,72,0.16), transparent 28rem), linear-gradient(145deg, #f8fff9 0%, #eef8f4 55%, #e7f4fb 100%)' }}>
      {sidebarOpen && <div className="fixed inset-0 z-30 md:hidden" style={{ background: 'rgba(15,23,42,0.4)' }} onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full z-40 flex-col ${sidebarOpen ? 'flex' : 'hidden'} md:flex`} style={{ width: '240px', background: 'rgba(255,255,255,0.96)', borderRight: '1px solid rgba(43,147,72,0.16)', boxShadow: '8px 0 32px rgba(23,101,52,0.08)', backdropFilter: 'blur(14px)' }}>
        <div className="flex items-center gap-2.5 px-5 h-16" style={{ borderBottom: '1px solid rgba(43,147,72,0.14)' }}>
          {/* Logo */}
          <img src={logoImg} alt="CoReCe Logo" className="w-8 h-8 object-contain flex-shrink-0" />
          <div>
            <div className="font-semibold text-base" style={{ color: '#0c4a6e', letterSpacing: '0.05em' }}>CoReCe</div>
            {/* <div className="text-xs" style={{ color: '#4194cb', fontSize: '0.52rem', letterSpacing: '0.15em' }}>CMS</div> */}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <p className="text-xs font-mono px-3 pt-3 pb-1 tracking-widest" style={{ color: '#94a3b8', letterSpacing: '0.15em' }}>MAIN MENU</p>
          {NAV.map(item => (
            <Link key={item.to} to={item.to} className={`sidebar-link ${isActive(item.to, item.exact) ? 'active' : ''}`}>
              <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                style={{ background: isActive(item.to, item.exact) ? '#e7f6ec' : '#f8fafc', color: isActive(item.to, item.exact) ? '#2b9348' : '#94a3b8' }}>
                {item.icon === 'team' ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                ) : (
                  item.icon
                )}
              </span>
              {item.label}
            </Link>
          ))}
          <div className="pt-4">
            <p className="text-xs font-mono px-3 pb-1 tracking-widest" style={{ color: '#94a3b8', letterSpacing: '0.15em' }}>SITE</p>
            <a href="/" target="_blank" rel="noopener noreferrer" className="sidebar-link">
              <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ background: '#f8fafc', color: '#94a3b8' }}>↗</span>
              View Public Site
            </a>
          </div>
        </nav>

        <div className="p-3 sm:p-4" style={{ borderTop: '1px solid rgba(43,147,72,0.14)' }}>
          <div className="flex items-center gap-2 sm:gap-3 mb-3">
            <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-full flex items-center justify-center font-display font-bold text-xs sm:text-sm flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #e7f6ec, #e7f4fb)', color: '#2b9348', border: '2px solid rgba(43,147,72,0.26)' }}>
              {user?.name?.[0] || 'A'}
            </div>
            <div className="min-w-0 hidden sm:block">
              <div className="text-sm font-semibold truncate" style={{ color: '#0f172a' }}>{user?.name}</div>
              <div className="text-xs truncate capitalize" style={{ color: '#94a3b8' }}>{user?.role}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="sidebar-link w-full text-left text-sm" style={{ color: '#ef4444' }}>
            <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ background: '#fef2f2', color: '#ef4444' }}>→</span>
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 md:ml-60">
        <header className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 h-16"
          style={{ background: 'rgba(255,255,255,0.92)', borderBottom: '1px solid rgba(43,147,72,0.14)', backdropFilter: 'blur(14px)' }}>
          <button className="md:hidden p-2 -ml-2" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2b9348" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <div className="text-xs sm:text-sm" style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: '#2b9348' }} />
            <span className="text-xs font-mono font-bold" style={{ color: '#2b9348' }}>LIVE</span>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
