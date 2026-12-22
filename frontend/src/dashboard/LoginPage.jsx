import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import api from '../utils/api';
const logoImg = '/brand.svg';

function AlertIcon({ color = 'currentColor' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 8v5" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="16.5" r="1" fill={color} />
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon({ color = 'currentColor' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5 13 4 4L19 7" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EyeIcon({ open = true, color = 'currentColor' }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m3 3 18 18" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M10.58 10.58A2 2 0 0 0 12 14a2 2 0 0 0 1.42-.58" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M9.88 5.09A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.06 3.81" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.61 6.61C4.62 7.9 3.24 9.96 2 12c0 0 3.5 7 10 7 2.05 0 3.82-.7 5.31-1.61" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowRightIcon({ color = 'currentColor' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="m13 6 6 6-6 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [hasAdmin, setHasAdmin] = useState(true);
  const [statusLoading, setStatusLoading] = useState(true);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [regForm, setRegForm] = useState({ name: '', email: '', password: '', confirmPassword: '', secretKey: '' });
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [resetEmail, setResetEmail] = useState('');
  const [resetForm, setResetForm] = useState({ email: '', code: '', password: '', confirmPassword: '' });
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [savingReset, setSavingReset] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    let active = true;

    api.get('/auth/setup-status')
      .then((res) => {
        if (!active) return;
        const nextHasAdmin = Boolean(res.data?.hasAdmin);
        setHasAdmin(nextHasAdmin);
        if (nextHasAdmin) {
          setTab((current) => (current === 'register' ? 'login' : current));
        }
      })
      .catch(() => {
        if (!active) return;
        setHasAdmin(true);
        setTab((current) => (current === 'register' ? 'login' : current));
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      setLoginError('Both fields are required.');
      return;
    }

    setLoginError('');
    setLoginLoading(true);

    try {
      await login(loginForm.email, loginForm.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');

    if (!regForm.name || !regForm.email || !regForm.password || !regForm.secretKey) {
      setRegError('All fields are required.');
      return;
    }

    if (regForm.password.length < 8) {
      setRegError('Password must be at least 8 characters.');
      return;
    }

    if (regForm.password !== regForm.confirmPassword) {
      setRegError('Passwords do not match.');
      return;
    }

    setRegLoading(true);

    try {
      const res = await api.post('/auth/register', {
        name: regForm.name,
        email: regForm.email,
        password: regForm.password,
        secretKey: regForm.secretKey,
      });

      localStorage.setItem('corece_token', res.data.token);
      localStorage.setItem('corece_user', JSON.stringify(res.data.user));
      setRegSuccess('Account created! Redirecting...');
      setTimeout(() => navigate('/dashboard', { replace: true }), 1200);
    } catch (err) {
      setRegError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');
    setResetCode('');

    if (!resetEmail) {
      setResetError('Email address is required.');
      return;
    }

    setResetLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', { email: resetEmail });
      setResetSuccess(res.data.message || 'Password reset code created.');
      setResetCode(res.data.resetCode || '');
      setResetForm((prev) => ({ ...prev, email: resetEmail, code: res.data.resetCode || '' }));
    } catch (err) {
      setResetError(err.response?.data?.message || 'Failed to create reset code.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (!resetForm.email || !resetForm.code || !resetForm.password || !resetForm.confirmPassword) {
      setResetError('Email, code, and both password fields are required.');
      return;
    }

    if (resetForm.password.length < 8) {
      setResetError('Password must be at least 8 characters.');
      return;
    }

    if (resetForm.password !== resetForm.confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    setSavingReset(true);

    try {
      const res = await api.post('/auth/reset-password', {
        email: resetForm.email,
        code: resetForm.code,
        password: resetForm.password,
      });

      setResetSuccess(res.data.message || 'Password reset successfully. You can now sign in.');
      setResetCode('');
      setResetForm({ email: '', code: '', password: '', confirmPassword: '' });
      setResetEmail('');
      setTimeout(() => switchTab('login'), 1400);
    } catch (err) {
      setResetError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setSavingReset(false);
    }
  };

  const switchTab = (nextTab) => {
    if (nextTab === 'register' && hasAdmin) {
      return;
    }
    setTab(nextTab);
    setLoginError('');
    setRegError('');
    setRegSuccess('');
    setResetError('');
    setResetSuccess('');
    setResetCode('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#ffffff' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10" style={{ background: '#2b9348' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10" style={{ background: '#2b9348' }} />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-7">
          <div className="flex items-center justify-center mb-0.5">
            <div className="overflow-hidden w-64 h-20 sm:w-72 sm:h-24">
              <img
                src={logoImg}
                alt="Continua Research Center (CoReCe)"
                className="w-full h-full object-contain"
                style={{ objectPosition: 'center 47%' }}
              />
            </div>
          </div>
          <p className="text-sm font-semibold tracking-widest" style={{ color: '#2b9348', letterSpacing: '0.2em', fontFamily: 'JetBrains Mono' }}>
            ADMIN DASHBOARD
          </p>
        </div>

        <div className="rounded-2xl shadow-2xl overflow-hidden" style={{ background: 'white', border: '1px solid rgba(43,147,72,0.15)' }}>
          <div className="flex" style={{ borderBottom: '1px solid #dcfce7' }}>
            {['login', ...(!hasAdmin ? ['register'] : [])].map((t) => (
              <button
                key={t}
                onClick={() => switchTab(t)}
                className="flex-1 py-4 text-sm font-semibold capitalize transition-all"
                style={{
                  background: tab === t ? 'white' : '#f0fdf4',
                  color: tab === t ? '#2b9348' : '#94a3b8',
                  borderBottom: tab === t ? '2px solid #45b85f' : '2px solid transparent',
                  fontFamily: 'DM Sans, sans-serif',
                  letterSpacing: '0.04em',
                }}
              >
                {t === 'login' ? ' Sign In' : ' Create Account'}
              </button>
            ))}
          </div>

          <div className="p-8">
            {tab === 'login' && (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <p className="text-sm mb-5" style={{ color: '#64748b' }}>Welcome back - sign in to manage your platform.</p>
                </div>

                {loginError && (
                  <div className="p-3 rounded-lg text-sm flex items-center gap-2" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
                    <AlertIcon color="#dc2626" /> {loginError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold mb-1.5 tracking-widest" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    placeholder="admin@corece.org"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    name="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    inputMode="email"
                    style={{
                      width: '100%',
                      padding: '0.7rem 1rem',
                      borderRadius: '8px',
                      border: '1.5px solid #e2e8f0',
                      background: '#f8fafc',
                      color: '#0f172a',
                      fontSize: '0.95rem',
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      fontFamily: 'DM Sans, sans-serif',
                    }}
                    onFocus={(e) => { e.target.style.borderColor = '#45b85f'; }}
                    onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <label className="block text-xs font-bold tracking-widest" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>PASSWORD</label>
                    <button
                      type="button"
                      onClick={() => switchTab('forgot')}
                      className="text-xs font-semibold"
                      style={{ color: '#2b9348', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      name="password"
                      autoComplete="current-password"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      style={{
                        width: '100%',
                        padding: '0.7rem 2.75rem 0.7rem 1rem',
                        borderRadius: '8px',
                        border: '1.5px solid #e2e8f0',
                        background: '#f8fafc',
                        color: '#0f172a',
                        fontSize: '0.95rem',
                        outline: 'none',
                        fontFamily: 'DM Sans, sans-serif',
                      }}
                      onFocus={(e) => { e.target.style.borderColor = '#45b85f'; }}
                      onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center"
                      style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    >
                      <EyeIcon open={!showLoginPassword} color="#94a3b8" />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"
                  style={{
                    background: loginLoading ? '#94a3b8' : 'linear-gradient(135deg, #45b85f, #2b9348)',
                    color: 'white',
                    boxShadow: loginLoading ? 'none' : '0 4px 15px rgba(43,147,72,0.3)',
                    cursor: loginLoading ? 'not-allowed' : 'pointer',
                    border: 'none',
                    fontSize: '0.95rem',
                  }}
                >
                  {loginLoading ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRightIcon color="white" />
                    </>
                  )}
                </button>

                <p className="text-center text-xs pt-1" style={{ color: '#94a3b8' }}>
                  {!statusLoading && !hasAdmin ? (
                    <>
                      No account yet?{' '}
                      <button type="button" onClick={() => switchTab('register')} style={{ color: '#2b9348', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                        Create one
                      </button>
                    </>
                  ) : (
                    'Admin access only'
                  )}
                </p>
              </form>
            )}

            {tab === 'forgot' && (
              <div className="space-y-6">
                <div>
                  <p className="text-sm mb-2" style={{ color: '#64748b' }}>
                    Enter your admin email and we will generate a secure numeric reset code.
                  </p>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>
                    Reset codes expire after 1 hour.
                  </p>
                </div>

                {resetError && (
                  <div className="p-3 rounded-lg text-sm flex items-center gap-2" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
                    <AlertIcon color="#dc2626" /> {resetError}
                  </div>
                )}

                {resetSuccess && (
                  <div className="p-3 rounded-lg text-sm" style={{ background: '#ddf0e8', border: '1px solid #7ab393', color: '#166534' }}>
                    <div className="font-semibold mb-1">{resetSuccess}</div>
                    {resetCode && (
                      <div className="mt-2 text-center rounded-lg py-3 font-bold tracking-widest" style={{ background: '#f0fdf4', color: '#14532d', fontSize: '1.4rem', fontFamily: 'JetBrains Mono' }}>
                        {resetCode}
                      </div>
                    )}
                  </div>
                )}

                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5 tracking-widest" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>EMAIL ADDRESS</label>
                    <input
                      type="email"
                      placeholder="admin@corece.org"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      autoComplete="email"
                      style={{
                        width: '100%',
                        padding: '0.7rem 1rem',
                        borderRadius: '8px',
                        border: '1.5px solid #e2e8f0',
                        background: '#f8fafc',
                        color: '#0f172a',
                        fontSize: '0.95rem',
                        outline: 'none',
                        transition: 'border-color 0.2s',
                        fontFamily: 'DM Sans, sans-serif',
                      }}
                      onFocus={(e) => { e.target.style.borderColor = '#2b9348'; }}
                      onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"
                    style={{
                      background: resetLoading ? '#94a3b8' : 'linear-gradient(135deg, #2b9348, #2b9348)',
                      color: 'white',
                      boxShadow: resetLoading ? 'none' : '0 4px 15px rgba(43,147,72,0.25)',
                      cursor: resetLoading ? 'not-allowed' : 'pointer',
                      border: 'none',
                      fontSize: '0.95rem',
                    }}
                  >
                    {resetLoading ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        Generating code...
                      </>
                    ) : 'Generate Reset Code'}
                  </button>
                </form>

                <form onSubmit={handleResetPassword} className="space-y-4 pt-4" style={{ borderTop: '1px solid #e2e8f0' }}>
                  {[
                    { label: 'EMAIL ADDRESS', key: 'email', type: 'email', placeholder: 'admin@corece.org', autoComplete: 'email' },
                    { label: 'RESET CODE', key: 'code', type: 'text', placeholder: 'Enter 6-digit code', autoComplete: 'one-time-code' },
                    { label: 'NEW PASSWORD', key: 'password', type: 'password', placeholder: 'Minimum 8 characters', autoComplete: 'new-password' },
                    { label: 'CONFIRM PASSWORD', key: 'confirmPassword', type: 'password', placeholder: 'Repeat password', autoComplete: 'new-password' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs font-bold mb-1.5 tracking-widest" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>{field.label}</label>
                      <input
                        type={field.type}
                        placeholder={field.placeholder}
                        value={resetForm[field.key]}
                        onChange={(e) => setResetForm({ ...resetForm, [field.key]: e.target.value })}
                        autoComplete={field.autoComplete}
                        style={{
                          width: '100%',
                          padding: '0.7rem 1rem',
                          borderRadius: '8px',
                          border: '1.5px solid #e2e8f0',
                          background: '#f8fafc',
                          color: '#0f172a',
                          fontSize: '0.95rem',
                          outline: 'none',
                          transition: 'border-color 0.2s',
                          fontFamily: 'DM Sans, sans-serif',
                        }}
                        onFocus={(e) => { e.target.style.borderColor = '#2b9348'; }}
                        onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
                      />
                    </div>
                  ))}

                  <button
                    type="submit"
                    disabled={savingReset}
                    className="w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"
                    style={{
                      background: savingReset ? '#94a3b8' : 'linear-gradient(135deg, #2b9348, #2b9348)',
                      color: 'white',
                      boxShadow: savingReset ? 'none' : '0 4px 15px rgba(43,147,72,0.25)',
                      cursor: savingReset ? 'not-allowed' : 'pointer',
                      border: 'none',
                      fontSize: '0.95rem',
                    }}
                  >
                    {savingReset ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        Resetting password...
                      </>
                    ) : 'Reset Password'}
                  </button>
                </form>

                <p className="text-center text-xs pt-1" style={{ color: '#94a3b8' }}>
                  Remembered it?{' '}
                  <button type="button" onClick={() => switchTab('login')} style={{ color: '#2b9348', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                    Sign in
                  </button>
                </p>
              </div>
            )}

            {!hasAdmin && tab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <p className="text-sm mb-5" style={{ color: '#64748b' }}>Create your admin account. You will need the admin secret key.</p>
                </div>

                {regError && (
                  <div className="p-3 rounded-lg text-sm flex items-center gap-2" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
                    <AlertIcon color="#dc2626" /> {regError}
                  </div>
                )}

                {regSuccess && (
                  <div className="p-3 rounded-lg text-sm flex items-center gap-2" style={{ background: '#ddf0e8', border: '1px solid #7ab393', color: '#2b9348' }}>
                    <CheckIcon color="#2b9348" /> {regSuccess}
                  </div>
                )}

                {[
                  { label: 'FULL NAME', key: 'name', type: 'text', placeholder: 'Dr. Jane Smith' },
                  { label: 'EMAIL ADDRESS', key: 'email', type: 'email', placeholder: 'jane@corece.org' },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-bold mb-1.5" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>{field.label}</label>
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      value={regForm[field.key]}
                      onChange={(e) => setRegForm({ ...regForm, [field.key]: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 1rem',
                        borderRadius: '8px',
                        border: '1.5px solid #e2e8f0',
                        background: '#f8fafc',
                        color: '#0f172a',
                        fontSize: '0.92rem',
                        outline: 'none',
                        fontFamily: 'DM Sans, sans-serif',
                      }}
                      onFocus={(e) => { e.target.style.borderColor = '#45b85f'; }}
                      onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
                    />
                  </div>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { label: 'PASSWORD', key: 'password', placeholder: 'Min 8 chars' },
                    { label: 'CONFIRM PASSWORD', key: 'confirmPassword', placeholder: 'Repeat password' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs font-bold mb-1.5" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.1em' }}>{field.label}</label>
                      <input
                        type={showPass ? 'text' : 'password'}
                        placeholder={field.placeholder}
                        value={regForm[field.key]}
                        onChange={(e) => setRegForm({ ...regForm, [field.key]: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.65rem 0.75rem',
                          borderRadius: '8px',
                          border: '1.5px solid #e2e8f0',
                          background: '#f8fafc',
                          color: '#0f172a',
                          fontSize: '0.88rem',
                          outline: 'none',
                          fontFamily: 'DM Sans, sans-serif',
                        }}
                        onFocus={(e) => { e.target.style.borderColor = '#45b85f'; }}
                        onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
                      />
                    </div>
                  ))}
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-xs" style={{ color: '#64748b' }}>
                  <input type="checkbox" checked={showPass} onChange={(e) => setShowPass(e.target.checked)} style={{ accentColor: '#45b85f' }} />
                  Show passwords
                </label>

                <div>
                  <label className="block text-xs font-bold mb-1.5" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>
                    ADMIN SECRET KEY
                  </label>
                  <div className="relative">
                    <input
                      type={showSecret ? 'text' : 'password'}
                      placeholder="Enter the admin secret key"
                      value={regForm.secretKey}
                      onChange={(e) => setRegForm({ ...regForm, secretKey: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 2.5rem 0.65rem 1rem',
                        borderRadius: '8px',
                        border: '1.5px solid #fde68a',
                        background: '#fffbeb',
                        color: '#0f172a',
                        fontSize: '0.92rem',
                        outline: 'none',
                        fontFamily: 'DM Sans, sans-serif',
                      }}
                      onFocus={(e) => { e.target.style.borderColor = '#f59e0b'; }}
                      onBlur={(e) => { e.target.style.borderColor = '#fde68a'; }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center"
                      style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }}
                      aria-label={showSecret ? 'Hide secret key' : 'Show secret key'}
                    >
                      <EyeIcon open={!showSecret} color="#94a3b8" />
                    </button>
                  </div>
                  <p className="text-xs mt-1" style={{ color: '#f59e0b' }}>
                   key: <code style={{ fontFamily: 'JetBrains Mono', background: '#fef9c3', padding: '1px 4px', borderRadius: '3px' }}>corece-admin-2024</code> <code></code>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={regLoading}
                  className="w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all mt-2"
                  style={{
                    background: regLoading ? '#94a3b8' : 'linear-gradient(135deg, #2b9348, #176534)',
                    color: 'white',
                    boxShadow: regLoading ? 'none' : '0 4px 15px rgba(43,147,72,0.3)',
                    cursor: regLoading ? 'not-allowed' : 'pointer',
                    border: 'none',
                    fontSize: '0.95rem',
                  }}
                >
                  {regLoading ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      <span>Create Admin Account</span>
                      <ArrowRightIcon color="white" />
                    </>
                  )}
                </button>

                <p className="text-center text-xs" style={{ color: '#94a3b8' }}>
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchTab('login')} style={{ color: '#2b9348', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#94a3b8' }}>
          Copyright {new Date().getFullYear()} Continua Research Center
        </p>
      </div>
    </div>
  );
}
