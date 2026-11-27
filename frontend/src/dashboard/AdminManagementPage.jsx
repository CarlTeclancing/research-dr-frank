import { useEffect, useState } from 'react';
import DashboardLayout from './DashboardLayout';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import api from '../utils/api';
import { useAuth } from '../context/useAuth';

const ROLE_DEFAULTS = {
  super_admin: {
    manage_staff: true,
    manage_pages: true,
    manage_team: true,
    manage_researchers: true,
    manage_messages: true,
    manage_posts: true,
    manage_activities: true,
    delete_posts: true,
    upload_files: true,
  },
  admin: {
    manage_staff: true,
    manage_pages: true,
    manage_team: true,
    manage_researchers: true,
    manage_messages: true,
    manage_posts: true,
    manage_activities: true,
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
    manage_activities: false,
    delete_posts: false,
    upload_files: true,
  },
};

const PERMISSION_FIELDS = [
  ['manage_staff', 'Manage staff'],
  ['manage_posts', 'Manage posts'],
  ['delete_posts', 'Delete posts'],
  ['upload_files', 'Upload files'],
  ['manage_team', 'Manage team'],
  ['manage_researchers', 'Manage researchers'],
  ['manage_messages', 'Manage messages'],
  ['manage_pages', 'Manage pages'],
  ['manage_activities', 'Manage Activities'],
];

const createEmptyForm = () => ({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'editor',
  permissions: { ...ROLE_DEFAULTS.editor },
});

const normalizePermissionsForRole = (role, permissions) => {
  const basePermissions = { ...ROLE_DEFAULTS[role], ...permissions };

  if (role === 'super_admin') {
    return { ...basePermissions, manage_staff: true, manage_pages: true };
  }

  if (role === 'editor') {
    return { ...basePermissions, manage_staff: false, manage_pages: false };
  }

  return basePermissions;
};

const createEditForm = (admin) => ({
  id: admin.id,
  name: admin.name || '',
  email: admin.email || '',
  password: '',
  confirmPassword: '',
  role: admin.role || 'editor',
  permissions: normalizePermissionsForRole(admin.role || 'editor', admin.permissions || {}),
});

export default function AdminManagementPage() {
  const { user } = useAuth();
  const { toasts, success, error } = useToast();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [form, setForm] = useState(createEmptyForm());
  const [editForm, setEditForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [editErrors, setEditErrors] = useState({});

  const canAssignSuperAdmin = user?.role === 'super_admin';

  const loadAdmins = async () => {
    const res = await api.get('/auth/admins');
    setAdmins(res.data.admins || []);
  };

  useEffect(() => {
    const run = async () => {
      try {
        await loadAdmins();
      } catch {
        error('Failed to load staff accounts.');
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [error]);

  const validate = (values, mode = 'create') => {
    const nextErrors = {};

    if (!values.name.trim()) nextErrors.name = 'Name is required.';
    if (!values.email.trim()) nextErrors.email = 'Email is required.';
    if (!/\S+@\S+\.\S+/.test(values.email)) nextErrors.email = 'Enter a valid email address.';
    if (!values.role) nextErrors.role = 'Role is required.';

    if (mode === 'create' || values.password) {
      if (!values.password) nextErrors.password = 'Password is required.';
      if (values.password && values.password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
      if (values.password !== values.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    }

    return nextErrors;
  };

  const handleRoleChange = (setter, values, nextRole) => {
    setter({
      ...values,
      role: nextRole,
      permissions: normalizePermissionsForRole(nextRole, ROLE_DEFAULTS[nextRole]),
    });
  };

  const handlePermissionToggle = (setter, values, key, checked) => {
    setter({
      ...values,
      permissions: normalizePermissionsForRole(values.role, {
        ...values.permissions,
        [key]: checked,
      }),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form, 'create');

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
      setForm(createEmptyForm());
      await loadAdmins();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to create staff account.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(editForm, 'edit');

    if (Object.keys(nextErrors).length) {
      setEditErrors(nextErrors);
      return;
    }

    setEditErrors({});
    setUpdating(true);

    try {
      await api.put(`/auth/admins/${editForm.id}`, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        password: editForm.password,
        role: editForm.role,
        permissions: editForm.permissions,
      });
      success('Staff account updated successfully.');
      setEditForm(null);
      await loadAdmins();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to update staff account.');
    } finally {
      setUpdating(false);
    }
  };

  const renderRoleOptions = (selectedRole) => (
    <>
      <option value="editor">Editor</option>
      <option value="admin">Admin</option>
      {(canAssignSuperAdmin || selectedRole === 'super_admin') && (
        <option value="super_admin" disabled={!canAssignSuperAdmin}>
          Super Admin
        </option>
      )}
    </>
  );

  const renderPermissionCheckboxes = (values, setter) => (
    <div className="space-y-2">
      {PERMISSION_FIELDS.map(([key, label]) => {
        const forceLocked = values.role === 'super_admin' && (key === 'manage_staff' || key === 'manage_pages');
        const roleLocked = values.role === 'editor' && (key === 'manage_staff' || key === 'manage_pages');

        return (
          <label key={key} className="flex items-center gap-2 text-sm" style={{ color: '#475569' }}>
            <input
              type="checkbox"
              checked={Boolean(values.permissions[key])}
              disabled={forceLocked || roleLocked}
              onChange={(e) => handlePermissionToggle(setter, values, key, e.target.checked)}
              style={{ accentColor: '#2b9348' }}
            />
            {label}
          </label>
        );
      })}
    </div>
  );

  return (
    <DashboardLayout>
      <Toast toasts={toasts} />

      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl" style={{ color: '#0f172a' }}>Staff Management</h1>
        <p className="text-sm mt-1" style={{ color: '#94a3b8' }}>
          Create editor, admin, and super admin accounts, then adjust permissions or roles whenever the team changes.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <div className="xl:col-span-3 space-y-5">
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
                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{ background: '#e7f6ec', color: '#176534' }}
                        >
                          {admin.role.replace('_', ' ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditErrors({});
                            setEditForm(createEditForm(admin));
                          }}
                          className="text-xs font-semibold"
                          disabled={!canAssignSuperAdmin && admin.role === 'super_admin'}
                          style={{
                            color: !canAssignSuperAdmin && admin.role === 'super_admin' ? '#94a3b8' : '#2b9348',
                            background: 'none',
                            border: 'none',
                            cursor: !canAssignSuperAdmin && admin.role === 'super_admin' ? 'not-allowed' : 'pointer',
                          }}
                        >
                          Edit
                        </button>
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

          {editForm && (
            <form onSubmit={handleEditSubmit} className="card-flat p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="label-light" style={{ marginBottom: 0 }}>Edit Staff Account</h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditForm(null);
                    setEditErrors({});
                  }}
                  className="text-xs font-semibold"
                  style={{ color: '#64748b', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Cancel
                </button>
              </div>

              <div>
                <label className="label-light">Full Name</label>
                <input
                  className="input-light"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
                {editErrors.name && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{editErrors.name}</p>}
              </div>

              <div>
                <label className="label-light">Email Address</label>
                <input
                  type="email"
                  className="input-light"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
                {editErrors.email && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{editErrors.email}</p>}
              </div>

              <div>
                <label className="label-light">Role</label>
                <select
                  className="select-light"
                  value={editForm.role}
                  onChange={(e) => handleRoleChange(setEditForm, editForm, e.target.value)}
                >
                  {renderRoleOptions(editForm.role)}
                </select>
                {editErrors.role && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{editErrors.role}</p>}
              </div>

              <div>
                <label className="label-light">Permissions</label>
                {renderPermissionCheckboxes(editForm, setEditForm)}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label-light">New Password</label>
                  <input
                    type="password"
                    className="input-light"
                    placeholder="Leave blank to keep current password"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  />
                  {editErrors.password && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{editErrors.password}</p>}
                </div>

                <div>
                  <label className="label-light">Confirm New Password</label>
                  <input
                    type="password"
                    className="input-light"
                    placeholder="Repeat new password"
                    value={editForm.confirmPassword}
                    onChange={(e) => setEditForm({ ...editForm, confirmPassword: e.target.value })}
                  />
                  {editErrors.confirmPassword && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{editErrors.confirmPassword}</p>}
                </div>
              </div>

              <button
                type="submit"
                disabled={updating}
                className="btn-primary w-full justify-center text-sm"
                style={{ opacity: updating ? 0.7 : 1 }}
              >
                {updating ? 'Saving changes...' : 'Save Staff Changes'}
              </button>
            </form>
          )}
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
                onChange={(e) => handleRoleChange(setForm, form, e.target.value)}
              >
                {renderRoleOptions(form.role)}
              </select>
              {errors.role && <p className="text-xs mt-1" style={{ color: '#dc2626' }}>{errors.role}</p>}
              <p className="text-xs mt-2" style={{ color: '#94a3b8' }}>
                Super admin assignment is restricted to existing super admins.
              </p>
            </div>

            <div>
              <label className="label-light">Permissions</label>
              {renderPermissionCheckboxes(form, setForm)}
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
