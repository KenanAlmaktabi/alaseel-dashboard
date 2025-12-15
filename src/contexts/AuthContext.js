import React, { createContext, useState, useEffect, useContext } from 'react';
import {login as apiLogin, logout as apiLogout, setAuthToken, setUserId, setUserData} from '../api/auth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const hasRole = (requiredRole) => {
    console.log("role " , user?.roles[0]?.name)
    return user?.roles[0]?.name === requiredRole;
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        setAuthToken(storedToken);
        setUser(JSON.parse(storedUser));
        setUserId(JSON.parse(storedUser).id);
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials) => {
    try {
      const response = await apiLogin(credentials);
      if (response.status === 1) {
        setAuthToken(response.data.token);
        setToken(response.data.token);
        setUser(response.data.user);
        setUserId(response.data.user.id);
        setUserData(response.data.user);

        localStorage.setItem('user', JSON.stringify(response.data.user));
        return { success: true  ,message: 'تم تسجيل الدخول بنجاح'};
      }
      return { success: false, message: response.message };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تسجيل الدخول , أعد المحاولة لاحقاً.'
      };
    }
  };

  const logout = async (token) => {
    try {
    const response = await apiLogout(token);
    if (response.status === 1) {
      setAuthToken(null);
      setToken(null);
      setUser(null);
      setUserId(null);
      setUserData(null);
      localStorage.removeItem('user');
      return { success: true , message: "تم تسجيل الخروج بنجاح " };
    }
    return { success: false, message: response.message };
  } catch (error) {
    return {
      success: false,
      message: error.message || 'فشل تسجيل الخروج , أعد المحاولة لاحقاً'
    };
  }};

  const value = {
    user,
    token,
    login,
    logout,
    loading,
    hasRole,
    setUser
  };

  return (
      <AuthContext.Provider value={value}>
        {!loading && children}
      </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};