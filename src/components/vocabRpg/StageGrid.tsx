import React from 'react';
import { CHAPTER_1_BOSS, CHAPTER_1_REVIEW, CHAPTER_1_STAGES } from '../../data/vocabRpg/chapters';
import { isStageUnlocked, wrongWordIdsOf, clearedStageCount } from '../../utils/vocabRpg/stageFlow';
import type { VocabRpgSaveData } from '../../utils/vocabRpg/types';
import type { VrpgT } from './text';

export interface StageGridProps {
  t: VrpgT;
  save: VocabRpgSaveData;
  onSelectStage: (stageId: string) => void;
}

function StarRow({ stars }: { stars: number }) {
  return (
    <span className="vrpg-stage-stars" aria-hidden="true">
      {'★'.repeat(stars)}{'☆'.repeat(Math.max(0, 3 - stars))}
    </span>
  );
}

/** 章節關卡格：10 個一般小關＋首領＋錯題淨化戰。 */
export const StageGrid: React.FC<StageGridProps> = ({ t, save, onSelectStage }) => (
  <>
    <div className="vrpg-card" style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <p className="vrpg-eyebrow">{t('vrpg.map.progressLabel')}</p>
      <div className="vrpg-progress-bar"><i style={{ width: `${(clearedStageCount(save) / CHAPTER_1_STAGES.length) * 100}%` }} /></div>
      <small className="vrpg-sub">{t('vrpg.island.cleared', { cleared: clearedStageCount(save), total: CHAPTER_1_STAGES.length })}</small>
      <small className="vrpg-sub">{t('vrpg.island.wrongWords', { count: wrongWordIdsOf(save).length })}</small>
    </div>

    <div className="vrpg-stage-grid">
      {CHAPTER_1_STAGES.map((stage) => {
        const unlocked = isStageUnlocked(save, stage.id);
        const stars = save.clearedStages[stage.id] ?? 0;
        return (
          <button
            key={stage.id}
            type="button"
            className={`vrpg-stage-card vrpg-card ${unlocked ? '' : 'locked'}`}
            disabled={!unlocked}
            onClick={() => onSelectStage(stage.id)}
          >
            <strong>{t('vrpg.map.stage', { n: stage.index })}</strong>
            <StarRow stars={stars} />
            <small>{t(`vrpg.yokai.${stage.enemyId}`)}</small>
          </button>
        );
      })}
    </div>

    <div className="vrpg-stage-grid">
      <button
        type="button"
        className={`vrpg-stage-card vrpg-card boss ${isStageUnlocked(save, CHAPTER_1_BOSS.id) ? '' : 'locked'}`}
        disabled={!isStageUnlocked(save, CHAPTER_1_BOSS.id)}
        onClick={() => onSelectStage(CHAPTER_1_BOSS.id)}
      >
        <strong>{t('vrpg.map.bossStage')}</strong>
        <StarRow stars={save.clearedStages[CHAPTER_1_BOSS.id] ?? 0} />
        <small>{t('vrpg.prompt.bossReverse')}</small>
      </button>
      <button
        type="button"
        className={`vrpg-stage-card vrpg-card ${isStageUnlocked(save, CHAPTER_1_REVIEW.id) ? '' : 'locked'}`}
        disabled={!isStageUnlocked(save, CHAPTER_1_REVIEW.id)}
        onClick={() => onSelectStage(CHAPTER_1_REVIEW.id)}
      >
        <strong>{t('vrpg.map.reviewStage')}</strong>
        <small>
          {isStageUnlocked(save, CHAPTER_1_REVIEW.id)
            ? t('vrpg.island.wrongWords', { count: wrongWordIdsOf(save).length })
            : t('vrpg.map.reviewLocked')}
        </small>
      </button>
    </div>
  </>
);
