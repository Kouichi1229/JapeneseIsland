'use client';

/**
 * 相簿頂部的圓形 Q 版頭像按鈕。
 *
 * 頭像依序嘗試 `/images/love/icons/{id}_chibi.png` → 既有立繪
 * `/images/love/{id}_normal.png` → 和風姓名徽章，任何一步失敗都自動降級，
 * 保證尚未補圖時相簿零破圖。
 */
import { useState, type CSSProperties } from 'react';
import type { LoveCgCharacterMeta } from '../../../data/love/loveCgs';
import { useI18n } from '../../../i18n';

type LoveCgAvatarProps = {
  character: LoveCgCharacterMeta;
  active: boolean;
  unlockedCount: number;
  onSelect: () => void;
};

type IconStage = 'icon' | 'portrait' | 'badge';

export default function LoveCgAvatar({ character, active, unlockedCount, onSelect }: LoveCgAvatarProps) {
  const { t } = useI18n();
  const [stage, setStage] = useState<IconStage>('icon');
  const style = {
    '--love-cg-theme': character.themeColor,
    '--love-cg-soft': character.softColor,
  } as CSSProperties;

  return <button
    type="button"
    className={`love-cg-avatar ${active ? 'is-active' : ''}`}
    style={style}
    onClick={onSelect}
    aria-pressed={active}
    aria-label={t('{name}（{role}）的回憶', { name: character.name, role: character.role })}
  >
    <span className="love-cg-avatar-ring">
      {stage === 'badge'
        ? <span className="love-cg-avatar-badge" lang="ja">{character.name}</span>
        : <img
            src={stage === 'icon' ? character.iconUrl : character.fallbackPortraitUrl}
            alt={character.name}
            draggable={false}
            onError={() => setStage(stage === 'icon' ? 'portrait' : 'badge')}
          />}
    </span>
    <span className="love-cg-avatar-name" lang="ja">{character.name}</span>
    <small className="love-cg-avatar-count">{unlockedCount}/4</small>
  </button>;
}
