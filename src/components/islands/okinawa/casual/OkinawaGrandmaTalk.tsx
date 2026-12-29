'use client';

import { useEffect } from 'react';
import {
  OKINAWA_GRANDMA_CG_SCRIPT,
  type OkinawaCasualNpc,
} from '../../../../data/okinawa/travelCasualChats';
import type { ActiveLocale } from '../../../../i18n/types';
import { useOkinawaGrandmaCg } from '../../../../features/okinawa/hooks/useOkinawaGrandmaCg';
import OkinawaGrandmaCgPanel from './OkinawaGrandmaCgPanel';
import { getOkinawaCasualCopy } from './okinawaCasualCopy';
import { CasualCloseIcon, PhoneGlowIcon } from './okinawaCasualIcons';

/**
 * 慢步老奶奶的《ポカポカGO》彩蛋：全屏 CG ＋ 底部 40dvh 對話框。
 *
 * 台詞逐句推進，每一句都在點擊事件中同步播放對應 MP3；
 * 選「溫柔教她」播放 help-ending 並解鎖成就，選「禮貌婉拒」播放 decline-reply。
 */
export default function OkinawaGrandmaTalk({
  npc,
  locale,
  onHelp,
  onClose,
}: {
  npc: OkinawaCasualNpc;
  locale: ActiveLocale;
  /** 選擇協助時呼叫：由頁面寫入獨立成就存檔並彈出金色橫幅。 */
  onHelp: () => void;
  onClose: () => void;
}) {
  const copy = getOkinawaCasualCopy(locale);
  const script = OKINAWA_GRANDMA_CG_SCRIPT;
  const cg = useOkinawaGrandmaCg(script);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      cg.close();
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cg, onClose]);

  // 全屏 CG 開啟時鎖住背景頁面，手機橫式不會因為外層內容而多出一條捲軸。
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);

  const close = () => {
    cg.close();
    onClose();
  };

  const choose = (choice: 'help' | 'decline') => {
    if (choice === 'help') onHelp();
    cg.choose(choice);
  };

  return <div
    className="okinawa-grandma-cg"
    role="dialog"
    aria-modal="true"
    aria-label={`${npc.nameJa} ${locale === 'en' ? npc.nameEn : npc.nameZh}`}
  >
    <img
      className="okinawa-grandma-cg-photo"
      src={script.imageSrc}
      alt=""
      draggable={false}
    />
    <div className="okinawa-grandma-cg-shade" aria-hidden="true" />

    <div className="okinawa-grandma-cg-top">
      <p className="okinawa-grandma-cg-plate">
        <PhoneGlowIcon size={13} />
        <span>{copy.cgTitle}</span>
      </p>
      <button type="button" className="okinawa-grandma-cg-close" onClick={close} aria-label={copy.close}>
        <CasualCloseIcon size={15} />
      </button>
    </div>

    <OkinawaGrandmaCgPanel
      npc={npc}
      locale={locale}
      copy={copy}
      state={cg.state}
      beat={cg.beat}
      progress={cg.progress}
      script={script}
      onStart={cg.start}
      onAdvance={cg.advance}
      onChoose={choose}
      onRestart={cg.restart}
      onClose={close}
    />
  </div>;
}
