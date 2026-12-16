'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type RefObject,
} from 'react';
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
  playBeatHit,
  playKaraokeNote,
  playKaraokeVictory,
  playUiClick,
} from '../../utils/soundEffects';
import { useBgm } from '../audio/BgmManager';

type Screen = 'library' | 'play' | 'result';
type PlayMode = 'voice' | 'rhythm';
type PlayerStatus = 'idle' | 'loading' | 'ready' | 'error';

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

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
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

const NOTE_CHARS = ['♪', '♫', '♬', '🎵'];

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
    <p className="karaoke-line-zh">{line.zh}</p>
    <div className="karaoke-word-row">
      {line.words.map((word, wordIndex) => {
        const showReading = toHiragana(word.jp) !== word.kana;
        return <span
          key={`${word.jp}-${wordIndex}`}
          className={`karaoke-word ${matched.includes(wordIndex) ? 'is-gold' : ''}`}
        >
          {matched.includes(wordIndex) ? '✨ ' : ''}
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
            <b>{capsule.term}</b>
          </button>
          {expanded === key && <p>
            <span className="karaoke-capsule-reading">読み：{capsule.reading}</span>
            {capsule.explanation}
          </p>}
        </div>;
      })}
    </div>
  </article>;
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
  const [tapFlash, setTapFlash] = useState(0);
  const [sourcePanelOpen, setSourcePanelOpen] = useState(false);

  const playerRef = useRef<YouTubePlayer | null>(null);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLElement>(null);
  const beatDotRef = useRef<HTMLSpanElement | null>(null);
  const comboRef = useRef(0);
  const beatHitsRef = useRef<Set<string>>(new Set());
  const matchedRef = useRef<Record<number, Set<number>>>({});
  const statsRef = useRef({ wordsHit: 0, beatsHit: 0 });
  const activeIndexRef = useRef(-1);
  const offsetRef = useRef(0);
  const fallbackRef = useRef(false);
  const clockRef = useRef({ base: 0, startedAt: 0, running: false });
  const finishedRef = useRef(false);
  const finishRef = useRef<() => void>(() => undefined);
  const evaluateRef = useRef<(text: string) => void>(() => undefined);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const backingRef = useRef<KaraokeBacking | null>(null);
  const songRef = useRef<KaraokeSong | null>(null);
  const modeRef = useRef<PlayMode>('rhythm');
  const noteId = useRef(1);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechCtor()));
    setRecords(readKaraokeRecords());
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

  useEffect(() => {
    if (videoFailed) setSourcePanelOpen(true);
  }, [videoFailed]);

  const pushNotice = useCallback((message: string, duration = 2600) => {
    setNotice(message);
    const timer = window.setTimeout(() => setNotice(''), duration);
    timers.current.push(timer);
  }, []);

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
  const totalBeats = song ? song.lines.reduce((sum, line) => sum + line.beats, 0) : 0;

  const finishSong = useCallback(() => {
    if (!song || finishedRef.current) return;
    finishedRef.current = true;
    const accuracy = modeRef.current === 'voice'
      ? Math.round((statsRef.current.wordsHit / Math.max(1, totalWords)) * 100)
      : Math.round((statsRef.current.beatsHit / Math.max(1, totalBeats)) * 100);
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
  }, [onEarnCoins, song, totalBeats, totalWords]);

  useEffect(() => {
    finishRef.current = finishSong;
  }, [finishSong]);

  const evaluateTranscript = useCallback((raw: string) => {
    if (!song) return;
    const index = activeIndexRef.current;
    const line = song.lines[index];
    if (!line) return;
    const heard = toHiragana(raw);
    const heardRaw = raw.replace(/[。、！？!?,.・\s「」『』]/g, '');
    if (!heard && !heardRaw) return;
    const current = matchedRef.current[index] ?? new Set<number>();
    let gained = false;
    const plainLine = line.jp.replace(/\([^)]*\)/g, '').replace(/\s/g, '');
    if (heardRaw.includes(plainLine)) {
      line.words.forEach((_, wordIndex) => {
        if (current.has(wordIndex)) return;
        current.add(wordIndex);
        statsRef.current.wordsHit += 1;
        gained = true;
      });
    } else {
      line.words.forEach((word, wordIndex) => {
        if (current.has(wordIndex)) return;
        // 語音辨識可能回傳漢字或假名，兩種寫法都比對一次
        if (heard.includes(toHiragana(word.kana)) || heardRaw.includes(word.jp)) {
          current.add(wordIndex);
          statsRef.current.wordsHit += 1;
          gained = true;
        }
      });
    }
    if (!gained) return;
    matchedRef.current[index] = current;
    const nextList = [...current];
    setMatchedWords((previous) => ({ ...previous, [index]: nextList }));
    playKaraokeNote(nextList.length - 1);
    bumpCombo();
    spawnBursts(index, nextList.length - 1, 2);
  }, [bumpCombo, song, spawnBursts]);

  useEffect(() => {
    evaluateRef.current = evaluateTranscript;
  }, [evaluateTranscript]);

  // 150ms 時間軸輪詢：高亮目前歌詞、更新漸層填色、偵測段落結束
  useEffect(() => {
    if (screen !== 'play' || !song) return;
    const lines = song.lines;
    const poll = () => {
      const time = readTime();
      setCurrentTime(time);
      const adjusted = time + offsetRef.current;
      const index = resolveLineIndex(lines, adjusted);
      if (index !== activeIndexRef.current) {
        activeIndexRef.current = index;
        setActiveIndex(index);
      }
      const line = index >= 0 ? lines[index] : null;
      const progress = line
        ? clamp((adjusted - line.startTime) / Math.max(0.2, line.endTime - line.startTime))
        : 0;
      setLineProgress((previous) => (Math.abs(previous - progress) > 0.01 ? progress : previous));
      const lastLine = lines[lines.length - 1];
      if (!finishedRef.current && adjusted > lastLine.endTime + 2) finishRef.current();
    };
    poll();
    const timer = window.setInterval(poll, 150);
    return () => window.clearInterval(timer);
  }, [readTime, screen, song]);

  // 目前歌詞自動置中捲動（MARUMARU 核心體驗）
  useEffect(() => {
    if (activeIndex < 0) return;
    activeLineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeIndex]);

  // 節拍準心光點：以 requestAnimationFrame 平滑滑入判定圈
  useEffect(() => {
    if (screen !== 'play' || !song) return;
    let raf = 0;
    const tick = () => {
      const line = activeIndexRef.current >= 0 ? song.lines[activeIndexRef.current] : null;
      const dot = beatDotRef.current;
      if (line && dot) {
        const beatDuration = (line.endTime - line.startTime) / Math.max(1, line.beats);
        const phase = (readTime() + offsetRef.current - line.startTime) / beatDuration;
        const fraction = phase - Math.floor(phase);
        dot.style.left = `${clamp(fraction) * 50}%`;
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [readTime, screen, song]);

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
    let cancelled = false;
    let created: YouTubePlayer | null = null;
    host.innerHTML = '';
    const mount = document.createElement('div');
    mount.className = 'karaoke-yt-target';
    host.appendChild(mount);
    setPlayerStatus('loading');
    setVideoFailed(false);
    setPlayerState(-1);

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
              const first = songRef.current?.lines[0];
              try {
                if (first) created?.seekTo(Math.max(0, first.startTime - offsetRef.current - LEAD_IN_SECONDS), true);
                created?.setVolume(100);
                created?.playVideo();
              } catch {
                /* autoplay might be blocked, player stays cued */
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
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
              clockRef.current = { base: first ? Math.max(0, first.startTime - offsetRef.current - LEAD_IN_SECONDS) : 0, startedAt: 0, running: false };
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
        clockRef.current = { base: first ? Math.max(0, first.startTime - offsetRef.current - LEAD_IN_SECONDS) : 0, startedAt: 0, running: false };
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      try { created?.destroy(); } catch { /* ignore */ }
      host.innerHTML = '';
    };
  }, [screen, videoId]);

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
    setSong(nextSong);
    setVideoId(customVideo ?? nextSong.videoId);
    setVideoSource(customVideo ? 'custom' : 'official');
    setMode(nextMode);
    setScreen('play');
    setResult(null);
    setMatchedWords({});
    setCombo(0);
    setMaxCombo(0);
    setNotice('');
    setBursts([]);
    setExpanded(null);
    setTranscript('');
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
    beatHitsRef.current = new Set();
    statsRef.current = { wordsHit: 0, beatsHit: 0 };
    activeIndexRef.current = -1;
    finishedRef.current = false;
    clockRef.current = {
      base: Math.max(0, nextSong.lines[0].startTime - storedOffset - LEAD_IN_SECONDS),
      startedAt: 0,
      running: false,
    };
  }, []);

  const seekToLine = useCallback((index: number) => {
    if (!song) return;
    const line = song.lines[index];
    if (!line) return;
    playUiClick();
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
  }, [pushNotice, song]);

  const tapBeat = useCallback(() => {
    if (screen !== 'play' || !song || mode !== 'rhythm') return;
    const index = activeIndexRef.current;
    const line = song.lines[index];
    if (!line) {
      pushNotice('🎬 先按播放，讓節拍準心開始跑吧！', 1800);
      return;
    }
    const beatDuration = (line.endTime - line.startTime) / Math.max(1, line.beats);
    const phase = (readTime() + offsetRef.current - line.startTime) / beatDuration;
    const nearest = Math.round(phase);
    const distance = Math.abs(phase - nearest);
    const key = `${index}:${nearest}`;
    if (distance <= 0.3 && nearest >= 0 && nearest <= line.beats && !beatHitsRef.current.has(key)) {
      beatHitsRef.current.add(key);
      statsRef.current.beatsHit += 1;
      setTapFlash((value) => value + 1);
      playBeatHit(bumpCombo());
      const wordIndex = ((nearest % line.words.length) + line.words.length) % line.words.length;
      const current = matchedRef.current[index] ?? new Set<number>();
      current.add(wordIndex);
      matchedRef.current[index] = current;
      setMatchedWords((previous) => ({ ...previous, [index]: [...current] }));
      spawnBursts(index, wordIndex, 1);
    } else {
      resetCombo();
      pushNotice('🥁 差一點點！光點滑進準心時再拍～', 1500);
    }
  }, [bumpCombo, mode, pushNotice, readTime, resetCombo, screen, song, spawnBursts]);

  useEffect(() => {
    if (screen !== 'play') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.code === 'Space') {
        event.preventDefault();
        tapBeat();
      }
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, screen, tapBeat]);

  const stopSong = useCallback(() => {
    playUiClick();
    setScreen('library');
    setSong(null);
    setVideoId('');
    setMatchedWords({});
    setCombo(0);
    setBursts([]);
    setNotice('');
    setFallback(false);
    setBackingPaused(false);
    finishedRef.current = false;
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
    pushNotice('🔗 已套用自訂影片，時間軸可用「校正」微調', 2600);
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
      const startAt = current > 0 ? current : Math.max(0, (first?.startTime ?? 0) - offsetRef.current - LEAD_IN_SECONDS);
      clockRef.current = { base: startAt, startedAt: 0, running: false };
      setFallback(true);
      setBackingPaused(false);
      setVideoFailed(false);
      pushNotice('🎹 已切換內建旋律導唱（YouTube 原曲暫停）', 2400);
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
    pushNotice(`🎯 已用目前播放時間對齊第一句（校正 ${nextOffset >= 0 ? '+' : ''}${nextOffset.toFixed(1)} 秒）`, 2600);
  }, [applyOffset, pushNotice, readTime, song]);

  const togglePlayback = useCallback(() => {
    if (fallback) {
      setBackingPaused((value) => !value);
      return;
    }
    const player = playerRef.current;
    if (!player) {
      pushNotice('🎬 播放器還在載入，稍等一秒或改用內建導唱。', 2000);
      return;
    }
    try {
      if (player.getPlayerState() === 1) player.pauseVideo();
      else player.playVideo();
    } catch {
      /* ignore */
    }
  }, [fallback, pushNotice]);

  const filteredSongs = karaokeSongs.filter((entry) => (
    (eraFilter === 'all' || entry.era === eraFilter)
    && (levelFilter === 'all' || entry.level === levelFilter)
  ));

  const currentLine = song && activeIndex >= 0 ? song.lines[activeIndex] : null;
  const playing = fallback ? !backingPaused : playerState === 1;
  const segmentProgress = song
    ? clamp((currentTime + offset - song.lines[0].startTime)
      / Math.max(1, song.lines[song.lines.length - 1].endTime - song.lines[0].startTime))
    : 0;
  const statusText = useMemo(() => {
    if (fallback) return backingPaused ? '🎹 內建導唱暫停中' : '🎹 內建旋律導唱中';
    if (playerStatus === 'loading') return '⏳ 正在載入 YouTube 原曲…';
    if (playerStatus === 'error') return '⚠️ 影片無法播放，已切換內建導唱';
    if (playerState === 1) return '▶ 原曲播放中';
    if (playerState === 2) return '⏸ 已暫停';
    if (playerState === 3) return '⏳ 緩衝中…';
    return '🎬 準備播放原曲';
  }, [backingPaused, fallback, playerState, playerStatus]);

  return <div className="karaoke-game" role="dialog" aria-modal="true" aria-label="MARUMARU 和風卡拉 OK">
    <div className="karaoke-game-inner">
      <header className="karaoke-header">
        <div>
          <p className="eyebrow">KARAOKE ISLAND · 紅白歌合戰主舞台</p>
          <h2>🎤 MARUMARU 和風卡拉 OK</h2>
        </div>
        <button type="button" className="karaoke-close" onClick={() => { playUiClick(); onClose(); }} aria-label="關閉卡拉 OK">×</button>
      </header>

      {screen === 'library' && <div className="karaoke-library">
        <div className="karaoke-mode-row">
          <button
            type="button"
            className={`karaoke-mode-btn ${mode === 'voice' ? 'active' : ''}`}
            onClick={() => setMode('voice')}
            disabled={!speechSupported}
          >
            <b>🎤 模式 A：跟著原唱唸歌詞</b>
            <span>{speechSupported ? '邊聽原曲邊用日文唸出歌詞，唸對的單字立刻變金色。' : '此裝置／瀏覽器不支援語音辨識，請使用模式 B。'}</span>
          </button>
          <button
            type="button"
            className={`karaoke-mode-btn ${mode === 'rhythm' ? 'active' : ''}`}
            onClick={() => setMode('rhythm')}
          >
            <b>🥁 模式 B：跟著節奏打拍子</b>
            <span>靜音也能玩：光點滑進節拍準心時按空白鍵或拍子鍵，累積連擊。</span>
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
          >{showFurigana ? '🔤 隱藏振假名（進階挑戰）' : '🔤 顯示振假名'}</button>
        </div>

        <div className="karaoke-song-grid">
          {filteredSongs.map((entry) => {
            const best = records[entry.id];
            return <article key={entry.id} className="karaoke-song-card" style={{ '--song-accent': entry.accent } as CSSProperties}>
              <div className="karaoke-song-top">
                <span className="karaoke-song-year">{entry.year}</span>
                <span className={`karaoke-song-level level-${entry.level.toLowerCase()}`}>{entry.levelLabel}</span>
                {best && <span className="karaoke-song-best">🏆 {best.accuracy}%</span>}
              </div>
              <h3>{entry.title}<small>{entry.titleKana}</small></h3>
              <p className="karaoke-song-artist">🎙 {entry.artist} · {entry.styleLabel}</p>
              <p className="karaoke-song-style">{entry.segmentLabel} · {entry.tempo} BPM</p>
              <p className="karaoke-song-desc">{entry.description}</p>
              <div className="karaoke-song-actions">
                <button type="button" className="karaoke-start" onClick={() => startSong(entry, mode)}>
                  {mode === 'voice' ? '🎤 跟著原唱唸歌詞' : '🥁 跟著節奏打拍子'}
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
            <b>🔗 用自己的 YouTube 影片練唱</b>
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

      {screen === 'play' && song && <div className="karaoke-stage">
        <div className="karaoke-now-playing">
          <div>
            <strong>{song.title}<small>／{song.artist}</small></strong>
            <span>{song.segmentLabel} · {song.levelLabel} · {mode === 'voice' ? '🎤 跟著原唱唸' : '🥁 節奏打拍'}</span>
          </div>
          <div className="karaoke-now-actions">
            <button type="button" className={mode === 'voice' ? 'is-on' : ''} onClick={() => { playUiClick(); setMode('voice'); }} disabled={!speechSupported}>🎤 朗讀</button>
            <button type="button" className={mode === 'rhythm' ? 'is-on' : ''} onClick={() => { playUiClick(); setMode('rhythm'); }}>🥁 節奏</button>
            <button type="button" onClick={togglePlayback}>{playing ? '⏸ 暫停' : '▶ 播放'}</button>
            <button type="button" onClick={() => setShowFurigana((value) => !value)}>{showFurigana ? '🔤 隱藏假名' : '🔤 顯示假名'}</button>
            <button type="button" onClick={stopSong}>⏹ 停止練唱</button>
          </div>
        </div>

        <div className="karaoke-player-layout">
          <div className="karaoke-player-column">
            <div className={`karaoke-yt-frame ${videoFailed ? 'has-error' : ''}`}>
              <div ref={playerHostRef} className="karaoke-yt-host" />
              {playerStatus !== 'ready' && <div className="karaoke-yt-placeholder">
                <span>{playerStatus === 'error' ? '⚠️' : '🎬'}</span>
                <p>{playerStatus === 'error' ? '這支影片無法嵌入播放' : '正在載入 YouTube 原曲…'}</p>
              </div>}
              {videoFailed && <p className="karaoke-yt-error">已自動切換「內建旋律導唱」，仍可完整練習。你也可以貼上其他影片網址。</p>}
            </div>
            <div className="karaoke-player-meta">
              <span className={`karaoke-source-badge ${videoSource === 'custom' ? 'custom' : ''}`}>
                {videoSource === 'custom' ? '🔗 自訂影片' : '▶ 內建 MV'}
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
              <span className="karaoke-sync-label">⏱️ 歌詞時間軸微調</span>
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
              <summary>🔧 更換影片 ID／貼上自訂 YouTube 網址</summary>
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
                <button type="button" onClick={alignToFirstLine}>🎯 以目前播放時間對齊第一句</button>
                <button type="button" className={fallback ? 'is-on' : ''} onClick={toggleFallback}>
                  🎹 內建旋律導唱 {fallback ? '開' : '關'}
                </button>
              </div>
              <p className="karaoke-source-note">時間軸以內建影片的官方字幕／同步歌詞標記；換成其他版本或翻唱時，播到副歌第一句的瞬間按「🎯 對齊第一句」，或用上方「歌詞時間軸微調」逐格校正，校準值會自動記住。</p>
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

        <div className="karaoke-control-deck">
          {mode === 'rhythm' ? <>
            <div className="karaoke-rhythm-lane" aria-hidden="true">
              <span className="karaoke-lane-track" />
              <span className="karaoke-lane-dot" ref={beatDotRef} />
              <span className="karaoke-lane-ring" />
              <span className="karaoke-lane-caption">拍點</span>
            </div>
            <div className="karaoke-beat-dots">
              {Array.from({ length: currentLine?.beats ?? 4 }, (_, index) => <span
                key={index}
                className={index === Math.min((currentLine?.beats ?? 4) - 1, Math.floor(lineProgress * (currentLine?.beats ?? 4))) ? 'now' : ''}
              />)}
            </div>
            <button type="button" className="karaoke-tap-button" onClick={tapBeat} key={tapFlash}>
              🥁 點這裡打拍子（或按空白鍵）
            </button>
            <p className="karaoke-hint">光點滑進中央判定圈的瞬間按下拍子鍵；不用管音準，拍準就得分！</p>
          </> : <>
            <div className={`karaoke-mic ${micStatus === 'listening' ? 'listening' : ''}`}>
              <span className="karaoke-mic-icon">🎤</span>
              <div>
                <strong>{micStatus === 'listening' ? '正在聆聽你的日文…' : micStatus === 'denied' ? '麥克風未授權' : micStatus === 'unsupported' ? '此瀏覽器不支援語音辨識' : '準備中…'}</strong>
                <small>{transcript ? `辨識到：${transcript}` : '跟著原唱把目前高亮的日文唸出來，唸對的單字會變金色。'}</small>
              </div>
            </div>
            {micStatus === 'denied' && <p className="karaoke-hint">請允許麥克風權限，或改用 🥁 節奏打拍模式。</p>}
            {micStatus === 'unsupported' && <p className="karaoke-hint">此瀏覽器不支援語音辨識，已為你保留節奏模式。</p>}
          </>}
        </div>
        {notice && <p className="karaoke-notice">{notice}</p>}
        <p className="karaoke-hint karaoke-click-hint">💡 點擊任一句歌詞，YouTube 會立刻跳回該句開頭重播。</p>
      </div>}

      {screen === 'result' && result && <div className="karaoke-result">
        <p className="eyebrow">RESULT · 紅白歌合戰舞台</p>
        <div className="karaoke-result-score">{result.accuracy}<small>%</small></div>
        <p className="karaoke-result-label">{mode === 'voice' ? '發音單字命中率' : '節拍命中率'}</p>
        <h3 className="karaoke-result-title">{result.title}</h3>
        <p className="karaoke-result-coins">🪙 獲得 {result.coins} 金幣（已寫入 localStorage 存檔）</p>
        <div className="karaoke-result-stats">
          <span>🎵 過關句數 {Object.values(matchedWords).filter((words) => words.length > 0).length} / {song?.lines.length ?? 0}</span>
          <span>{mode === 'voice' ? '🔤 唸對單字' : '🥁 命中拍點'} {mode === 'voice' ? `${statsRef.current.wordsHit} / ${totalWords}` : `${statsRef.current.beatsHit} / ${totalBeats}`}</span>
          <span>🔥 最高 COMBO {maxCombo}</span>
        </div>
        <div className="karaoke-result-actions">
          <button type="button" className="karaoke-start" onClick={() => song && startSong(song, mode, videoSource === 'custom' ? videoId : undefined)}>🎤 再唱一次</button>
          <button type="button" onClick={() => { playUiClick(); setScreen('library'); setResult(null); }}>📚 回到歌單</button>
          <button type="button" onClick={() => { playUiClick(); onClose(); }}>🚪 離開舞台</button>
        </div>
      </div>}
    </div>
  </div>;
}
