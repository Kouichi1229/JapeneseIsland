/**
 * 助詞小遊戲入口元件（只掛在 particle-island）。
 *
 * 一輪 8 題、不計時；流程狀態在 `features/particleGame/hooks/useParticleGame`，
 * 抽題與計分在 `features/particleGame/engine/`，場景與文案在 ParticleGameScenes。
 * 金幣沿用島頁的 addCoins，文法回寫沿用 useProgress().markGrammar，結算一次發放。
 */

'use client';

import { useCallback, useMemo } from 'react';
import { useProgress } from '../../../hooks/useProgress';
import { getGrammarById, getIslandName } from '../../../data/grammarRegistry';
import { useParticleGame } from '../../../features/particleGame/hooks/useParticleGame';
import { ParticleGameStage } from './ParticleGameStage';
import { ParticleGameResult } from './ParticleGameResult';
import { useI18n } from '../../../i18n';

export function ParticleGame({ onEarnCoins }: { onEarnCoins: (amount: number) => void }) {
  const { t } = useI18n();
  const { progress, markGrammar } = useProgress();

  const lookupGrammar = useCallback((id: string) => {
    const grammar = getGrammarById(id);
    return grammar
      ? { pattern: grammar.pattern, islandId: grammar.islandId, islandName: getIslandName(grammar.islandId) }
      : undefined;
  }, []);

  const game = useParticleGame({
    completedGrammarIds: progress.completedGrammarIds,
    lookupGrammar,
    onEarnCoins,
    markGrammar,
  });

  const earned = useMemo(
    () => game.records.reduce((total, record) => total + record.coins, 0),
    [game.records],
  );

  return <div className={`pg-game${game.summary ? ' is-result' : ''}`}>
    <div className="pg-game-bar">
      <span className="pg-game-title">{t("助詞小遊戲")}</span>
      <span className="pg-game-score">{t("本輪得分 {score}", { score: game.records.reduce((total, record) => total + record.score, 0) })}</span>
      <span className="pg-game-coins">{t("金幣 +{coins}", { coins: earned })}</span>
    </div>

    {game.summary
      ? <ParticleGameResult
        summary={game.summary}
        highlights={game.highlights}
        round={game.round}
        onRestart={game.restart}
      />
      : <ParticleGameStage
        question={game.question}
        feedback={game.feedback}
        questionNumber={game.index + 1}
        total={game.total}
        isLast={game.index + 1 >= game.total}
        onSelect={game.selectChoice}
        onRetry={game.retry}
        onNext={game.goNext}
      />}
  </div>;
}

export default ParticleGame;
