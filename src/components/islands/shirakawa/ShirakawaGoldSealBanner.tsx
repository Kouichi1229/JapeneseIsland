'use client';

import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import { SHIRAKAWA_CHIEF_LESSON } from '../../../data/shirakawa/kasetsu';
import { resolveShirakawaName } from '../../../features/shirakawa/engine/shirakawaKasetsuCopy';

/**
 * 村長頒獎時浮在畫面下方的和風半透明橫幅：金色合掌印章、+200 金幣與村長祝賀台詞。
 * 重複挑戰時只顯示「已收藏」提示，不會再喊一次加幣。
 */
export default function ShirakawaGoldSealBanner({
  copy,
  english,
  coinsGranted,
  playerName,
}: {
  copy: ShirakawaCopy;
  english: boolean;
  /** 這一次是否為首通（有實際發放 200 金幣）。 */
  coinsGranted: boolean;
  playerName: string;
}) {
  const closing = SHIRAKAWA_CHIEF_LESSON.questions[SHIRAKAWA_CHIEF_LESSON.questions.length - 1];
  return <div className="shirakawa-gold-banner" role="status">
    <p className="shirakawa-gold-banner-title">
      <span aria-hidden="true">🏅</span> {copy.goldSealBannerTitle}
    </p>
    <p className={`shirakawa-gold-banner-coins${coinsGranted ? ' is-granted' : ''}`}>
      {coinsGranted ? copy.goldSealCoins : copy.goldSealAlreadyOwned}
    </p>
    <div className="shirakawa-gold-banner-line">
      <span className="shirakawa-gold-banner-emoji" aria-hidden="true">{closing.successEmoji}</span>
      <div>
        <p lang="ja">{resolveShirakawaName(closing.successJa, playerName)}</p>
        <p>{resolveShirakawaName(english ? closing.successEn : closing.successZh, playerName)}</p>
      </div>
    </div>
  </div>;
}
