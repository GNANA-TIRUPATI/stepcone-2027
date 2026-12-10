import React, { createContext, useContext, useEffect, useState } from 'react';

type ThemeMode = 'classic' | 'light';

interface ThemeContextValue {
  mode: ThemeMode;
  lite: boolean;
  toggleMode: () => void;
  toggleLite: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('sc-theme') === 'light' ? 'light' : 'classic';
    } catch {
      return 'classic';
    }
  });

  const [lite, setLite] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sc-lite') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', 'classic');
    if (mode === 'light') {
      root.setAttribute('data-mode', 'light');
    } else {
      root.removeAttribute('data-mode');
    }
    try {
      localStorage.setItem('sc-theme', mode);
    } catch {}
  }, [mode]);

  useEffect(() => {
    const root = document.documentElement;
    if (lite) {
      root.setAttribute('data-lite', '1');
      document.body.classList.add('lite');
    } else {
      root.removeAttribute('data-lite');
      document.body.classList.remove('lite');
    }
    try {
      localStorage.setItem('sc-lite', lite ? '1' : '0');
    } catch {}
  }, [lite]);

  const toggleMode = () => setMode((prev) => (prev === 'classic' ? 'light' : 'classic'));
  const toggleLite = () => setLite((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ mode, lite, toggleMode, toggleLite }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
