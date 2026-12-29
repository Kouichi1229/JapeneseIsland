/**
 * 助詞小遊戲結算：答對數、總分、金幣、本輪點亮文法與全對謝幕彩蛋。
 *
 * 謝幕只把本輪各題的答對場景排成一列（版面安排），不重畫、不改場景內部。
 */

'use client';

import { GameIcon } from '../../ui/GameIcons';
import { ParticleScene } from './ParticleGameScenes';
import type { ParticleGameQuestion } from '../../../data/particleGameQuestions';
import type { ParticleGrammarHighlight, ParticleRoundSummary } from '../../../features/particleGame/engine/roundResult';
import { useI18n } from '../../../i18n';

export function ParticleGameResult({
  summary,
  highlights,
  round,
  onRestart,
}: {
  summary: ParticleRoundSummary;
  highlights: ParticleGrammarHighlight[];
  round: readonly ParticleGameQuestion[];
  onRestart: () => void;
}) {
  const { t } = useI18n();
  return <section className={`pg-result${summary.perfect ? ' is-perfect' : ''}`} aria-label={t("助詞小遊戲結算")}>
    <header className="pg-result-head">
      <p className="pg-result-eyebrow">{t("RESULT · 助詞小遊戲")}</p>
      <h2>{summary.perfect ? t('全員謝幕！') : t('本輪結算')}</h2>
      <p className="pg-result-lead">
        {summary.perfect
          ? t('{total} 題全部第一次就答對，本輪登場的動物一起上台謝幕。', { total: summary.totalQuestions })
          : t('{total} 題裡第一次就答對 {count} 題，再玩一輪把助詞看熟。', { total: summary.totalQuestions, count: summary.firstTryCorrectCount })}
      </p>
    </header>

    <div className="pg-result-body">
      <div className="pg-result-main">
        <div className="pg-result-stats">
          <div><strong>{summary.correctCount}/{summary.totalQuestions}</strong><span>{t("答對題數")}</span></div>
          <div><strong>{summary.totalScore}</strong><span>{t("總分")}</span></div>
          <div><strong>{summary.coins}</strong><span>{t("金幣")}</span></div>
          <div><strong>{summary.firstTryCorrectCount}</strong><span>{t("一次答對")}</span></div>
        </div>

        <div className="pg-result-grammars" aria-label={t("本輪點亮文法")}>
          <p className="pg-result-grammars-title"><GameIcon name="book" size={12} /> {t("本輪點亮文法")}</p>
          {highlights.length
            ? <ul>
              {highlights.map((grammar) => <li key={grammar.id} className={grammar.newlyLit ? 'is-new' : 'is-owned'}>
                <span className="pg-grammar-pattern" lang="ja">{grammar.pattern}</span>
                <span className="pg-grammar-island">{grammar.islandName}</span>
                <span className="pg-grammar-state">{grammar.newlyLit ? t('新點亮') : t('已點亮')}</span>
              </li>)}
            </ul>
            : <p className="pg-result-grammar-empty">{t("這一輪答對的助詞沒有對應文法條目，只拿分數與金幣。")}</p>}
        </div>

        <button type="button" className="pg-next pg-restart" onClick={onRestart}>
          <GameIcon name="sparkle" size={13} /> {t("再玩一輪")}
        </button>
      </div>

      {summary.perfect && <div className="pg-curtain" aria-label={t("本輪登場角色謝幕")}>
        <p className="pg-curtain-title"><GameIcon name="sparkle" size={12} /> {t("本輪登場動物謝幕")}</p>
        <div className="pg-curtain-grid">
          {round.map((question) => <div className="pg-curtain-cell" key={question.id}>
            <ParticleScene id={question.correctSceneIds[question.answer] ?? question.idleSceneId} />
          </div>)}
        </div>
      </div>}
    </div>
  </section>;
}

export default ParticleGameResult;
