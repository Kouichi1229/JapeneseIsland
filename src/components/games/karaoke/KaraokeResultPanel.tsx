'use client';

/** 結算畫面：準確度、稱號、金幣與本場統計。 */

import { GameIcon } from '../../ui/GameIcons';
import { useI18n } from '../../../i18n';
import type { KaraokeResult, PlayMode } from './karaokeTypes';
import type { KaraokeGrammarHighlight } from './karaokeGrammar';

export function KaraokeResultPanel({
  result,
  mode,
  passedLines,
  totalLines,
  wordsHit,
  totalWords,
  maxCombo,
  litGrammars,
  onReplay,
  onBackToLibrary,
  onClose,
}: {
  result: KaraokeResult;
  mode: PlayMode;
  passedLines: number;
  totalLines: number;
  wordsHit: number;
  totalWords: number;
  maxCombo: number;
  litGrammars: KaraokeGrammarHighlight[];
  onReplay: () => void;
  onBackToLibrary: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return <div className="karaoke-result">
    <p className="eyebrow">{t('RESULT · 紅白歌合戰舞台')}</p>
    <div className="karaoke-result-score">{result.accuracy}<small>%</small></div>
    <p className="karaoke-result-label">{mode === 'voice' ? t('發音單字命中率') : t('下落單字命中率')}</p>
    <h3 className="karaoke-result-title">{result.title}</h3>
    <p className="karaoke-result-coins"><GameIcon name="coin" size={13} /> {t('獲得 {coins} 金幣（已寫入 localStorage 存檔）', { coins: result.coins })}</p>
    <div className="karaoke-result-stats">
      <span className="inline-flex items-center gap-1"><GameIcon name="music" size={12} />{t('過關句數 {done} / {total}', { done: passedLines, total: totalLines })}</span>
      <span>{mode === 'voice'
        ? t('唸對單字 {hit} / {total}', { hit: wordsHit, total: totalWords })
        : t('擊中單字卡 {hit} / {total}', { hit: wordsHit, total: totalWords })}</span>
      <span className="inline-flex items-center gap-1"><GameIcon name="flame" size={12} />{t('最高 COMBO {combo}', { combo: maxCombo })}</span>
    </div>
    {litGrammars.length > 0
      ? <div className="karaoke-result-grammars" aria-label={t('本場點亮文法')}>
        <p className="karaoke-result-grammars-title"><GameIcon name="book" size={12} /> {t('本場點亮文法')}</p>
        <ul>
          {litGrammars.map((grammar) => (
            <li key={grammar.id} className={grammar.newlyLit ? 'is-new' : 'is-owned'}>
              <span className="karaoke-grammar-pattern">{grammar.pattern}</span>
              <span className="karaoke-grammar-island">{grammar.islandName}</span>
              <span className="karaoke-grammar-state">{grammar.newlyLit ? t('新點亮') : t('已點亮')}</span>
            </li>
          ))}
        </ul>
      </div>
      : <p className="karaoke-result-grammar-empty">{t('這一場還沒有點亮文法，唱對整句就能把文法收進收藏！')}</p>}
    <div className="karaoke-result-actions">
      <button type="button" className="karaoke-start" onClick={onReplay}><GameIcon name="mic" size={14} /> {t('再唱一次')}</button>
      <button type="button" onClick={onBackToLibrary}><GameIcon name="book" size={14} /> {t('回到歌單')}</button>
      <button type="button" onClick={onClose}><GameIcon name="arrowLeft" size={14} /> {t('離開舞台')}</button>
    </div>
  </div>;
}
