'use client';

import { useEffect, useState } from 'react';
import { GameIcon } from '../ui/GameIcons';
import {
  SITE_THEME_DEFAULT,
  applySiteTheme,
  readSiteTheme,
  writeSiteTheme,
  type SiteTheme,
} from '../../features/theme/persistence/siteThemeStorage';

export type { SiteTheme };

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<SiteTheme>(SITE_THEME_DEFAULT);

  useEffect(() => {
    const initial = readSiteTheme();
    setTheme(initial);
    applySiteTheme(initial, false);
  }, []);

  const choose = (next: SiteTheme) => {
    setTheme(next);
    writeSiteTheme(next);
    applySiteTheme(next);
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
