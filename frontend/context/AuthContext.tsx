import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (user: string, pass: string) => Promise<boolean>;
  logout: () => void;
  updateCredentials: (currentPass: string, newUser: string, newPass: string) => Promise<boolean>;
  verifyPassword: (pass: string) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AUTH_KEY = 'boutique_auth';

const getStoredCredentials = () => {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            return { username: 'admin', password: 'admin' };
        }
    }
    return { username: 'admin', password: 'admin' };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('boutique_token') === 'fake_jwt_token';
  });

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const storedCreds = getStoredCredentials();
        if (username === storedCreds.username && password === storedCreds.password) {
          localStorage.setItem('boutique_token', 'fake_jwt_token');
          setIsAuthenticated(true);
          resolve(true);
        } else {
          resolve(false);
        }
      }, 500);
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('boutique_token');
    setIsAuthenticated(false);
  }, []);

  const updateCredentials = useCallback(async (currentPass: string, newUser: string, newPass: string): Promise<boolean> => {
    const storedCreds = getStoredCredentials();
    if (currentPass !== storedCreds.password) {
        toast.error("Current password does not match.");
        return false;
    }
    if (!newUser.trim() || !newPass.trim()) {
        toast.error("New username and password cannot be empty.");
        return false;
    }
    
    localStorage.setItem(AUTH_KEY, JSON.stringify({ username: newUser, password: newPass }));
    toast.success("Credentials updated successfully! Please log in again.");
    logout();
    return true;
  }, [logout]);

  const verifyPassword = (password: string): boolean => {
    const storedCreds = getStoredCredentials();
    return password === storedCreds.password;
  };
  
  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, updateCredentials, verifyPassword }}>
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