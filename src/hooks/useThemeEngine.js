import { useState, useEffect, useCallback } from 'react';

const MODE_STORAGE_KEY = 'hds-theme-mode';
const ACCENT_STORAGE_KEY = 'hds-theme-accent';
const VALID_ACCENTS = ['cyan', 'violet', 'emerald'];

export function useThemeEngine() {
  const [mode, setMode] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    const prefersDark =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'dark';
  });

  const [accent, setAccentState] = useState(() => {
    if (typeof window === 'undefined') return 'cyan';
    const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
    return VALID_ACCENTS.includes(saved) ? saved : 'cyan';
  });

  // Sync initial DOM state & OS preference fallback if no saved preference
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', mode === 'dark');
    root.setAttribute('data-accent', accent);
  }, [mode, accent]);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      if (!localStorage.getItem(MODE_STORAGE_KEY)) {
        const nextMode = e.matches ? 'dark' : 'light';
        setMode(nextMode);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleMode = useCallback(() => {
    const nextMode = mode === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyUpdate = () => {
      root.classList.toggle('dark', nextMode === 'dark');
      localStorage.setItem(MODE_STORAGE_KEY, nextMode);
      setMode(nextMode);
    };

    if (
      typeof document.startViewTransition === 'function' &&
      !prefersReducedMotion
    ) {
      document.startViewTransition(() => {
        applyUpdate();
      });
    } else {
      if (!prefersReducedMotion) {
        root.classList.add('theme-transitioning');
        window.setTimeout(() => {
          root.classList.remove('theme-transitioning');
        }, 200);
      }
      applyUpdate();
    }
  }, [mode]);

  const setAccent = useCallback((nextAccent) => {
    if (!VALID_ACCENTS.includes(nextAccent)) return;
    document.documentElement.setAttribute('data-accent', nextAccent);
    localStorage.setItem(ACCENT_STORAGE_KEY, nextAccent);
    setAccentState(nextAccent);
  }, []);

  return {
    mode,
    isDark: mode === 'dark',
    accent,
    toggleMode,
    setAccent,
  };
}
