'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { kanaChartData } from '../../data/kanaChartData';
import { GameIcon } from '../ui/GameIcons';
import {
  playKanaPronunciation,
  primeKanaAudio,
  stopKanaAudio,
  type KanaAudioError,
} from '../../utils/kanaAudio';
import { playStampSound } from '../../utils/soundEffects';

type Script = 'hiragana' | 'katakana';

interface PracticeKana {
  hiragana: string;
  katakana: string;
  romaji: string;
}

interface StrokePoint {
  x: number;
  y: number;
  width: number;
}

interface Stroke {
  points: StrokePoint[];
}

const PRACTICE_KANA: PracticeKana[] = [
  ...kanaChartData.seionRows.flatMap((row) =>
    row.map(({ hiragana, katakana, romaji }) => ({ hiragana, katakana, romaji })),
  ),
  { hiragana: 'ん', katakana: 'ン', romaji: 'n' },
];

const STORAGE_KEY = 'jli-kana-writing-done';
const INK = 'rgba(38, 34, 30, 0.92)';

const HINTS: Record<KanaAudioError, string> = {
  blocked: '瀏覽器阻擋了發音播放，請關閉手機靜音模式後再點一次',
  'no-voice': '此裝置沒有日語語音包，暫以提示音代替發音',
  'file-error': '發音檔播放失敗，請確認網路後再點一次',
};

function loadDoneKeys(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function drawGrid(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
  context.save();
  context.lineWidth = 1;
  context.strokeStyle = 'rgba(176, 132, 120, 0.5)';
  context.strokeRect(x, y, size, size);
  context.setLineDash([7, 7]);
  context.strokeStyle = 'rgba(176, 132, 120, 0.34)';
  context.beginPath();
  context.moveTo(x + size / 2, y);
  context.lineTo(x + size / 2, y + size);
  context.moveTo(x, y + size / 2);
  context.lineTo(x + size, y + size / 2);
  context.moveTo(x, y);
  context.lineTo(x + size, y + size);
  context.moveTo(x + size, y);
  context.lineTo(x, y + size);
  context.stroke();
  context.restore();
}

function drawStrokeSegment(context: CanvasRenderingContext2D, from: StrokePoint, to: StrokePoint) {
  context.strokeStyle = INK;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = Math.max(0.7, (from.width + to.width) / 2);
  context.beginPath();
  context.moveTo(from.x, from.y);
  context.lineTo(to.x, to.y);
  context.stroke();
}

function drawStrokes(context: CanvasRenderingContext2D, strokes: Stroke[]) {
  for (const stroke of strokes) {
    const points = stroke.points;
    if (points.length === 1) {
      context.fillStyle = INK;
      context.beginPath();
      context.arc(points[0].x, points[0].y, Math.max(0.9, points[0].width / 2), 0, Math.PI * 2);
      context.fill();
      continue;
    }
    for (let index = 1; index < points.length; index += 1) {
      drawStrokeSegment(context, points[index - 1], points[index]);
    }
  }
}

/** 畫布右下角的紅色「練字達成」和風印章。 */
function drawSeal(context: CanvasRenderingContext2D, width: number, height: number) {
  const size = Math.min(width, height) * 0.2;
  context.save();
  context.translate(width - size * 0.86, height - size * 0.86);
  context.rotate(-0.12);
  context.globalAlpha = 0.9;
  context.strokeStyle = '#b83b2f';
  context.lineWidth = Math.max(2, size * 0.06);
  context.strokeRect(-size / 2, -size / 2, size, size);
  context.strokeRect(-size / 2 + size * 0.09, -size / 2 + size * 0.09, size * 0.82, size * 0.82);
  context.fillStyle = '#b83b2f';
  context.font = `700 ${Math.round(size * 0.27)}px "Klee One", "Noto Sans JP", "Noto Sans TC", "Noto Sans CJK TC", sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('練字', 0, -size * 0.17);
  context.fillText('達成', 0, size * 0.19);
  context.restore();
}

export interface KanaWritingPracticeProps {
  /** 目前練習的假名（以平假名為 key）。 */
  kana: string;
  onSelectKana: (hiragana: string) => void;
  /** 手機橫向一屏模式：隱藏長版說明，改成左右並排的緊湊排版。 */
  landscape?: boolean;
}

export default function KanaWritingPractice({ kana, onSelectKana, landscape = false }: KanaWritingPracticeProps) {
  const [script, setScript] = useState<Script>('hiragana');
  const [showGuide, setShowGuide] = useState(true);
  const [stamped, setStamped] = useState(false);
  const [doneKeys, setDoneKeys] = useState<string[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const drawingRef = useRef(false);
  const stampRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number; time: number; width: number } | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const index = Math.max(
    0,
    PRACTICE_KANA.findIndex((item) => item.hiragana === kana),
  );
  const current = PRACTICE_KANA[index] ?? PRACTICE_KANA[0];
  const displayKana = script === 'hiragana' ? current.hiragana : current.katakana;
  const doneKey = `${script}:${current[script]}`;
  const isDone = doneKeys.includes(doneKey);
  const doneCount = useMemo(
    () => PRACTICE_KANA.filter((item) => doneKeys.includes(`hiragana:${item.hiragana}`) || doneKeys.includes(`katakana:${item.katakana}`)).length,
    [doneKeys],
  );

  const showHint = useCallback((message: string) => {
    setHint(message);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setHint(null), 6000);
  }, []);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = canvas.width / width || 1;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);

    context.fillStyle = '#fbf5e7';
    context.fillRect(0, 0, width, height);
    const glow = context.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.7);
    glow.addColorStop(0, 'rgba(255, 253, 244, 0.85)');
    glow.addColorStop(1, 'rgba(235, 222, 197, 0.35)');
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    const margin = Math.max(10, Math.min(width, height) * 0.035);
    const size = Math.min(width, height) - margin * 2;
    const x = (width - size) / 2;
    const y = (height - size) / 2;
    drawGrid(context, x, y, size);

    if (showGuide) {
      context.fillStyle = 'rgba(120, 116, 110, 0.24)';
      context.font = `600 ${Math.round(size * 0.78)}px "Klee One", "Yomogi", "Noto Sans JP", "Noto Sans TC", "Noto Sans CJK TC", sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(displayKana, width / 2, height / 2 + size * 0.04);
    }

    drawStrokes(context, strokesRef.current);
    if (stampRef.current) drawSeal(context, width, height);
  }, [displayKana, showGuide]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssWidth = canvas.clientWidth || 320;
      const cssHeight = canvas.clientHeight || 320;
      const nextWidth = Math.round(cssWidth * dpr);
      const nextHeight = Math.round(cssHeight * dpr);
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }
      redraw();
    };
    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(canvas);
    document.fonts?.ready.then(syncSize).catch(() => undefined);
    return () => observer.disconnect();
  }, [redraw]);

  const redrawRef = useRef(redraw);
  useEffect(() => {
    redrawRef.current = redraw;
  }, [redraw]);

  useEffect(() => {
    setDoneKeys(loadDoneKeys());
  }, []);

  useEffect(() => {
    strokesRef.current = [];
    stampRef.current = false;
    setStamped(false);
    redrawRef.current();
  }, [current.hiragana, script]);

  useEffect(
    () => () => {
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      stopKanaAudio();
    },
    [],
  );

  const pointOf = (event: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * event.currentTarget.clientWidth,
      y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * event.currentTarget.clientHeight,
      width: 0,
    };
  };

  const brushScaleOf = (canvas: HTMLCanvasElement) => Math.min(canvas.clientWidth, canvas.clientHeight) / 380;

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // 部分瀏覽器不支援 pointer capture，仍可正常繪製。
    }
    const canvas = event.currentTarget;
    const point = pointOf(event);
    const baseWidth = Math.max(3, 10 * brushScaleOf(canvas));
    drawingRef.current = true;
    stampRef.current = false;
    setStamped(false);
    strokesRef.current.push({ points: [{ ...point, width: baseWidth }] });
    lastPointRef.current = { x: point.x, y: point.y, time: performance.now(), width: baseWidth };
    redraw();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const last = lastPointRef.current;
    const stroke = strokesRef.current[strokesRef.current.length - 1];
    if (!last || !stroke) return;
    event.preventDefault();

    const canvas = event.currentTarget;
    const point = pointOf(event);
    const now = performance.now();
    const distance = Math.hypot(point.x - last.x, point.y - last.y);
    if (distance < 0.6) return;

    const scale = brushScaleOf(canvas);
    const maxWidth = Math.max(4, 11 * scale);
    const minWidth = Math.max(1.4, 2.6 * scale);
    const speed = distance / Math.max(8, now - last.time);
    const target = Math.max(minWidth, Math.min(maxWidth, maxWidth - speed * 5.5 * scale));
    const width = last.width * 0.65 + target * 0.35;
    const next: StrokePoint = { x: point.x, y: point.y, width };
    stroke.points.push(next);

    const context = canvas.getContext('2d');
    if (context) {
      const dpr = canvas.width / Math.max(1, canvas.clientWidth);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStrokeSegment(context, { x: last.x, y: last.y, width: last.width }, next);
    }
    lastPointRef.current = { x: point.x, y: point.y, time: now, width };
  };

  const endStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // 忽略：指標已釋放。
    }
  };

  const goTo = (delta: number) => {
    const next = PRACTICE_KANA[(index + delta + PRACTICE_KANA.length) % PRACTICE_KANA.length];
    onSelectKana(next.hiragana);
  };

  const clearCanvas = () => {
    strokesRef.current = [];
    stampRef.current = false;
    setStamped(false);
    redraw();
    setHint(null);
  };

  const speak = () => {
    primeKanaAudio(current.romaji);
    setPlaying(false);
    playKanaPronunciation(current.hiragana, current.romaji, {
      onStart: () => setPlaying(true),
      onEnd: () => setPlaying(false),
      onError: (reason) => {
        setPlaying(false);
        showHint(HINTS[reason]);
      },
      onFallback: () => showHint(HINTS['no-voice']),
    });
  };

  const finish = () => {
    if (!strokesRef.current.length) {
      showHint('先在字帖上描一筆，再蓋上「練字達成」印章吧！');
      return;
    }
    stampRef.current = true;
    setStamped(true);
    redraw();
    playStampSound();
    if (typeof navigator !== 'undefined') navigator.vibrate?.(30);
    if (!doneKeys.includes(doneKey)) {
      const next = [...doneKeys, doneKey];
      setDoneKeys(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // 無痕模式可能無法寫入，忽略即可。
      }
    }
    showHint('蓋章完成！這個假名已記錄在字帖進度中。');
  };

  return (
    <section className={`kana-writing ${landscape ? 'is-kana-landscape' : ''}`.trim()} aria-label="假名字帖描紅練習">
      <header className="kana-writing-head">
        <div>
          <p className="eyebrow">KANA CALLIGRAPHY</p>
          <h3 className="inline-flex items-center gap-1.5"><GameIcon name="pencil" size={16} />假名字帖描紅練習</h3>
          <p className="kana-writing-lead">用滑鼠或手指沿著半透明假名描紅，完成後蓋上「練字達成」印章。</p>
        </div>
        <div className="kana-writing-script" role="group" aria-label="假名種類">
          {([['hiragana', '平假名 ひらがな'], ['katakana', '片假名 カタカナ']] as [Script, string][]).map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={script === value ? 'active' : ''}
              aria-pressed={script === value}
              onClick={() => setScript(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className="kana-writing-toolbar">
        <button
          type="button"
          className={`kana-writing-toggle ${showGuide ? 'active' : ''}`}
          aria-pressed={showGuide}
          onClick={() => setShowGuide((value) => !value)}
        >
          {showGuide ? <><GameIcon name="pencil" size={13} /> 顯示描紅底字（初學）</> : <><GameIcon name="bulb" size={13} /> 隱藏底字（默寫挑戰）</>}
        </button>
        <span className="kana-writing-progress">已練完 {doneCount} / {PRACTICE_KANA.length} 個假名</span>
      </div>

      <div className="kana-writing-body">
        <div className="kana-writing-stage">
          <div className="kana-writing-kana">
            <strong lang="ja" className="font-jp">{displayKana}</strong>
            <span>{current.romaji}</span>
            {isDone && <em className="kana-writing-check inline-flex items-center gap-1"><GameIcon name="check" size={11} />已完成</em>}
          </div>
          <canvas
            ref={canvasRef}
            className="kana-writing-canvas touch-none"
            tabIndex={0}
            aria-label={`${displayKana} 描紅練習畫布`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            onPointerLeave={endStroke}
            onContextMenu={(event) => event.preventDefault()}
          />
          {stamped && <span className="kana-writing-stamp-note inline-flex items-center gap-1"><GameIcon name="medal" size={11} />練字達成</span>}
        </div>

        <aside className="kana-writing-side">
          {landscape && (
            <div className="kana-writing-order">
              <span>筆順提示</span>
              <strong lang="ja" className="font-jp">{displayKana}（{current.romaji}）</strong>
              <span>沿著半透明底字，由上而下、由左而右分筆描寫；轉折處放慢速度，收筆再輕輕提起。</span>
            </div>
          )}
          <div className="kana-writing-actions">
            <button type="button" onClick={() => goTo(-1)}>← 上一個</button>
            <button type="button" onClick={() => goTo(1)}>下一個 →</button>
            <button type="button" onClick={clearCanvas}><GameIcon name="rotate" size={13} /> 清除重寫</button>
            <button type="button" onClick={speak} className={playing ? 'active' : ''}><GameIcon name="sound" size={13} /> 聽發音</button>
            <button type="button" className="primary" onClick={finish}><GameIcon name="check" size={13} /> 完成練字</button>
          </div>

          <div className="kana-writing-picker" role="group" aria-label="選擇假名">
            {PRACTICE_KANA.map((item) => {
              const key = `${script}:${item[script]}`;
              return (
                <button
                  type="button"
                  key={item.hiragana}
                  className={`${item.hiragana === current.hiragana ? 'active' : ''} ${doneKeys.includes(key) ? 'done' : ''}`}
                  aria-label={`${item[script]} ${item.romaji}${doneKeys.includes(key) ? ' 已完成' : ''}`}
                  onPointerEnter={() => primeKanaAudio(item.romaji)}
                  onFocus={() => primeKanaAudio(item.romaji)}
                  onClick={() => onSelectKana(item.hiragana)}
                >
                  <strong lang="ja" className="font-jp">{item[script]}</strong>
                  <small>{item.romaji}</small>
                  {doneKeys.includes(key) && <i aria-hidden="true"><GameIcon name="check" size={10} /></i>}
                </button>
              );
            })}
          </div>

          <p className="kana-writing-hint" role="status" aria-live="polite">
            {hint ?? '提示：慢慢寫更能寫出毛筆的粗細變化；切換「隱藏底字」即可默寫挑戰。'}
          </p>
        </aside>
      </div>
    </section>
  );
}
