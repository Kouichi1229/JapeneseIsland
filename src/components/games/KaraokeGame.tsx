'use client';

/**
 * 卡拉 OK 遊戲的流程控制器。
 *
 * 只負責播放狀態、判定流程與輸入事件；其餘職責拆到 `./karaoke/`：
 * - 純資料與純函式：`karaokeChart`（譜面、時間軸）、`karaokeVoice`（發音比對）
 * - 播放引擎：`useKaraokePlayer`（YouTube 播放器、內建導唱時鐘）
 * - 瀏覽器整合：`karaokePlayer`（API 載入、前奏緩衝常數）
 * - 畫面：`KaraokeSongSelect`、`KaraokeLyricsStage`、`KaraokeFallingBoard`、
 *   `KaraokeVoicePanel`、`KaraokeControls`、`KaraokeDesktopStage`、
 *   `KaraokeMobileStage`、`KaraokeResultPanel`
 *
 * 對外介面（props 與匯出位置）維持不變，`KaraokeIslandWalk` 不需修改。
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { GameIcon } from '../ui/GameIcons';
import { useMobileViewport } from '../../hooks/useMobileViewport';
import {
  karaokeSongs,
  parseYouTubeVideoId,
  type KaraokeEra,
  type KaraokeLevel,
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
import {
  playKaraokeNote,
  playKaraokeVictory,
  playLineCleared,
  playUiClick,
  playWordHit,
  playWordMiss,
} from '../../utils/soundEffects';
import { useBgm } from '../audio/BgmManager';
import {
  FALL_SECONDS,
  GREAT_WINDOW,
  MISS_GRACE,
  NOTE_CHARS,
  PERFECT_WINDOW,
  buildChart,
  clamp,
  resolveLineIndex,
} from './karaoke/karaokeChart';
import {
  FOLLOW_SECONDS,
  VOICE_BRAKE_MARGIN,
  VOICE_SEEK_MAX_ATTEMPTS,
  VOICE_SEEK_RETRY_MS,
  VOICE_SEEK_TOLERANCE,
  followSecondsFor,
  hiraganaSimilarity,
  normalizeHeard,
} from './karaoke/karaokeVoice';
import {
  buildGrammarHighlights,
  collectPassedGrammarIds,
  createKaraokeLineEvidence,
  isVoiceScorePassed,
  recordRhythmLineHit,
  recordVoiceLinePass,
  type KaraokeGrammarHighlight,
} from './karaoke/karaokeGrammar';
import { getGrammarById, getIslandName } from '../../data/grammarRegistry';
import { useProgress } from '../../hooks/useProgress';
import {
  LEAD_IN_SECONDS,
  getSpeechCtor,
  leadInFor,
} from './karaoke/karaokePlayer';
import { useKaraokePlayer } from './karaoke/useKaraokePlayer';
import { isMicBlocked, useKaraokeVoice } from './karaoke/useKaraokeVoice';
import type {
  FallingNote,
  HitGrade,
  KaraokeResult,
  MicStatus,
  NoteBurst,
  NoteResult,
  PlayMode,
  Screen,
  VoicePhase,
  VoiceSeekLock,
} from './karaoke/karaokeTypes';
import { KaraokeSongSelect } from './karaoke/KaraokeSongSelect';
import { KaraokeDesktopStage } from './karaoke/KaraokeDesktopStage';
import { KaraokeMobileStage } from './karaoke/KaraokeMobileStage';
import { KaraokeResultPanel } from './karaoke/KaraokeResultPanel';

export default function KaraokeGame({
  onClose,
  onEarnCoins,
}: {
  onClose: () => void;
  onEarnCoins: (amount: number) => void;
}) {
  const { setDucked } = useBgm();
  const { progress, markGrammar } = useProgress();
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
  const [speechSupported, setSpeechSupported] = useState(false);
  const [result, setResult] = useState<KaraokeResult | null>(null);
  const [grammarHighlights, setGrammarHighlights] = useState<KaraokeGrammarHighlight[]>([]);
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
  const isMobile = useMobileViewport();
  const [speechChecked, setSpeechChecked] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<'none' | 'sync'>('none');

  const activeLineRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const noteRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const comboRef = useRef(0);
  const matchedRef = useRef<Record<number, Set<number>>>({});
  const noteResultsRef = useRef<Record<string, NoteResult>>({});
  const chartRef = useRef<FallingNote[]>([]);
  const statsRef = useRef(createKaraokeLineEvidence());
  const completedGrammarRef = useRef<string[]>(progress.completedGrammarIds);
  const activeIndexRef = useRef(-1);
  const offsetRef = useRef(0);
  const finishedRef = useRef(false);
  const finishRef = useRef<() => void>(() => undefined);
  const evaluateRef = useRef<(text: string) => void>(() => undefined);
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
  }, []);

  useEffect(() => {
    songRef.current = song;
  }, [song]);

  useEffect(() => {
    completedGrammarRef.current = progress.completedGrammarIds;
  }, [progress.completedGrammarIds]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);

  const {
    playerStatus,
    playerState,
    videoFailed,
    setVideoFailed,
    fallback,
    setFallback,
    backingPaused,
    setBackingPaused,
    playerRef,
    playerHostRef,
    fallbackRef,
    backingRef,
    clockRef,
    lastTimeRef,
    hasPlayedRef,
    readTime,
    readLiveTime,
  } = useKaraokePlayer({
    screen,
    song,
    videoId,
    isMobile,
    songRef,
    modeRef,
    offsetRef,
    voiceLineIndexRef,
    voiceSeekRef,
    finishRef,
  });

  const handleVoiceTranscript = useCallback((text: string) => {
    setTranscript(text);
    evaluateRef.current(text);
  }, []);

  const {
    micStatus,
    micMessage,
    retry: retryMic,
  } = useKaraokeVoice({
    active: screen === 'play' && mode === 'voice' && Boolean(song),
    sessionKey: song?.id ?? '',
    onTranscript: handleVoiceTranscript,
  });

  const micStatusRef = useRef<MicStatus>('idle');
  useEffect(() => {
    micStatusRef.current = micStatus;
  }, [micStatus]);

  /** 示範結束但麥克風不可用：停在分流狀態，不再進跟讀倒數 */
  const blockVoiceForMic = useCallback(() => {
    voicePhaseRef.current = 'blocked';
    setVoicePhase('blocked');
    setTranscript('');
    if (fallbackRef.current) {
      setBackingPaused(true);
    } else {
      try { playerRef.current?.pauseVideo(); } catch { /* ignore */ }
    }
  }, [setBackingPaused]);

  /** 進入當前句的跟讀倒數；呼叫前須確認麥克風正在監聽 */
  const beginVoiceFollow = useCallback(() => {
    const line = songRef.current?.lines[voiceLineIndexRef.current];
    if (!line) return;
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
  }, [setBackingPaused]);

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    backingRef.current?.stop();
    setDucked(false);
  }, [setDucked]);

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
    const passedGrammarIds = collectPassedGrammarIds(song, chartRef.current, statsRef.current, modeRef.current);
    const highlights = buildGrammarHighlights(
      passedGrammarIds,
      completedGrammarRef.current,
      (id) => {
        const grammar = getGrammarById(id);
        return grammar
          ? { pattern: grammar.pattern, islandId: grammar.islandId, islandName: getIslandName(grammar.islandId) }
          : undefined;
      },
    );
    setGrammarHighlights(highlights);
    passedGrammarIds.forEach((id) => markGrammar(id));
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
  }, [markGrammar, onEarnCoins, song, totalWords]);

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
    if (!isVoiceScorePassed(score)) return;
    recordVoiceLinePass(statsRef.current, index);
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
          // 麥克風不可用時不進跟讀，改停在 preflight 分流畫面
          if (micStatusRef.current !== 'listening') blockVoiceForMic();
          else beginVoiceFollow();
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
  }, [beginVoiceFollow, blockVoiceForMic, readLiveTime, readTime, resetCombo, screen, song]);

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
      if (micStatusRef.current !== 'listening') blockVoiceForMic();
      else beginVoiceFollow();
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [beginVoiceFollow, blockVoiceForMic, mode, readLiveTime, screen, song]);

  // 練唱時淡出舞廳 BGM，避免與原曲重疊
  useEffect(() => {
    if (screen !== 'play') return;
    setDucked(true);
    return () => setDucked(false);
  }, [screen, setDucked]);


  // 在 preflight 按下重試且麥克風真的開始監聽：直接續玩當前句的跟讀
  useEffect(() => {
    if (mode !== 'voice' || voicePhase !== 'blocked' || micStatus !== 'listening') return;
    if (!song?.lines[voiceLineIndex]) return;
    beginVoiceFollow();
  }, [beginVoiceFollow, micStatus, mode, song, voiceLineIndex, voicePhase]);

  // 跟讀途中麥克風失效（例如權限被收回）：退回 preflight，避免顯示 0% 假失敗
  useEffect(() => {
    if (mode !== 'voice' || voicePhase !== 'follow' || !isMicBlocked(micStatus)) return;
    blockVoiceForMic();
  }, [blockVoiceForMic, micStatus, mode, voicePhase]);

  const retryVoiceMic = useCallback(() => {
    playUiClick();
    retryMic();
    pushNotice('正在重新啟動麥克風，請在瀏覽器允許麥克風權限…', 2800);
  }, [pushNotice, retryMic]);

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
    setGrammarHighlights([]);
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
    statsRef.current = createKaraokeLineEvidence();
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
    statsRef.current = createKaraokeLineEvidence();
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
    statsRef.current = createKaraokeLineEvidence();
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
      // 空打不懲罰：只讓軌道閃一下，不判 MISS、不斷 combo、不播失誤音效
      setLanePulse({ lane, id: noteId.current++ });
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
    recordRhythmLineHit(statsRef.current, hit.lineIndex);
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
    if (line) {
      // 整句全中以「實際生成的卡」為準：被 MIN_NOTE_GAP 丟棄的卡不列入分母
      const lineNotes = chartRef.current.filter((note) => note.lineIndex === hit.lineIndex);
      const lineHits = lineNotes.filter((note) => noteResultsRef.current[note.id] === 'hit').length;
      if (lineNotes.length > 0 && lineHits >= lineNotes.length) {
        playLineCleared();
        pushNotice(`整句全數擊中！「${line.jp.replace(/\([^)]*\)/g, '')}」發光獎勵`, 2000);
      }
    }
  }, [bumpCombo, pushNotice, readLiveTime, screen, song, spawnBursts]);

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

  /** 首次點擊：把播放請求包在使用者手勢裡，繞過瀏覽器的自動播放限制 */
  const requestPlay = useCallback(() => {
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
  /** 自動播放被擋住時（手機與桌機皆然），提示玩家親手點播放 */
  const needsPlayTap = !fallback && playerStatus === 'ready' && playerState !== 1 && !hasPlayedRef.current;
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
    <div className={`karaoke-game-inner ${screen === 'play' && isMobile ? 'is-mobile-play' : ''} ${screen === 'play' && !isMobile ? 'is-desktop-play' : ''}`}>
      {!(screen === 'play' && isMobile) && <header className="karaoke-header">
        <div>
          <p className="eyebrow">KARAOKE ISLAND · 紅白歌合戰主舞台</p>
          <h2 className="inline-flex items-center gap-2"><GameIcon name="mic" size={20} />MARUMARU 和風卡拉 OK</h2>
        </div>
        <button type="button" className="karaoke-close" onClick={() => { playUiClick(); onClose(); }} aria-label="關閉卡拉 OK">×</button>
      </header>}

      {screen === 'library' && <KaraokeSongSelect
        notice={notice}
        mode={mode}
        onSwitchMode={switchMode}
        speechSupported={speechSupported}
        eraFilter={eraFilter}
        onEraFilter={setEraFilter}
        levelFilter={levelFilter}
        onLevelFilter={setLevelFilter}
        showFurigana={showFurigana}
        onToggleFurigana={() => setShowFurigana((value) => !value)}
        filteredSongs={filteredSongs}
        records={records}
        onStartSong={startSong}
        libraryBaseId={libraryBaseId}
        onLibraryBaseId={setLibraryBaseId}
        libraryUrl={libraryUrl}
        onLibraryUrl={setLibraryUrl}
        libraryError={libraryError}
        onStartCustom={startLibraryCustomSong}
      />}

      {screen === 'play' && song && isMobile && <KaraokeMobileStage
        song={song}
        mode={mode}
        speechSupported={speechSupported}
        playerHostRef={playerHostRef}
        playerStatus={playerStatus}
        videoFailed={videoFailed}
        needsPlayTap={needsPlayTap}
        playing={playing}
        statusText={statusText}
        liveAccuracy={liveAccuracy}
        combo={combo}
        activeIndex={activeIndex}
        lineProgress={lineProgress}
        focusLine={focusLine}
        nextFocusLine={nextFocusLine}
        chart={chart}
        noteResults={noteResults}
        stageRef={stageRef}
        noteRefs={noteRefs}
        hitGrade={hitGrade}
        lanePulse={lanePulse}
        micStatus={micStatus}
        micMessage={micMessage}
        voicePhase={voicePhase}
        transcript={transcript}
        voiceLine={voiceLine}
        followRemain={followRemain}
        followTotal={followTotal}
        voiceScore={voiceScore}
        showFurigana={showFurigana}
        fallback={fallback}
        offset={offset}
        mobilePanel={mobilePanel}
        notice={notice}
        onStop={stopSong}
        onToggleSync={() => { playUiClick(); setMobilePanel((value) => value === 'sync' ? 'none' : 'sync'); }}
        onSwitchMode={switchMode}
        onClose={() => { playUiClick(); onClose(); }}
        onToggleFurigana={() => setShowFurigana((value) => !value)}
        onToggleFallback={toggleFallback}
        onSeekToLine={seekToLine}
        onNudgeOffset={nudgeOffset}
        onApplyOffset={applyOffset}
        onRequestMobilePlay={requestPlay}
        onTogglePlayback={togglePlayback}
        onHitLane={hitLane}
        onSkipVoice={skipVoiceLine}
        onRetryMic={retryVoiceMic}
      />}

      {screen === 'play' && song && !isMobile && <KaraokeDesktopStage
        song={song}
        mode={mode}
        speechSupported={speechSupported}
        playerHostRef={playerHostRef}
        playerStatus={playerStatus}
        videoFailed={videoFailed}
        videoSource={videoSource}
        videoId={videoId}
        needsPlayTap={needsPlayTap}
        statusText={statusText}
        playing={playing}
        currentTime={currentTime}
        offset={offset}
        activeIndex={activeIndex}
        lineProgress={lineProgress}
        segmentProgress={segmentProgress}
        combo={combo}
        matchedWords={matchedWords}
        expanded={expanded}
        bursts={bursts}
        activeLineRef={activeLineRef}
        chart={chart}
        noteResults={noteResults}
        stageRef={stageRef}
        noteRefs={noteRefs}
        hitGrade={hitGrade}
        lanePulse={lanePulse}
        singingLine={singingLine}
        micStatus={micStatus}
        micMessage={micMessage}
        voicePhase={voicePhase}
        transcript={transcript}
        voiceLine={voiceLine}
        followRemain={followRemain}
        followTotal={followTotal}
        voiceScore={voiceScore}
        showFurigana={showFurigana}
        sourcePanelOpen={sourcePanelOpen}
        customInput={customInput}
        customError={customError}
        fallback={fallback}
        notice={notice}
        onSwitchMode={switchMode}
        onTogglePlayback={togglePlayback}
        onToggleFurigana={() => setShowFurigana((value) => !value)}
        onStop={stopSong}
        onNudgeOffset={nudgeOffset}
        onApplyOffset={applyOffset}
        onToggleSourcePanel={setSourcePanelOpen}
        onApplyCustomVideo={applyCustomVideo}
        onCustomInput={setCustomInput}
        onRequestPlay={requestPlay}
        onSeekToLine={seekToLine}
        onAlignToFirstLine={alignToFirstLine}
        onToggleFallback={toggleFallback}
        onToggleCapsule={(key) => setExpanded((value) => value === key ? null : key)}
        onHitLane={hitLane}
        onSkipVoice={skipVoiceLine}
        onRetryMic={retryVoiceMic}
      />}

      {screen === 'result' && result && <KaraokeResultPanel
        result={result}
        mode={mode}
        passedLines={Object.values(matchedWords).filter((words) => words.length > 0).length}
        totalLines={song?.lines.length ?? 0}
        wordsHit={statsRef.current.wordsHit}
        totalWords={totalWords}
        maxCombo={maxCombo}
        litGrammars={grammarHighlights}
        onReplay={() => song && startSong(song, mode, videoSource === 'custom' ? videoId : undefined)}
        onBackToLibrary={() => { playUiClick(); setScreen('library'); setResult(null); setGrammarHighlights([]); }}
        onClose={() => { playUiClick(); onClose(); }}
      />}
    </div>
  </div>;
}
