import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('finova_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('finova_token');
    if (savedToken) {
      api.defaults.headers.common['Authorization'] = `Token ${savedToken}`;
      fetchUser(savedToken);
    } else {
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
      setLoading(false);
    }
  }, []);

  const fetchUser = async (authToken) => {
    try {
      const activeToken = authToken || token || localStorage.getItem('finova_token');
      if (!activeToken) {
        setLoading(false);
        return;
      }
      api.defaults.headers.common['Authorization'] = `Token ${activeToken}`;
      const response = await api.get('/auth/me/');
      if (response && response.user) {
        setUser(response.user);
      }
    } catch (error) {
      console.warn("Session expired or invalid token:", error?.message);
      localStorage.removeItem('finova_token');
      delete api.defaults.headers.common['Authorization'];
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    const cleanUsername = String(username || '').trim();
    const data = await api.post('/auth/login/', { username: cleanUsername, password });
    if (data?.token) {
      localStorage.setItem('finova_token', data.token);
      api.defaults.headers.common['Authorization'] = `Token ${data.token}`;
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  const signup = async (username, password, email) => {
    const cleanUsername = String(username || '').trim();
    const cleanEmail = email ? String(email).trim().toLowerCase() : '';
    const data = await api.post('/auth/register/', { 
      username: cleanUsername, 
      password, 
      email: cleanEmail 
    });
    if (data?.token) {
      localStorage.setItem('finova_token', data.token);
      api.defaults.headers.common['Authorization'] = `Token ${data.token}`;
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('finova_token');
    delete api.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  const updateLocalUser = (updatedProfileData) => {
    setUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        profile: {
          ...(prev.profile || {}),
          ...updatedProfileData,
        },
      };
    });
  };

  const value = {
    user,
    token,
    loading,
    login,
    signup,
    logout,
    updateLocalUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading ? children : (
        <div className="min-h-screen flex flex-col items-center justify-center bg-bg-primary text-text-primary gap-3">
          <div className="w-8 h-8 border-3 border-accent-blue border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Loading Finova...</span>
        </div>
      )}
    </AuthContext.Provider>
  );
}

