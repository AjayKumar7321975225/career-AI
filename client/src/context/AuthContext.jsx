import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('careerai_token');
    if (!token) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
      setUnreadNotifications(data.unreadNotifications || 0);
      return data;
    } catch {
      localStorage.removeItem('careerai_token');
      setUser(null);
      setProfile(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('careerai_token', data.token);
    setUser(data.user);
    setProfile(data.profile);
    setUnreadNotifications(data.unreadNotifications || 0);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('careerai_token', data.token);
    setUser(data.user);
    setProfile(data.profile);
    setUnreadNotifications(data.unreadNotifications || 0);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('careerai_token');
    setUser(null);
    setProfile(null);
    setUnreadNotifications(0);
  };

  const getDashboardPath = (role = user?.role) => {
    if (role === 'recruiter') return '/recruiter';
    if (role === 'admin') return '/admin';
    return '/student';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        setProfile,
        setUser,
        unreadNotifications,
        setUnreadNotifications,
        loading,
        login,
        register,
        logout,
        refreshUser,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
