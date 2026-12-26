'use client';

import { useState } from 'react';
import { LOVE_DEBUG_AFFECTION_BY_LEVEL } from '../../../features/love/constants';
import type { LoveIntimacyLevel, LoveNpcState } from '../../../features/love/types';
import { useI18n } from '../../../i18n';

type LoveDebugPanelProps = {
  npcState: LoveNpcState;
  /** 一鍵把好感度設為該親密度等級（同時更新純閒聊層級）。 */
  onSetLevel: (level: LoveIntimacyLevel) => void;
  onResetDailyTalks: () => void;
  onResetProgress: () => void;
  night?: boolean;
};

const LEVELS: readonly LoveIntimacyLevel[] = [1, 2, 3, 4, 5];

/** 原創和風圖示：三角燒瓶加氣泡，代表測試用除錯工具。 */
function FlaskIcon() {
  return <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false">
    <path
      d="M9.7 3.2h4.6M10.5 3.4v5.1l-4.9 8.9c-.7 1.3.2 2.8 1.7 2.8h9.4c1.5 0 2.4-1.5 1.7-2.8l-4.9-8.9V3.4"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    />
    <path d="M7.4 14.6h9.2l1.9 3.6H5.5z" fill="currentColor" opacity=".26" />
    <circle cx="10.7" cy="17.3" r="1" fill="currentColor" />
    <circle cx="13.6" cy="15.9" r=".7" fill="currentColor" />
  </svg>;
}

/** 原創圖示：順時針重設箭頭。 */
function ResetIcon() {
  return <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" focusable="false">
    <path
      d="M19 12a7 7 0 1 1-2.1-5M19 4.5V9h-4.5"
      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    />
  </svg>;
}

/**
 * 開發驗收用「除錯工具」：平常只佔頂部欄一顆小按鈕，點開才浮出氣泡面板，
 * 不佔用對話版面。好感等級直達、重置今日對話與單一角色歸零重測都在這裡。
 */
export default function LoveDebugPanel({
  npcState,
  onSetLevel,
  onResetDailyTalks,
  onResetProgress,
  night = false,
}: LoveDebugPanelProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return <div className={`love-debug ${night ? 'is-night' : ''}`}>
    <button
      type="button"
      className={`love-debug-toggle ${open ? 'active' : ''}`}
      aria-expanded={open}
      onClick={() => setOpen((value) => !value)}
    >
      <FlaskIcon /> {t('除錯工具')}
    </button>

    {open && <div className="love-debug-popover" role="group" aria-label={t('除錯控制')}>
      <p className="love-debug-title">
        {t('好感等級直達')}
        <small>{t('目前 Lv.{level}', { level: npcState.level })}</small>
      </p>
      <div className="love-debug-levels">
        {LEVELS.map((level) => <button
          key={level}
          type="button"
          className={`love-debug-level ${npcState.level === level ? 'active' : ''}`}
          aria-pressed={npcState.level === level}
          title={t('好感度 {value} 分', { value: LOVE_DEBUG_AFFECTION_BY_LEVEL[level] })}
          onClick={() => onSetLevel(level)}
        >Lv.{level}</button>)}
      </div>

      <button type="button" className="love-debug-action" onClick={onResetDailyTalks}>
        <ResetIcon /> {t('重置今日對話（3/3）')}
      </button>
      <button type="button" className="love-debug-action is-danger" onClick={onResetProgress}>
        <ResetIcon /> {t('重置此角色進度（歸零重測）')}
      </button>
      <p className="love-debug-note">{t('歸零重測會清除好感度、今日次數、已看心動事件與 CG 解鎖，送禮紀錄與初次見面狀態保留。')}</p>
    </div>}
  </div>;
}
