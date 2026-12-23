'use client';

import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { GameIcon } from '../ui/GameIcons';
import { useI18n } from '../../i18n';

/**
 * 3D 島嶼場景的和風載入遮罩。
 * 預設至少顯示 1400ms，並等 drei 的資源載入進度歸零後才淡出，
 * 避免手機切島時只看到背景與 UI 的空畫面。
 * 首頁群島地圖可縮短最短顯示時間並略過資源等待，改用首幀就緒就淡出。
 */
export default function SceneLoadingOverlay({
  label = '島嶼風景載入中…',
  hint = '正在鋪設石板路、種下櫻花與喚醒島民',
  ready = true,
  minVisibleMs = 1400,
  waitForAssets = true,
}: {
  label?: string;
  hint?: string;
  /** 3D 地形、地標與角色是否真的掛進 Scene 並完成首幀渲染。 */
  ready?: boolean;
  /** 遮罩最少停留時間；首頁群島地圖可縮短，讓首幀完成後盡快淡出。 */
  minVisibleMs?: number;
  /** 是否等 drei 的資源載入進度歸零；首頁地圖只需等首幀完成。 */
  waitForAssets?: boolean;
}) {
  const { t } = useI18n();
  const { active, progress } = useProgress();
  const [minElapsed, setMinElapsed] = useState(false);
  const [maxWait, setMaxWait] = useState(false);
  const [fading, setFading] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const minTimer = window.setTimeout(() => setMinElapsed(true), minVisibleMs);
    // 部分場景沒有掛載 loader，active 可能一直停在 true；超時後仍要讓玩家看到畫面。
    const maxTimer = window.setTimeout(() => setMaxWait(true), 6000);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [minVisibleMs]);

  useEffect(() => {
    const loadingAssets = waitForAssets && active && progress > 0 && progress < 100;
    if (!minElapsed || fading) return;
    // 遮罩必須等 3D 場景實際完成首幀渲染才淡出；maxWait 是場景掛載失敗時的最後保險。
    if (!ready && !maxWait) return;
    if (loadingAssets && !maxWait) return;
    const fadeTimer = window.setTimeout(() => setFading(true), 80);
    return () => window.clearTimeout(fadeTimer);
  }, [active, progress, maxWait, minElapsed, fading, ready, waitForAssets]);

  useEffect(() => {
    if (!fading) return;
    const removeTimer = window.setTimeout(() => setRemoved(true), 700);
    return () => window.clearTimeout(removeTimer);
  }, [fading]);

  if (removed) return null;

  const percent = Math.round(progress);

  return <div className={`scene-loading-overlay ${fading ? 'is-fading' : ''}`} role="status" aria-live="polite" aria-label={t(label)}>
    <div className="scene-loading-card">
      <span className="scene-loading-mark" aria-hidden="true"><GameIcon name="torii" size={26} /></span>
      <p className="scene-loading-title">{t(label)}</p>
      <span className="scene-loading-track" aria-hidden="true"><i style={{ width: `${Math.max(8, percent)}%` }} /></span>
      <small className="scene-loading-hint">{t(hint)}</small>
    </div>
  </div>;
}
