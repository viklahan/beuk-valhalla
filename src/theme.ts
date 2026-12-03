import { useCallback, useEffect, useState } from 'react';

// Beuk's two looks: Paper (light, the default) and Candlelight (dark), as in the studio.
// The theme lives in data-theme on <html>. A choice made with the header toggle is kept in
// localStorage under THEME_KEY and wins on every later visit; with no saved choice the
// system colour scheme decides (dark -> Candlelight, otherwise Paper), and following it
// never writes storage. index.html applies the same rule before first paint.
export type Theme = 'paper' | 'candlelight';

export const THEME_KEY = 'valhalla.theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

function savedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    return value === 'paper' || value === 'candlelight' ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia && window.matchMedia(DARK_QUERY).matches ? 'candlelight' : 'paper';
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => {
    const initial = savedTheme() ?? systemTheme();
    applyTheme(initial);
    return initial;
  });

  useEffect(() => {
    if (!window.matchMedia) return;
    const query = window.matchMedia(DARK_QUERY);
    const follow = () => {
      if (savedTheme()) return;
      const next = systemTheme();
      applyTheme(next);
      setTheme(next);
    };
    query.addEventListener('change', follow);
    return () => query.removeEventListener('change', follow);
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = theme === 'candlelight' ? 'paper' : 'candlelight';
    applyTheme(next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage unavailable: the theme still changes for this visit.
    }
    setTheme(next);
  }, [theme]);

  return [theme, toggle];
}
