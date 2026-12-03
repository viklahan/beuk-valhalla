import { useCallback, useState } from 'react';

// Beuk's two looks: Paper (light, the default) and Candlelight (dark), as in the studio.
// The theme lives in data-theme on <html>. As in Beuk's studio, Valhalla opens in Paper whatever the system's colour
// scheme is; a choice made with the header toggle is kept in localStorage under THEME_KEY and wins on every later
// visit. index.html applies the same rule before first paint.
export type Theme = 'paper' | 'candlelight';

export const THEME_KEY = 'valhalla.theme';

function savedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    return value === 'paper' || value === 'candlelight' ? value : null;
  } catch {
    return null;
  }
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => {
    const initial = savedTheme() ?? 'paper';
    applyTheme(initial);
    return initial;
  });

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
