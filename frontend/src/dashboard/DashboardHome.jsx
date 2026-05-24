import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import { useAuth } from '../context/useAuth';
import api, { getImageUrl } from '../utils/api';

const StatIcon = ({ type }) => {
  const commonProps = {
    width: '20',
    height: '20',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.9',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  const icons = {
    posts: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M7 3h7l4 4v14H7z" />
        <path d="M14 3v5h5" />
        <path d="M10 12h6" />
        <path d="M10 16h5" />
      </svg>
    ),
    published: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M20 6 9 17l-5-5" />
        <path d="M4 20h16" />
      </svg>
    ),
    drafts: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
    team: (
      <svg {...commonProps} aria-hidden="true">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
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
    pages: (
      <svg {...commonProps} aria-hidden="true">
        <rect x="4" y="3" width="14" height="18" rx="2" />
        <path d="M8 7h6" />
        <path d="M8 11h6" />
        <path d="M8 15h4" />
        <path d="M18 7h2v12a2 2 0 0 1-2 2" />
      </svg>
    ),
  };

  return icons[type] || type;
};

export default function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, team: 0, researchers: 0, pages: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      api.get('/posts?limit=5'),
      api.get('/posts?status=published'),
      api.get('/posts?status=draft'),
      api.get('/team'),
      api.get('/researchers'),
      user?.permissions?.manage_pages ? api.get('/pages') : Promise.resolve({ data: { pages: [] } }),
    ])
      .then(([all, pub, draft, team, researchers, pages]) => {
        const allPosts = all.status === 'fulfilled' ? all.value.data : { total: 0, posts: [] };
        const publishedPosts = pub.status === 'fulfilled' ? pub.value.data : { total: 0 };
        const draftPosts = draft.status === 'fulfilled' ? draft.value.data : { total: 0 };
        const teamData = team.status === 'fulfilled' ? team.value.data : { team: [] };
        const researcherData = researchers.status === 'fulfilled' ? researchers.value.data : { researchers: [] };
        const pageData = pages.status === 'fulfilled' ? pages.value.data : { pages: [] };

        setStats({
          total: allPosts.total || 0,
          published: publishedPosts.total || 0,
          draft: draftPosts.total || 0,
          team: teamData.team?.length || 0,
          researchers: researcherData.researchers?.length || 0,
          pages: pageData.pages?.length || 0,
        });
        setRecent(allPosts.posts || []);
      })
      .finally(() => setLoading(false));
  }, [user?.permissions?.manage_pages]);

  const STAT_CARDS = [
    { label: 'Total Posts', value: stats.total, color: '#2b9348', bg: '#dcfce7', icon: 'posts' },
    { label: 'Published', value: stats.published, color: '#2b9348', bg: '#e7f6ec', icon: 'published' },
    { label: 'Drafts', value: stats.draft, color: '#2b9348', bg: '#e7f6ec', icon: 'drafts' },
    { label: 'Team Members', value: stats.team, color: '#2b9348', bg: '#e7f6ec', icon: 'team' },
    { label: 'Researchers', value: stats.researchers, color: '#2b9348', bg: '#dcfce7', icon: 'researchers' },
    { label: 'Pages', value: stats.pages, color: '#2b9348', bg: '#e7f6ec', icon: 'pages' },
  ];

  const quickActions = [
    { label: 'Create New Post',  to: '/dashboard/posts/new', color: '#2b9348', bg: '#dcfce7', icon: '+', permission: 'manage_posts' },
    { label: 'Manage All Posts', to: '/dashboard/posts',     color: '#2b9348', bg: '#e7f6ec', icon: '=', permission: 'manage_posts' },
    { label: 'Edit Pages',       to: '/dashboard/pages',     color: '#2b9348', bg: '#e7f6ec', icon: 'P', permission: 'manage_pages' },
    { label: 'View Public Site', to: '/', external: true,    color: '#2b9348', bg: '#e7f6ec', icon: '>' },
  ].filter((item) => !item.permission || user?.permissions?.[item.permission]);

  return (
    <DashboardLayout>
      <div className="mb-6 sm:mb-8">
        <h1 className="font-display font-bold text-xl sm:text-2xl mb-1" style={{ color: '#0f172a' }}>
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-xs sm:text-sm" style={{ color: '#94a3b8' }}>Here's what's happening at CoReCe today.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {STAT_CARDS.map(s => (
          <div key={s.label} className="card-flat p-5" style={{ borderColor: s.color + '30' }}>
            <div className="flex items-start gap-3 mb-3">
              <span className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0" style={{ background: s.bg, color: s.color }}>
                <StatIcon type={s.icon} />
              </span>
              <span className="text-xs font-mono font-bold flex-1 pt-1 text-right" style={{ color: '#94a3b8', letterSpacing: '0.08em' }}>{s.label.toUpperCase()}</span>
            </div>
            <div className="font-display font-bold text-3xl" style={{ color: s.color }}>
              {loading ? '-' : s.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-1 order-2 lg:order-1">
          <h2 className="font-semibold text-xs mb-3 sm:mb-4 font-mono tracking-widest" style={{ color: '#94a3b8', letterSpacing: '0.12em' }}>QUICK ACTIONS</h2>
          <div className="space-y-2">
            {quickActions.map(a => (
              <Link key={a.label} to={a.to} target={a.external ? '_blank' : undefined}
                className="flex items-center gap-3 p-3.5 rounded-xl border transition-all"
                style={{ background: 'white', borderColor: '#e2e8f0', textDecoration: 'none', color: '#0f172a' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = a.color; e.currentTarget.style.background = a.bg; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = 'white'; }}>
                <span className="w-8 h-8 rounded-lg flex items-center justify-center font-bold flex-shrink-0" style={{ background: a.bg, color: a.color }}>{a.icon}</span>
                <span className="text-sm font-medium">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 order-1 lg:order-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h2 className="font-semibold text-xs font-mono tracking-widest" style={{ color: '#94a3b8', letterSpacing: '0.12em' }}>RECENT POSTS</h2>
            <Link to="/dashboard/posts" className="text-xs font-semibold" style={{ color: '#2b9348' }}>View all</Link>
          </div>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#45b85f', borderTopColor: 'transparent' }} />
            </div>
          ) : recent.length === 0 ? (
            <div className="card-flat p-8 text-center" style={{ background: '#f8fafc' }}>
              <p className="text-sm mb-4" style={{ color: '#94a3b8' }}>No posts yet</p>
              <Link to="/dashboard/posts/new" className="btn-primary text-sm">Create First Post</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recent.map(post => (
                <div key={post.id} className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'white', border: '1px solid #e2e8f0' }}>
                  {post.image ? (
                    <img src={getImageUrl(post.image)} alt={post.title} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#dcfce7', color: '#2b9348' }}>P</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: '#0f172a' }}>{post.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs" style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>{new Date(post.created_at).toLocaleDateString()}</span>
                      <span style={{ color: '#cbd5e1' }}>·</span>
                      <span className="text-xs" style={{ color: '#64748b' }}>{post.category}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
                      style={{ background: post.status === 'published' ? '#e7f6ec' : '#e7f6ec', color: post.status === 'published' ? '#2b9348' : '#2b9348' }}>
                      {post.status}
                    </span>
                    <Link to={`/dashboard/posts/edit/${post.id}`}
                      className="text-xs px-3 py-1 rounded-lg font-semibold"
                      style={{ color: '#2b9348', background: '#dcfce7', border: '1px solid #45b85f', textDecoration: 'none' }}>
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
