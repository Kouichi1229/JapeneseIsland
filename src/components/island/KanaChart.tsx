'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { kanaChartData, type KanaOrigin } from '../../data/kanaChartData';
import { KANA_ORIGIN_READINGS } from '../../data/kanaKanjiReadings';
import {
  playKanaPronunciation,
  primeKanaAudio,
  stopKanaAudio,
  type KanaAudioError,
} from '../../utils/kanaAudio';
import KanaWritingPractice from './KanaWritingPractice';
import { GameIcon } from '../ui/GameIcons';
import { kanaMnemonicText, useI18n } from '../../i18n';
import { kanjiMeaning } from '../../i18n/sourceMeanings';

function OriginReadings({ kanji }: { kanji: string }) {
  const { t, locale } = useI18n();
  const r = KANA_ORIGIN_READINGS[kanji];
  if (!r) return null;
  return (
    <p className="origin-reading">
      {t('音讀：')}<span lang="ja" className="font-jp">{r.on.length ? r.on.join('、') : t('（無）')}</span>　{t('訓讀：')}<span lang="ja" className="font-jp">{r.kun.length ? r.kun.join('、') : t('（無）')}</span>
      {r.zh ? `　${t('字義：')}${kanjiMeaning(locale, kanji, r.zh)}` : ''}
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

const PRACTICE_SEION = new Set([
  ...kanaChartData.seionRows.flatMap((row) => row.map((item) => item.hiragana)),
  'ん',
]);

const HINTS: Record<KanaAudioError, string> = {
  blocked: '瀏覽器阻擋了發音播放，請關閉手機靜音模式後再點一次',
  'no-voice': '此裝置沒有日語語音包，暫以提示音代替發音',
  'file-error': '發音檔播放失敗，請確認網路後再點一次',
};

export default function KanaChart({ landscape = false, onRequestPractice }: { landscape?: boolean; onRequestPractice?: (kana: string) => void }) {
  const { t, locale } = useI18n();
  const [group, G] = useState<Group>('seion');
  const [mode, M] = useState<Mode>('both');
  const [selected, S] = useState('あ');
  const [playing, setPlaying] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [panel, setPanel] = useState<'chart' | 'practice'>('chart');
  const [practiceKana, setPracticeKana] = useState('あ');
  const hintTimer = useRef<number | null>(null);

  const showHint = useCallback((message: string) => {
    setHint(message);
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(null), 5000);
  }, []);

  useEffect(
    () => () => {
      if (hintTimer.current) window.clearTimeout(hintTimer.current);
      stopKanaAudio();
    },
    [],
  );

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

  const play = useCallback(
    (target: Cell) => {
      // 音波只在音訊真正開始播放時出現，避免「有動畫卻沒聲音」。
      setPlaying(null);
      playKanaPronunciation(target.hiragana, target.romaji, {
        onStart: () => setPlaying(target.hiragana),
        onEnd: () => setPlaying((current) => (current === target.hiragana ? null : current)),
        onError: (reason) => {
          setPlaying(null);
          showHint(HINTS[reason]);
        },
        onFallback: () => showHint(HINTS['no-voice']),
      });
    },
    [showHint],
  );

  return (
    <section className={`kana-chart-section ${landscape ? 'is-kana-landscape' : ''}`.trim()}>
      <div className="kana-chart-header">
        <div>
          <p className="eyebrow">HIRAGANA · KATAKANA</p>
          <h2>五十音總表</h2>
          <p>點選假名查看字源記憶卡，也可以點擊聆聽發音。</p>
        </div>
        <span className="count-pill">清音 46 音</span>
      </div>
      <div className="kana-view-tabs" role="tablist" aria-label="五十音學習模式">
        <button
          type="button"
          role="tab"
          aria-selected={panel === 'chart'}
          className={panel === 'chart' ? 'active' : ''}
          onClick={() => setPanel('chart')}
        >
          <><GameIcon name="book" size={14} /> 五十音總表</>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={panel === 'practice'}
          className={panel === 'practice' ? 'active' : ''}
          onClick={() => {
            setPracticeKana((value) => (PRACTICE_SEION.has(value) ? value : 'あ'));
            setPanel('practice');
          }}
        >
          <><GameIcon name="pencil" size={14} /> 字帖練習</>
        </button>
      </div>
      {panel === 'practice' && !landscape ? (
        <KanaWritingPractice kana={practiceKana} onSelectKana={setPracticeKana} />
      ) : (<>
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
                    onPointerEnter={() => primeKanaAudio(c.romaji)}
                    onFocus={() => primeKanaAudio(c.romaji)}
                    onTouchStart={() => primeKanaAudio(c.romaji)}
                    onClick={() => {
                      S(c.hiragana);
                      play(c);
                    }}
                  >
                    <strong className="kana-primary font-jp" lang="ja">
                      {mode === 'katakana' ? c.katakana : mode === 'hiragana' ? c.hiragana : c.hiragana}
                    </strong>
                    {mode === 'both' && <span className="kana-secondary font-jp" lang="ja">{c.katakana}</span>}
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
          <h3 lang="ja" className="font-jp">
            {cell?.hiragana} ↔ {cell?.katakana}
          </h3>
          <p>{cell?.romaji}</p>
          {origin && (
            <div className="origin-comparison">
              <section>
                <h4>平假名演變</h4>
                <p className="origin-formula">
                  「<span lang="ja" className="font-jp">{origin.hiraganaOrigin}</span>」{t('草書')} → <b lang="ja" className="font-jp">{origin.hiragana}</b>
                </p>
                <p>{kanaMnemonicText(locale, origin.hiragana, 'hiragana', origin.hiraganaMnemonic)}</p>
                <OriginReadings kanji={origin.hiraganaOrigin} />
              </section>
              <section>
                <h4>片假名演變</h4>
                <p className="origin-formula">
                  「<span lang="ja" className="font-jp">{origin.katakanaOrigin}</span>」{t('省畫')} → <b lang="ja" className="font-jp">{origin.katakana}</b>
                </p>
                <p>{kanaMnemonicText(locale, origin.hiragana, 'katakana', origin.katakanaMnemonic)}</p>
                <OriginReadings kanji={origin.katakanaOrigin} />
              </section>
            </div>
          )}
          {cell?.hiragana.length === 2 && (
            <p>
              拗音由「{cell.hiragana[0]}」與小字「{cell.hiragana[1]}」合讀一拍。
            </p>
          )}
          <div className="kana-origin-actions">
            <button className="tag" onClick={() => cell && play(cell)}>
              <><GameIcon name="sound" size={14} /> 聽發音</>
            </button>
            <button
              className="tag"
              onClick={() => {
                const target = cell && PRACTICE_SEION.has(cell.hiragana) ? cell.hiragana : PRACTICE_SEION.has(base) ? base : 'あ';
                setPracticeKana(target);
                if (landscape && onRequestPractice) {
                  onRequestPractice(target);
                  return;
                }
                setPanel('practice');
              }}
            >
              <><GameIcon name="pencil" size={14} /> 練習手寫</>
            </button>
          </div>
        </aside>
      </div>
      <p className="kana-chart-footnote">古代假名存在異體字與字形差異，字源卡採常見字母來源說明。</p>
      <p className="kana-audio-hint" role="status" aria-live="polite" hidden={!hint}>
        {hint}
      </p>
      </>)}
    </section>
  );
}
