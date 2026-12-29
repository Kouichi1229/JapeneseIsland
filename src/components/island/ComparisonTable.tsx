'use client';

import { useMemo, useRef, useState } from 'react';
import type { GrammarItem, JLPTLevel } from '../../types';
import { GameIcon, type GameIconName } from '../ui/GameIcons';
import { localizeKanaCategory } from '../../i18n/localize';
import { useI18nOrDefault } from '../../i18n';

const LEVEL_ORDER: Record<JLPTLevel, number> = { 'pre-jlpt': 0, N5: 1, N4: 2, N3: 3, N2: 4, N1: 5 };
const levelTone: Record<string, string> = { 'pre-jlpt': 'pre', N5: 'n5', N4: 'n4', N3: 'n3', N2: 'n2', N1: 'n1' };

type ToneKey = 'casual' | 'formal' | 'written' | 'negative' | 'keigo' | 'neutral';

const TONE_SCENES: Record<ToneKey, { icon: GameIconName; label: string; role: string }> = {
  casual: { icon: 'coffee', label: '日常口語對話', role: '咖啡廳跟朋友聊天，語氣輕鬆自然。' },
  formal: { icon: 'bag', label: '商務／正式場合', role: '會議簡報、客戶應對與正式書信。' },
  written: { icon: 'scroll', label: '硬派書面／社論', role: '報紙社論、學術文章與正式論述。' },
  negative: { icon: 'drop', label: '負面／遺憾語氣', role: '抱怨、後悔、婉惜或批評的情境。' },
  keigo: { icon: 'hat', label: '敬語／接待場合', role: '旅館接待、商務敬語與尊卑分明的對話。' },
  neutral: { icon: 'flower', label: '中性說明情境', role: '課本例句、一般敘述與平實說明。' },
};

/** 依 nuanceTags 的關鍵字挑選最貼近的對話情境。 */
function resolveTone(tags: string[]): ToneKey {
  const text = tags.join(' ');
  if (/口語書面通用/.test(text)) return 'neutral';
  if (/敬語|尊敬|謙讓|謙遜|丁重/.test(text)) return 'keigo';
  if (/書面|文語|硬派|社論|書寫/.test(text)) return 'written';
  if (/正式|商務|ビジネス|改まった|重要場合/.test(text)) return 'formal';
  if (/負面|遺憾|後悔|不滿|批評|無奈|貶抑/.test(text)) return 'negative';
  if (/口語|會話|日常|カジュアル|朋友/.test(text)) return 'casual';
  return 'neutral';
}

export default function ComparisonTable({ grammars }: { grammars: GrammarItem[] }) {
  const { locale } = useI18nOrDefault();
  const sorted = useMemo(
    () => grammars
      .map((grammar, index) => ({ grammar, index }))
      .sort((a, b) => (LEVEL_ORDER[a.grammar.jlptLevel] - LEVEL_ORDER[b.grammar.jlptLevel]) || (a.index - b.index))
      .map(({ grammar }) => grammar),
    [grammars],
  );

  const [activeId, setActiveId] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});
  const ticksRef = useRef<HTMLDivElement | null>(null);
  const tickRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activeIndex = Math.max(0, sorted.findIndex((grammar) => grammar.id === activeId));
  const active = sorted.length > 0 ? sorted[activeIndex] : undefined;
  const example = active?.examples[0];
  const tone = active ? resolveTone(active.nuanceTags) : 'neutral';
  const scene = TONE_SCENES[tone];

  const scrollRowIntoView = (id: string) => {
    const row = rowRefs.current[id];
    if (!row || typeof window === 'undefined') return;
    const rect = row.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      row.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }
  };

  const scrollTickIntoView = (id: string) => {
    const container = ticksRef.current;
    const tick = tickRefs.current[id];
    if (!container || !tick) return;
    const containerRect = container.getBoundingClientRect();
    const tickRect = tick.getBoundingClientRect();
    const delta = (tickRect.left + tickRect.width / 2) - (containerRect.left + containerRect.width / 2);
    container.scrollTo({ left: container.scrollLeft + delta, behavior: 'smooth' });
  };

  const select = (index: number, scroll: boolean) => {
    const next = sorted[index];
    if (!next) return;
    setActiveId(next.id);
    scrollTickIntoView(next.id);
    if (scroll) scrollRowIntoView(next.id);
  };

  return <section className="comparison-section tone-tuner-section">
    <h2>同島語氣光譜比較</h2>
    <p className="section-hint">拖動調音台或點選表格列，切換情境並掌握句型之間的語氣差異。</p>

    {active && <aside className="tone-bubble" data-tone={tone} key={active.id}>
      <div className="tone-bubble-avatar" aria-hidden="true"><GameIcon name={scene.icon} size={22} /></div>
      <div className="tone-bubble-body">
        <div className="tone-bubble-top">
          <span className="tone-scene-label">{scene.label}</span>
          <span className={`jlpt-badge jlpt-${levelTone[active.jlptLevel]}`}>{active.jlptLevel}</span>
        </div>
        <p className="tone-scene-role">{scene.role}</p>
        <h3 className="tone-pattern font-jp" lang="ja">{active.pattern}</h3>
        {example
          ? <>
            <p className="tone-example font-jp" lang="ja">{example.japanese}</p>
            <p className="tone-example-zh">{example.chinese}</p>
          </>
          : <p className="tone-example tone-example-connection">{active.connection}</p>}
        <p className="tone-note"><b>一句話差異</b><span>{active.comparisonNote}</span></p>
      </div>
    </aside>}

    {sorted.length >= 2 && <div className="tone-tuner">
      <div className="tone-tuner-head">
        <span className="tone-tuner-title inline-flex items-center gap-1.5"><GameIcon name="chart" size={14} />語氣調音台</span>
        <span className="tone-tuner-count">{activeIndex + 1} / {sorted.length}</span>
      </div>
      <input
        className="tone-range"
        type="range"
        min={0}
        max={sorted.length - 1}
        step={1}
        value={activeIndex}
        onChange={(event) => select(Number(event.target.value), true)}
        aria-label="語氣調音台：選擇句型"
        aria-valuetext={active ? `${active.pattern}，${active.jlptLevel}` : undefined}
      />
      <div className="tone-ticks" role="group" aria-label="句型刻度" ref={ticksRef}>
        {sorted.map((grammar, index) => {
          const label = localizeKanaCategory(grammar.pattern, locale);
          const translated = label !== grammar.pattern;
          return <button
            key={grammar.id}
            type="button"
            className={`tone-tick ${index === activeIndex ? 'is-active' : ''}`}
            ref={(element) => { tickRefs.current[grammar.id] = element; }}
            onClick={() => select(index, true)}
            aria-pressed={index === activeIndex}
          >
            <span className="tone-tick-dot" aria-hidden="true" />
            <span className={`tone-tick-pattern ${translated ? '' : 'font-jp'}`} lang={translated ? 'en' : 'ja'}>{label}</span>
            {translated && <span className="tone-tick-sub font-jp" lang="ja">{grammar.pattern}</span>}
            <span className="tone-tick-level">{grammar.jlptLevel}</span>
          </button>;
        })}
      </div>
    </div>}

    <div className="comparison-scroll">
      <table className="comparison-table">
        <thead><tr><th>句型</th><th>級別</th><th>語氣標籤</th><th>差異重點</th></tr></thead>
        <tbody>{sorted.map((grammar, index) => {
          const isActive = index === activeIndex;
          const label = localizeKanaCategory(grammar.pattern, locale);
          const translated = label !== grammar.pattern;
          return <tr
            key={grammar.id}
            ref={(element) => { rowRefs.current[grammar.id] = element; }}
            className={isActive ? 'is-active' : ''}
            onClick={() => select(index, false)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                select(index, false);
              }
            }}
            tabIndex={0}
            aria-current={isActive ? 'true' : undefined}
          >
            <td><a href={`#${grammar.id}`} lang={translated ? 'en' : 'ja'} className={translated ? '' : 'font-jp'}>{label}</a></td>
            <td><span className={`jlpt-badge jlpt-${levelTone[grammar.jlptLevel]}`}>{grammar.jlptLevel}</span></td>
            <td>{grammar.nuanceTags.map((tag) => <span className="nuance-chip" key={tag}>{tag}</span>)}</td>
            <td>{grammar.comparisonNote}</td>
          </tr>;
        })}</tbody>
      </table>
      {sorted.length === 0 && <p className="empty-state">此程度尚無收錄句型，請切換其他程度篩選。</p>}
    </div>
  </section>;
}
