'use client';

/**
 * 夜海星光舞台的卡拉 OK 歌詞條。
 *
 * 畫面下方顯示半透明深紫星光歌詞欄：日文歌詞（不附羅馬拼音）依實際播放秒數
 * 由左至右漸層霓虹紫粉填色（Karaoke Wipe）、下方同步中文翻譯，並提供
 * 「✨ 揮舞星光應援」愛心星光粒子與「結束演唱」兩個按鈕。應援期間玩家 3D
 * 小人會舉手揮舞紫光螢光棒（見 PenlightAttachment），按鈕同步顯示「應援中」。
 * 歌詞時間軸（實際打軸秒數）在 data/love/reinaSongLyrics.ts，
 * 進度換算在 features/love/selectors/loveKaraoke.ts。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { REINA_SONG_LYRICS, REINA_SONG_TITLE } from '../../../data/love/reinaSongLyrics';
import { loveSongWipeGradient, resolveLoveSongFrame } from '../../../features/love/selectors/loveKaraoke';
import { playLoveSe } from '../../../features/love/audio/loveAudioManager';
import { GameIcon } from '../../ui/GameIcons';
import { useI18n } from '../../../i18n';

type ReinaKaraokeOverlayProps = {
  currentTime: number;
  /** 心動劇場進行中：縮成上方位於 Letterbox 下方的迷你歌詞條，避免蓋住對話框。 */
  compact?: boolean;
  /** 玩家是否正在打 Call：按鈕顯示「應援中」並持續噴出紫色星光愛心。 */
  cheering?: boolean;
  onCheer?: () => void;
  onClose: () => void;
};

const CHEER_PARTICLES = ['💖', '✨', '💗', '⭐', '💫', '💖', '✨', '💗'];
const CHEER_INTERVAL_MS = 640;

export default function ReinaKaraokeOverlay({
  currentTime, compact = false, cheering = false, onCheer, onClose,
}: ReinaKaraokeOverlayProps) {
  const { t, locale } = useI18n();
  const [cheerBursts, setCheerBursts] = useState<{ id: number; left: number; delay: number; emoji: string }[]>([]);
  const [offsetSeconds, setOffsetSeconds] = useState(0);
  const burstTimers = useRef<number[]>([]);
  const nudgeOffset = (delta: number) => {
    setOffsetSeconds((previous) => Math.max(-5, Math.min(5, Math.round((previous + delta) * 10) / 10)));
  };
  // 歌詞時間軸就是實際音檔秒數：直接把 currentTime（含手動偏移）對照 [startTime, endTime)。
  const frame = useMemo(
    () => resolveLoveSongFrame(currentTime, offsetSeconds, REINA_SONG_LYRICS),
    [currentTime, offsetSeconds],
  );
  const wipeStyle = useMemo(() => ({
    backgroundImage: loveSongWipeGradient(frame.wipe),
    WebkitBackgroundClip: 'text' as const,
    backgroundClip: 'text' as const,
  }), [frame.wipe]);

  const spawnBurst = useCallback(() => {
    const burstId = Date.now() + Math.floor(Math.random() * 1000);
    setCheerBursts((previous) => [
      ...previous.slice(-24),
      ...CHEER_PARTICLES.map((emoji, index) => ({
        id: burstId + index,
        left: 6 + Math.random() * 88,
        delay: index * 70,
        emoji,
      })),
    ]);
    const timer = window.setTimeout(() => {
      setCheerBursts((previous) => previous.filter((particle) => particle.id < burstId));
    }, 2600);
    burstTimers.current.push(timer);
  }, []);

  useEffect(() => () => {
    burstTimers.current.forEach((timer) => window.clearTimeout(timer));
    burstTimers.current = [];
  }, []);

  // 應援中持續噴出紫色星光愛心：每 640ms 一波，讓打 Call 有節拍感。
  useEffect(() => {
    if (!cheering) return;
    spawnBurst();
    const interval = window.setInterval(spawnBurst, CHEER_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [cheering, spawnBurst]);

  const cheer = () => {
    playLoveSe('heart_up');
    onCheer?.();
  };

  return <div className={`love-karaoke ${compact ? 'is-compact' : ''} ${cheering ? 'is-cheering' : ''}`} role="region" aria-label={t('星光 Live 卡拉 OK 歌詞')}>
    <div className="love-karaoke-particles" aria-hidden="true">
      {cheerBursts.map((particle) => <span
        key={particle.id}
        className="love-karaoke-particle"
        style={{ left: `${particle.left}%`, animationDelay: `${particle.delay}ms` }}
      >{particle.emoji}</span>)}
    </div>

    <header className="love-karaoke-head">
      <span className="love-karaoke-title">
        <GameIcon name="music" size={13} /> {REINA_SONG_TITLE.ja}
        <small>{locale === 'en' ? 'Starlight of the Night Sea' : REINA_SONG_TITLE.zh}</small>
      </span>
      <span className="love-karaoke-artist">{REINA_SONG_TITLE.artistZh}</span>
      <span className="love-karaoke-clock">
        {Math.floor(frame.ratio * 100)}%・{frame.index + 1}/{REINA_SONG_LYRICS.length}
      </span>
    </header>

    <div className="love-karaoke-meter" aria-hidden="true">
      <i style={{ width: `${Math.round(frame.ratio * 100)}%` }} />
    </div>

    <p
      className={`love-karaoke-line ${frame.line.instrumental ? 'is-instrumental' : ''}`}
      lang="ja"
      style={wipeStyle}
      data-wipe={frame.wipe.toFixed(3)}
    >
      {frame.line.ja}
    </p>
    <p className="love-karaoke-translation">{frame.line.zh}</p>
    {frame.next && !compact && <p className="love-karaoke-next" lang="ja">▸ {frame.next.ja}</p>}

    <div className="love-karaoke-actions">
      <div className="love-karaoke-offsets" role="group" aria-label={t('歌詞時間軸微調')}>
        <button type="button" className="love-karaoke-offset" onClick={() => nudgeOffset(-1)} aria-label={t('歌詞提前 1 秒')}>-1s</button>
        <button type="button" className="love-karaoke-offset love-karaoke-offset-reset" onClick={() => setOffsetSeconds(0)} aria-label={t('歌詞時間軸歸零')}>
          <span className="love-karaoke-offset-value">{offsetSeconds > 0 ? '+' : ''}{Number.isInteger(offsetSeconds) ? offsetSeconds : offsetSeconds.toFixed(1)}s</span>
        </button>
        <button type="button" className="love-karaoke-offset" onClick={() => nudgeOffset(1)} aria-label={t('歌詞延後 1 秒')}>+1s</button>
      </div>
      <button
        type="button"
        className={`love-karaoke-cheer ${cheering ? 'is-active' : ''}`}
        aria-pressed={cheering}
        onClick={cheer}
      >
        <GameIcon name="sparkle" size={13} /> {cheering ? t('✨ 應援中！紫光螢光棒揮舞中') : t('✨ 揮舞星光應援（打 Call）')}
      </button>
      <button type="button" className="love-karaoke-close" onClick={onClose}>
        <GameIcon name="check" size={13} /> {t('結束演唱')}
      </button>
    </div>
  </div>;
}
