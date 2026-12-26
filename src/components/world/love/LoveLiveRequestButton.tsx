'use client';

/**
 * Reina 對話視窗底部的「點歌 Live 演唱」按鈕。
 *
 * 親密度未達 Lv.5 時改為灰階鎖定樣式：點擊不會啟動演唱會，
 * 只把「需達到 Lv.5 親密度」的說明交給外層顯示，維持劇情代入感。
 */
import { GameIcon } from '../../ui/GameIcons';
import { LOVE_LIVE_LOCK_LABEL } from '../../../features/love/selectors/loveLiveUnlock';
import { useI18n } from '../../../i18n';

export default function LoveLiveRequestButton({
  unlocked, onStartLive, onLocked,
}: {
  unlocked: boolean;
  onStartLive: () => void;
  onLocked: () => void;
}) {
  const { t } = useI18n();
  if (!unlocked) {
    return <button
      type="button"
      className="love-live-request is-locked"
      aria-disabled="true"
      title={t(LOVE_LIVE_LOCK_LABEL)}
      onClick={onLocked}
    >
      <GameIcon name="lock" size={12} /> {t(LOVE_LIVE_LOCK_LABEL)}
    </button>;
  }
  return <button type="button" className="love-live-request" onClick={onStartLive}>
    <GameIcon name="mic" size={13} /> {t('ライブを聴く（點歌 Live 演唱）')}
  </button>;
}
