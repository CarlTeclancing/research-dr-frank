import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';

export default function PasswordResetPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', code: code || '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.email || !form.code || !form.password || !form.confirmPassword) {
      setError('Email, reset code, and both password fields are required.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        email: form.email,
        code: form.code,
        password: form.password,
      });
      setSuccess(res.data.message || 'Password reset successfully.');
      setTimeout(() => navigate('/dashboard/login', { replace: true }), 1400);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #f0f7fc 0%, #dce8f5 50%, #ecf3f9 100%)' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #66b5de, transparent)' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #45b85f, transparent)' }} />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #2b9348, #4194cb)' }}>
              <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="12" stroke="white" strokeWidth="2" strokeDasharray="4 2"/>
                <circle cx="16" cy="16" r="6" stroke="white" strokeWidth="2"/>
                <circle cx="16" cy="16" r="2.5" fill="white"/>
              </svg>
            </div>
            <span className="font-display font-bold text-2xl" style={{ color: '#0c4a6e', letterSpacing: '0.12em' }}>CoReCe</span>
          </div>
          <p className="text-sm font-semibold tracking-widest" style={{ color: '#2b9348', letterSpacing: '0.2em', fontFamily: 'JetBrains Mono' }}>RESET PASSWORD</p>
        </div>

        <div className="rounded-2xl shadow-2xl overflow-hidden p-8" style={{ background: 'white', border: '1px solid rgba(65,148,203,0.15)' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-bold mb-2" style={{ color: '#0c4a6e' }}>Create a New Password</h1>
              <p className="text-sm" style={{ color: '#64748b' }}>Enter your reset code and choose a strong password.</p>
            </div>

            {error && (
              <div className="p-3 rounded-lg text-sm flex items-center gap-2" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
                <span>!</span> {error}
              </div>
            )}
            {success && (
              <div className="p-3 rounded-lg text-sm flex items-center gap-2" style={{ background: '#ddf0e8', border: '1px solid #7ab393', color: '#166534' }}>
                <span>OK</span> {success}
              </div>
            )}

            {[
              { label: 'EMAIL ADDRESS', key: 'email', type: 'email', autoComplete: 'email', placeholder: 'admin@corece.org' },
              { label: 'RESET CODE', key: 'code', type: 'text', autoComplete: 'one-time-code', placeholder: 'Enter 6-digit code' },
              { label: 'NEW PASSWORD', key: 'password', autoComplete: 'new-password' },
              { label: 'CONFIRM PASSWORD', key: 'confirmPassword', autoComplete: 'new-password' },
            ].map(field => (
              <div key={field.key}>
                <label className="block text-xs font-bold mb-1.5 tracking-widest" style={{ color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: '0.12em' }}>{field.label}</label>
                <input
                  type={field.type || (showPassword ? 'text' : 'password')}
                  placeholder={field.placeholder || 'Minimum 8 characters'}
                  value={form[field.key]}
                  onChange={e => setForm({ ...form, [field.key]: e.target.value })}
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

            <label className="flex items-center gap-2 cursor-pointer text-xs" style={{ color: '#64748b' }}>
              <input type="checkbox" checked={showPassword} onChange={e => setShowPassword(e.target.checked)} style={{ accentColor: '#2b9348' }} />
              Show passwords
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"
              style={{
                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #2b9348, #4194cb)',
                color: 'white',
                boxShadow: loading ? 'none' : '0 4px 15px rgba(43,147,72,0.25)',
                cursor: loading ? 'not-allowed' : 'pointer',
                border: 'none',
                fontSize: '0.95rem',
              }}
            >
              {loading ? (
                <><span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Saving...</>
              ) : 'Reset Password'}
            </button>

            <p className="text-center text-xs pt-1" style={{ color: '#94a3b8' }}>
              <Link to="/dashboard/login" style={{ color: '#4194cb', fontWeight: 600 }}>
                Back to sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
