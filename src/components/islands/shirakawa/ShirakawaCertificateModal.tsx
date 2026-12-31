'use client';

import { GameIcon } from '../../ui/GameIcons';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import { SHIRAKAWA_CERTIFICATE } from '../../../data/shirakawa/stamps';
import { shirakawaStationLesson } from '../../../data/shirakawa/kasetsu';
import { resolveShirakawaName } from '../../../features/shirakawa/engine/shirakawaKasetsuCopy';

/**
 * 白川鄉冬夜・和紙點燈紀念證書。
 *
 * 第六枚印章蓋下、全村亮燈演出結束後跳出：朱紅「點燈見證」方印、
 * 橋邊朋友頭像與結尾台詞、🔊 重聽朋友結尾語音，最後把證書收進冒險者護照。
 */
export default function ShirakawaCertificateModal({
  copy,
  english,
  playerName,
  owned,
  onClaim,
  onReplayVoice,
  onClose,
}: {
  copy: ShirakawaCopy;
  english: boolean;
  playerName: string;
  /** 冒險者護照是否已收藏這張證書。 */
  owned: boolean;
  onClaim: () => void;
  onReplayVoice: () => void;
  onClose: () => void;
}) {
  const closing = shirakawaStationLesson(6)?.questions[0] ?? null;
  const title = english ? SHIRAKAWA_CERTIFICATE.titleEn : SHIRAKAWA_CERTIFICATE.titleZh;
  const subtitle = english ? SHIRAKAWA_CERTIFICATE.subtitleEn : SHIRAKAWA_CERTIFICATE.subtitleZh;
  const description = english ? SHIRAKAWA_CERTIFICATE.descriptionEn : SHIRAKAWA_CERTIFICATE.descriptionZh;

  return <div className="shirakawa-certificate-backdrop" role="presentation" onClick={onClose}>
    <section
      className="shirakawa-certificate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shirakawa-certificate-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="shirakawa-certificate-close" onClick={onClose} aria-label={copy.close}>×</button>
      <p className="shirakawa-certificate-eyebrow">
        {english ? SHIRAKAWA_CERTIFICATE.eyebrowEn : SHIRAKAWA_CERTIFICATE.eyebrow}
      </p>
      <h2 id="shirakawa-certificate-title">{title}</h2>
      <p className="shirakawa-certificate-sub">{subtitle}</p>

      <div className="shirakawa-certificate-art" aria-hidden="true">
        <span className="shirakawa-certificate-art-emoji">{SHIRAKAWA_CERTIFICATE.emoji}</span>
        <span className="shirakawa-certificate-art-seal" lang="ja">{SHIRAKAWA_CERTIFICATE.sealJa}</span>
      </div>

      <p className="shirakawa-certificate-desc">{description}</p>

      {closing && <div className="shirakawa-certificate-friend">
        <span className="shirakawa-certificate-friend-face" aria-hidden="true">{SHIRAKAWA_CERTIFICATE.friendEmoji}</span>
        <div className="shirakawa-certificate-friend-lines">
          <p lang="ja">{resolveShirakawaName(closing.successJa, playerName)}</p>
          <p>{resolveShirakawaName(english ? closing.successEn : closing.successZh, playerName)}</p>
        </div>
        <button type="button" className="keigo-frost-replay" onClick={onReplayVoice}>
          <GameIcon name="sound" size={13} /> {copy.certificateReplayVoice}
        </button>
      </div>}

      <p className="shirakawa-certificate-note">
        <GameIcon name={owned ? 'check' : 'scroll'} size={13} />
        {owned ? copy.certificateOwned : copy.certificateHint}
      </p>

      <div className="shirakawa-certificate-actions">
        <button type="button" className="keigo-frost-primary" onClick={onClaim} disabled={owned}>
          <GameIcon name="scroll" size={14} /> {copy.certificateClaim}
        </button>
        <button type="button" className="shirakawa-certificate-later" onClick={onClose}>{copy.close}</button>
      </div>
    </section>
  </div>;
}
