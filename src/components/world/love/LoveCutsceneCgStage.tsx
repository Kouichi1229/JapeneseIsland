'use client';

/**
 * 心動劇場高潮的 16:9 全螢幕 CG 演出層。
 *
 * 只在玩家選完互動選項（臉紅回應）到收尾句之間出現，底層 3D 實景仍持續運作；
 * 右上角「👁️ 隱藏字幕純賞圖」可暫時收起立繪與字幕框，只留下 CG 插畫。
 */
import { useState } from 'react';
import type { LoveCgMeta } from '../../../data/love/loveCgs';
import { useI18n } from '../../../i18n';

type LoveCutsceneCgStageProps = {
  meta: LoveCgMeta;
  visible: boolean;
  subtitleHidden: boolean;
  justUnlocked: boolean;
  onToggleSubtitle: () => void;
};

export default function LoveCutsceneCgStage({
  meta, visible, subtitleHidden, justUnlocked, onToggleSubtitle,
}: LoveCutsceneCgStageProps) {
  const { t, locale } = useI18n();
  const [failed, setFailed] = useState(false);
  const title = locale === 'en' ? meta.titleEn : meta.titleZh;
  if (!visible) return null;

  return <>
    <div className={`love-cg-cutscene ${subtitleHidden ? 'is-pure' : ''}`} aria-hidden="true">
      {failed
        ? <div className="love-cg-cutscene-fallback"><span>{meta.numberLabel}</span><b>{title}</b></div>
        : <img
            className="love-cg-cutscene-img"
            src={meta.imageUrl}
            alt={title}
            draggable={false}
            onError={() => setFailed(true)}
          />}
      <div className="love-cg-cutscene-vignette" />
      {!subtitleHidden && <div className="love-cg-cutscene-caption">
        <span className="love-cg-cutscene-badge">{t('🖼️ CG 回憶 {number}', { number: meta.numberLabel })}</span>
        <b>{title}</b>
        {justUnlocked && <small className="love-cg-cutscene-unlocked">{t('已收藏到心動相簿')}</small>}
      </div>}
    </div>
    <button
      type="button"
      className={`love-cg-subtitle-toggle ${subtitleHidden ? 'is-pure' : ''}`}
      onClick={onToggleSubtitle}
    >
      {subtitleHidden ? t('💬 顯示字幕') : t('👁️ 隱藏字幕純賞圖')}
    </button>
  </>;
}
