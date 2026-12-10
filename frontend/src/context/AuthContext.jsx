import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshPermissions = useCallback(async () => {
    try {
      const res = await api.get('/permissions/my');
      setPermissions(res.data?.data || []);
    } catch {
      setPermissions([]);
    }
  }, []);

  const saveSession = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setPermissions([]);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          const userData = res.data?.data || res.data?.user;
          if (userData) {
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
            await refreshPermissions();
          } else {
            logout();
          }
        } catch (err) {
          console.warn('Session verification failed:', err?.message);
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, [refreshPermissions]);

  const login = async (username, password) => {
    try {
      const res = await api.post('/auth/login', { username, password });
      const payload = res.data?.data || res.data;
      const newToken = payload?.token;
      const userData = payload?.user;
      if (newToken && userData) {
        saveSession(newToken, userData);
        await refreshPermissions();
        return { success: true, user: userData };
      }
      return { success: false, message: res.data?.message || 'Invalid response from server' };
    } catch (error) {
      const msg = error.response?.data?.message || error.message || 'Login failed';
      return { success: false, message: msg };
    }
  };

  const role = user?.role?.toLowerCase() || '';
  const isAdmin = role === 'admin' || role === 'superadmin';
  const isTeacher = role === 'teacher';
  const isParent = role === 'parent';
  const isStudent = role === 'student';

  const hasPermission = useCallback(
    (moduleName, action = 'view') => {
      if (!moduleName) return true;
      if (permissions.length === 0) return isAdmin;
      const col = action.startsWith('can_') ? action : `can_${action}`;
      const rule = permissions.find((p) => p.module === moduleName);
      if (!rule) return false;
      return Boolean(rule[col]);
    },
    [permissions, isAdmin]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        permissions,
        refreshPermissions,
        hasPermission,
        login,
        logout,
        isAuthenticated: !!token && !!user,
        role,
        isAdmin,
        isTeacher,
        isParent,
        isStudent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
