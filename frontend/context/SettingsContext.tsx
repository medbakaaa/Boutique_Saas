
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

type Theme = 'light' | 'dark';

interface Settings {
    storeName: string;
    currency: string;
    theme: Theme;
}

interface SettingsContextType {
  settings: Settings;
  setStoreName: (name: string) => void;
  setCurrency: (currency: string) => void;
  toggleTheme: () => void;
}

const SETTINGS_KEY = 'boutique_settings';

const defaultSettings: Settings = {
    storeName: 'Boutique',
    currency: '$',
    theme: 'dark'
};

const getStoredSettings = (): Settings => {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            return { ...defaultSettings, ...parsed };
        } catch (e) {
            return defaultSettings;
        }
    }
    return defaultSettings;
};


const SettingsContext = createContext<SettingsContextType | null>(null);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(getStoredSettings);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    
    const root = window.document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings]);

  const setStoreName = useCallback((name: string) => {
    setSettings(s => ({ ...s, storeName: name }));
  }, []);

  const setCurrency = useCallback((currency: string) => {
    setSettings(s => ({ ...s, currency: currency }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings(s => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));
  }, []);
  
  return (
    <SettingsContext.Provider value={{ settings, setStoreName, setCurrency, toggleTheme }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
