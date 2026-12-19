import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import ThemeMask from '../components/ThemeMask';

const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
  isDark: false,
});

// Mask timing: 25 cells, stagger 12 * 10ms + 300ms scale transition + a small buffer
const MASK_ENTER_MS = 460;
const MASK_EXIT_MS = 460;

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('portfolio-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light'; // Light mode is default
  });

  // { active, phase: 'enter' | 'exit', targetTheme }
  const [mask, setMask] = useState({ active: false, phase: 'enter', targetTheme: 'dark' });
  const timersRef = useRef([]);
  const busyRef = useRef(false);

  // Keep HTML root data-theme attribute in sync
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch (e) {
      // Ignore storage errors in private browsing
    }
  }, [theme]);

  // Suppress component colour transitions while the mask is on screen so the new theme
  // is revealed crisply instead of blending mid-transition.
  useEffect(() => {
    const root = document.documentElement;
    if (mask.active) root.classList.add('theme-mask-active');
    else root.classList.remove('theme-mask-active');
    return () => root.classList.remove('theme-mask-active');
  }, [mask.active]);

  // Clear pending timers on unmount
  useEffect(() => () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  const toggleTheme = useCallback((event) => {
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (busyRef.current) {
      if (prefersReducedMotion) {
        setTheme((current) => (current === 'light' ? 'dark' : 'light'));
      }
      return;
    }

    const nextTheme = theme === 'light' ? 'dark' : 'light';

    // Reduced motion: switch instantly with no curtain
    if (prefersReducedMotion) {
      setTheme(nextTheme);
      return;
    }

    // 1. Striped mask grows to cover the viewport in the incoming theme's background colour
    busyRef.current = true;
    setMask({ active: true, phase: 'enter', targetTheme: nextTheme });

    const enterTimer = window.setTimeout(() => {
      // 2. Viewport fully covered -> swap the theme underneath, then collapse the mask
      setTheme(nextTheme);
      setMask({ active: true, phase: 'exit', targetTheme: nextTheme });

      const exitTimer = window.setTimeout(() => {
        setMask({ active: false, phase: 'exit', targetTheme: nextTheme });
        busyRef.current = false;
      }, MASK_EXIT_MS);
      timersRef.current.push(exitTimer);
    }, MASK_ENTER_MS);
    timersRef.current.push(enterTimer);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === 'dark' }}>
      {children}
      <ThemeMask active={mask.active} phase={mask.phase} targetTheme={mask.targetTheme} />
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
