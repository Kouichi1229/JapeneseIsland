'use client';

/**
 * 卡拉 OK 譜面校準工具（/karaoke-calibrate）。
 *
 * 重用 useKaraokePlayer 的播放時鐘，讓站長邊聽邊標記每個單字的開口秒數與句首微調，
 * 最後匯出可直接套進 karaokeSongs.ts 的 JSON。此頁不加入站內導覽。
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { karaokeSongs, type KaraokeSong } from '../../../data/karaokeSongs';
import { useMobileViewport } from '../../../hooks/useMobileViewport';
import { useI18n } from '../../../i18n';
import { resolveLineIndex } from './karaokeChart';
import { useKaraokePlayer } from './useKaraokePlayer';
import type { PlayMode, Screen, VoiceSeekLock } from './karaokeTypes';
import {
  buildCalibrationExport,
  initialMarks,
  nextUnmarkedTarget,
  wordKey,
  type CalibrationMarks,
  type CalibrationStartDeltas,
} from './CalibrateData';
import { CalibrateLineList } from './CalibrateLineList';
import { CalibrateExport } from './CalibrateExport';

type RatePlayer = { setPlaybackRate?: (rate: number) => void };
const RATES = [1, 0.75] as const;

export default function CalibratePanel() {
  const { t } = useI18n();
  const [selectedId, setSelectedId] = useState(karaokeSongs[0]?.id ?? '');
  const [currentTime, setCurrentTime] = useState(0);
  const [marks, setMarks] = useState<CalibrationMarks>({});
  const [startDeltas, setStartDeltas] = useState<CalibrationStartDeltas>({});
  const [history, setHistory] = useState<string[]>([]);
  const [rate, setRate] = useState<number>(1);
  const [rateSupported, setRateSupported] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const isMobile = useMobileViewport();

  const song = useMemo(() => karaokeSongs.find((item) => item.id === selectedId) ?? null, [selectedId]);

  const songRef = useRef<KaraokeSong | null>(song);
  const modeRef = useRef<PlayMode>('rhythm');
  const offsetRef = useRef(0);
  const voiceLineIndexRef = useRef(0);
  const voiceSeekRef = useRef<VoiceSeekLock | null>(null);
  const finishRef = useRef<() => void>(() => undefined);
  const marksRef = useRef<CalibrationMarks>({});
  const historyRef = useRef<string[]>([]);
  const lineIndexRef = useRef(-1);

  useEffect(() => {
    songRef.current = song;
  }, [song]);

  const {
    playerStatus,
    playerState,
    fallback,
    playerRef,
    playerHostRef,
    readTime,
  } = useKaraokePlayer({
    screen: 'play' as Screen,
    song,
    videoId: song?.videoId ?? '',
    isMobile,
    songRef,
    modeRef,
    offsetRef,
    voiceLineIndexRef,
    voiceSeekRef,
    finishRef,
  });

  useEffect(() => {
    const initial = initialMarks(song);
    marksRef.current = initial;
    historyRef.current = [];
    setMarks(initial);
    setHistory([]);
    setStartDeltas({});
    setNotice('');
  }, [song]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setCurrentTime(readTime());
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [readTime]);

  const currentLineIndex = useMemo(
    () => (song ? resolveLineIndex(song.lines, currentTime) : -1),
    [song, currentTime],
  );

  useEffect(() => {
    lineIndexRef.current = currentLineIndex;
  }, [currentLineIndex]);

  useEffect(() => {
    if (playerStatus !== 'ready') return;
    const player = playerRef.current as unknown as RatePlayer | null;
    setRateSupported(typeof player?.setPlaybackRate === 'function');
  }, [playerStatus, playerRef]);

  useEffect(() => {
    const player = playerRef.current as unknown as RatePlayer | null;
    try {
      player?.setPlaybackRate?.(rate);
    } catch {
      /* 播放器不支援變速時維持原速 */
    }
  }, [rate, playerStatus, playerRef]);

  const markAt = useCallback((lineIndex: number, wordIndex: number) => {
    if (!song) return;
    const word = song.lines[lineIndex]?.words[wordIndex];
    if (!word) return;
    const time = Number(readTime().toFixed(3));
    const key = wordKey(lineIndex, wordIndex);
    const next = { ...marksRef.current, [key]: time };
    marksRef.current = next;
    setMarks(next);
    historyRef.current = [...historyRef.current, key];
    setHistory(historyRef.current);
    setNotice(t('已標記「{jp}」{time} 秒').replace('{jp}', word.jp).replace('{time}', time.toFixed(3)));
  }, [song, readTime]);

  const markNext = useCallback(() => {
    if (!song) return;
    const target = nextUnmarkedTarget(song, marksRef.current, lineIndexRef.current);
    if (!target) {
      setNotice('這首歌的單字都標記完了；可點 chip 用目前播放時間重新標記。');
      return;
    }
    markAt(target.lineIndex, target.wordIndex);
  }, [song, markAt]);

  const undo = useCallback(() => {
    const key = historyRef.current[historyRef.current.length - 1];
    if (!key) return;
    historyRef.current = historyRef.current.slice(0, -1);
    setHistory(historyRef.current);
    const next = { ...marksRef.current };
    delete next[key];
    marksRef.current = next;
    setMarks(next);
    setNotice('已復原上一個標記');
  }, []);

  const adjustStart = useCallback((lineIndex: number, delta: number) => {
    setStartDeltas((previous) => {
      const value = Math.round(((previous[lineIndex] ?? 0) + delta) * 1000) / 1000;
      return { ...previous, [lineIndex]: value };
    });
  }, []);

  const seekLine = useCallback((lineIndex: number) => {
    if (!song) return;
    const start = song.lines[lineIndex]?.startTime ?? 0;
    try {
      playerRef.current?.seekTo(Math.max(0, start + (startDeltas[lineIndex] ?? 0)), true);
      playerRef.current?.playVideo();
    } catch {
      /* 播放器尚未就緒 */
    }
  }, [song, startDeltas, playerRef]);

  const togglePlay = useCallback(() => {
    try {
      if (playerState === 1) playerRef.current?.pauseVideo();
      else playerRef.current?.playVideo();
    } catch {
      /* 播放器尚未就緒 */
    }
  }, [playerState, playerRef]);

  const changeRate = useCallback((next: number) => {
    setRate(next);
    const player = playerRef.current as unknown as RatePlayer | null;
    try {
      player?.setPlaybackRate?.(next);
    } catch {
      setRateSupported(false);
    }
  }, [playerRef]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.code === 'Space') {
        event.preventDefault();
        markNext();
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        undo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [markNext, undo]);

  const exportData = useMemo(
    () => buildCalibrationExport(song, marks, startDeltas),
    [song, marks, startDeltas],
  );
  const exportText = useMemo(() => (exportData ? JSON.stringify(exportData, null, 2) : ''), [exportData]);
  const totalCount = song ? song.lines.reduce((sum, line) => sum + line.words.length, 0) : 0;
  const markedCount = Object.keys(marks).length;

  const download = useCallback(() => {
    if (!exportData) return;
    const blob = new Blob([exportText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `karaoke-calibration-${exportData.songId}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [exportData, exportText]);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      setNotice('已複製校準 JSON');
    } catch {
      setNotice('瀏覽器阻擋剪貼簿，請手動選取下方 JSON 複製。');
    }
  }, [exportText]);

  const currentLine = song && currentLineIndex >= 0 ? song.lines[currentLineIndex] : null;
  const statusLabel = playerStatus === 'loading'
    ? '載入播放器…'
    : playerStatus === 'error' || fallback
      ? '影片無法播放，請確認網路或換一首歌'
      : playerState === 1 ? '播放中' : '已暫停／緩衝';

  return (
    <main className="calibrate-shell">
      <header className="calibrate-header">
        <div>
          <p className="calibrate-eyebrow">KARAOKE CHART CALIBRATION</p>
          <h1>卡拉 OK 譜面校準工具</h1>
          <p className="calibrate-sub">邊聽原曲邊標記每個單字的開口秒數；空白鍵標記下一個未校準單字，Ctrl/Cmd+Z 復原。</p>
        </div>
        <Link href="/" className="calibrate-back">← 返回群島地圖</Link>
      </header>

      <section className="calibrate-controls" aria-label="播放與標記控制">
        <label className="calibrate-select">
          <span>選歌</span>
          <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
            {karaokeSongs.map((item) => (
              <option key={item.id} value={item.id}>{item.title}／{item.artist}</option>
            ))}
          </select>
        </label>

        <div className="calibrate-player">
          <div ref={playerHostRef} className="karaoke-yt-host" />
          <p className="calibrate-status">{statusLabel} · {currentTime.toFixed(3)}s</p>
        </div>

        <div className="calibrate-transport">
          <button type="button" className="calibrate-play" onClick={togglePlay}>
            {playerState === 1 ? '暫停' : '播放'}
          </button>
          <button
            type="button"
            className="calibrate-step"
            onClick={() => seekLine(Math.max(0, (currentLineIndex < 0 ? 0 : currentLineIndex) - 1))}
          >上一句</button>
          <button
            type="button"
            className="calibrate-step"
            onClick={() => seekLine(Math.min((song?.lines.length ?? 1) - 1, currentLineIndex + 1))}
          >下一句</button>
          {rateSupported && (
            <div className="calibrate-rates" role="group" aria-label="播放速率">
              {RATES.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={rate === value ? 'is-active' : ''}
                  onClick={() => changeRate(value)}
                >{value}x</button>
              ))}
            </div>
          )}
        </div>

        <button type="button" className="calibrate-mark" onClick={markNext}>
          {t('標記下一個未校準單字')}
        </button>
        <button type="button" className="calibrate-undo" onClick={undo} disabled={history.length === 0}>
          {t('復原上一個標記')}
        </button>

        <p className="calibrate-current" aria-live="polite">
          {currentLine
            ? t('目前第 {n} 句：{jp}').replace('{n}', String(currentLineIndex + 1)).replace('{jp}', currentLine.jp)
            : t('尚未進入歌詞段落，可點下方句子跳轉。')}
        </p>
        {notice && <p className="calibrate-notice" role="status">{notice}</p>}
      </section>

      {song && (
        <CalibrateLineList
          song={song}
          currentLineIndex={currentLineIndex}
          marks={marks}
          startDeltas={startDeltas}
          onSeekLine={seekLine}
          onAdjustStart={adjustStart}
          onMarkWord={markAt}
        />
      )}

      <CalibrateExport
        exportText={exportText}
        markedCount={markedCount}
        totalCount={totalCount}
        copied={copied}
        onDownload={download}
        onCopy={copy}
      />
    </main>
  );
}
