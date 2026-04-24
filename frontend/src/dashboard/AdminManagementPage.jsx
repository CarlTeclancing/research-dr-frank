import { useEffect, useState } from 'react';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api from '../utils/api';

const ROLE_DEFAULTS = {
  admin: {
    manage_staff: false,
    manage_pages: false,
    manage_team: true,
    manage_researchers: true,
    manage_messages: true,
    manage_posts: true,
    delete_posts: true,
    upload_files: true,
  },
  editor: {
    manage_staff: false,
    manage_pages: false,
    manage_team: false,
    manage_researchers: false,
    manage_messages: false,
    manage_posts: true,
    delete_posts: false,
    upload_files: true,
  },
};

export default function AdminManagementPage() {
  const { toasts, success, error } = useToast();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'editor',
    permissions: { ...ROLE_DEFAULTS.editor },
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadAdmins = async () => {
      try {
        const res = await api.get('/auth/admins');
        setAdmins(res.data.admins || []);
      } catch {
        error('Failed to load admins.');
      } finally {
        setLoading(false);
      }
    };

    loadAdmins();
  }, [error]);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required.';
    if (!form.email.trim()) nextErrors.email = 'Email is required.';
    if (!/\S+@\S+\.\S+/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (!form.password) nextErrors.password = 'Password is required.';
    if (form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    if (!form.role) nextErrors.role = 'Role is required.';
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      await api.post('/auth/admins', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        permissions: form.permissions,
      });
      success('New staff account created successfully.');
      setForm({ name: '', email: '', password: '', confirmPassword: '', role: 'editor', permissions: { ...ROLE_DEFAULTS.editor } });
      const res = await api.get('/auth/admins');
      setAdmins(res.data.admins || []);
    } catch (err) {
      error(err.response?.data?.message || 'Failed to create admin.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <Toast toasts={toasts} />

      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl" style={{ color: '#0f172a' }}>Admin Management</h1>
        <p className="text-sm mt-1" style={{ color: '#94a3b8' }}>
          Create admin or editor accounts and choose exactly what each one can manage.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <div className="xl:col-span-3">
          <div className="card-flat p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="label-light" style={{ marginBottom: 0 }}>Current Staff Accounts</h2>
              <span className="text-xs font-mono" style={{ color: '#94a3b8' }}>
                {loading ? 'Loading...' : `${admins.length} total`}
              </span>
            </div>

            {loading ? (
              <div className="flex justify-center py-10">
                <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#45b85f', borderTopColor: 'transparent' }} />
              </div>
            ) : admins.length === 0 ? (
              <p className="text-sm" style={{ color: '#94a3b8' }}>No staff accounts found.</p>
            ) : (
              <div className="space-y-3">
                {admins.map((admin) => (
                  <div
                    key={admin.id}
                    className="rounded-xl p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
                    style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold break-words" style={{ color: '#0f172a' }}>{admin.name}</p>
                      <p className="text-sm break-all sm:break-words" style={{ color: '#64748b' }}>{admin.email}</p>
                    </div>
                    <div className="w-full sm:w-auto sm:max-w-[55%]">
                      <div className="flex sm:justify-end">
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{ background: '#e7f6ec', color: '#176534' }}
                        >
                          {admin.role}
                        </span>
                      </div>
                      <div className="text-xs mt-2 leading-relaxed break-words whitespace-normal text-left" style={{ color: '#64748b' }}>
                        {Object.entries(admin.permissions || {})
                          .filter(([, enabled]) => enabled)
                          .map(([key]) => key.replace(/_/g, ' '))
                          .join(', ') || 'No permissions'}
                      </div>
                      <p className="text-xs mt-1 text-left sm:text-right" style={{ color: '#94a3b8' }}>
                        {admin.created_at ? new Date(admin.created_at).toLocaleDateString() : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-2">
          <form onSubmit={handleSubmit} className="card-flat p-6 space-y-4">
            <h2 className="label-light" style={{ marginBottom: 0 }}>Create New Staff Account</h2>

            <div>
              <label className="label-light">Full Name</label>
              <input
                className="input-light"
                placeholder="Dr. Jane Smith"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {errors.name && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.name}</p>}
            </div>

            <div>
              <label className="label-light">Email Address</label>
              <input
                type="email"
                className="input-light"
                placeholder="admin@corece.org"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {errors.email && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.email}</p>}
            </div>

            <div>
              <label className="label-light">Role</label>
              <select
                className="select-light"
                value={form.role}
                onChange={(e) => {
                  const nextRole = e.target.value;
                  setForm({ ...form, role: nextRole, permissions: { ...ROLE_DEFAULTS[nextRole] } });
                }}
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
              {errors.role && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.role}</p>}
              <p className="text-xs mt-2" style={{ color: '#94a3b8' }}>
                Role sets the starting permissions. You can adjust them below.
              </p>
            </div>

            <div>
              <label className="label-light">Permissions</label>
              <div className="space-y-2">
                {[
                  ['manage_posts', 'Manage posts'],
                  ['delete_posts', 'Delete posts'],
                  ['upload_files', 'Upload files'],
                  ['manage_team', 'Manage team'],
                  ['manage_researchers', 'Manage researchers'],
                  ['manage_messages', 'Manage messages'],
                  ['manage_pages', 'Manage pages'],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm" style={{ color: '#475569' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(form.permissions[key])}
                      onChange={(e) => setForm({
                        ...form,
                        permissions: {
                          ...form.permissions,
                          [key]: e.target.checked,
                        },
                      })}
                      style={{ accentColor: '#2b9348' }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="label-light">Password</label>
              <input
                type="password"
                className="input-light"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              {errors.password && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.password}</p>}
            </div>

            <div>
              <label className="label-light">Confirm Password</label>
              <input
                type="password"
                className="input-light"
                placeholder="Repeat password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
              {errors.confirmPassword && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.confirmPassword}</p>}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-primary w-full justify-center text-sm"
              style={{ opacity: saving ? 0.7 : 1 }}
            >
              {saving ? 'Creating account...' : 'Create Staff Account'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
