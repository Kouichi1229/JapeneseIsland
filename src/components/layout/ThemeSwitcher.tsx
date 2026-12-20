'use client';

import { useEffect, useState } from 'react';
import { GameIcon } from '../ui/GameIcons';

export type SiteTheme = 'milk-tea' | 'night-sea';

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<SiteTheme>('milk-tea');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('jli-site-theme') as SiteTheme | null;
      const initial: SiteTheme = saved === 'night-sea' ? 'night-sea' : 'milk-tea';
      setTheme(initial);
      document.documentElement.dataset.theme = initial;
    } catch {
      document.documentElement.dataset.theme = 'milk-tea';
    }
  }, []);

  const choose = (next: SiteTheme) => {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('jli-site-theme', next);
    } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('jli-theme-change', { detail: next }));
  };

  return (
    <div className="theme-pill-switch" role="group" aria-label="全站主題切換">
      <button
        type="button"
        className={`theme-pill-btn ${theme === 'milk-tea' ? 'active' : ''}`}
        onClick={() => choose('milk-tea')}
      >
        <GameIcon name="sun" size={14} /> 奶茶米
      </button>
      <button
        type="button"
        className={`theme-pill-btn ${theme === 'night-sea' ? 'active' : ''}`}
        onClick={() => choose('night-sea')}
      >
        <GameIcon name="moon" size={14} /> 夜海
      </button>
    </div>
  );
}
