import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login'); // 'login' | 'register' | 'forgot'

  // Login state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Register state
  const [regForm, setRegForm] = useState({ name: '', email: '', password: '', confirmPassword: '', secretKey: '' });
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  // Password reset state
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

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) { setLoginError('Both fields are required.'); return; }
    setLoginError(''); setLoginLoading(true);
    try {
      await login(loginForm.email, loginForm.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally { setLoginLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError(''); setRegSuccess('');
    if (!regForm.name || !regForm.email || !regForm.password || !regForm.secretKey) {
      setRegError('All fields are required.'); return;
    }
    if (regForm.password.length < 8) { setRegError('Password must be at least 8 characters.'); return; }
    if (regForm.password !== regForm.confirmPassword) { setRegError('Passwords do not match.'); return; }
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
    } finally { setRegLoading(false); }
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
      setResetForm(prev => ({ ...prev, email: resetEmail, code: res.data.resetCode || '' }));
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
    setTab(nextTab);
    setLoginError('');
    setRegError('');
    setRegSuccess('');
    setResetError('');
    setResetSuccess('');
    setResetCode('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #f0f7fc 0%, #dce8f5 50%, #ecf3f9 100%)' }}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #66b5de, transparent)' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #45b85f, transparent)' }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #66b5de, #45b85f)' }}>
              <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="12" stroke="white" strokeWidth="2" strokeDasharray="4 2"/>
                <circle cx="16" cy="16" r="6" stroke="white" strokeWidth="2"/>
                <circle cx="16" cy="16" r="2.5" fill="white"/>
              </svg>
            </div>
            <span className="font-display font-bold text-2xl" style={{ color: '#0c4a6e', letterSpacing: '0.12em' }}>CoReCe</span>
          </div>
          <p className="text-sm font-semibold tracking-widest" style={{ color: '#2b9348', letterSpacing: '0.2em', fontFamily: 'JetBrains Mono' }}>ADMIN DASHBOARD</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl shadow-2xl overflow-hidden" style={{ background: 'white', border: '1px solid rgba(65,148,203,0.15)' }}>
          {/* Tabs */}
          <div className="flex" style={{ borderBottom: '1px solid #dce8f5' }}>
            {['login', 'register'].map(t => (
              <button
                key={t}
                onClick={() => switchTab(t)}
                className="flex-1 py-4 text-sm font-semibold capitalize transition-all"
                style={{
                  background: tab === t ? 'white' : '#f0f7fc',
                  color: tab === t ? '#4194cb' : '#94a3b8',
                  borderBottom: tab === t ? '2px solid #66b5de' : '2px solid transparent',
                  fontFamily: 'DM Sans, sans-serif',
                  letterSpacing: '0.04em',
                }}
              >
                {t === 'login' ? ' Sign In' : ' Create Account'}
              </button>
            ))}
          </div>

          <div className="p-8">
            {/* LOGIN FORM */}
            {tab === 'login' && (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <p className="text-sm mb-5" style={{ color: '#64748b' }}>Welcome back — sign in to manage your platform.</p>
                </div>

                {loginError && (
                  <div className="p-3 rounded-lg text-sm flex items-center gap-2" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
                    <span>⚠</span> {loginError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold mb-1.5 tracking-widest" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    placeholder="admin@corece.org"
                    value={loginForm.email}
                    onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                    autoComplete="email"
                    style={{
                      width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                      border: '1.5px solid #e2e8f0', background: '#f8fafc',
                      color: '#0f172a', fontSize: '0.95rem', outline: 'none',
                      transition: 'border-color 0.2s',
                      fontFamily: 'DM Sans, sans-serif',
                    }}
                    onFocus={e => e.target.style.borderColor = '#66b5de'}
                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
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
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                    autoComplete="current-password"
                    style={{
                      width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                      border: '1.5px solid #e2e8f0', background: '#f8fafc',
                      color: '#0f172a', fontSize: '0.95rem', outline: 'none',
                      fontFamily: 'DM Sans, sans-serif',
                    }}
                    onFocus={e => e.target.style.borderColor = '#66b5de'}
                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"
                  style={{
                    background: loginLoading ? '#94a3b8' : 'linear-gradient(135deg, #66b5de, #4194cb)',
                    color: 'white',
                    boxShadow: loginLoading ? 'none' : '0 4px 15px rgba(65,148,203,0.3)',
                    cursor: loginLoading ? 'not-allowed' : 'pointer',
                    border: 'none',
                    fontSize: '0.95rem',
                  }}
                >
                  {loginLoading ? (
                    <><span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Signing in…</>
                  ) : 'Sign In →'}
                </button>

                <p className="text-center text-xs pt-1" style={{ color: '#94a3b8' }}>
                  No account yet?{' '}
                  <button type="button" onClick={() => switchTab('register')} style={{ color: '#4194cb', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                    Create one
                  </button>
                </p>
              </form>
            )}

            {/* FORGOT PASSWORD FORM */}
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
                    <span>!</span> {resetError}
                  </div>
                )}
                {resetSuccess && (
                  <div className="p-3 rounded-lg text-sm" style={{ background: '#ddf0e8', border: '1px solid #7ab393', color: '#166534' }}>
                    <div className="font-semibold mb-1">{resetSuccess}</div>
                    {resetCode && (
                      <div className="mt-2 text-center rounded-lg py-3 font-bold tracking-widest" style={{ background: '#f0f7fc', color: '#0c4a6e', fontSize: '1.4rem', fontFamily: 'JetBrains Mono' }}>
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
                      onChange={e => setResetEmail(e.target.value)}
                      autoComplete="email"
                      style={{
                        width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                        border: '1.5px solid #e2e8f0', background: '#f8fafc',
                        color: '#0f172a', fontSize: '0.95rem', outline: 'none',
                        transition: 'border-color 0.2s',
                        fontFamily: 'DM Sans, sans-serif',
                      }}
                      onFocus={e => e.target.style.borderColor = '#2b9348'}
                      onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"
                    style={{
                      background: resetLoading ? '#94a3b8' : 'linear-gradient(135deg, #2b9348, #4194cb)',
                      color: 'white',
                      boxShadow: resetLoading ? 'none' : '0 4px 15px rgba(43,147,72,0.25)',
                      cursor: resetLoading ? 'not-allowed' : 'pointer',
                      border: 'none',
                      fontSize: '0.95rem',
                    }}
                  >
                    {resetLoading ? (
                      <><span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Generating code...</>
                    ) : 'Generate Reset Code'}
                  </button>
                </form>

                <form onSubmit={handleResetPassword} className="space-y-4 pt-4" style={{ borderTop: '1px solid #e2e8f0' }}>
                  {[
                    { label: 'EMAIL ADDRESS', key: 'email', type: 'email', placeholder: 'admin@corece.org', autoComplete: 'email' },
                    { label: 'RESET CODE', key: 'code', type: 'text', placeholder: 'Enter 6-digit code', autoComplete: 'one-time-code' },
                    { label: 'NEW PASSWORD', key: 'password', type: 'password', placeholder: 'Minimum 8 characters', autoComplete: 'new-password' },
                    { label: 'CONFIRM PASSWORD', key: 'confirmPassword', type: 'password', placeholder: 'Repeat password', autoComplete: 'new-password' },
                  ].map(field => (
                    <div key={field.key}>
                      <label className="block text-xs font-bold mb-1.5 tracking-widest" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>{field.label}</label>
                      <input
                        type={field.type}
                        placeholder={field.placeholder}
                        value={resetForm[field.key]}
                        onChange={e => setResetForm({ ...resetForm, [field.key]: e.target.value })}
                        autoComplete={field.autoComplete}
                        style={{
                          width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                          border: '1.5px solid #e2e8f0', background: '#f8fafc',
                          color: '#0f172a', fontSize: '0.95rem', outline: 'none',
                          transition: 'border-color 0.2s',
                          fontFamily: 'DM Sans, sans-serif',
                        }}
                        onFocus={e => e.target.style.borderColor = '#2b9348'}
                        onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                      />
                    </div>
                  ))}

                  <button
                    type="submit"
                    disabled={savingReset}
                    className="w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"
                    style={{
                      background: savingReset ? '#94a3b8' : 'linear-gradient(135deg, #4194cb, #2b9348)',
                      color: 'white',
                      boxShadow: savingReset ? 'none' : '0 4px 15px rgba(65,148,203,0.25)',
                      cursor: savingReset ? 'not-allowed' : 'pointer',
                      border: 'none',
                      fontSize: '0.95rem',
                    }}
                  >
                    {savingReset ? (
                      <><span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Resetting password...</>
                    ) : 'Reset Password'}
                  </button>
                </form>

                <p className="text-center text-xs pt-1" style={{ color: '#94a3b8' }}>
                  Remembered it?{' '}
                  <button type="button" onClick={() => switchTab('login')} style={{ color: '#4194cb', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                    Sign in
                  </button>
                </p>
              </div>
            )}

            {/* REGISTER FORM */}
            {tab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <p className="text-sm mb-5" style={{ color: '#64748b' }}>Create your admin account. You'll need the admin secret key.</p>
                </div>

                {regError && (
                  <div className="p-3 rounded-lg text-sm flex items-center gap-2" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
                    <span>⚠</span> {regError}
                  </div>
                )}
                {regSuccess && (
                  <div className="p-3 rounded-lg text-sm flex items-center gap-2" style={{ background: '#ddf0e8', border: '1px solid #7ab393', color: '#2b9348' }}>
                    <span>✓</span> {regSuccess}
                  </div>
                )}

                {[
                  { label: 'FULL NAME', key: 'name', type: 'text', placeholder: 'Dr. Jane Smith' },
                  { label: 'EMAIL ADDRESS', key: 'email', type: 'email', placeholder: 'jane@corece.org' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-xs font-bold mb-1.5" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>{f.label}</label>
                    <input
                      type={f.type}
                      placeholder={f.placeholder}
                      value={regForm[f.key]}
                      onChange={e => setRegForm({ ...regForm, [f.key]: e.target.value })}
                      style={{ width: '100%', padding: '0.65rem 1rem', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#0f172a', fontSize: '0.92rem', outline: 'none', fontFamily: 'DM Sans, sans-serif' }}
                      onFocus={e => e.target.style.borderColor = '#66b5de'}
                      onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'PASSWORD', key: 'password', placeholder: 'Min 8 chars' },
                    { label: 'CONFIRM PASSWORD', key: 'confirmPassword', placeholder: 'Repeat password' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-xs font-bold mb-1.5" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.1em' }}>{f.label}</label>
                      <input
                        type={showPass ? 'text' : 'password'}
                        placeholder={f.placeholder}
                        value={regForm[f.key]}
                        onChange={e => setRegForm({ ...regForm, [f.key]: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.75rem', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#0f172a', fontSize: '0.88rem', outline: 'none', fontFamily: 'DM Sans, sans-serif' }}
                        onFocus={e => e.target.style.borderColor = '#66b5de'}
                        onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                      />
                    </div>
                  ))}
                </div>
                <label className="flex items-center gap-2 cursor-pointer text-xs" style={{ color: '#64748b' }}>
                  <input type="checkbox" checked={showPass} onChange={e => setShowPass(e.target.checked)} style={{ accentColor: '#66b5de' }} />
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
                      onChange={e => setRegForm({ ...regForm, secretKey: e.target.value })}
                      style={{ width: '100%', padding: '0.65rem 2.5rem 0.65rem 1rem', borderRadius: '8px', border: '1.5px solid #fde68a', background: '#fffbeb', color: '#0f172a', fontSize: '0.92rem', outline: 'none', fontFamily: 'DM Sans, sans-serif' }}
                      onFocus={e => e.target.style.borderColor = '#f59e0b'}
                      onBlur={e => e.target.style.borderColor = '#fde68a'}
                    />
                    <button type="button" onClick={() => setShowSecret(!showSecret)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }}>
                      {showSecret ? '🙈' : '👁'}
                    </button>
                  </div>
                  <p className="text-xs mt-1" style={{ color: '#f59e0b' }}>
                     Default key: <code style={{ fontFamily: 'JetBrains Mono', background: '#fef9c3', padding: '1px 4px', borderRadius: '3px' }}>corece-admin-2024</code> — change in backend <code>.env</code>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={regLoading}
                  className="w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all mt-2"
                  style={{
                    background: regLoading ? '#94a3b8' : 'linear-gradient(135deg, #4194cb, #2d6a9f)',
                    color: 'white',
                    boxShadow: regLoading ? 'none' : '0 4px 15px rgba(65,148,203,0.3)',
                    cursor: regLoading ? 'not-allowed' : 'pointer',
                    border: 'none',
                    fontSize: '0.95rem',
                  }}
                >
                  {regLoading ? (
                    <><span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Creating account…</>
                  ) : 'Create Admin Account →'}
                </button>

                <p className="text-center text-xs" style={{ color: '#94a3b8' }}>
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchTab('login')} style={{ color: '#4194cb', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#94a3b8' }}>
          © {new Date().getFullYear()} Continuum Research Center
        </p>
      </div>
    </div>
  );
}
