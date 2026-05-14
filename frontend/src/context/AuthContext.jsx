import { useState, useEffect } from 'react';
import api from '../utils/api';
import { AuthContext } from './auth-context';

const ROLE_PERMISSION_PRESETS = {
  super_admin: {
    manage_staff: true,
    manage_pages: true,
    manage_team: true,
    manage_researchers: true,
    manage_messages: true,
    manage_posts: true,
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

function normalizeUser(user) {
  if (!user) return null;

  const role = user.role || 'editor';
  const fallbackPermissions = ROLE_PERMISSION_PRESETS[role] || {};

  return {
    ...user,
    permissions: {
      ...fallbackPermissions,
      ...(user.permissions || {}),
    },
  };
}

function getStoredAuth() {
  const token = localStorage.getItem('corece_token');
  const storedUser = localStorage.getItem('corece_user');

  if (!token || !storedUser) {
    return { token: null, user: null, hasSession: false };
  }

  try {
    return { token, user: normalizeUser(JSON.parse(storedUser)), hasSession: true };
  } catch {
    return { token: null, user: null, hasSession: false };
  }
}

function clearStoredAuth() {
  localStorage.removeItem('corece_token');
  localStorage.removeItem('corece_user');
}

export function AuthProvider({ children }) {
  const initialAuth = getStoredAuth();
  const [user, setUser] = useState(initialAuth.user);
  const [loading, setLoading] = useState(initialAuth.hasSession);

  const logout = () => {
    clearStoredAuth();
    setUser(null);
  };

  useEffect(() => {
    const token = localStorage.getItem('corece_token');
    const storedUser = localStorage.getItem('corece_user');

    if (!token || !storedUser) {
      return;
    }

    try {
      JSON.parse(storedUser);
    } catch {
      clearStoredAuth();
      return;
    }

    // Verify token is still valid
    api.get('/auth/me')
      .then((res) => {
        const normalizedUser = normalizeUser(res.data.user);
        setUser(normalizedUser);
        localStorage.setItem('corece_user', JSON.stringify(normalizedUser));
      })
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: rawUser } = res.data;
    const userData = normalizeUser(rawUser);
    localStorage.setItem('corece_token', token);
    localStorage.setItem('corece_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}
