import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
const logoImg = '/brand.svg';

const NAV = [
  { label: 'Overview', to: '/dashboard', exact: true, icon: 'home' },
  {
    label: 'All Posts',
    to: '/dashboard/posts',
    exact: true,
    icon: 'posts',
    permission: 'manage_posts',
  },
  {
    label: 'New Post',
    to: '/dashboard/posts/new',
    exact: true,
    icon: '+',
    permission: 'manage_posts',
  },
  {
    label: 'Staff',
    to: '/dashboard/admins',
    exact: true,
    icon: 'admins',
    permission: 'manage_staff',
  },
  {
    label: 'Pages',
    to: '/dashboard/pages',
    exact: true,
    icon: 'pages',
    permission: 'manage_pages',
  },
  {
    label: 'Team',
    to: '/dashboard/team',
    exact: true,
    icon: 'team',
    permission: 'manage_team',
  },
  {
    label: 'Researchers',
    to: '/dashboard/researchers',
    exact: true,
    icon: 'researchers',
    permission: 'manage_researchers',
  },
  {
    label: 'Event & Activities',
    to: '/dashboard/activities',
    exact: false,
    icon: 'activities',
    permission: 'manage_activities',
  },
  {
    label: 'Messages',
    to: '/dashboard/messages',
    exact: true,
    icon: 'messages',
    permission: 'manage_messages',
  },
];

const SidebarIcon = ({ type }) => {
  const commonProps = {
    width: '16',
    height: '16',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  const icons = {
    home: (
      <svg {...commonProps} aria-hidden="true">
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v10h14V10" />
      </svg>
    ),
    posts: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M7 3h7l4 4v14H7z" />
        <path d="M14 3v5h5" />
        <path d="M10 13h5" />
      </svg>
    ),
    admins: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M19 8v6" />
        <path d="M16 11h6" />
      </svg>
    ),
    pages: (
      <svg {...commonProps} aria-hidden="true">
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M9 8h6" />
        <path d="M9 12h6" />
        <path d="M9 16h4" />
      </svg>
    ),
    team: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    researchers: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M10 21h4" />
        <path d="M12 17v4" />
        <path d="M7 4h10" />
        <path d="M9 4v5.5a3 3 0 0 1-.58 1.78L5 16.5A1 1 0 0 0 5.84 18h12.32A1 1 0 0 0 19 16.5l-3.42-5.22A3 3 0 0 1 15 9.5V4" />
      </svg>
    ),
    activities: (
      <svg {...commonProps} aria-hidden="true">
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
        <path d="m9 15 2 2 4-4" />
      </svg>
    ),
    messages: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
        <path d="M8 8h8" />
        <path d="M8 12h5" />
      </svg>
    ),
  };

  return icons[type] || type;
};

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (to, exact) => exact ? location.pathname === to : location.pathname.startsWith(to);
  const allowedNav = NAV.filter((item) => !item.permission || user?.permissions?.[item.permission]);
  const handleLogout = () => {
    logout();
    navigate('/dashboard/login');
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#ffffff' }}>
      {sidebarOpen && <div className="fixed inset-0 z-30 md:hidden" style={{ background: 'rgba(15,23,42,0.4)' }} onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed top-0 left-0 h-full z-40 flex-col ${sidebarOpen ? 'flex' : 'hidden'} md:flex`} style={{ width: '240px', background: '#ffffff', borderRight: '1px solid rgba(43,147,72,0.16)', boxShadow: '8px 0 32px rgba(23,101,52,0.08)' }}>
        <div className="flex items-center px-5 h-16" style={{ borderBottom: '1px solid rgba(43,147,72,0.14)' }}>
          <img src={logoImg} alt="Continua Research Center (CoReCe)" className="w-48 h-12 object-contain object-center flex-shrink-0" />
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <p className="text-xs font-mono px-3 pt-3 pb-1 tracking-widest" style={{ color: '#94a3b8', letterSpacing: '0.15em' }}>MAIN MENU</p>
          {allowedNav.map(item => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`sidebar-link ${isActive(item.to, item.exact) ? 'active' : ''}`}
            >
              <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                style={{ background: isActive(item.to, item.exact) ? '#e7f6ec' : '#ffffff', color: isActive(item.to, item.exact) ? '#2b9348' : '#94a3b8' }}>
                <SidebarIcon type={item.icon} />
              </span>
              {item.label}
            </Link>
          ))}

          <div className="pt-4">
            <p className="text-xs font-mono px-3 pb-1 tracking-widest" style={{ color: '#94a3b8', letterSpacing: '0.15em' }}>SITE</p>
            <a href="/" target="_blank" rel="noopener noreferrer" className="sidebar-link">
              <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ background: '#ffffff', color: '#94a3b8' }}>↗</span>
              View Public Site
            </a>
          </div>
        </nav>

        <div className="p-3 sm:p-4" style={{ borderTop: '1px solid rgba(43,147,72,0.14)' }}>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all"
            style={{
              background: '#fee2e2',
              color: '#b91c1c',
              border: '1px solid #fecaca',
              boxShadow: '0 10px 24px rgba(239,68,68,0.14)',
            }}
          >
            <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ background: '#ef4444', color: 'white' }}>→</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 md:ml-60">
        <header className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 h-16"
          style={{ background: '#d1d5db', borderBottom: '1px solid rgba(71,85,105,0.28)' }}>
          <button className="md:hidden p-2 -ml-2" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2b9348" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>

          <div className="text-xs sm:text-sm" style={{ color: '#334155', fontFamily: 'JetBrains Mono' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 pl-2 sm:pl-3 pr-2 sm:pr-4 py-1.5 rounded-full"
              style={{ background: 'rgba(255,255,255,0.72)', border: '1px solid rgba(71,85,105,0.22)' }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-xs flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #e7f6ec, #e7f6ec)', color: '#2b9348', border: '2px solid rgba(43,147,72,0.26)' }}>
                {user?.name?.[0] || 'A'}
              </div>
              <div className="min-w-0 hidden sm:block">
                <div className="text-xs sm:text-sm font-semibold truncate leading-tight" style={{ color: '#0f172a', maxWidth: '6.5rem' }}>{user?.name}</div>
                <div className="text-[10px] sm:text-xs truncate capitalize leading-tight" style={{ color: '#94a3b8' }}>{user?.role}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: '#2b9348' }} />
              <span className="text-xs font-mono font-bold" style={{ color: '#2b9348' }}>LIVE</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto" style={{ background: '#ffffff' }}>{children}</main>
      </div>
    </div>
  );
}
