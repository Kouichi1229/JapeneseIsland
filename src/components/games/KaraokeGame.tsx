'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type MutableRefObject,
  type RefObject,
} from 'react';
import { GameIcon } from '../ui/GameIcons';
import {
  KARAOKE_ERAS,
  KARAOKE_LEVELS,
  karaokeSongs,
  parseFurigana,
  parseYouTubeVideoId,
  toHiragana,
  type KaraokeEra,
  type KaraokeLevel,
  type KaraokeLine,
  type KaraokeSong,
} from '../../data/karaokeSongs';
import {
  karaokeCoins,
  karaokeTitle,
  readKaraokeOffset,
  readKaraokeRecords,
  saveKaraokeOffset,
  saveKaraokeRecord,
  type KaraokeRecordMap,
} from '../../utils/karaokeIsland';
import { startKaraokeBacking, type KaraokeBacking } from '../../utils/karaokeAudio';
import {
  playKaraokeNote,
  playKaraokeVictory,
  playLineCleared,
  playUiClick,
  playWordHit,
  playWordMiss,
} from '../../utils/soundEffects';
import { useBgm } from '../audio/BgmManager';

type Screen = 'library' | 'play' | 'result';
type PlayMode = 'voice' | 'rhythm';
type VoicePhase = 'idle' | 'demo' | 'follow' | 'cleared';
type PlayerStatus = 'idle' | 'loading' | 'ready' | 'error';
/** 朗讀模式每次換句時的定位狀態，settled 之前不判斷 endTime */
type VoiceSeekLock = { index: number; target: number; requestedAt: number; attempts: number };

type SpeechResultLike = { isFinal: boolean; length: number; [index: number]: { transcript: string } };
type SpeechEventLike = { resultIndex: number; results: { length: number; [index: number]: SpeechResultLike } };
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort?: () => void;
  onresult: ((event: SpeechEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

type YouTubePlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  setVolume: (volume: number) => void;
  destroy: () => void;
};

type YouTubePlayerEvent = { data: number; target: YouTubePlayer };

type YouTubePlayerOptions = {
  videoId: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: () => void;
    onStateChange?: (event: YouTubePlayerEvent) => void;
    onError?: (event: YouTubePlayerEvent) => void;
  };
};

type YouTubeApi = {
  Player: new (element: HTMLElement, options: YouTubePlayerOptions) => YouTubePlayer;
};

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const YOUTUBE_API_SRC = 'https://www.youtube.com/iframe_api';
/** 進場後先播前奏，第一句歌詞前 2 秒開始，讓玩家有準備時間 */
const LEAD_IN_SECONDS = 2;
/** 朗讀模式要從句首精準示範，不套用音遊的前奏緩衝；歌曲可用 leadInSeconds 覆寫 */
const leadInFor = (playMode: PlayMode, songLeadIn?: number) => (playMode === 'voice' ? 0 : songLeadIn ?? LEAD_IN_SECONDS);
let youTubeApiPromise: Promise<YouTubeApi> | null = null;

/** 載入（或重用）YouTube IFrame Player API */
function loadYouTubeApi(): Promise<YouTubeApi> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youTubeApiPromise) return youTubeApiPromise;
  youTubeApiPromise = new Promise<YouTubeApi>((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error('YouTube API timeout')), 8000);
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      window.clearTimeout(timeout);
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('YouTube API unavailable'));
    };
    if (!document.querySelector(`script[src="${YOUTUBE_API_SRC}"]`)) {
      const script = document.createElement('script');
      script.src = YOUTUBE_API_SRC;
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error('YouTube script blocked'));
      };
      document.head.appendChild(script);
    }
  });
  youTubeApiPromise.catch(() => {
    youTubeApiPromise = null;
  });
  return youTubeApiPromise;
}

function getSpeechCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const scope = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

const VOICE_PASS_THRESHOLD = 0.65;
/** 跟讀最短秒數；長句會依歌詞長度自動加長（見 followSecondsFor） */
const FOLLOW_SECONDS = 6;
const FOLLOW_MAX_SECONDS = 11;
/** 尾音容許時間：句尾多留一點原唱尾韻，不讓最後一個音被硬切 */
const VOICE_TAIL_SECONDS = 0.3;
/** 朗讀模式定位鎖：seekTo 後等播放器真的落在目標秒數，才開始判斷句尾 */
const VOICE_SEEK_TOLERANCE = 0.45;
const VOICE_SEEK_RETRY_MS = 1200;
const VOICE_SEEK_MAX_ATTEMPTS = 3;
/** 朗讀模式煞車點：句尾（含尾音餘裕）後才暫停，讓最後一個音自然收尾 */
const VOICE_BRAKE_MARGIN = -VOICE_TAIL_SECONDS;
/** getCurrentTime() 與插值預測值的容許誤差；超過即重新校準基準點（seek／緩衝／掉幀） */
const SMOOTH_RECALIBRATE_SECONDS = 0.15;
/** 原始秒數取樣間隔：兩次取樣之間純靠插值，避免每幀都呼叫 iframe API */
const SMOOTH_RAW_POLL_MS = 120;

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

/** 跟讀秒數隨句子長度增加，長句可從容唱完尾音；短句至少 6 秒。 */
function followSecondsFor(line?: KaraokeLine | null) {
  const span = line ? line.endTime - line.startTime : 0;
  return clamp(span + 3, FOLLOW_SECONDS, FOLLOW_MAX_SECONDS);
}

function levenshtein(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
}

/** 平假名模糊比對：0～1，容忍漏字、增字與同音誤判 */
function hiraganaSimilarity(heard: string, expected: string) {
  if (!heard || !expected) return 0;
  if (heard === expected || heard.includes(expected)) return 1;
  if (expected.includes(heard)) return heard.length / expected.length;
  let best = 1 - levenshtein(heard, expected) / Math.max(heard.length, expected.length);
  const target = expected.length;
  for (let start = 0; start + target <= heard.length; start += 1) {
    best = Math.max(best, 1 - levenshtein(heard.slice(start, start + target), expected) / target);
  }
  return Math.max(0, best);
}

/** 把辨識結果中的正確漢字換成該句振假名，讓漢字輸出也能比對讀音 */
function normalizeHeard(raw: string, line: KaraokeLine) {
  let text = raw.replace(/[。、！？!?,.・\s「」『』]/g, '');
  const pairs = parseFurigana(line.jp)
    .filter((segment) => Boolean(segment.ruby))
    .map((segment) => ({ jp: segment.text, kana: segment.ruby as string }));
  pairs.sort((a, b) => b.jp.length - a.jp.length);
  for (const pair of pairs) {
    text = text.split(pair.jp).join(pair.kana);
  }
  return toHiragana(text);
}

function formatTime(seconds: number) {
  const safe = Math.max(0, Math.round(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

function formatOffset(seconds: number) {
  const rounded = Number(seconds.toFixed(1));
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}s`;
}

/** 依秒數找出目前歌詞行；超過最後一句時停在最後一句 */
function resolveLineIndex(lines: KaraokeLine[], seconds: number) {
  if (!lines.length) return -1;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (seconds >= line.startTime && seconds < line.endTime) return index;
  }
  if (seconds < lines[0].startTime) return -1;
  if (seconds >= lines[lines.length - 1].endTime) return lines.length - 1;
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    if (seconds >= lines[index].startTime) return index;
  }
  return -1;
}

type NoteBurst = { id: number; line: number; word: number; char: string };

const NOTE_CHARS = ['♪', '♫', '♬', '♩'];

/** 下落式單字音 Game：3 軌道、提前 1.8 秒落下 */
const LANE_COUNT = 3;
const LANE_KEYS = ['D', 'F', 'J'];
const FALL_SECONDS = 1.8;
const PERFECT_WINDOW = 0.18;
const GREAT_WINDOW = 0.6;
/** 同一句兩張卡的最小間隔，避免連環轟炸 */
const MIN_NOTE_GAP = 1.8;
/** 超過判定窗但仍在這段時間內視為漏接，更久以前的卡片（跳段／切模式）直接略過 */
const MISS_GRACE = 1.4;
const KANJI_PATTERN = /[\u4e00-\u9fff々]/;

type FallingNote = {
  id: string;
  lineIndex: number;
  wordIndex: number;
  lane: number;
  hitTime: number;
  jp: string;
  kana: string;
};

type NoteResult = 'hit' | 'miss' | 'skip';
type HitGrade = { id: number; label: 'PERFECT!' | 'GREAT!' | 'MISS'; tone: 'perfect' | 'great' | 'miss' };

/**
 * 單字在該句平假名讀音中的「起始字元索引比例」（startCharIndex / totalKanaLength），
 * 用來把卡片落點對到歌手剛唱出該字第一個音節的瞬間，而不是字尾或字中。
 */
function wordKanaStartRatio(lineKana: string, wordKana: string) {
  const kana = toHiragana(lineKana);
  const target = toHiragana(wordKana);
  if (!kana || !target) return null;
  let index = kana.indexOf(target);
  if (index < 0) {
    // 「麦わら帽子」這種合併詞在歌詞讀音裡夾了「の」，先去掉の再找一次
    const compact = target.replace(/の/g, '');
    index = kana.indexOf(compact);
  }
  if (index < 0) index = kana.indexOf(target[0]);
  if (index < 0) return null;
  return clamp(index / kana.length, 0, 1);
}

/** 單字卡提前量：卡片要在歌手「開口」那一刻落到判定線，而不是唱完才掉下來 */
const HIT_LEAD_SECONDS = 0.2;

/**
 * 依歌詞時間軸把每句的核心單字排成 3 軌道譜面。
 * 每句最多 2 張卡（歌詞資料已精選），落點以單字在整句假名中的起始字元比例計算，
 * 再提前 0.2 秒對齊歌手開口的第一個音節；
 * 玩家設定的 timeOffset 在讀取播放時間時統一套用（readTime() + offset）。
 */
function buildChart(song: KaraokeSong | null): FallingNote[] {
  if (!song) return [];
  const notes: FallingNote[] = [];
  song.lines.forEach((line, lineIndex) => {
    const core = line.words.slice(0, 2);
    if (!core.length) return;
    const span = Math.max(0.8, line.endTime - line.startTime);
    core.forEach((word, wordIndex) => {
      const ratio = wordKanaStartRatio(line.kana, word.kana) ?? wordIndex / core.length;
      const onset = line.startTime + ratio * span - HIT_LEAD_SECONDS;
      let hitTime = clamp(onset, line.startTime, line.endTime - 0.15);
      const previous = wordIndex > 0 ? notes[notes.length - 1] : null;
      if (previous && hitTime - previous.hitTime < MIN_NOTE_GAP) {
        hitTime = Math.min(line.endTime - 0.15, previous.hitTime + MIN_NOTE_GAP);
      }
      notes.push({
        id: `${lineIndex}-${wordIndex}`,
        lineIndex,
        wordIndex,
        lane: (lineIndex * 2 + wordIndex) % LANE_COUNT,
        hitTime,
        jp: word.jp,
        kana: word.kana,
      });
    });
  });
  return notes;
}

function LyricsLine({
  line,
  index,
  active,
  progress,
  showFurigana,
  matched,
  expanded,
  onToggleCapsule,
  onSeek,
  bursts,
  activeRef,
}: {
  line: KaraokeLine;
  index: number;
  active: boolean;
  progress: number;
  showFurigana: boolean;
  matched: number[];
  expanded: string | null;
  onToggleCapsule: (key: string) => void;
  onSeek: (index: number) => void;
  bursts: NoteBurst[];
  activeRef: RefObject<HTMLElement>;
}) {
  const segments = parseFurigana(line.jp);
  return <article
    ref={active ? activeRef : undefined}
    className={`karaoke-line ${active ? 'active' : ''} ${matched.length === line.words.length ? 'sung' : ''}`}
    onClick={() => onSeek(index)}
    role="button"
    tabIndex={0}
    onKeyDown={(event) => {
      if (event.key === 'Enter') onSeek(index);
    }}
    aria-label={`第 ${index + 1} 句，點擊重聽：${line.zh}`}
  >
    <div className="karaoke-line-head">
      <span className="karaoke-line-time">▶ {formatTime(line.startTime)}</span>
      {active && <span className="karaoke-line-now">NOW</span>}
    </div>
    <div
      className="karaoke-line-text"
      style={{ '--karaoke-fill': `${Math.round((active ? progress : 0) * 100)}%` } as CSSProperties}
    >
      {segments.map((segment, segmentIndex) => segment.ruby && showFurigana
        ? <ruby key={segmentIndex}>{segment.text}<rt>{segment.ruby}</rt></ruby>
        : <span key={segmentIndex}>{segment.text}</span>)}
    </div>
    {active && <div
      className={`karaoke-line-progress ${progress >= 0.8 ? 'is-gold' : ''}`}
      aria-hidden="true"
    >
      <i style={{ width: `${Math.round(clamp(progress) * 100)}%` }} />
    </div>}
    <p className="karaoke-line-zh">{line.zh}</p>
    <div className="karaoke-word-row">
      {line.words.map((word, wordIndex) => {
        const showReading = toHiragana(word.jp) !== word.kana;
        return <span
          key={`${word.jp}-${wordIndex}`}
          className={`karaoke-word font-jp ${matched.includes(wordIndex) ? 'is-gold' : ''}`}
          lang="ja"
        >
          {matched.includes(wordIndex) ? <GameIcon name="sparkle" size={11} /> : null}
          {showReading
            ? <ruby>{word.jp}<rt>{word.kana}</rt></ruby>
            : word.jp}
        </span>;
      })}
      {bursts.filter((burst) => burst.line === index).map((burst) => <span
        key={burst.id}
        className="karaoke-note-burst"
        style={{ left: `${8 + (burst.word % 6) * 14}%` }}
      >{burst.char}</span>)}
    </div>
    <div className="karaoke-capsule-row">
      {line.capsules.map((capsule, capsuleIndex) => {
        const key = `${index}-${capsuleIndex}`;
        return <div key={key} className={`karaoke-capsule ${expanded === key ? 'open' : ''}`}>
          <button type="button" onClick={(event) => { event.stopPropagation(); onToggleCapsule(key); }}>
            <span className={`karaoke-capsule-level level-${capsule.level.toLowerCase()}`}>{capsule.level}</span>
            <b lang="ja" className="font-jp">{capsule.term}</b>
          </button>
          {expanded === key && <p>
            <span className="karaoke-capsule-reading">読み：<span className="font-jp" lang="ja">{capsule.reading}</span></span>
            {capsule.explanation}
          </p>}
        </div>;
      })}
    </div>
  </article>;
}

function FuriganaText({ line, showFurigana }: { line: KaraokeLine; showFurigana: boolean }) {
  return <>{parseFurigana(line.jp).map((segment, index) => (segment.ruby && showFurigana
    ? <ruby key={index}>{segment.text}<rt>{segment.ruby}</rt></ruby>
    : <span key={index}>{segment.text}</span>))}</>;
}

/** 3 軌道下落區：手機與桌機共用，只差外層高度樣式 */
function FallingBoard({
  chart,
  noteResults,
  stageRef,
  noteRefs,
  hitGrade,
  combo,
  lanePulse,
  onHitLane,
  className,
}: {
  chart: FallingNote[];
  noteResults: Record<string, NoteResult>;
  stageRef: MutableRefObject<HTMLDivElement | null>;
  noteRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
  hitGrade: HitGrade | null;
  combo: number;
  lanePulse: { lane: number; id: number } | null;
  onHitLane: (lane: number) => void;
  className?: string;
}) {
  return <div className={`karaoke-falling ${className ?? ''}`}>
    <div
      className="karaoke-falling-notes"
      ref={stageRef}
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const lane = Math.floor(((event.clientX - rect.left) / Math.max(1, rect.width)) * LANE_COUNT);
        onHitLane(Math.min(LANE_COUNT - 1, Math.max(0, lane)));
      }}
    >
      {chart.map((note) => {
        const state = noteResults[note.id];
        const hasKanji = KANJI_PATTERN.test(note.jp);
        return <div
          key={note.id}
          ref={(element) => { noteRefs.current[note.id] = element; }}
          data-result={state ?? ''}
          className={`karaoke-falling-note lane-${note.lane} ${hasKanji ? '' : 'is-kana-only'} ${state ?? ''}`}
          style={{ '--lane': note.lane } as CSSProperties}
        >
          <b lang="ja" className="font-jp">{note.jp}</b>
          {hasKanji && <small lang="ja" className="font-jp">{note.kana}</small>}
        </div>;
      })}
      <span className="karaoke-falling-hitline" aria-hidden="true" />
      {hitGrade && hitGrade.tone !== 'miss' && <span
        key={`burst-${hitGrade.id}`}
        className={`karaoke-hit-burst ${hitGrade.tone}`}
        aria-hidden="true"
      />}
      {hitGrade && <span key={hitGrade.id} className={`karaoke-hit-grade ${hitGrade.tone}`}>{hitGrade.label}</span>}
      {combo >= 2 && <div key={`combo-${combo}`} className="karaoke-falling-combo"><b>{combo}</b><span>COMBO</span></div>}
    </div>
    <div className="karaoke-falling-buttons">
      {LANE_KEYS.map((key, lane) => <button
        key={`${key}-${lanePulse?.lane === lane ? lanePulse.id : 'idle'}`}
        type="button"
        className={`karaoke-lane-button touch-manipulation select-none ${lanePulse?.lane === lane ? 'is-pulse' : ''}`}
        onClick={() => onHitLane(lane)}
        aria-label={`第 ${lane + 1} 軌，按鍵 ${key}`}
      >
        <b>{key}</b>
        <span>{lane + 1}</span>
      </button>)}
    </div>
  </div>;
}

function VoiceCuePanel({
  micStatus,
  voicePhase,
  transcript,
  voiceLine,
  showFurigana,
  followRemain,
  followTotal,
  voiceScore,
  onSkip,
  compact = false,
}: {
  micStatus: 'idle' | 'listening' | 'denied' | 'unsupported';
  voicePhase: VoicePhase;
  transcript: string;
  voiceLine: KaraokeLine | null;
  showFurigana: boolean;
  followRemain: number;
  followTotal: number;
  voiceScore: number;
  onSkip: () => void;
  compact?: boolean;
}) {
  return <div className={`karaoke-voice-panel ${compact ? 'is-compact' : ''}`}>
    <div className={`karaoke-mic ${micStatus === 'listening' ? 'listening' : ''}`}>
      <span className="karaoke-mic-icon"><GameIcon name="mic" size={18} /></span>
      <div>
        <strong>{micStatus === 'listening' ? (voicePhase === 'follow' ? '正在聽你唸…' : '正在聽原唱示範…') : micStatus === 'denied' ? '麥克風未授權' : micStatus === 'unsupported' ? '此瀏覽器不支援語音辨識' : '準備中…'}</strong>
        <small>{transcript ? `辨識到：${transcript}` : voicePhase === 'follow' ? '用正常說話語氣唸出這句日文，慢一點也沒關係。' : '先聽原唱示範，這句播完就換你唸。'}</small>
      </div>
    </div>
    <div className={`karaoke-voice-cue phase-${voicePhase}`}>
      {voicePhase === 'demo' && <>
        <strong className="inline-flex items-center gap-1"><GameIcon name="sound" size={14} />原唱示範中</strong>
        <span>仔細聽這一句，播放結束會自動暫停，換你跟著唸。</span>
      </>}
      {voicePhase === 'follow' && voiceLine && <>
        <strong className="karaoke-voice-title inline-flex items-center gap-1"><GameIcon name="mic" size={14} />輪到你唸囉！</strong>
        <p className="karaoke-voice-sub">（用正常說話語氣唸出這句日文）</p>
        <p className="karaoke-voice-line"><FuriganaText line={voiceLine} showFurigana={showFurigana} /></p>
        <div className="karaoke-countdown" role="timer" aria-label={`剩餘 ${Math.ceil(followRemain)} 秒`}>
          <i style={{ width: `${Math.round(clamp(followRemain / Math.max(1, followTotal)) * 100)}%` }} />
          <span>{Math.ceil(followRemain)}s</span>
        </div>
      </>}
      {voicePhase === 'cleared' && <strong className="karaoke-voice-title is-clear inline-flex items-center gap-1"><GameIcon name="sparkle" size={14} />發音超標準！</strong>}
      {voicePhase === 'idle' && <strong className="inline-flex items-center gap-1"><GameIcon name="mic" size={14} />朗讀模式</strong>}
    </div>
    <div className="karaoke-voice-actions">
      <button type="button" className="karaoke-skip" onClick={onSkip}>⏭ 跳過此句</button>
      <span className="karaoke-voice-score">發音吻合度 {Math.round(voiceScore * 100)}% · 65% 即過關</span>
    </div>
    {micStatus === 'denied' && <p className="karaoke-hint">請允許麥克風權限，或改用音遊節奏模式。</p>}
    {micStatus === 'unsupported' && <p className="karaoke-hint">此瀏覽器不支援語音辨識，已為你切換到音遊節奏模式。</p>}
  </div>;
}

export default function KaraokeGame({
  onClose,
  onEarnCoins,
}: {
  onClose: () => void;
  onEarnCoins: (amount: number) => void;
}) {
  const { setDucked } = useBgm();
  const [screen, setScreen] = useState<Screen>('library');
  const [eraFilter, setEraFilter] = useState<KaraokeEra | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<KaraokeLevel | 'all'>('all');
  const [song, setSong] = useState<KaraokeSong | null>(null);
  const [videoId, setVideoId] = useState('');
  const [videoSource, setVideoSource] = useState<'official' | 'custom'>('official');
  const [mode, setMode] = useState<PlayMode>('rhythm');
  const [showFurigana, setShowFurigana] = useState(true);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [lineProgress, setLineProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playerStatus, setPlayerStatus] = useState<PlayerStatus>('idle');
  const [playerState, setPlayerState] = useState(-1);
  const [videoFailed, setVideoFailed] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [backingPaused, setBackingPaused] = useState(false);
  const [offset, setOffset] = useState(0);
  const [customInput, setCustomInput] = useState('');
  const [customError, setCustomError] = useState('');
  const [libraryUrl, setLibraryUrl] = useState('');
  const [libraryBaseId, setLibraryBaseId] = useState(karaokeSongs[0]?.id ?? '');
  const [libraryError, setLibraryError] = useState('');
  const [matchedWords, setMatchedWords] = useState<Record<number, number[]>>({});
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [notice, setNotice] = useState('');
  const [bursts, setBursts] = useState<NoteBurst[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [micStatus, setMicStatus] = useState<'idle' | 'listening' | 'denied' | 'unsupported'>('idle');
  const [speechSupported, setSpeechSupported] = useState(false);
  const [result, setResult] = useState<{ accuracy: number; title: string; coins: number; songId: string } | null>(null);
  const [records, setRecords] = useState<KaraokeRecordMap>({});
  const [sourcePanelOpen, setSourcePanelOpen] = useState(false);
  const [voicePhase, setVoicePhase] = useState<VoicePhase>('idle');
  const [voiceLineIndex, setVoiceLineIndex] = useState(0);
  const [followRemain, setFollowRemain] = useState(FOLLOW_SECONDS);
  const [followTotal, setFollowTotal] = useState(FOLLOW_SECONDS);
  const [voiceScore, setVoiceScore] = useState(0);
  const [noteResults, setNoteResults] = useState<Record<string, NoteResult>>({});
  const [hitGrade, setHitGrade] = useState<HitGrade | null>(null);
  const [lanePulse, setLanePulse] = useState<{ lane: number; id: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [speechChecked, setSpeechChecked] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<'none' | 'sync'>('none');

  const playerRef = useRef<YouTubePlayer | null>(null);
  /** YouTube 播放器回報的最新狀態；節奏／歌詞判定一律以此為準 */
  const playerStateRef = useRef(-1);
  const backingPausedRef = useRef(false);
  /** 最近一次「音樂真的在播」的歌曲秒數，換版面重建播放器時用來續播 */
  const lastTimeRef = useRef(0);
  /** 這首歌是否曾經真的播放過（用來判斷手機自動播放是否被擋） */
  const hasPlayedRef = useRef(false);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const noteRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const comboRef = useRef(0);
  const matchedRef = useRef<Record<number, Set<number>>>({});
  const noteResultsRef = useRef<Record<string, NoteResult>>({});
  const chartRef = useRef<FallingNote[]>([]);
  const statsRef = useRef({ wordsHit: 0 });
  const activeIndexRef = useRef(-1);
  const offsetRef = useRef(0);
  const fallbackRef = useRef(false);
  const clockRef = useRef({ base: 0, startedAt: 0, running: false });
  /** 60FPS 本地插值時鐘：以最後一次 getCurrentTime() 為基準點，用 performance.now() 逐幀外推 */
  const smoothClockRef = useRef({ baseVideoTime: 0, basePerfNow: 0, lastRawAt: 0, calibrated: false });
  const finishedRef = useRef(false);
  const finishRef = useRef<() => void>(() => undefined);
  const evaluateRef = useRef<(text: string) => void>(() => undefined);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const backingRef = useRef<KaraokeBacking | null>(null);
  const songRef = useRef<KaraokeSong | null>(null);
  const modeRef = useRef<PlayMode>('rhythm');
  const noteId = useRef(1);
  const timers = useRef<number[]>([]);
  const voicePhaseRef = useRef<VoicePhase>('idle');
  const voiceLineIndexRef = useRef(0);
  const advanceVoiceRef = useRef<() => void>(() => undefined);
  const timeoutVoiceRef = useRef<() => void>(() => undefined);
  const voiceAdvanceTimerRef = useRef<number | null>(null);
  const voiceSeekRef = useRef<VoiceSeekLock | null>(null);
  const hitLaneRef = useRef<(lane: number) => void>(() => undefined);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechCtor()));
    setSpeechChecked(true);
    setRecords(readKaraokeRecords());
    const query = window.matchMedia('(max-width: 767px)');
    const apply = () => setIsMobile(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    songRef.current = song;
  }, [song]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);

  useEffect(() => {
    fallbackRef.current = fallback;
  }, [fallback]);

  useEffect(() => {
    playerStateRef.current = playerState;
  }, [playerState]);

  useEffect(() => {
    backingPausedRef.current = backingPaused;
  }, [backingPaused]);

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    try { recognitionRef.current?.stop(); } catch { /* ignore */ }
    backingRef.current?.stop();
    setDucked(false);
  }, [setDucked]);

  // 讀取目前播放秒數：YouTube 播放器優先，內建導唱時改用內部時鐘
  const readTime = useCallback(() => {
    if (!fallbackRef.current) {
      const player = playerRef.current;
      if (player) {
        try {
          const value = player.getCurrentTime();
          if (typeof value === 'number' && Number.isFinite(value)) return value;
        } catch {
          /* player not ready yet */
        }
      }
    }
    const clock = clockRef.current;
    return clock.running ? clock.base + (performance.now() - clock.startedAt) / 1000 : clock.base;
  }, []);

  /**
   * 60FPS 高頻本地時間插值：只有「音樂真的在播」時才回傳歌曲秒數。
   * YouTube IFrame 的 getCurrentTime() 每 250～500ms 才更新一次，直接依賴它會讓
   * 暫停煞車慢半拍、下落卡片遲緩。因此播放中以最後一次原始秒數為基準點
   * （baseVideoTime／basePerfNow），用 performance.now() 逐幀外推：
   * smoothTime = baseVideoTime + (performance.now() - basePerfNow) / 1000，
   * 原始值每 120ms 取樣一次，誤差 > 0.15s（seek／緩衝／掉幀）才重新校準基準點。
   * 未播放（UNSTARTED／PAUSED／BUFFERING／未就緒）一律回傳 null，
   * 讓節奏、歌詞推進與 MISS 判定完全停擺。
   */
  const readLiveTime = useCallback((): number | null => {
    if (fallbackRef.current) {
      if (backingPausedRef.current) return null;
      const clock = clockRef.current;
      if (!clock.running) return null;
      return clock.base + (performance.now() - clock.startedAt) / 1000;
    }
    const player = playerRef.current;
    if (!player || playerStateRef.current !== 1) {
      smoothClockRef.current.calibrated = false;
      return null;
    }
    const now = performance.now();
    const smooth = smoothClockRef.current;
    if (smooth.calibrated && now - smooth.lastRawAt < SMOOTH_RAW_POLL_MS) {
      return smooth.baseVideoTime + (now - smooth.basePerfNow) / 1000;
    }
    let raw: number;
    try {
      raw = player.getCurrentTime();
    } catch {
      smooth.calibrated = false;
      return null;
    }
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return null;
    smooth.lastRawAt = now;
    if (!smooth.calibrated) {
      smooth.baseVideoTime = raw;
      smooth.basePerfNow = now;
      smooth.calibrated = true;
      return raw;
    }
    const predicted = smooth.baseVideoTime + (now - smooth.basePerfNow) / 1000;
    if (Math.abs(raw - predicted) > SMOOTH_RECALIBRATE_SECONDS) {
      smooth.baseVideoTime = raw;
      smooth.basePerfNow = now;
      return raw;
    }
    return predicted;
  }, []);

  useEffect(() => {
    if (videoFailed) setSourcePanelOpen(true);
  }, [videoFailed]);

  const pushNotice = useCallback((message: string, duration = 2600) => {
    setNotice(message);
    const timer = window.setTimeout(() => setNotice(''), duration);
    timers.current.push(timer);
  }, []);

  // 語音辨識不支援時（LINE／Facebook 等內建瀏覽器）自動降級為音遊節奏模式
  useEffect(() => {
    if (!speechChecked || speechSupported) return;
    if (modeRef.current === 'voice') {
      modeRef.current = 'rhythm';
      setMode('rhythm');
    }
    pushNotice('此瀏覽器不支援語音辨識，已為您自動切換為音遊節奏模式', 4200);
  }, [pushNotice, speechChecked, speechSupported]);

  const bumpCombo = useCallback(() => {
    comboRef.current += 1;
    const next = comboRef.current;
    setCombo(next);
    setMaxCombo((best) => Math.max(best, next));
    return next;
  }, []);

  const resetCombo = useCallback(() => {
    comboRef.current = 0;
    setCombo(0);
  }, []);

  const spawnBursts = useCallback((line: number, word: number, count = 3) => {
    const next = Array.from({ length: count }, (_, index) => ({
      id: noteId.current++,
      line,
      word: word + index,
      char: NOTE_CHARS[(word + index) % NOTE_CHARS.length],
    }));
    setBursts((current) => [...current.slice(-12), ...next]);
    const timer = window.setTimeout(() => {
      setBursts((current) => current.filter((burst) => !next.some((added) => added.id === burst.id)));
    }, 1500);
    timers.current.push(timer);
  }, []);

  const totalWords = song ? song.lines.reduce((sum, line) => sum + line.words.length, 0) : 0;
  const chart = useMemo(() => buildChart(song), [song]);

  useEffect(() => {
    chartRef.current = chart;
  }, [chart]);

  const finishSong = useCallback(() => {
    if (!song || finishedRef.current) return;
    finishedRef.current = true;
    const accuracy = Math.round((statsRef.current.wordsHit / Math.max(1, totalWords)) * 100);
    const clamped = Math.max(0, Math.min(100, accuracy));
    const coins = karaokeCoins(clamped);
    const title = karaokeTitle(clamped, song.year);
    setResult({ accuracy: clamped, title, coins, songId: song.id });
    setScreen('result');
    setRecords(saveKaraokeRecord(song.id, {
      accuracy: clamped,
      title,
      coins,
      playedAt: new Date().toISOString(),
    }));
    onEarnCoins(coins);
    try { playerRef.current?.pauseVideo(); } catch { /* ignore */ }
    backingRef.current?.stop();
    backingRef.current = null;
    clockRef.current = { base: clockRef.current.base, startedAt: 0, running: false };
    playKaraokeVictory();
  }, [onEarnCoins, song, totalWords]);

  useEffect(() => {
    finishRef.current = finishSong;
  }, [finishSong]);

  const evaluateTranscript = useCallback((raw: string) => {
    if (!song || modeRef.current !== 'voice') return;
    if (voicePhaseRef.current !== 'follow') return;
    const index = voiceLineIndexRef.current;
    const line = song.lines[index];
    if (!line) return;
    const heardRaw = raw.replace(/[。、！？!?,.・\s「」『』]/g, '');
    if (!heardRaw) return;
    const plainLine = line.jp.replace(/\([^)]*\)/g, '').replace(/\s/g, '');
    const score = Math.max(
      hiraganaSimilarity(normalizeHeard(raw, line), line.kana),
      hiraganaSimilarity(heardRaw, plainLine),
    );
    setVoiceScore(score);
    if (score < VOICE_PASS_THRESHOLD) return;
    const current = matchedRef.current[index] ?? new Set<number>();
    line.words.forEach((_, wordIndex) => {
      if (current.has(wordIndex)) return;
      current.add(wordIndex);
      statsRef.current.wordsHit += 1;
    });
    matchedRef.current[index] = current;
    setMatchedWords((previous) => ({ ...previous, [index]: [...current] }));
    voicePhaseRef.current = 'cleared';
    setVoicePhase('cleared');
    playKaraokeNote(Math.max(0, line.words.length - 1));
    bumpCombo();
    spawnBursts(index, Math.max(0, line.words.length - 1), 3);
    pushNotice('發音超標準！', 1400);
    if (voiceAdvanceTimerRef.current !== null) window.clearTimeout(voiceAdvanceTimerRef.current);
    voiceAdvanceTimerRef.current = window.setTimeout(() => {
      voiceAdvanceTimerRef.current = null;
      advanceVoiceRef.current();
    }, 1400);
    timers.current.push(voiceAdvanceTimerRef.current);
  }, [bumpCombo, pushNotice, song, spawnBursts]);

  useEffect(() => {
    evaluateRef.current = evaluateTranscript;
  }, [evaluateTranscript]);

  // 150ms 時間軸輪詢：高亮目前歌詞、更新漸層填色、偵測段落結束
  useEffect(() => {
    if (screen !== 'play' || !song) return;
    const lines = song.lines;
    const poll = () => {
      const live = readLiveTime();
      if (live === null) {
        // 音樂沒在播（未點播放／暫停／緩衝）：只更新顯示時間，不推進歌詞也不判 MISS
        setCurrentTime(readTime());
        return;
      }
      lastTimeRef.current = live;
      const time = live;
      setCurrentTime(time);
      const adjusted = time + offsetRef.current;
      const index = modeRef.current === 'voice'
        ? voiceLineIndexRef.current
        : resolveLineIndex(lines, adjusted);
      if (index !== activeIndexRef.current) {
        activeIndexRef.current = index;
        setActiveIndex(index);
      }
      const line = index >= 0 ? lines[index] : null;
      const progress = line
        ? clamp((adjusted - line.startTime) / Math.max(0.2, line.endTime - line.startTime))
        : 0;
      setLineProgress((previous) => (Math.abs(previous - progress) > 0.01 ? progress : previous));
      if (modeRef.current === 'voice') {
        const lock = voiceSeekRef.current;
        if (lock && line) {
          const elapsed = performance.now() - lock.requestedAt;
          const player = fallbackRef.current ? null : playerRef.current;
          let settled = false;
          if (fallbackRef.current) {
            // 內建導唱使用內部時鐘，換句時 base 就是精確的目標秒數
            settled = true;
          } else if (!player) {
            // 播放器還沒建立：最多等 6 秒，onReady 會接手定位
            settled = elapsed > 6000;
          } else {
            let position: number | null = null;
            try { position = player.getCurrentTime(); } catch { /* player not ready */ }
            if (typeof position === 'number' && Math.abs(position - lock.target) <= VOICE_SEEK_TOLERANCE) {
              settled = true;
            } else if (elapsed > VOICE_SEEK_RETRY_MS && lock.attempts < VOICE_SEEK_MAX_ATTEMPTS) {
              lock.attempts += 1;
              lock.requestedAt = performance.now();
              try { player.seekTo(lock.target, true); } catch { /* ignore */ }
            } else if (elapsed > VOICE_SEEK_RETRY_MS * (VOICE_SEEK_MAX_ATTEMPTS + 1)) {
              settled = true;
            }
          }
          if (!settled) {
            setLineProgress(0);
            return;
          }
          if (adjusted >= line.endTime - 0.05 && lock.attempts < VOICE_SEEK_MAX_ATTEMPTS && adjusted < line.endTime + 1.5) {
            // 定位晚了一步：再抓一次，確保示範真的從句首開始
            lock.attempts += 1;
            lock.requestedAt = performance.now();
            if (player) {
              try { player.seekTo(lock.target, true); player.playVideo(); } catch { /* ignore */ }
            } else {
              clockRef.current = { base: lock.target, startedAt: performance.now(), running: true };
            }
            setLineProgress(0);
            return;
          }
          voiceSeekRef.current = null;
        }
        if (voicePhaseRef.current === 'demo' && line && adjusted >= line.endTime - VOICE_BRAKE_MARGIN) {
          // 後備煞車：主煞車在 60FPS 動畫幀裡，這裡只防止分頁被瀏覽器凍結時漏停
          const total = followSecondsFor(line);
          voicePhaseRef.current = 'follow';
          setVoicePhase('follow');
          setTranscript('');
          setVoiceScore(0);
          setFollowTotal(total);
          setFollowRemain(total);
          if (fallbackRef.current) {
            setBackingPaused(true);
          } else {
            try { playerRef.current?.pauseVideo(); } catch { /* ignore */ }
          }
        }
      } else {
        // 漏接判定：單字卡越過判定線仍未打擊；跳段或切換模式造成的舊卡片直接略過
        const missed: string[] = [];
        let skipped = false;
        for (const note of chartRef.current) {
          if (noteResultsRef.current[note.id]) continue;
          const delta = adjusted - note.hitTime;
          if (delta <= GREAT_WINDOW) continue;
          if (delta <= MISS_GRACE) {
            missed.push(note.id);
          } else {
            noteResultsRef.current[note.id] = 'skip';
            skipped = true;
          }
        }
        if (skipped) setNoteResults({ ...noteResultsRef.current });
        if (missed.length) {
          missed.forEach((id) => { noteResultsRef.current[id] = 'miss'; });
          setNoteResults({ ...noteResultsRef.current });
          resetCombo();
          playWordMiss();
        }
        const lastLine = lines[lines.length - 1];
        if (!finishedRef.current && adjusted > lastLine.endTime + 3) finishRef.current();
      }
    };
    poll();
    const timer = window.setInterval(poll, 150);
    return () => window.clearInterval(timer);
  }, [readLiveTime, readTime, resetCombo, screen, song]);

  // 目前歌詞自動置中捲動（MARUMARU 核心體驗）
  useEffect(() => {
    if (activeIndex < 0) return;
    activeLineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeIndex]);

  // 下落式單字卡：以 requestAnimationFrame 依歌曲時間平滑下墜，擊中後凍結在判定線播放光爆
  useEffect(() => {
    if (screen !== 'play' || mode !== 'rhythm' || !song) return;
    let raf = 0;
    let travel = 220;
    let frame = 0;
    const tick = () => {
      const live = readLiveTime();
      if (live === null) {
        // 影片尚未進入 PLAYING：卡片留在頂端待命，絕不背景偷跑
        raf = window.requestAnimationFrame(tick);
        return;
      }
      if (frame % 20 === 0) travel = Math.max(120, (stageRef.current?.clientHeight ?? 240) - 26);
      frame += 1;
      const now = live + offsetRef.current;
      for (const note of chartRef.current) {
        const element = noteRefs.current[note.id];
        if (!element || element.dataset.result === 'hit') continue;
        const remain = note.hitTime - now;
        const y = (1 - remain / FALL_SECONDS) * travel;
        element.style.transform = `translate3d(-50%, ${y}px, 0)`;
        element.style.opacity = remain > FALL_SECONDS || remain < -0.45 ? '0' : '1';
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [mode, readLiveTime, screen, song]);

  // 朗讀模式精準煞車：逐幀以插值時間判斷，抵達句尾前 0.15 秒立刻在同一動畫幀暫停原唱
  useEffect(() => {
    if (screen !== 'play' || mode !== 'voice' || !song) return;
    const lines = song.lines;
    let raf = 0;
    const tick = () => {
      raf = window.requestAnimationFrame(tick);
      if (voicePhaseRef.current !== 'demo') return;
      // 換句定位尚未落點：先不判斷句尾，避免定位前的殘值誤觸煞車
      if (voiceSeekRef.current) return;
      const live = readLiveTime();
      if (live === null) return;
      const line = lines[voiceLineIndexRef.current];
      if (!line) return;
      if (live + offsetRef.current < line.endTime - VOICE_BRAKE_MARGIN) return;
      const total = followSecondsFor(line);
      voicePhaseRef.current = 'follow';
      setVoicePhase('follow');
      setTranscript('');
      setVoiceScore(0);
      setFollowTotal(total);
      setFollowRemain(total);
      if (fallbackRef.current) {
        setBackingPaused(true);
      } else {
        try { playerRef.current?.pauseVideo(); } catch { /* ignore */ }
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [mode, readLiveTime, screen, song]);

  // 練唱時淡出舞廳 BGM，避免與原曲重疊
  useEffect(() => {
    if (screen !== 'play') return;
    setDucked(true);
    return () => setDucked(false);
  }, [screen, setDucked]);

  // 內建旋律導唱（YouTube 無法播放時的備援）
  useEffect(() => {
    if (screen !== 'play' || !song || !fallback) return;
    try { playerRef.current?.pauseVideo(); } catch { /* ignore */ }
    if (backingPaused) {
      const clock = clockRef.current;
      if (clock.running) clockRef.current = { base: clock.base + (performance.now() - clock.startedAt) / 1000, startedAt: 0, running: false };
      return;
    }
    if (!clockRef.current.running) {
      clockRef.current = { base: clockRef.current.base, startedAt: performance.now(), running: true };
    }
    backingRef.current = startKaraokeBacking(song.style, song.tempo);
    return () => {
      backingRef.current?.stop();
      backingRef.current = null;
    };
  }, [backingPaused, fallback, screen, song]);

  // YouTube IFrame Player：建立、換歌重建、錯誤時自動切換內建導唱
  useEffect(() => {
    if (screen !== 'play' || !videoId) return;
    const host = playerHostRef.current;
    if (!host) return;
    // 手機／桌機版面切換會重建播放器：沿用上一次的播放秒數，避免整首重來
    const resumeAt = lastTimeRef.current;
    const resumePlaying = playerStateRef.current === 1;
    let cancelled = false;
    let created: YouTubePlayer | null = null;
    host.innerHTML = '';
    const mount = document.createElement('div');
    mount.className = 'karaoke-yt-target';
    host.appendChild(mount);
    setPlayerStatus('loading');
    setVideoFailed(false);
    setPlayerState(-1);
    playerStateRef.current = -1;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        created = new YT.Player(mount, {
          videoId,
          playerVars: {
            autoplay: 1,
            controls: 1,
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (cancelled) return;
              playerRef.current = created;
              setPlayerStatus('ready');
              try {
                created?.setVolume(100);
                if (resumeAt > 0.2) {
                  created?.seekTo(resumeAt, true);
                  if (resumePlaying) created?.playVideo();
                  return;
                }
              } catch {
                /* ignore */
              }
              const current = songRef.current;
              const lineIndex = modeRef.current === 'voice' ? voiceLineIndexRef.current : 0;
              const first = current?.lines[lineIndex] ?? current?.lines[0];
              try {
                if (first) {
                  const target = Math.max(0, first.startTime - offsetRef.current - leadInFor(modeRef.current, current?.leadInSeconds));
                  created?.seekTo(target, true);
                  if (modeRef.current === 'voice') {
                    voiceSeekRef.current = { index: lineIndex, target, requestedAt: performance.now(), attempts: 0 };
                  }
                }
                created?.playVideo();
              } catch {
                /* autoplay might be blocked, player stays cued */
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              playerStateRef.current = event.data;
              if (event.data === 1) hasPlayedRef.current = true;
              setPlayerState(event.data);
              if (event.data === 0) finishRef.current();
            },
            onError: () => {
              if (cancelled) return;
              setPlayerStatus('error');
              setVideoFailed(true);
              setFallback(true);
              setBackingPaused(false);
              const first = songRef.current?.lines[0];
              clockRef.current = { base: first ? Math.max(0, first.startTime - offsetRef.current - leadInFor(modeRef.current, songRef.current?.leadInSeconds)) : 0, startedAt: 0, running: false };
            },
          },
        });
      })
      .catch(() => {
        if (cancelled) return;
        setPlayerStatus('error');
        setVideoFailed(true);
        setFallback(true);
        const first = songRef.current?.lines[0];
        clockRef.current = { base: first ? Math.max(0, first.startTime - offsetRef.current - leadInFor(modeRef.current, songRef.current?.leadInSeconds)) : 0, startedAt: 0, running: false };
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      try { created?.destroy(); } catch { /* ignore */ }
      host.innerHTML = '';
    };
  }, [isMobile, screen, videoId]);

  // 模式 A：瀏覽器原生語音辨識（ja-JP）
  useEffect(() => {
    if (screen !== 'play' || !song || mode !== 'voice') return;
    const Ctor = getSpeechCtor();
    if (!Ctor) {
      setMicStatus('unsupported');
      return;
    }
    let stopped = false;
    let denied = false;
    const recognition = new Ctor();
    recognition.lang = 'ja-JP';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let text = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        text += event.results[index][0]?.transcript ?? '';
      }
      if (!text) return;
      setTranscript(text);
      evaluateRef.current(text);
    };
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        denied = true;
        setMicStatus('denied');
      }
    };
    recognition.onend = () => {
      if (!stopped && !denied) {
        try { recognition.start(); } catch { /* ignore restart errors */ }
      }
    };
    try {
      recognition.start();
      setMicStatus('listening');
    } catch {
      setMicStatus('denied');
    }
    recognitionRef.current = recognition;
    return () => {
      stopped = true;
      try { recognition.stop(); } catch { /* ignore */ }
      recognitionRef.current = null;
      setMicStatus('idle');
      setTranscript('');
    };
  }, [mode, screen, song]);

  const startSong = useCallback((nextSong: KaraokeSong, nextMode: PlayMode, customVideo?: string) => {
    playUiClick();
    const forcedRhythm = nextMode === 'voice' && !getSpeechCtor();
    const resolvedMode: PlayMode = forcedRhythm ? 'rhythm' : nextMode;
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    voiceAdvanceTimerRef.current = null;
    voiceSeekRef.current = null;
    lastTimeRef.current = 0;
    hasPlayedRef.current = false;
    setMobilePanel('none');
    setSong(nextSong);
    setVideoId(customVideo ?? nextSong.videoId);
    setVideoSource(customVideo ? 'custom' : 'official');
    modeRef.current = resolvedMode;
    setMode(resolvedMode);
    setScreen('play');
    setResult(null);
    setMatchedWords({});
    setCombo(0);
    setMaxCombo(0);
    setNotice('');
    setBursts([]);
    setExpanded(null);
    setTranscript('');
    setVoicePhase(resolvedMode === 'voice' ? 'demo' : 'idle');
    voicePhaseRef.current = resolvedMode === 'voice' ? 'demo' : 'idle';
    voiceLineIndexRef.current = 0;
    setVoiceLineIndex(0);
    setFollowRemain(FOLLOW_SECONDS);
    setVoiceScore(0);
    setHitGrade(null);
    setFallback(false);
    setBackingPaused(false);
    const storedOffset = readKaraokeOffset(nextSong.id);
    offsetRef.current = storedOffset;
    setOffset(storedOffset);
    setCustomInput('');
    setCustomError('');
    setVideoFailed(false);
    setSourcePanelOpen(false);
    comboRef.current = 0;
    matchedRef.current = {};
    noteResultsRef.current = {};
    setNoteResults({});
    setLanePulse(null);
    statsRef.current = { wordsHit: 0 };
    activeIndexRef.current = -1;
    finishedRef.current = false;
    clockRef.current = {
      base: Math.max(0, nextSong.lines[0].startTime - storedOffset - leadInFor(resolvedMode, nextSong.leadInSeconds)),
      startedAt: 0,
      running: false,
    };
    if (forcedRhythm) {
      setNotice('此瀏覽器不支援語音辨識，已為您自動切換為音遊節奏模式');
      const timer = window.setTimeout(() => setNotice(''), 4200);
      timers.current.push(timer);
    }
  }, []);

  // 朗讀模式換句的唯一入口：先強制定位到 line.startTime - timeOffset，並鎖住 endTime 判定
  const startVoiceLine = useCallback((index: number, lead = 0) => {
    const line = songRef.current?.lines[index];
    if (!line) return;
    if (voiceAdvanceTimerRef.current !== null) {
      window.clearTimeout(voiceAdvanceTimerRef.current);
      voiceAdvanceTimerRef.current = null;
    }
    voiceLineIndexRef.current = index;
    setVoiceLineIndex(index);
    voicePhaseRef.current = 'demo';
    setVoicePhase('demo');
    setTranscript('');
    setVoiceScore(0);
    setFollowRemain(FOLLOW_SECONDS);
    activeIndexRef.current = index;
    setActiveIndex(index);
    setLineProgress(0);
    const target = Math.max(0, line.startTime - offsetRef.current - lead);
    if (fallbackRef.current) {
      clockRef.current = { base: target, startedAt: performance.now(), running: true };
      setBackingPaused(false);
      voiceSeekRef.current = { index, target, requestedAt: performance.now(), attempts: 0 };
      return;
    }
    voiceSeekRef.current = { index, target, requestedAt: performance.now(), attempts: 0 };
    const player = playerRef.current;
    try {
      player?.seekTo(target, true);
      player?.playVideo();
    } catch {
      /* player not ready yet：定位鎖會在播放器就緒後重試 */
    }
  }, []);

  const seekToLine = useCallback((index: number) => {
    if (!song) return;
    const line = song.lines[index];
    if (!line) return;
    playUiClick();
    if (modeRef.current === 'voice') {
      startVoiceLine(index);
      pushNotice(`重新示範「${line.jp.replace(/\([^)]*\)/g, '')}」`, 1800);
      return;
    }
    // 重播段落：重置譜面，讓這一句的單字卡重新落下
    noteResultsRef.current = {};
    setNoteResults({});
    matchedRef.current = {};
    setMatchedWords({});
    statsRef.current = { wordsHit: 0 };
    resetCombo();
    setHitGrade(null);
    if (fallbackRef.current) {
      clockRef.current = { base: line.startTime - offsetRef.current, startedAt: performance.now(), running: true };
    } else {
      const player = playerRef.current;
      try {
        player?.seekTo(Math.max(0, line.startTime - offsetRef.current), true);
        player?.playVideo();
      } catch {
        /* ignore */
      }
    }
    activeIndexRef.current = index;
    setActiveIndex(index);
    setLineProgress(0);
    pushNotice(`⏪ 重播「${line.jp.replace(/\([^)]*\)/g, '')}」`, 1800);
  }, [pushNotice, resetCombo, song, startVoiceLine]);

  const playVoiceLine = useCallback((index: number) => {
    startVoiceLine(index);
  }, [startVoiceLine]);

  const advanceVoice = useCallback(() => {
    const currentSong = songRef.current;
    if (!currentSong) return;
    const next = voiceLineIndexRef.current + 1;
    if (next >= currentSong.lines.length) {
      finishRef.current();
      return;
    }
    playVoiceLine(next);
  }, [playVoiceLine]);

  useEffect(() => {
    advanceVoiceRef.current = advanceVoice;
  }, [advanceVoice]);

  const timeoutVoice = useCallback(() => {
    if (voicePhaseRef.current !== 'follow') return;
    pushNotice('⏰ 時間到，先聽下一句示範～', 1800);
    advanceVoice();
  }, [advanceVoice, pushNotice]);

  useEffect(() => {
    timeoutVoiceRef.current = timeoutVoice;
  }, [timeoutVoice]);

  // 跟讀 5 秒倒數；時間到自動接下一句示範
  useEffect(() => {
    if (screen !== 'play' || mode !== 'voice' || voicePhase !== 'follow') return;
    setFollowRemain(followTotal);
    const startedAt = performance.now();
    const timer = window.setInterval(() => {
      const remain = Math.max(0, followTotal - (performance.now() - startedAt) / 1000);
      setFollowRemain(remain);
      if (remain <= 0) {
        window.clearInterval(timer);
        timeoutVoiceRef.current();
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [followTotal, mode, screen, voiceLineIndex, voicePhase]);

  const skipVoiceLine = useCallback(() => {
    if (modeRef.current !== 'voice') return;
    playUiClick();
    advanceVoiceRef.current();
  }, []);

  const switchMode = useCallback((next: PlayMode) => {
    playUiClick();
    if (next === modeRef.current) return;
    if (next === 'voice' && !getSpeechCtor()) {
      pushNotice('此瀏覽器不支援語音辨識，已為您自動切換為音遊節奏模式', 4200);
      return;
    }
    modeRef.current = next;
    setMode(next);
    if (next === 'voice') {
      const currentSong = songRef.current;
      if (!currentSong) return;
      const detected = resolveLineIndex(currentSong.lines, readTime() + offsetRef.current);
      playVoiceLine(detected >= 0 ? detected : 0);
      return;
    }
    if (voiceAdvanceTimerRef.current !== null) {
      window.clearTimeout(voiceAdvanceTimerRef.current);
      voiceAdvanceTimerRef.current = null;
    }
    voiceSeekRef.current = null;
    voicePhaseRef.current = 'idle';
    setVoicePhase('idle');
    setTranscript('');
    setVoiceScore(0);
    // 切回下落式音遊：重新洗牌譜面，從目前這句開始
    noteResultsRef.current = {};
    setNoteResults({});
    matchedRef.current = {};
    setMatchedWords({});
    statsRef.current = { wordsHit: 0 };
    resetCombo();
    setHitGrade(null);
    const currentSong = songRef.current;
    const line = currentSong?.lines[voiceLineIndexRef.current];
    if (!line) return;
    if (fallbackRef.current) {
      clockRef.current = {
        base: Math.max(0, line.startTime - offsetRef.current),
        startedAt: performance.now(),
        running: true,
      };
      setBackingPaused(false);
    } else {
      try {
        playerRef.current?.seekTo(Math.max(0, line.startTime - offsetRef.current), true);
        playerRef.current?.playVideo();
      } catch {
        /* ignore */
      }
    }
  }, [playVoiceLine, pushNotice, readTime, resetCombo]);

  const hitLane = useCallback((lane: number) => {
    if (screen !== 'play' || !song || modeRef.current !== 'rhythm') return;
    const live = readLiveTime();
    // 音樂沒在播時點軌道不算 MISS，等音樂真的響起來再判定
    if (live === null) return;
    const now = live + offsetRef.current;
    let target: FallingNote | null = null;
    let closest = Number.POSITIVE_INFINITY;
    for (const note of chartRef.current) {
      if (note.lane !== lane || noteResultsRef.current[note.id]) continue;
      const delta = Math.abs(note.hitTime - now);
      if (delta <= GREAT_WINDOW && delta < closest) {
        closest = delta;
        target = note;
      }
    }
    if (!target) {
      setHitGrade({ id: noteId.current++, label: 'MISS', tone: 'miss' });
      resetCombo();
      playWordMiss();
      return;
    }
    const perfect = closest <= PERFECT_WINDOW;
    const hit = target;
    noteResultsRef.current[hit.id] = 'hit';
    setNoteResults({ ...noteResultsRef.current });
    const words = matchedRef.current[hit.lineIndex] ?? new Set<number>();
    words.add(hit.wordIndex);
    matchedRef.current[hit.lineIndex] = words;
    setMatchedWords((previous) => ({ ...previous, [hit.lineIndex]: [...words] }));
    statsRef.current.wordsHit += 1;
    const nextCombo = bumpCombo();
    setHitGrade({
      id: noteId.current++,
      label: perfect ? 'PERFECT!' : 'GREAT!',
      tone: perfect ? 'perfect' : 'great',
    });
    setLanePulse({ lane, id: noteId.current++ });
    playWordHit(nextCombo, perfect);
    spawnBursts(hit.lineIndex, hit.wordIndex, perfect ? 3 : 2);
    const line = song.lines[hit.lineIndex];
    if (line && words.size >= line.words.length) {
      playLineCleared();
      pushNotice(`整句全數擊中！「${line.jp.replace(/\([^)]*\)/g, '')}」發光獎勵`, 2000);
    }
  }, [bumpCombo, pushNotice, readLiveTime, resetCombo, screen, song, spawnBursts]);

  useEffect(() => {
    hitLaneRef.current = hitLane;
  }, [hitLane]);

  useEffect(() => {
    if (screen !== 'play') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (modeRef.current === 'rhythm') {
        const key = event.key.toLowerCase();
        const lane = key === 'd' || key === '1' ? 0
          : key === 'f' || key === '2' ? 1
            : key === 'j' || key === '3' ? 2
              : -1;
        if (lane >= 0) {
          event.preventDefault();
          hitLaneRef.current(lane);
          return;
        }
        if (event.code === 'Space') {
          event.preventDefault();
          hitLaneRef.current(1);
          return;
        }
      }
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, screen]);

  const stopSong = useCallback(() => {
    playUiClick();
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    voiceAdvanceTimerRef.current = null;
    voiceSeekRef.current = null;
    setScreen('library');
    setSong(null);
    setVideoId('');
    setMatchedWords({});
    setCombo(0);
    setBursts([]);
    setNotice('');
    setFallback(false);
    setBackingPaused(false);
    setTranscript('');
    setVoicePhase('idle');
    voicePhaseRef.current = 'idle';
    setVoiceScore(0);
    setFollowTotal(FOLLOW_SECONDS);
    setFollowRemain(FOLLOW_SECONDS);
    setNoteResults({});
    noteResultsRef.current = {};
    setHitGrade(null);
    setLanePulse(null);
    finishedRef.current = false;
    lastTimeRef.current = 0;
    hasPlayedRef.current = false;
    setMobilePanel('none');
  }, []);

  const applyCustomVideo = useCallback((event: FormEvent) => {
    event.preventDefault();
    const parsed = parseYouTubeVideoId(customInput);
    if (!parsed) {
      setCustomError('請貼上有效的 YouTube 網址（例如 https://youtu.be/XXXXXXXXXXX）');
      return;
    }
    setCustomError('');
    setVideoId(parsed);
    setVideoSource('custom');
    setFallback(false);
    setBackingPaused(false);
    pushNotice('已套用自訂影片，時間軸可用「校正」微調', 2600);
  }, [customInput, pushNotice]);

  const startLibraryCustomSong = useCallback(() => {
    const base = karaokeSongs.find((entry) => entry.id === libraryBaseId) ?? karaokeSongs[0];
    if (!base) return;
    const parsed = parseYouTubeVideoId(libraryUrl);
    if (!parsed) {
      setLibraryError('請貼上有效的 YouTube 網址，或直接選一首內建歌曲開始練唱。');
      return;
    }
    setLibraryError('');
    startSong(base, mode, parsed);
  }, [libraryBaseId, libraryUrl, mode, startSong]);

  const toggleFallback = useCallback(() => {
    playUiClick();
    if (!fallback) {
      const first = song?.lines[0];
      const current = readTime();
      const startAt = current > 0 ? current : Math.max(0, (first?.startTime ?? 0) - offsetRef.current - (song?.leadInSeconds ?? LEAD_IN_SECONDS));
      clockRef.current = { base: startAt, startedAt: 0, running: false };
      setFallback(true);
      setBackingPaused(false);
      setVideoFailed(false);
      pushNotice('已切換內建旋律導唱（YouTube 原曲暫停）', 2400);
    } else {
      const resumeAt = readTime();
      setFallback(false);
      const player = playerRef.current;
      try {
        player?.seekTo(Math.max(0, resumeAt), true);
        player?.playVideo();
      } catch {
        /* ignore */
      }
    }
  }, [fallback, pushNotice, readTime, song]);

  const applyOffset = useCallback((next: number) => {
    const rounded = Number(next.toFixed(1));
    offsetRef.current = rounded;
    setOffset(rounded);
    if (songRef.current) saveKaraokeOffset(songRef.current.id, rounded);
  }, []);

  const nudgeOffset = useCallback((delta: number) => {
    applyOffset(offsetRef.current + delta);
  }, [applyOffset]);

  const alignToFirstLine = useCallback(() => {
    if (!song) return;
    const current = readTime();
    const nextOffset = Number((song.lines[0].startTime - current).toFixed(1));
    applyOffset(nextOffset);
    pushNotice(`已用目前播放時間對齊第一句（校正 ${nextOffset >= 0 ? '+' : ''}${nextOffset.toFixed(1)} 秒）`, 2600);
  }, [applyOffset, pushNotice, readTime, song]);

  const togglePlayback = useCallback(() => {
    if (modeRef.current === 'voice' && (voicePhaseRef.current === 'follow' || voicePhaseRef.current === 'cleared')) {
      playVoiceLine(voiceLineIndexRef.current);
      return;
    }
    if (fallback) {
      setBackingPaused((value) => !value);
      return;
    }
    const player = playerRef.current;
    if (!player) {
      pushNotice('播放器還在載入，稍等一秒或改用內建導唱。', 2000);
      return;
    }
    try {
      if (player.getPlayerState() === 1) player.pauseVideo();
      else player.playVideo();
    } catch {
      /* ignore */
    }
  }, [fallback, playVoiceLine, pushNotice]);

  /** 手機首次點擊：把播放請求包在使用者手勢裡，繞過行動瀏覽器的自動播放限制 */
  const requestMobilePlay = useCallback(() => {
    playUiClick();
    const player = playerRef.current;
    if (!player) {
      pushNotice('播放器還在載入，稍等一秒再輕點一次。', 2200);
      return;
    }
    try {
      if (player.getPlayerState() !== 1) player.playVideo();
    } catch {
      pushNotice('影片還沒就緒，請再輕點一次播放按鈕。', 2200);
    }
  }, [pushNotice]);

  const filteredSongs = karaokeSongs.filter((entry) => (
    (eraFilter === 'all' || entry.era === eraFilter)
    && (levelFilter === 'all' || entry.level === levelFilter)
  ));

  const voiceLine = song ? song.lines[Math.min(voiceLineIndex, song.lines.length - 1)] ?? null : null;
  const singingLine = song && activeIndex >= 0 ? song.lines[activeIndex] ?? null : null;
  const focusIndex = song ? Math.max(0, activeIndex) : -1;
  const focusLine = song && focusIndex >= 0 ? song.lines[focusIndex] ?? null : null;
  const nextFocusLine = song && focusIndex >= 0 && focusIndex + 1 < song.lines.length ? song.lines[focusIndex + 1] : null;
  const wordsHitCount = Object.values(matchedWords).reduce((sum, list) => sum + list.length, 0);
  const liveAccuracy = totalWords ? Math.round((wordsHitCount / totalWords) * 100) : 0;
  const playing = fallback ? !backingPaused : playerState === 1;
  /** 手機被自動播放政策擋住時，提示玩家親手點播放 */
  const needsPlayTap = isMobile && !fallback && playerStatus === 'ready' && playerState !== 1 && !hasPlayedRef.current;
  const segmentProgress = song
    ? clamp((currentTime + offset - song.lines[0].startTime)
      / Math.max(1, song.lines[song.lines.length - 1].endTime - song.lines[0].startTime))
    : 0;
  const statusText = useMemo(() => {
    if (fallback) return backingPaused ? '內建導唱暫停中' : '內建旋律導唱中';
    if (playerStatus === 'loading') return '⏳ 正在載入 YouTube 原曲…';
    if (playerStatus === 'error') return '影片無法播放，已切換內建導唱';
    if (playerState === 1) return '▶ 原曲播放中';
    if (playerState === 2) return '⏸ 已暫停';
    if (playerState === 3) return '⏳ 緩衝中…';
    return '準備播放原曲';
  }, [backingPaused, fallback, playerState, playerStatus]);

  return <div className="karaoke-game" role="dialog" aria-modal="true" aria-label="MARUMARU 和風卡拉 OK">
    <div className={`karaoke-game-inner ${screen === 'play' && isMobile ? 'is-mobile-play' : ''}`}>
      {!(screen === 'play' && isMobile) && <header className="karaoke-header">
        <div>
          <p className="eyebrow">KARAOKE ISLAND · 紅白歌合戰主舞台</p>
          <h2 className="inline-flex items-center gap-2"><GameIcon name="mic" size={20} />MARUMARU 和風卡拉 OK</h2>
        </div>
        <button type="button" className="karaoke-close" onClick={() => { playUiClick(); onClose(); }} aria-label="關閉卡拉 OK">×</button>
      </header>}

      {screen === 'library' && <div className="karaoke-library">
        {notice && <p className="karaoke-notice">{notice}</p>}
        <div className="karaoke-mode-row">
          <button
            type="button"
            className={`karaoke-mode-btn ${mode === 'voice' ? 'active' : ''}`}
            onClick={() => switchMode('voice')}
            disabled={!speechSupported}
          >
            <b className="inline-flex items-center gap-1"><GameIcon name="mic" size={13} />模式 A：跟著原唱唸歌詞</b>
            <span>{speechSupported ? '邊聽原曲邊用日文唸出歌詞，唸對的單字立刻變金色。' : '此裝置／瀏覽器不支援語音辨識，請使用模式 B。'}</span>
          </button>
          <button
            type="button"
            className={`karaoke-mode-btn ${mode === 'rhythm' ? 'active' : ''}`}
            onClick={() => switchMode('rhythm')}
          >
            <b className="inline-flex items-center gap-1"><GameIcon name="music" size={13} />模式 B：下落式歌詞單字音 Game</b>
            <span>靜音也能玩：每句精選 1～2 個核心單字卡，提前 1.8 秒落下，按 D／F／J 或 1／2／3（手機點軌道）打擊，累積 COMBO。</span>
          </button>
        </div>

        <div className="karaoke-filter-group">
          <div className="karaoke-filters" role="group" aria-label="年代篩選">
            {KARAOKE_ERAS.map((era) => <button
              key={era.value}
              type="button"
              className={`karaoke-filter ${eraFilter === era.value ? 'active' : ''}`}
              onClick={() => setEraFilter(era.value)}
            >{era.label}</button>)}
          </div>
          <div className="karaoke-filters" role="group" aria-label="JLPT 級別篩選">
            {KARAOKE_LEVELS.map((level) => <button
              key={level.value}
              type="button"
              className={`karaoke-filter level ${levelFilter === level.value ? 'active' : ''}`}
              onClick={() => setLevelFilter(level.value)}
            >{level.label}</button>)}
          </div>
          <button
            type="button"
            className={`karaoke-filter furigana ${showFurigana ? 'active' : ''}`}
            onClick={() => setShowFurigana((value) => !value)}
          >{showFurigana ? '隱藏振假名（進階挑戰）' : '顯示振假名'}</button>
        </div>

        <div className="karaoke-song-grid">
          {filteredSongs.map((entry) => {
            const best = records[entry.id];
            return <article key={entry.id} className="karaoke-song-card" style={{ '--song-accent': entry.accent } as CSSProperties}>
              <div className="karaoke-song-top">
                <span className="karaoke-song-year">{entry.year}</span>
                <span className={`karaoke-song-level level-${entry.level.toLowerCase()}`}>{entry.levelLabel}</span>
                {best && <span className="karaoke-song-best inline-flex items-center gap-1"><GameIcon name="medal" size={12} />{best.accuracy}%</span>}
              </div>
              <h3>{entry.title}<small>{entry.titleKana}</small></h3>
              <p className="karaoke-song-artist"><GameIcon name="mic" size={12} /> {entry.artist} · {entry.styleLabel}</p>
              <p className="karaoke-song-style">{entry.segmentLabel} · {entry.tempo} BPM</p>
              <p className="karaoke-song-desc">{entry.description}</p>
              <div className="karaoke-song-actions">
                <button type="button" className="karaoke-start" onClick={() => startSong(entry, mode)}>
                  {mode === 'voice' ? <><GameIcon name="mic" size={13} /> 跟著原唱唸歌詞</> : <><GameIcon name="music" size={13} /> 下落單字音 Game</>}
                </button>
                <a
                  className="karaoke-youtube"
                  href={`https://www.youtube.com/watch?v=${entry.videoId}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >▶ 原曲 MV</a>
              </div>
            </article>;
          })}
          {!filteredSongs.length && <p className="karaoke-empty">這個條件組合還沒有練習曲，換個年代或級別看看吧！</p>}
        </div>

        <div className="karaoke-custom-card">
          <div className="karaoke-custom-copy">
            <b className="inline-flex items-center gap-1"><GameIcon name="video" size={13} />用自己的 YouTube 影片練唱</b>
            <p>貼上任何 YouTube 網址（原曲、伴奏、翻唱皆可），沿用所選歌曲的歌詞時間軸；若影片版本不同，進場後用「時間軸校正」微調秒數。</p>
          </div>
          <div className="karaoke-custom-form">
            <select value={libraryBaseId} onChange={(event) => setLibraryBaseId(event.target.value)} aria-label="歌詞對應曲目">
              {karaokeSongs.map((entry) => <option key={entry.id} value={entry.id}>{entry.title}／{entry.artist}</option>)}
            </select>
            <input
              value={libraryUrl}
              onChange={(event) => setLibraryUrl(event.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              aria-label="自訂 YouTube 網址"
            />
            <button type="button" onClick={startLibraryCustomSong}>▶ 用這支影片練唱</button>
          </div>
          {libraryError && <p className="karaoke-source-error">{libraryError}</p>}
        </div>

        <p className="karaoke-copyright">※ 曲庫以官方 YouTube 原曲同步播放，歌詞僅節錄副歌關鍵詞作為教學切片（不重製完整歌詞）；完整歌詞請點「▶ 原曲 MV」回 YouTube 觀賞。</p>
      </div>}

      {screen === 'play' && song && isMobile && <div className="karaoke-mobile-stage">
        <div className="karaoke-mobile-toolbar">
          <button type="button" className="karaoke-mobile-chip" onClick={stopSong}><GameIcon name="music" size={13} /> 換歌</button>
          <button
            type="button"
            className={`karaoke-mobile-chip ${mobilePanel === 'sync' ? 'is-on' : ''}`}
            aria-expanded={mobilePanel === 'sync'}
            onClick={() => { playUiClick(); setMobilePanel((value) => value === 'sync' ? 'none' : 'sync'); }}
          ><GameIcon name="clock" size={13} /> 微調</button>
          <div className="karaoke-mobile-modes">
            <button type="button" className={mode === 'voice' ? 'is-on' : ''} onClick={() => switchMode('voice')} disabled={!speechSupported}><GameIcon name="mic" size={13} /> 朗讀</button>
            <button type="button" className={mode === 'rhythm' ? 'is-on' : ''} onClick={() => switchMode('rhythm')}><GameIcon name="music" size={13} /> 音遊</button>
          </div>
          <button type="button" className="karaoke-mobile-close" onClick={() => { playUiClick(); onClose(); }} aria-label="關閉卡拉 OK">×</button>
        </div>

        {mobilePanel === 'sync' && <div className="karaoke-mobile-drawer">
          <div className="karaoke-sync-bar" role="group" aria-label="歌詞時間軸微調">
            <span className="karaoke-sync-label inline-flex items-center gap-1"><GameIcon name="clock" size={12} />時間軸</span>
            <button type="button" onClick={() => nudgeOffset(-1)} title="讓歌詞提前 1 秒出現">⏪ 1s</button>
            <button type="button" onClick={() => nudgeOffset(-0.2)} title="讓歌詞提前 0.2 秒出現">⏪ 0.2s</button>
            <output className="karaoke-sync-value" aria-live="polite">{formatOffset(offset)}</output>
            <button type="button" onClick={() => nudgeOffset(0.2)} title="讓歌詞延後 0.2 秒出現">0.2s ⏩</button>
            <button type="button" onClick={() => nudgeOffset(1)} title="讓歌詞延後 1 秒出現">1s ⏩</button>
            <button type="button" className="karaoke-sync-reset" onClick={() => applyOffset(0)} title="偏移歸零" aria-label="偏移歸零">↺</button>
          </div>
          <div className="karaoke-source-toggles">
            <button type="button" onClick={() => setShowFurigana((value) => !value)}>{showFurigana ? '隱藏假名' : '顯示假名'}</button>
            <button type="button" className={fallback ? 'is-on' : ''} onClick={toggleFallback}><GameIcon name="music" size={13} /> 內建導唱</button>
            <button type="button" onClick={() => seekToLine(0)}>⏪ 回到開頭</button>
          </div>
        </div>}

        <div className="karaoke-mobile-console max-h-[calc(100dvh-70px)]">
          {needsPlayTap && <p className="karaoke-mobile-guide" role="status">
            請輕點一下影片中央的播放按鈕，音樂響起後遊戲與歌詞就會自動同步啟動！
          </p>}

          <div className="karaoke-mobile-top">
            <div className={`karaoke-yt-frame karaoke-mobile-video h-28 ${videoFailed ? 'has-error' : ''}`}>
              <div ref={playerHostRef} className="karaoke-yt-host" />
              {playerStatus !== 'ready' && <div className="karaoke-yt-placeholder">
                <span>{playerStatus === 'error' ? <GameIcon name="warning" size={18} /> : <GameIcon name="video" size={18} />}</span>
                <p>{playerStatus === 'error' ? '無法嵌入播放' : '載入原曲…'}</p>
              </div>}
              {needsPlayTap && <button type="button" className="karaoke-mobile-play-overlay" onClick={requestMobilePlay}>
                <span><GameIcon name="play" size={18} /></span>
                <b>輕點播放</b>
              </button>}
            </div>
            <div className="karaoke-mobile-hud">
              <div className="karaoke-mobile-hud-title">
                <strong>{song.title}</strong>
                <span>{statusText}</span>
              </div>
              <div className="karaoke-mobile-stats">
                <span className="inline-flex items-center gap-1"><GameIcon name="target" size={12} />{liveAccuracy}%</span>
                <span className="inline-flex items-center gap-1"><GameIcon name="flame" size={12} />{combo} COMBO</span>
              </div>
              <div className="karaoke-mobile-hud-actions">
                <button type="button" onClick={togglePlayback}>{playing ? '⏸ 暫停' : '▶ 播放'}</button>
                <button type="button" className="is-stop" onClick={stopSong}>⏹ 停止</button>
              </div>
            </div>
          </div>

          <div className="karaoke-mobile-focus">
            <div className="karaoke-mobile-focus-head">
              <span>第 {activeIndex + 1 > 0 ? activeIndex + 1 : 1} / {song.lines.length} 句</span>
              <span className="inline-flex items-center gap-1"><GameIcon name="target" size={12} />{liveAccuracy}% · <GameIcon name="flame" size={12} />{combo}</span>
            </div>
            <p
              className="karaoke-mobile-current"
              style={{ '--karaoke-fill': `${Math.round(clamp(lineProgress) * 100)}%` } as CSSProperties}
            >
              {focusLine ? <FuriganaText line={focusLine} showFurigana={showFurigana} /> : '準備中…'}
            </p>
            <p className="karaoke-mobile-zh">{focusLine?.zh ?? '下一句即將進場'}</p>
            <p className="karaoke-mobile-next">
              {nextFocusLine
                ? `下一句：${nextFocusLine.jp.replace(/\([^)]*\)/g, '')}`
                : '最後一句，唱完就收工！'}
            </p>
          </div>

          {mode === 'rhythm' ? <div className="karaoke-mobile-bottom">
            <FallingBoard
              chart={chart}
              noteResults={noteResults}
              stageRef={stageRef}
              noteRefs={noteRefs}
              hitGrade={hitGrade}
              combo={combo}
              lanePulse={lanePulse}
              onHitLane={hitLane}
              className="karaoke-falling-mobile"
            />
          </div> : <div className="karaoke-mobile-bottom">
            <VoiceCuePanel
              micStatus={micStatus}
              voicePhase={voicePhase}
              transcript={transcript}
              voiceLine={voiceLine}
              showFurigana={showFurigana}
              followRemain={followRemain}
              followTotal={followTotal}
              voiceScore={voiceScore}
              onSkip={skipVoiceLine}
              compact
            />
          </div>}
        </div>
        {notice && <p className="karaoke-notice karaoke-mobile-toast">{notice}</p>}
      </div>}

      {screen === 'play' && song && !isMobile && <div className="karaoke-stage">
        <div className="karaoke-now-playing">
          <div>
            <strong>{song.title}<small>／{song.artist}</small></strong>
            <span>{song.segmentLabel} · {song.levelLabel} · {mode === 'voice' ? '跟著原唱唸' : '下落單字音'}</span>
          </div>
          <div className="karaoke-now-actions">
            <button type="button" className={mode === 'voice' ? 'is-on' : ''} onClick={() => switchMode('voice')} disabled={!speechSupported}><GameIcon name="mic" size={13} /> 朗讀</button>
            <button type="button" className={mode === 'rhythm' ? 'is-on' : ''} onClick={() => switchMode('rhythm')}><GameIcon name="music" size={13} /> 音遊</button>
            <button type="button" onClick={togglePlayback}>{playing ? '⏸ 暫停' : '▶ 播放'}</button>
            <button type="button" onClick={() => setShowFurigana((value) => !value)}>{showFurigana ? '隱藏假名' : '顯示假名'}</button>
            <button type="button" onClick={stopSong}>⏹ 停止練唱</button>
          </div>
        </div>

        <div className="karaoke-player-layout">
          <div className="karaoke-player-column">
            <div className={`karaoke-yt-frame ${videoFailed ? 'has-error' : ''}`}>
              <div ref={playerHostRef} className="karaoke-yt-host" />
              {playerStatus !== 'ready' && <div className="karaoke-yt-placeholder">
                <span>{playerStatus === 'error' ? <GameIcon name="warning" size={18} /> : <GameIcon name="video" size={18} />}</span>
                <p>{playerStatus === 'error' ? '這支影片無法嵌入播放' : '正在載入 YouTube 原曲…'}</p>
              </div>}
              {videoFailed && <p className="karaoke-yt-error">已自動切換「內建旋律導唱」，仍可完整練習。你也可以貼上其他影片網址。</p>}
            </div>
            <div className="karaoke-player-meta">
              <span className={`karaoke-source-badge ${videoSource === 'custom' ? 'custom' : ''}`}>
                {videoSource === 'custom' ? <><GameIcon name="video" size={12} /> 自訂影片</> : <><GameIcon name="play" size={12} /> 內建 MV</>}
              </span>
              <span className="karaoke-player-status">{statusText}</span>
              <span className="karaoke-player-channel">{song.channel}</span>
              <a
                className="karaoke-youtube"
                href={`https://www.youtube.com/watch?v=${videoId}`}
                target="_blank"
                rel="noreferrer noopener"
              >在 YouTube 開啟</a>
            </div>

            <div className="karaoke-sync-bar" role="group" aria-label="歌詞時間軸微調">
              <span className="karaoke-sync-label inline-flex items-center gap-1"><GameIcon name="clock" size={12} />歌詞時間軸微調</span>
              <button type="button" onClick={() => nudgeOffset(-1)} title="讓歌詞提前 1 秒出現">⏪ 歌詞提前 1s</button>
              <button type="button" onClick={() => nudgeOffset(-0.2)} title="讓歌詞提前 0.2 秒出現">⏪ -0.2s</button>
              <output className="karaoke-sync-value" aria-live="polite">偏移: {formatOffset(offset)}</output>
              <button type="button" onClick={() => nudgeOffset(0.2)} title="讓歌詞延後 0.2 秒出現">+0.2s ⏩</button>
              <button type="button" onClick={() => nudgeOffset(1)} title="讓歌詞延後 1 秒出現">歌詞延後 1s ⏩</button>
              <button type="button" className="karaoke-sync-reset" onClick={() => applyOffset(0)} title="偏移歸零" aria-label="偏移歸零">↺</button>
            </div>

            <details
              className="karaoke-source-panel"
              open={sourcePanelOpen}
              onToggle={(event) => setSourcePanelOpen(event.currentTarget.open)}
            >
              <summary className="inline-flex items-center gap-1"><GameIcon name="gear" size={13} />更換影片 ID／貼上自訂 YouTube 網址</summary>
              <form className="karaoke-source-form" onSubmit={applyCustomVideo}>
                <input
                  value={customInput}
                  onChange={(event) => setCustomInput(event.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... 或 11 碼 Video ID"
                  aria-label="自訂 YouTube 影片網址"
                />
                <button type="submit">套用</button>
              </form>
              {customError && <p className="karaoke-source-error">{customError}</p>}
              <div className="karaoke-source-toggles">
                <button type="button" onClick={() => seekToLine(0)}>⏪ 回到教學段開頭</button>
                <button type="button" onClick={alignToFirstLine}><GameIcon name="target" size={13} /> 以目前播放時間對齊第一句</button>
                <button type="button" className={fallback ? 'is-on' : ''} onClick={toggleFallback}>
                  <GameIcon name="music" size={13} /> 內建旋律導唱 {fallback ? '開' : '關'}
                </button>
              </div>
              <p className="karaoke-source-note">時間軸以內建影片的官方字幕／同步歌詞標記；換成其他版本或翻唱時，播到副歌第一句的瞬間按「對齊第一句」，或用上方「歌詞時間軸微調」逐格校正，校準值會自動記住。</p>
            </details>
          </div>

          <div className="karaoke-lyrics-column">
            <div className="karaoke-progress">
              <div className="karaoke-progress-track">
                <i style={{ width: `${Math.round(segmentProgress * 100)}%` }} />
              </div>
              <span>
                第 {activeIndex + 1 > 0 ? activeIndex + 1 : '–'} / {song.lines.length} 句 · COMBO {combo}
                {' · '}{formatTime(currentTime + offset)} / {formatTime(song.lines[song.lines.length - 1].endTime)}
              </span>
            </div>
            <div className="karaoke-lyrics">
              {song.lines.map((entry, index) => <LyricsLine
                key={`${song.id}-${index}`}
                line={entry}
                index={index}
                active={index === activeIndex}
                progress={lineProgress}
                showFurigana={showFurigana}
                matched={matchedWords[index] ?? []}
                expanded={expanded}
                onToggleCapsule={(key) => setExpanded((value) => value === key ? null : key)}
                onSeek={seekToLine}
                bursts={bursts}
                activeRef={activeLineRef}
              />)}
            </div>
          </div>
        </div>

        <div className={`karaoke-control-deck karaoke-falling-deck ${mode === 'rhythm' && combo >= 5 ? 'is-gold' : ''}`}>
          {mode === 'rhythm' ? <>
            <div className="karaoke-falling-head">
              <strong className="inline-flex items-center gap-1"><GameIcon name="music" size={14} />下落式歌詞單字音 Game</strong>
              <span>D / F / J 或 1 / 2 / 3 · 手機直接點軌道</span>
            </div>
            <div className="karaoke-falling-subtitle" aria-live="polite">
              <span className="karaoke-falling-subtitle-tag">♪ 現在演唱</span>
              <p>
                {singingLine
                  ? parseFurigana(singingLine.jp).map((segment, segmentIndex) => segment.ruby && showFurigana
                    ? <ruby key={segmentIndex}>{segment.text}<rt>{segment.ruby}</rt></ruby>
                    : <span key={segmentIndex}>{segment.text}</span>)
                  : <span className="karaoke-falling-subtitle-idle">準備中…下一句即將進場</span>}
              </p>
              {singingLine && <small>{singingLine.zh}</small>}
            </div>
            <FallingBoard
              chart={chart}
              noteResults={noteResults}
              stageRef={stageRef}
              noteRefs={noteRefs}
              hitGrade={hitGrade}
              combo={combo}
              lanePulse={lanePulse}
              onHitLane={hitLane}
            />
            <p className="karaoke-hint">每句只精選 1～2 個重音核心詞。卡片落到發光判定線時按下對應軌道：PERFECT（±0.18 秒）金色光爆、GREAT（±0.45 秒）粉藍光圈；軌道上方的字幕條會同步顯示目前演唱的句子。擊中後歌詞立刻鍍金，整句全中觸發發光獎勵。</p>
          </> : <>
            <VoiceCuePanel
              micStatus={micStatus}
              voicePhase={voicePhase}
              transcript={transcript}
              voiceLine={voiceLine}
              showFurigana={showFurigana}
              followRemain={followRemain}
              followTotal={followTotal}
              voiceScore={voiceScore}
              onSkip={skipVoiceLine}
            />
          </>}
        </div>
        {notice && <p className="karaoke-notice">{notice}</p>}
        <p className="karaoke-hint karaoke-click-hint"><GameIcon name="bulb" size={13} /> 點擊任一句歌詞，YouTube 會立刻跳回該句開頭重播。</p>
      </div>}

      {screen === 'result' && result && <div className="karaoke-result">
        <p className="eyebrow">RESULT · 紅白歌合戰舞台</p>
        <div className="karaoke-result-score">{result.accuracy}<small>%</small></div>
        <p className="karaoke-result-label">{mode === 'voice' ? '發音單字命中率' : '下落單字命中率'}</p>
        <h3 className="karaoke-result-title">{result.title}</h3>
        <p className="karaoke-result-coins"><GameIcon name="coin" size={13} /> 獲得 {result.coins} 金幣（已寫入 localStorage 存檔）</p>
        <div className="karaoke-result-stats">
          <span className="inline-flex items-center gap-1"><GameIcon name="music" size={12} />過關句數 {Object.values(matchedWords).filter((words) => words.length > 0).length} / {song?.lines.length ?? 0}</span>
          <span>{mode === 'voice' ? '唸對單字' : '擊中單字卡'} {statsRef.current.wordsHit} / {totalWords}</span>
          <span className="inline-flex items-center gap-1"><GameIcon name="flame" size={12} />最高 COMBO {maxCombo}</span>
        </div>
        <div className="karaoke-result-actions">
          <button type="button" className="karaoke-start" onClick={() => song && startSong(song, mode, videoSource === 'custom' ? videoId : undefined)}><GameIcon name="mic" size={14} /> 再唱一次</button>
          <button type="button" onClick={() => { playUiClick(); setScreen('library'); setResult(null); }}><GameIcon name="book" size={14} /> 回到歌單</button>
          <button type="button" onClick={() => { playUiClick(); onClose(); }}><GameIcon name="arrowLeft" size={14} /> 離開舞台</button>
        </div>
      </div>}
    </div>
  </div>;
}
