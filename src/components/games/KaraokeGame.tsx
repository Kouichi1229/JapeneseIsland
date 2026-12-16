'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  KARAOKE_ERAS,
  KARAOKE_LEVELS,
  karaokeSongs,
  parseFurigana,
  toHiragana,
  type KaraokeEra,
  type KaraokeLevel,
  type KaraokeSong,
} from '../../data/karaokeSongs';
import {
  karaokeCoins,
  karaokeTitle,
  readKaraokeRecords,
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

function getSpeechCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const scope = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

type NoteBurst = { id: number; line: number; word: number; char: string };

const NOTE_CHARS = ['♪', '♫', '♬', '🎵'];

function LyricsLine({
  song,
  index,
  active,
  progress,
  showFurigana,
  matched,
  sung,
  expanded,
  onToggleCapsule,
  bursts,
}: {
  song: KaraokeSong;
  index: number;
  active: boolean;
  progress: number;
  showFurigana: boolean;
  matched: number[];
  sung: boolean;
  expanded: string | null;
  onToggleCapsule: (key: string) => void;
  bursts: NoteBurst[];
}) {
  const line = song.lines[index];
  const segments = parseFurigana(line.jp);
  return <article className={`karaoke-line ${active ? 'active' : ''} ${sung ? 'sung' : ''}`}>
    <div
      className="karaoke-line-text"
      style={{ '--karaoke-fill': `${Math.round((active ? progress : sung ? 1 : 0) * 100)}%` } as CSSProperties}
    >
      {segments.map((segment, segmentIndex) => segment.ruby && showFurigana
        ? <ruby key={segmentIndex}>{segment.text}<rt>{segment.ruby}</rt></ruby>
        : <span key={segmentIndex}>{segment.text}</span>)}
    </div>
    <p className="karaoke-line-zh">{line.zh}</p>
    <div className="karaoke-word-row">
      {line.words.map((word, wordIndex) => <span
        key={`${word.jp}-${wordIndex}`}
        className={`karaoke-word ${matched.includes(wordIndex) ? 'is-gold' : ''}`}
      >
        {matched.includes(wordIndex) ? '✨ ' : ''}{word.jp}<small>{word.kana}</small>
      </span>)}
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
            <b>{capsule.term}</b><small>{capsule.reading}</small>
          </button>
          {expanded === key && <p>{capsule.explanation}</p>}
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
  const [mode, setMode] = useState<PlayMode>('rhythm');
  const [showFurigana, setShowFurigana] = useState(true);
  const [lineIndex, setLineIndex] = useState(0);
  const [lineProgress, setLineProgress] = useState(0);
  const [sungLines, setSungLines] = useState<number[]>([]);
  const [matchedWords, setMatchedWords] = useState<Record<number, number[]>>({});
  const [combo, setCombo] = useState(0);
  const [notice, setNotice] = useState('');
  const [bursts, setBursts] = useState<NoteBurst[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [micStatus, setMicStatus] = useState<'idle' | 'listening' | 'denied' | 'unsupported'>('idle');
  const [speechSupported, setSpeechSupported] = useState(false);
  const [result, setResult] = useState<{ accuracy: number; title: string; coins: number; songId: string } | null>(null);
  const [records, setRecords] = useState<KaraokeRecordMap>({});
  const [tapFlash, setTapFlash] = useState(0);
  const [hitFeedback, setHitFeedback] = useState<{ id: number; grade: 'PERFECT' | 'GOOD'; points: number } | null>(null);

  const lineRef = useRef(0);
  const progressRef = useRef(0);
  const heardRef = useRef('');
  const matchedRef = useRef<Record<number, Set<number>>>({});
  const sungRef = useRef<Set<number>>(new Set());
  const beatHitsRef = useRef<Set<string>>(new Set());
  const statsRef = useRef({ wordsHit: 0, beatsHit: 0, perfect: 0, good: 0 });
  const lyricsRef = useRef<HTMLDivElement | null>(null);
  const activeLyricRef = useRef<HTMLDivElement | null>(null);
  const feedbackId = useRef(1);
  const finishedRef = useRef(false);
  const finishRef = useRef<() => void>(() => undefined);
  const evaluateRef = useRef<(text: string) => void>(() => undefined);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const backingRef = useRef<KaraokeBacking | null>(null);
  const noteId = useRef(1);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechCtor()));
    setRecords(readKaraokeRecords());
    if (!getSpeechCtor()) setMode('rhythm');
  }, []);

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    try { recognitionRef.current?.stop(); } catch { /* ignore */ }
    backingRef.current?.stop();
    setDucked(false);
  }, [setDucked]);

  // 目前演唱句切換時，自動把該句平滑捲動到歌詞視窗正中央
  useEffect(() => {
    if (screen !== 'play') return;
    const node = activeLyricRef.current;
    if (!node) return;
    const timer = window.setTimeout(() => {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 40);
    return () => window.clearTimeout(timer);
  }, [lineIndex, screen]);

  const pushNotice = useCallback((message: string, duration = 2600) => {
    setNotice(message);
    const timer = window.setTimeout(() => setNotice(''), duration);
    timers.current.push(timer);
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
    const accuracy = mode === 'voice'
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
    playKaraokeVictory();
  }, [mode, onEarnCoins, song, totalBeats, totalWords]);

  useEffect(() => {
    finishRef.current = finishSong;
  }, [finishSong]);

  const evaluateTranscript = useCallback((raw: string) => {
    if (!song) return;
    const heard = toHiragana(raw);
    const heardRaw = raw.replace(/[。、！？!?,.・\s「」『』]/g, '');
    if (!heard && !heardRaw) return;
    const index = lineRef.current;
    const line = song.lines[index];
    if (!line) return;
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
    setCombo((value) => value + 1);
    spawnBursts(index, nextList.length - 1, 2);
    if (nextList.length >= Math.ceil(line.words.length / 2) && !sungRef.current.has(index)) {
      sungRef.current.add(index);
      setSungLines([...sungRef.current]);
      pushNotice('✨ 唸得漂亮！這句發音過關！', 2200);
    }
  }, [pushNotice, song, spawnBursts]);

  useEffect(() => {
    evaluateRef.current = evaluateTranscript;
  }, [evaluateTranscript]);

  // 歌詞自動推進：卡拉 OK 漸層填色與換句
  useEffect(() => {
    if (screen !== 'play' || !song) return;
    lineRef.current = 0;
    progressRef.current = 0;
    setLineIndex(0);
    setLineProgress(0);
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(0.14, (now - last) / 1000);
      last = now;
      const index = lineRef.current;
      const line = song.lines[index];
      if (!line) return;
      const pace = mode === 'voice' ? 1.75 : 1;
      const duration = line.beats * (60 / song.tempo) * pace;
      progressRef.current += delta / duration;
      if (progressRef.current >= 1) {
        progressRef.current = 0;
        const hits = [...beatHitsRef.current].filter((key) => key.startsWith(`${index}:`)).length;
        if (mode === 'rhythm' && hits >= Math.ceil(line.beats / 2)) {
          sungRef.current.add(index);
          setSungLines([...sungRef.current]);
        }
        heardRef.current = '';
        if (index + 1 >= song.lines.length) {
          finishRef.current();
          return;
        }
        lineRef.current = index + 1;
        setLineIndex(index + 1);
        setNotice('');
      }
      setLineProgress((previous) => (Math.abs(previous - progressRef.current) > 0.006 ? progressRef.current : previous));
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [mode, screen, song]);

  // 練唱時淡出舞廳 BGM，讓位給合成伴奏
  useEffect(() => {
    if (screen !== 'play' || !song) return;
    setDucked(true);
    backingRef.current = startKaraokeBacking(song.style, song.tempo);
    return () => {
      backingRef.current?.stop();
      backingRef.current = null;
      setDucked(false);
    };
  }, [screen, song, setDucked]);

  // 模式 A：瀏覽器原生語音辨識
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
      for (let index = 0; index < event.results.length; index += 1) {
        text += event.results[index][0]?.transcript ?? '';
      }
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

  const startSong = useCallback((nextSong: KaraokeSong, nextMode: PlayMode) => {
    playUiClick();
    setSong(nextSong);
    setMode(nextMode);
    setScreen('play');
    setResult(null);
    setSungLines([]);
    setMatchedWords({});
    setCombo(0);
    setNotice('');
    setBursts([]);
    setExpanded(null);
    setTranscript('');
    setHitFeedback(null);
    if (lyricsRef.current) lyricsRef.current.scrollTop = 0;
    matchedRef.current = {};
    sungRef.current = new Set();
    beatHitsRef.current = new Set();
    statsRef.current = { wordsHit: 0, beatsHit: 0, perfect: 0, good: 0 };
    lineRef.current = 0;
    progressRef.current = 0;
    finishedRef.current = false;
  }, []);

  const tapBeat = useCallback(() => {
    if (screen !== 'play' || !song || mode !== 'rhythm') return;
    const index = lineRef.current;
    const line = song.lines[index];
    if (!line) return;
    const phase = progressRef.current * line.beats;
    const nearest = Math.round(phase);
    const distance = Math.abs(phase - nearest);
    const key = `${index}:${nearest}`;
    if (distance <= 0.46 && !beatHitsRef.current.has(key)) {
      beatHitsRef.current.add(key);
      statsRef.current.beatsHit += 1;
      const perfect = distance <= 0.2;
      if (perfect) statsRef.current.perfect += 1;
      else statsRef.current.good += 1;
      const feedback = { id: feedbackId.current++, grade: perfect ? 'PERFECT' as const : 'GOOD' as const, points: perfect ? 100 : 60 };
      setHitFeedback(feedback);
      timers.current.push(window.setTimeout(() => {
        setHitFeedback((current) => (current && current.id === feedback.id ? null : current));
      }, 900));
      setTapFlash((value) => value + 1);
      setCombo((value) => value + 1);
      playBeatHit(combo + 1);
      if (perfect) playKaraokeNote(5);
      const wordIndex = ((nearest % line.words.length) + line.words.length) % line.words.length;
      const current = matchedRef.current[index] ?? new Set<number>();
      current.add(wordIndex);
      matchedRef.current[index] = current;
      setMatchedWords((previous) => ({ ...previous, [index]: [...current] }));
      spawnBursts(index, wordIndex, 1);
    } else {
      setCombo(0);
      pushNotice('🥁 差一點點！跟著歌詞的字拍下去～', 1500);
    }
  }, [combo, mode, pushNotice, screen, song, spawnBursts]);

  useEffect(() => {
    if (screen !== 'play') return;
    const onKeyDown = (event: KeyboardEvent) => {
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
    setSungLines([]);
    setMatchedWords({});
    setCombo(0);
    setBursts([]);
    setNotice('');
    setHitFeedback(null);
    finishedRef.current = false;
  }, []);

  const filteredSongs = karaokeSongs.filter((entry) => (
    (eraFilter === 'all' || entry.era === eraFilter)
    && (levelFilter === 'all' || entry.level === levelFilter)
  ));

  const currentLine = song?.lines[lineIndex] ?? null;
  const rawBeat = currentLine ? lineProgress * currentLine.beats : 0;
  const beatFraction = rawBeat - Math.floor(rawBeat);
  const beatCount = currentLine ? Math.min(currentLine.beats, Math.floor(rawBeat) + 1) : 0;
  const inHitZone = Boolean(currentLine) && beatFraction >= 0.6;
  const perfectZone = Boolean(currentLine) && beatFraction >= 0.8;

  return <div className="karaoke-game" role="dialog" aria-modal="true" aria-label="音痴救星・和風卡拉 OK">
    <div className="karaoke-game-inner">
      <header className="karaoke-header">
        <div>
          <p className="eyebrow">KARAOKE ISLAND · 紅白歌合戰主舞台</p>
          <h2>🎤 音痴救星・和風卡拉 OK</h2>
        </div>
        <button type="button" className="karaoke-close" onClick={() => { playUiClick(); onClose(); }} aria-label="關閉卡拉 OK">×</button>
      </header>

      {screen === 'library' && <div className="karaoke-library">
        <div className="karaoke-guide" aria-label="卡拉 OK 玩法說明">
          <article className="karaoke-guide-card mic">
            <span className="karaoke-guide-icon">🎤</span>
            <div>
              <h3>麥克風朗讀模式</h3>
              <ul>
                <li>跟著<strong>黃色高亮歌詞</strong>，用平常說話的語氣把日文唸出來。</li>
                <li><strong>完全不看音準</strong>，系統只比對發音字詞，唸對整句自動加分。</li>
                <li>唸對的假名會變金色並冒出 ♪ 音符。</li>
              </ul>
            </div>
          </article>
          <article className="karaoke-guide-card rhythm">
            <span className="karaoke-guide-icon">🥁</span>
            <div>
              <h3>靜音節奏模式</h3>
              <ul>
                <li>不方便開口時使用，不需要麥克風。</li>
                <li>看下方<strong>節拍準心</strong>：光點滑進 <strong>HIT!</strong> 圈、亮起綠／金色時，按下「拍子鍵」或<strong>空白鍵</strong>。</li>
                <li>PERFECT +100、GOOD +60，連續命中累積 COMBO。</li>
              </ul>
            </div>
          </article>
        </div>
        <div className="karaoke-mode-row">
          <button
            type="button"
            className={`karaoke-mode-btn ${mode === 'voice' ? 'active' : ''}`}
            onClick={() => setMode('voice')}
            disabled={!speechSupported}
          >
            <b>🎤 模式 A：麥克風朗讀評分</b>
            <span>{speechSupported ? '用正常說話的語氣唸出歌詞，唸對的假名單字會變金色。' : '此裝置／瀏覽器不支援語音辨識，請使用模式 B。'}</span>
          </button>
          <button
            type="button"
            className={`karaoke-mode-btn ${mode === 'rhythm' ? 'active' : ''}`}
            onClick={() => setMode('rhythm')}
          >
            <b>🥁 模式 B：靜音節奏拍詞</b>
            <span>無麥克風也能玩：歌詞跑到拍點時點擊畫面或按空白鍵打拍子。</span>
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
                <span className={`karaoke-song-level level-${entry.level.toLowerCase()}`}>{entry.level}</span>
                {best && <span className="karaoke-song-best">🏆 {best.accuracy}%</span>}
              </div>
              <h3>{entry.title}<small>{entry.titleKana}</small></h3>
              <p className="karaoke-song-style">{entry.styleLabel} · {entry.tempo} BPM · {entry.era}</p>
              <p className="karaoke-song-desc">{entry.description}</p>
              <div className="karaoke-song-actions">
                <button type="button" className="karaoke-start" onClick={() => startSong(entry, mode)}>
                  {mode === 'voice' ? '🎤 開始朗讀練唱' : '🥁 開始節奏練唱'}
                </button>
                <a
                  className="karaoke-youtube"
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(entry.youtubeQuery)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                >🔍 前往 YouTube 聆聽原曲</a>
              </div>
            </article>;
          })}
          {!filteredSongs.length && <p className="karaoke-empty">這個條件組合還沒有練習曲，換個年代或級別看看吧！</p>}
        </div>
        <p className="karaoke-copyright">※ 曲庫為本平台原創練習段落，僅以年代風格致敬；YouTube 連結導向年代風格搜尋，不重製任何既有歌詞。</p>
      </div>}

      {screen === 'play' && song && currentLine && <div className="karaoke-stage">
        <div className="karaoke-now-playing">
          <div>
            <strong>{song.title}</strong>
            <span>{song.styleLabel} · {song.level} · {mode === 'voice' ? '🎤 麥克風朗讀' : '🥁 靜音節奏'}</span>
          </div>
          <div className="karaoke-now-actions">
            <button type="button" onClick={() => setShowFurigana((value) => !value)}>{showFurigana ? '🔤 隱藏假名' : '🔤 顯示假名'}</button>
            <button type="button" onClick={stopSong}>⏹ 停止練唱</button>
          </div>
        </div>

        <div className="karaoke-progress">
          <div className="karaoke-progress-track">
            <i style={{ width: `${Math.round(((lineIndex + lineProgress) / song.lines.length) * 100)}%` }} />
          </div>
          <span>第 {lineIndex + 1} / {song.lines.length} 句 · COMBO {combo}</span>
        </div>
        <p className="karaoke-mode-reminder">{mode === 'rhythm'
          ? '🥁 等光點滑進 HIT! 圈再按空白鍵／點擊畫面'
          : '🎤 跟著黃色高亮歌詞，用平常說話的語氣唸出日文即可'}</p>

        <div className="karaoke-lyrics" ref={lyricsRef} onClick={tapBeat}>
          {song.lines.map((entry, index) => <div
            key={`${song.id}-${index}`}
            ref={index === lineIndex ? activeLyricRef : undefined}
            className="karaoke-line-wrap"
          >
            <LyricsLine
              song={song}
              index={index}
              active={index === lineIndex}
              progress={lineProgress}
              showFurigana={showFurigana}
              matched={matchedWords[index] ?? []}
              sung={sungLines.includes(index)}
              expanded={expanded}
              onToggleCapsule={(key) => setExpanded((value) => value === key ? null : key)}
              bursts={bursts}
            />
          </div>)}
        </div>

        <div className="karaoke-control-deck">
          {mode === 'rhythm' ? <>
            <div className={`karaoke-timing-bar ${inHitZone ? 'is-hot' : ''} ${perfectZone ? 'is-perfect' : ''}`}>
              <div className="karaoke-timing-track">
                <span className="karaoke-timing-marker" style={{ left: `${beatFraction * 100}%` }} />
                <span className="karaoke-timing-ring">HIT!</span>
              </div>
              <div className="karaoke-timing-meta">
                <span>BEAT {beatCount} / {currentLine.beats}</span>
                <span className={inHitZone ? 'now' : ''}>{perfectZone ? '✨ 就是現在！PERFECT 區' : inHitZone ? '✨ 就是現在！按空白鍵或點擊' : '等光點滑進 HIT! 圈再按'}</span>
              </div>
              {hitFeedback && <p key={hitFeedback.id} className={`karaoke-hit-feedback ${hitFeedback.grade.toLowerCase()}`}>
                {hitFeedback.grade}! +{hitFeedback.points}
              </p>}
            </div>
            <button type="button" className="karaoke-tap-button" onClick={tapBeat} key={tapFlash}>
              🥁 點這裡打拍子（或按空白鍵）
            </button>
            <p className="karaoke-hint">光點滑進 HIT! 圈、亮起綠／金色時按下拍子鍵，PERFECT +100、GOOD +60。</p>
          </> : <>
            <div className={`karaoke-mic ${micStatus === 'listening' ? 'listening' : ''}`}>
              <span className="karaoke-mic-icon">🎤</span>
              <div>
                <strong>{micStatus === 'listening' ? '正在聆聽你的日文…' : micStatus === 'denied' ? '麥克風未授權' : micStatus === 'unsupported' ? '此瀏覽器不支援語音辨識' : '準備中…'}</strong>
                <small>{transcript ? `辨識到：${transcript}` : '請用正常說話的語氣，跟著字幕把日文唸出來。'}</small>
              </div>
            </div>
            {micStatus === 'denied' && <p className="karaoke-hint">請允許麥克風權限，或改用 🥁 靜音節奏模式。</p>}
          </>}
        </div>
        {notice && <p className="karaoke-notice">{notice}</p>}
      </div>}

      {screen === 'result' && result && <div className="karaoke-result">
        <p className="eyebrow">RESULT · 紅白歌合戰舞台</p>
        <div className="karaoke-result-score">{result.accuracy}<small>%</small></div>
        <p className="karaoke-result-label">發音準確度</p>
        <h3 className="karaoke-result-title">{result.title}</h3>
        <p className="karaoke-result-coins">🪙 獲得 {result.coins} 金幣（已寫入 localStorage 存檔）</p>
        <div className="karaoke-result-stats">
          <span>🎵 過關句數 {sungLines.length} / {song?.lines.length ?? 0}</span>
          <span>{mode === 'voice' ? '🔤 唸對單字' : '🥁 命中拍點'} {mode === 'voice' ? `${statsRef.current.wordsHit} / ${totalWords}` : `${statsRef.current.beatsHit} / ${totalBeats}`}</span>
          {mode === 'rhythm' && <span>✨ PERFECT {statsRef.current.perfect} · 👍 GOOD {statsRef.current.good}</span>}
          <span>🔥 最高 COMBO {combo}</span>
        </div>
        <div className="karaoke-result-actions">
          <button type="button" className="karaoke-start" onClick={() => song && startSong(song, mode)}>🎤 再唱一次</button>
          <button type="button" onClick={() => { playUiClick(); setScreen('library'); setResult(null); }}>📚 回到歌單</button>
          <button type="button" onClick={() => { playUiClick(); onClose(); }}>🚪 離開舞台</button>
        </div>
      </div>}
    </div>
  </div>;
}
