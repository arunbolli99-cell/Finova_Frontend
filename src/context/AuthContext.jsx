import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('finova_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      localStorage.setItem('finova_token', token);
      api.defaults.headers.common['Authorization'] = `Token ${token}`;
      fetchUser();
    } else {
      localStorage.removeItem('finova_token');
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me/');
      setUser(response.user);
    } catch (error) {
      console.error("Failed to fetch user:", error);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    const data = await api.post('/auth/login/', { username, password });
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const signup = async (username, password, email) => {
    const data = await api.post('/auth/register/', { username, password, email });
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    setToken(null);
  };

  const updateLocalUser = (updatedProfileData) => {
    setUser(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updatedProfileData
      }
    }));
  };

  const value = {
    user,
    token,
    loading,
    login,
    signup,
    logout,
    updateLocalUser
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading ? children : <div className="min-h-screen flex items-center justify-center bg-bg-primary">Loading finova...</div>}
    </AuthContext.Provider>
  );
}
