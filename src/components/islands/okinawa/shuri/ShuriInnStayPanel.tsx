'use client';

import { useEffect, useState } from 'react';

import type { ActiveLocale } from '../../../../i18n/types';
import type { OkinawaInnStayController } from '../../../../features/okinawa/hooks/useOkinawaInnStay';
import {
  OKINAWA_INN_HOSTESS,
  OKINAWA_INN_STAY_ACTS,
  okinawaInnAct,
  type OkinawaInnStayReplyId,
} from '../../../../data/okinawa/shuriInnStay';
import OkinawaChoiceOverlay from '../shared/OkinawaChoiceOverlay';
import { useOkinawaDialogueHeight } from '../shared/useOkinawaDialogueHeight';
import { getOkinawaInnCopy } from './okinawaInnCopy';

function NextIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function CloseIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>;
}

function CollapseIcon({ size = 14 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

/**
 * 住宿劇情對話卡：固定在畫面下方，桌機與手機都只佔一屏、不產生捲軸。
 * 內容依幕次切換：迎賓二選一 → 送餐學習卡 → 清晨道別紀念獎勵。
 * 第一幕的選項改由中央毛玻璃浮層呈現，卡片本身維持原本寬度與高度。
 */
export default function ShuriInnStayPanel({
  locale,
  inn,
  onExit,
}: {
  locale: ActiveLocale;
  inn: OkinawaInnStayController;
  onExit: () => void;
}) {
  const copy = getOkinawaInnCopy(locale);
  const act = okinawaInnAct(inn.actId);
  const actIndex = OKINAWA_INN_STAY_ACTS.findIndex((entry) => entry.id === act.id) + 1;
  const [collapsed, setCollapsed] = useState(false);
  const [cardRef, cardHeight] = useOkinawaDialogueHeight<HTMLDivElement>();
  useEffect(() => {
    const src = { welcome: '/audio/okinawa/inn-midori-welcome.mp3', dinner: '/audio/okinawa/inn-midori-meal.mp3', farewell: '/audio/okinawa/inn-midori-morning.mp3' }[act.id];
    const audio = new Audio(src);
    audio.play().catch(() => {});
    return () => { audio.pause(); };
  }, [act.id]);
  const reply = inn.replyId ? act.replies?.find((entry) => entry.id === inn.replyId) ?? null : null;
  useEffect(() => {
    if (!inn.replyId) return;
    const src = inn.replyId === 'tatami' ? '/audio/okinawa/inn-midori-welcome-reply1.mp3' : '/audio/okinawa/inn-midori-welcome-reply2.mp3';
    const audio = new Audio(src);
    audio.play().catch(() => {});
    return () => { audio.pause(); };
  }, [inn.replyId]);

  return <>
    <div className={`okinawa-inn-dock${collapsed ? ' is-collapsed' : ''}`}>
      <button type="button" className="okinawa-inn-tab" onClick={() => setCollapsed(false)} aria-label={copy.expand}>
        <span className="okinawa-inn-tab-badge">{copy.actLabel(actIndex, OKINAWA_INN_STAY_ACTS.length)}</span>
        <span className="okinawa-inn-tab-title font-jp" lang="ja">
          {locale === 'en' ? OKINAWA_INN_HOSTESS.nameEn : OKINAWA_INN_HOSTESS.nameJa}
        </span>
        <span className="okinawa-inn-tab-open">{copy.expand}</span>
      </button>

      <div ref={cardRef} className="okinawa-inn-card" role="dialog" aria-label={copy.dialogLabel}>
        <header className="okinawa-inn-head">
          <span className="okinawa-inn-act">{copy.actLabel(actIndex, OKINAWA_INN_STAY_ACTS.length)}</span>
          <div className="okinawa-inn-who">
            <p className="font-jp" lang="ja">{OKINAWA_INN_HOSTESS.nameJa}</p>
            <p>{locale === 'en' ? OKINAWA_INN_HOSTESS.roleEn : OKINAWA_INN_HOSTESS.roleZh}</p>
          </div>
          <button type="button" className="okinawa-inn-collapse" onClick={() => setCollapsed(true)} aria-label={copy.collapse}>
            <CollapseIcon />
          </button>
          <button type="button" className="okinawa-icon-btn" onClick={onExit} aria-label={copy.finish}>
            <CloseIcon />
          </button>
        </header>

        <p className="okinawa-inn-title font-jp" lang="ja">{act.title.ja}
          <span className="okinawa-inn-title-trans">・{locale === 'en' ? act.title.en : act.title.zh}</span>
        </p>

        <div className="okinawa-inn-script">
          {act.lines.map((line) => <div key={line.ja} className="okinawa-inn-line">
            <p className="font-jp" lang="ja">{line.ja}</p>
            <p className="okinawa-inn-trans">{locale === 'en' ? line.en : line.zh}</p>
          </div>)}
        </div>

        {reply && <div className="okinawa-inn-reply">
          <p className="okinawa-inn-badge">{copy.replyLabel}</p>
          <p className="font-jp" lang="ja">{reply.reply.ja}</p>
          <p className="okinawa-inn-trans">{locale === 'en' ? reply.reply.en : reply.reply.zh}</p>
        </div>}

        {act.learning && <div className="okinawa-inn-note">
          <p className="okinawa-inn-badge">{copy.learningTitle}</p>
          <p className="okinawa-inn-note-body">{locale === 'en' ? act.learning.body.en : act.learning.body.zh}</p>
          <ul className="okinawa-inn-terms">
            {act.learning.terms.map((term) => <li key={term.term}>
              <span className="font-jp" lang="ja">{term.term}</span>
              <span>{locale === 'en' ? term.note.en : term.note.zh}</span>
            </li>)}
          </ul>
        </div>}

        {act.reward && <div className="okinawa-inn-reward">
          <p className="okinawa-inn-badge">{copy.rewardTitle}</p>
          <p className="okinawa-inn-reward-name">
            <span className="font-jp" lang="ja">{act.reward.nameJa}</span>
            <span>{locale === 'en' ? act.reward.nameEn : act.reward.nameZh}</span>
          </p>
          <p className="okinawa-inn-recovered">
            <span>{copy.recoveredLabel}</span>
            <span>{locale === 'en' ? act.reward.recovered.en : act.reward.recovered.zh}</span>
          </p>
          <p className="okinawa-inn-note-line">{locale === 'en' ? act.reward.note.en : act.reward.note.zh}</p>
        </div>}

        <footer className="okinawa-inn-foot">
          <p className="okinawa-inn-exit-hint">{copy.exitHint} · {copy.voiceCredit}</p>
          {inn.actId === 'farewell'
            ? <button type="button" className="okinawa-primary okinawa-inn-next" onClick={onExit}>
              {copy.finish} <NextIcon />
            </button>
            : <button
              type="button"
              className="okinawa-primary okinawa-inn-next"
              onClick={inn.advance}
              disabled={!inn.canAdvance}
            >
              {copy.next} <NextIcon />
            </button>}
        </footer>
      </div>
    </div>

    {act.replies && !reply && !collapsed && <OkinawaChoiceOverlay
      variant="inn"
      title={copy.chooseHint}
      options={act.replies.map((choice) => ({
        id: choice.id,
        label: <span className="font-jp" lang="ja">{choice.label.ja}</span>,
        sub: locale === 'en' ? choice.label.en : choice.label.zh,
      }))}
      onChoose={(id) => inn.reply(id as OkinawaInnStayReplyId)}
      bottomOffset={cardHeight}
    />}
  </>;
}
