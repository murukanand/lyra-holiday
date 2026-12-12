import { createContext, useState, useEffect, useCallback } from 'react';
import api, { USER_TOKEN_KEY, ADMIN_TOKEN_KEY } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateSessions = useCallback(async () => {
    setLoading(true);
    const userToken = localStorage.getItem(USER_TOKEN_KEY);
    const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY);

    const tasks = [];

    if (userToken) {
      tasks.push(
        api
          .get('/auth/me', { headers: { Authorization: `Bearer ${userToken}` } })
          .then((res) => {
            if (res.data?.user?.role === 'user') {
              setUser(res.data.user);
            } else {
              localStorage.removeItem(USER_TOKEN_KEY);
            }
          })
          .catch(() => {
            localStorage.removeItem(USER_TOKEN_KEY);
            setUser(null);
          })
      );
    }

    if (adminToken) {
      tasks.push(
        api
          .get('/auth/me', { headers: { Authorization: `Bearer ${adminToken}` } })
          .then((res) => {
            if (res.data?.user?.role === 'admin') {
              setAdmin(res.data.user);
            } else {
              localStorage.removeItem(ADMIN_TOKEN_KEY);
            }
          })
          .catch(() => {
            localStorage.removeItem(ADMIN_TOKEN_KEY);
            setAdmin(null);
          })
      );
    }

    await Promise.all(tasks);
    setLoading(false);
  }, []);

  useEffect(() => {
    hydrateSessions();
  }, [hydrateSessions]);

  const registerUser = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem(USER_TOKEN_KEY, data.token);
    setUser(data.user);
    return data;
  };

  const loginUser = async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    localStorage.setItem(USER_TOKEN_KEY, data.token);
    setUser(data.user);
    return data;
  };

  const loginAdmin = async (payload) => {
    const { data } = await api.post('/auth/admin/login', payload);
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    setAdmin(data.user);
    return data;
  };

  const logoutUser = () => {
    localStorage.removeItem(USER_TOKEN_KEY);
    setUser(null);
  };

  const logoutAdmin = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdmin(null);
  };

  const refreshUser = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        loading,
        registerUser,
        loginUser,
        loginAdmin,
        logoutUser,
        logoutAdmin,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
