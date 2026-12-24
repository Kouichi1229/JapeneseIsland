'use client';

/**
 * Lv.5 告白事件結束後的「獲得定情信物」祝賀彈窗。
 *
 * 提供「立刻戴上」一鍵穿戴（寫入外觀存檔的 equippedKeepsake），
 * 或先收進衣櫃「✨ 裝飾品」分頁稍後再試穿。
 */
import { loveKeepsakeFor } from '../../../data/love/keepsakes';
import type { LoveNpcId } from '../../../features/love/types';
import { GameIcon } from '../../ui/GameIcons';
import { useI18n } from '../../../i18n';

type KeepsakeRewardModalProps = {
  keepsakeId: LoveNpcId;
  npcName: string;
  night?: boolean;
  /** 嚴格高於心動劇場（120）與所有對話遮罩（70）的層級。 */
  zIndex?: number;
  onEquipNow: () => void;
  onClose: () => void;
};

export default function KeepsakeRewardModal({
  keepsakeId, npcName, night = false, zIndex, onEquipNow, onClose,
}: KeepsakeRewardModalProps) {
  const { t, locale } = useI18n();
  const keepsake = loveKeepsakeFor(keepsakeId);

  return <div
    className="love-radar-backdrop keepsake-reward-backdrop"
    role="presentation"
    style={zIndex ? { zIndex } : undefined}
    onClick={onClose}
  >
    <section
      className={`keepsake-reward-card ${night ? 'is-night' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="keepsake-reward-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="love-dialog-close" onClick={onClose} aria-label={t('關閉')}>×</button>
      <p className="keepsake-reward-eyebrow"><GameIcon name="heart" size={14} /> {t('Lv.5 滿溢紅心・告白成功')}</p>
      <h3 id="keepsake-reward-title">{t('獲得定情信物！')}</h3>
      <div className="keepsake-reward-visual" aria-hidden="true">
        <span className="keepsake-reward-emoji">{keepsake.emoji}</span>
        <span className="keepsake-reward-shine" />
      </div>
      <p className="keepsake-reward-name">{locale === 'en' ? keepsake.nameEn : keepsake.nameZh}</p>
      <p className="keepsake-reward-owner">{npcName}・{keepsake.slotZh}</p>
      <p className="keepsake-reward-desc">{locale === 'en' ? keepsake.descEn : keepsake.descZh}</p>
      <p className="keepsake-reward-note">{t('定情信物已放入衣櫃的「✨ 裝飾品」分頁，全島探索時都會戴在身上。')}</p>
      <div className="keepsake-reward-actions">
        <button type="button" className="keepsake-reward-equip" onClick={onEquipNow}>
          <GameIcon name="sparkle" size={14} /> {t('立刻戴上')}
        </button>
        <button type="button" className="keepsake-reward-later" onClick={onClose}>{t('稍後再說')}</button>
      </div>
    </section>
  </div>;
}
