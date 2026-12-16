'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { kanaChartData, type KanaOrigin } from '../../data/kanaChartData';
import { KANA_ORIGIN_READINGS } from '../../data/kanaKanjiReadings';

function OriginReadings({ kanji }: { kanji: string }) {
  const r = KANA_ORIGIN_READINGS[kanji];
  if (!r) return null;
  return (
    <p className="origin-reading">
      音讀：{r.on.length ? r.on.join('、') : '（無）'}　訓讀：{r.kun.length ? r.kun.join('、') : '（無）'}
      {r.zh ? `　字義：${r.zh}` : ''}
    </p>
  );
}

type Group = 'seion' | 'dakuon' | 'yoon';
type Mode = 'both' | 'hiragana' | 'katakana';
type Cell = { hiragana: string; katakana: string; romaji: string; column?: number };
type Row = { row: string; items: Cell[] };

const tabs: { id: Group; label: string }[] = [
  { id: 'seion', label: '清音（あ行～わ行）' },
  { id: 'dakuon', label: '濁音・半濁音（が行～ぱ行）' },
  { id: 'yoon', label: '拗音（きゃ～りょ）' },
];

// は／へ／を 當助詞時唸 wa／e／o，直接朗讀單字會被念成本音，故改用假名拼讀。
const SPOKEN_TEXT: Record<string, string> = { は: 'はあ', へ: 'へえ', を: 'おー' };

const MUTED_HINT = '請確認手機側邊未開啟靜音模式';

function googleTtsUrl(text: string) {
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ja&q=${encodeURIComponent(text)}`;
}

// iOS Safari 與 LINE 內建瀏覽器只允許在使用者手勢中、且由同一個元素連續播放，
// 因此在模組層級共用一顆 <audio>，點擊當下同步設定 src 並 play()。
let sharedAudio: HTMLAudioElement | null = null;

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
    sharedAudio.setAttribute('playsinline', '');
  }
  return sharedAudio;
}

function isBlocked(error: unknown) {
  return error instanceof DOMException && error.name === 'NotAllowedError';
}

function playStream(text: string, onBlocked: () => void) {
  const audio = getSharedAudio();
  if (!audio) return;
  audio.onerror = null;
  audio.onended = null;
  audio.src = googleTtsUrl(text);
  const played = audio.play();
  if (played) played.catch((error) => { if (isBlocked(error)) onBlocked(); });
}

function pickJapaneseVoice(voices: SpeechSynthesisVoice[]) {
  const japanese = voices.filter((voice) => voice.lang === 'ja-JP');
  return (
    japanese.find((voice) => /nanami|kyoko|o-ren|google|natural|premium|enhanced/i.test(voice.name)) ??
    japanese[0] ??
    null
  );
}

function speakWithSynthesis(text: string, onFail: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    onFail();
    return;
  }
  const synth = window.speechSynthesis;
  let finished = false;
  const fail = () => {
    if (finished) return;
    finished = true;
    onFail();
  };

  const speakNow = () => {
    const voice = pickJapaneseVoice(synth.getVoices());
    if (!voice) {
      fail();
      return;
    }
    // 先清空佇列，否則部分手機會卡在上一句。
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.voice = voice;
    utterance.rate = text.length === 1 ? 0.65 : 0.72;
    utterance.onerror = fail;
    synth.speak(utterance);
  };

  // 手機首次呼叫時 getVoices() 可能還是空的，等 voiceschanged 一次再判斷。
  if (synth.getVoices().length === 0) {
    const handleVoicesChanged = () => {
      window.clearTimeout(timer);
      synth.removeEventListener('voiceschanged', handleVoicesChanged);
      speakNow();
    };
    const timer = window.setTimeout(() => {
      synth.removeEventListener('voiceschanged', handleVoicesChanged);
      speakNow();
    }, 400);
    synth.addEventListener('voiceschanged', handleVoicesChanged);
    return;
  }
  speakNow();
}

function speakKana(kana: string, romaji: string, onBlocked: () => void) {
  const audio = getSharedAudio();
  const text = SPOKEN_TEXT[kana] ?? kana;
  if (!audio) {
    speakWithSynthesis(text, () => playStream(text, onBlocked));
    return;
  }

  let resolved = false;
  const fallback = () => {
    if (resolved) return;
    resolved = true;
    audio.onerror = null;
    audio.onended = null;
    // 第一層：裝置內建日語語音包；第二層：Google 日語語音串流（同一顆 audio 元素）。
    speakWithSynthesis(text, () => playStream(text, onBlocked));
  };

  audio.pause();
  audio.onerror = fallback;
  audio.src = `/audio/kana/${encodeURIComponent(romaji)}.mp3`;
  const played = audio.play();
  if (played) {
    played.catch((error) => {
      if (isBlocked(error)) {
        resolved = true;
        audio.onerror = null;
        onBlocked();
        return;
      }
      fallback();
    });
  }
}

export default function KanaChart() {
  const [group, G] = useState<Group>('seion');
  const [mode, M] = useState<Mode>('both');
  const [selected, S] = useState('あ');
  const [playing, setPlaying] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const playingTimer = useRef<number | null>(null);
  const hintTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (playingTimer.current) window.clearTimeout(playingTimer.current);
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
  }, []);

  const rows: Row[] = useMemo(() => {
    if (group === 'seion')
      return [
        ...kanaChartData.seionRows.map((r) => ({
          row: r[0]?.row || '',
          items: r.map((x) => ({
            hiragana: x.hiragana,
            katakana: x.katakana,
            romaji: x.romaji,
            column: ({ a: 1, i: 2, u: 3, e: 4, o: 5 } as Record<string, number>)[x.column],
          })),
        })),
        { row: '撥音', items: [{ hiragana: 'ん', katakana: 'ン', romaji: 'n', column: 3 }] },
      ];
    if (group === 'dakuon')
      return kanaChartData.dakuonRows.map((r) => ({
        row: r.row,
        items: r.items.map((x, i) => ({ ...x, column: i + 1 })),
      }));
    return kanaChartData.yoonRows.map((r) => ({
      row: r.row,
      items: r.items.map((x, i) => ({ ...x, column: [1, 3, 5][i] })),
    }));
  }, [group]);

  const cell = rows.flatMap((r) => r.items).find((x) => x.hiragana === selected) || rows[0]?.items[0];
  const base =
    cell?.hiragana
      .replace(/[ゃゅょ]$/, '')
      .replace(
        /[がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ]/g,
        (c) =>
          ({
            が: 'か', ぎ: 'き', ぐ: 'く', げ: 'け', ご: 'こ',
            ざ: 'さ', じ: 'し', ず: 'す', ぜ: 'せ', ぞ: 'そ',
            だ: 'た', ぢ: 'ち', づ: 'つ', で: 'て', ど: 'と',
            ば: 'は', び: 'ひ', ぶ: 'ふ', べ: 'へ', ぼ: 'ほ',
            ぱ: 'は', ぴ: 'ひ', ぷ: 'ふ', ぺ: 'へ', ぽ: 'ほ',
          } as Record<string, string>)[c] || c,
      ) || '';
  const origin: KanaOrigin | undefined = kanaChartData.basicKanaOrigins.find((x) => x.hiragana === base);

  const play = useCallback((target: Cell) => {
    setPlaying(target.hiragana);
    if (playingTimer.current) window.clearTimeout(playingTimer.current);
    playingTimer.current = window.setTimeout(() => setPlaying(null), 1200);
    // 必須在點擊事件中同步呼叫，iOS 才會允許發聲。
    speakKana(target.hiragana, target.romaji, () => {
      setHint(MUTED_HINT);
      if (hintTimer.current) window.clearTimeout(hintTimer.current);
      hintTimer.current = window.setTimeout(() => setHint(null), 5000);
    });
  }, []);

  return (
    <section className="kana-chart-section">
      <div className="kana-chart-header">
        <div>
          <p className="eyebrow">HIRAGANA · KATAKANA</p>
          <h2>五十音總表</h2>
          <p>點選假名查看字源記憶卡，也可以點擊聆聽發音。</p>
        </div>
        <span className="count-pill">清音 46 音</span>
      </div>
      <div className="kana-tab-row">
        {tabs.map((t) => (
          <button
            className={group === t.id ? 'kana-tab active' : 'kana-tab'}
            key={t.id}
            onClick={() => {
              G(t.id);
              S(t.id === 'seion' ? 'あ' : t.id === 'dakuon' ? 'が' : 'きゃ');
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="kana-mode-row">
        {([['both', '平片假名對照'], ['hiragana', '僅看平假名'], ['katakana', '僅看片假名']] as [Mode, string][]).map(
          ([v, label]) => (
            <button className={mode === v ? 'kana-mode active' : 'kana-mode'} key={v} onClick={() => M(v)}>
              {label}
            </button>
          ),
        )}
      </div>
      <div className="kana-layout">
        <div className="kana-rows">
          {rows.map((r, ri) => (
            <div className="kana-row" key={ri}>
              <span className="kana-row-label">{r.row}</span>
              <div className="kana-grid">
                {r.items.map((c, i) => (
                  <button
                    style={{ gridColumn: c.column }}
                    className={[
                      'kana-cell',
                      selected === c.hiragana ? 'selected' : '',
                      playing === c.hiragana ? 'is-playing' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    key={i}
                    aria-label={`${c.hiragana} ${c.romaji}`}
                    onClick={() => {
                      S(c.hiragana);
                      play(c);
                    }}
                  >
                    <strong className="kana-primary">
                      {mode === 'katakana' ? c.katakana : mode === 'hiragana' ? c.hiragana : c.hiragana}
                    </strong>
                    {mode === 'both' && <span className="kana-secondary">{c.katakana}</span>}
                    <small>{c.romaji}</small>
                    {playing === c.hiragana && (
                      <span className="kana-wave" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <aside className="kana-origin-card">
          <p className="eyebrow">KANJI ORIGIN MEMORY</p>
          <h3>
            {cell?.hiragana} ↔ {cell?.katakana}
          </h3>
          <p>{cell?.romaji}</p>
          {origin && (
            <div className="origin-comparison">
              <section>
                <h4>平假名演變</h4>
                <p className="origin-formula">
                  「{origin.hiraganaOrigin}」草書 → <b>{origin.hiragana}</b>
                </p>
                <p>{origin.hiraganaMnemonic}</p>
                <OriginReadings kanji={origin.hiraganaOrigin} />
              </section>
              <section>
                <h4>片假名演變</h4>
                <p className="origin-formula">
                  「{origin.katakanaOrigin}」省畫 → <b>{origin.katakana}</b>
                </p>
                <p>{origin.katakanaMnemonic}</p>
                <OriginReadings kanji={origin.katakanaOrigin} />
              </section>
            </div>
          )}
          {cell?.hiragana.length === 2 && (
            <p>
              拗音由「{cell.hiragana[0]}」與小字「{cell.hiragana[1]}」合讀一拍。
            </p>
          )}
          <button className="tag" onClick={() => cell && play(cell)}>
            🔊 聽發音
          </button>
        </aside>
      </div>
      <p className="kana-chart-footnote">古代假名存在異體字與字形差異，字源卡採常見字母來源說明。</p>
      <p className="kana-audio-hint" role="status" aria-live="polite" hidden={!hint}>
        🔇 {hint}
      </p>
    </section>
  );
}
