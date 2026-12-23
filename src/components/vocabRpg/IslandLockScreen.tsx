'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { VrpgNavButton } from './VrpgNavButton';
import type { VrpgT } from './text';
import { applyAdminUnlock, matchesAdminCode, resolveAdminUnlock } from '../../utils/vocabRpg/adminLock';

export interface IslandLockScreenProps {
  t: VrpgT;
  onUnlocked: () => void;
}

/**
 * 未解鎖時的唯一畫面：島嶼地圖、傳送門與 3D 內容完全不渲染。
 * 站長可於此輸入通行碼 `JLI-ADMIN-RPG` 解鎖預覽。
 */
export const IslandLockScreen: React.FC<IslandLockScreenProps> = ({ t, onUnlocked }) => {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const submit = () => {
    const result = resolveAdminUnlock({ code });
    if (!matchesAdminCode(code) || !applyAdminUnlock(result)) {
      setError(true);
      return;
    }
    setError(false);
    onUnlocked();
  };

  return (
    <main className="vrpg-shell vrpg-lock">
      <section className="vrpg-card vrpg-lock-card">
        <p className="vrpg-eyebrow">{t('vrpg.island.name')}</p>
        <h1>{t('vrpg.island.lockedTitle')}</h1>
        <p className="vrpg-sub" style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>{t('vrpg.island.lockedDesc')}</p>
        <input
          type="password"
          value={code}
          onChange={(event) => { setCode(event.target.value); setError(false); }}
          onKeyDown={(event) => { if (event.key === 'Enter') submit(); }}
          placeholder={t('vrpg.island.codePlaceholder')}
          aria-label={t('vrpg.island.codePlaceholder')}
          autoComplete="off"
        />
        {error ? <p className="vrpg-lock-error">{t('vrpg.island.codeError')}</p> : null}
        <button type="button" className="vrpg-btn primary" onClick={submit}>{t('vrpg.island.codeSubmit')}</button>
        <VrpgNavButton icon="torii" label={t('vrpg.island.backHome')} onClick={() => router.push('/')} />
      </section>
    </main>
  );
};

export default IslandLockScreen;
