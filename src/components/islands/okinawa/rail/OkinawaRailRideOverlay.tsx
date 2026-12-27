'use client';

import type { ActiveLocale } from '../../../../i18n/types';
import type { OkinawaRailBroadcast } from '../../../../features/okinawa/engine/okinawaRailBroadcast';
import type { OkinawaRailRideStage } from '../../../../features/okinawa/engine/okinawaRailTimeline';
import type { OkinawaRailBroadcastStatus } from '../../../../features/okinawa/audio/okinawaRailBroadcastController';
import { getOkinawaRailCopy } from './okinawaRailCopy';
import { MonorailIcon, SkipIcon, SpeakerIcon } from './okinawaRailIcons';
import OkinawaRailLedBoard from './OkinawaRailLedBoard';

/**
 * 乘車演出字幕層：頂部 LED 跑馬燈＋底部站員廣播（日文原文＋中文翻譯）。
 *
 * 廣播文字與 MP3 都來自 `features/okinawa/engine/okinawaRailBroadcast.ts`；
 * 音檔已在玩家點「確認搭乘」的同一個手勢中同步播放，這裡只負責呈現，
 * 並提供「重聽廣播」小按鈕；音檔缺失或被瀏覽器擋下時顯示親切提示，
 * 字幕與進度條完全不受影響。
 */
export default function OkinawaRailRideOverlay({
  locale,
  broadcast,
  stage,
  progress,
  onSkip,
  onReplay,
  audioStatus = 'idle',
}: {
  locale: ActiveLocale;
  broadcast: OkinawaRailBroadcast;
  stage: OkinawaRailRideStage;
  progress: number;
  onSkip: () => void;
  /** 重聽站員廣播（同一個使用者手勢內重新播放）。 */
  onReplay: () => void;
  audioStatus?: OkinawaRailBroadcastStatus;
}) {
  const copy = getOkinawaRailCopy(locale);
  const boarding = stage === 'boarding';
  const audioNotice = audioStatus === 'missing'
    ? copy.audioMissingNotice
    : audioStatus === 'blocked'
      ? copy.audioBlockedNotice
      : null;
  return <>
    <button type="button" className="okinawa-rail-skip okinawa-rail-skip-top" onClick={onSkip}>
      <SkipIcon size={14} /> {copy.skip}
    </button>
    <OkinawaRailLedBoard broadcast={broadcast} stage={stage} />
    <div className="okinawa-rail-broadcast" role="status" aria-live="polite">
      <div className="okinawa-rail-broadcast-bar" aria-hidden="true">
        <span style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <div className="okinawa-rail-broadcast-body">
        <span className="okinawa-rail-broadcast-mark"><MonorailIcon size={18} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-black tracking-[0.18em] text-[#f0c75e]">{copy.rideBadge}</p>
          <p className="font-jp mt-0.5 text-[13px] font-bold leading-snug text-white" lang="ja">
            {boarding ? copy.boardingJa : broadcast.lineJa}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-[#e9e2d4]">
            {boarding ? copy.boarding : locale === 'en' ? broadcast.lineEn : broadcast.lineZh}
          </p>
          {audioNotice && <p className="okinawa-rail-audio-notice">{audioNotice}</p>}
        </div>
        {audioStatus !== 'missing' && <button type="button" className="okinawa-rail-replay" onClick={onReplay}>
          <SpeakerIcon size={13} /> {copy.replayBroadcast}
        </button>}
      </div>
    </div>
  </>;
}
