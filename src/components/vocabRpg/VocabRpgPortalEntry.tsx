'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { applyAdminUnlock, readAdminUnlock, resolveAdminUnlock } from '../../utils/vocabRpg/adminLock';
import { useVocabRpgText } from './useVocabRpgText';

/**
 * 群島地圖上的傳送門入口。
 *
 * 預設完全不渲染（未解鎖時回傳 null），只有站長帶 `?rpg_preview=KOUICHI2026`
 * 或輸入 `JLI-ADMIN-RPG` 通行碼後才會出現，因此一般玩家看不到這座島。
 */
export default function VocabRpgPortalEntry() {
  const { t } = useVocabRpgText();
  const pathname = usePathname();
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    applyAdminUnlock(resolveAdminUnlock({ search: window.location.search }));
    setUnlocked(readAdminUnlock());
  }, [pathname]);

  if (!unlocked || pathname?.startsWith('/vocab-rpg')) return null;

  return (
    <Link href="/vocab-rpg" className="vrpg-portal-entry" aria-label={t('vrpg.admin.portalLabel')}>
      <span>{t('vrpg.island.name')}</span>
      <small>{t('vrpg.admin.portalHint')}</small>
    </Link>
  );
}
