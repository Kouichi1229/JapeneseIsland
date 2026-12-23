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
      {[0, 1, 2].map((index) => (
        <span key={index} className={index < stars ? 'vrpg-star on' : 'vrpg-star'}>
          {index < stars ? '★' : '☆'}
        </span>
      ))}
    </span>
  );
}

/** 章節關卡格：10 個一般小關＋首領＋錯題淨化戰，全部改用和風木牌繪馬質感。 */
export const StageGrid: React.FC<StageGridProps> = ({ t, save, onSelectStage }) => (
  <>
    <div className="vrpg-card vrpg-progress-card">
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
            className={`vrpg-stage-card vrpg-card shadow-sm hover:shadow-md transition-all ${unlocked ? '' : 'locked'}`}
            disabled={!unlocked}
            onClick={() => onSelectStage(stage.id)}
          >
            <strong className="vrpg-stage-card-title">{t('vrpg.map.stage', { n: stage.index })}</strong>
            <StarRow stars={stars} />
            <small className="vrpg-stage-card-enemy">{t(`vrpg.yokai.${stage.enemyId}`)}</small>
          </button>
        );
      })}
    </div>

    <div className="vrpg-stage-grid">
      <button
        type="button"
        className={`vrpg-stage-card vrpg-card boss shadow-sm hover:shadow-md transition-all ${isStageUnlocked(save, CHAPTER_1_BOSS.id) ? '' : 'locked'}`}
        disabled={!isStageUnlocked(save, CHAPTER_1_BOSS.id)}
        onClick={() => onSelectStage(CHAPTER_1_BOSS.id)}
      >
        <span className="vrpg-boss-seal" aria-hidden="true">{t('vrpg.map.bossSeal')}</span>
        <strong className="vrpg-stage-card-title">{t('vrpg.map.bossStage')}</strong>
        <StarRow stars={save.clearedStages[CHAPTER_1_BOSS.id] ?? 0} />
        <small className="vrpg-stage-card-enemy">{t('vrpg.prompt.kanji')}</small>
      </button>
      <button
        type="button"
        className={`vrpg-stage-card vrpg-card review shadow-sm hover:shadow-md transition-all ${isStageUnlocked(save, CHAPTER_1_REVIEW.id) ? '' : 'locked'}`}
        disabled={!isStageUnlocked(save, CHAPTER_1_REVIEW.id)}
        onClick={() => onSelectStage(CHAPTER_1_REVIEW.id)}
      >
        <strong className="vrpg-stage-card-title">{t('vrpg.map.reviewStage')}</strong>
        <small className="vrpg-stage-card-enemy">
          {isStageUnlocked(save, CHAPTER_1_REVIEW.id)
            ? t('vrpg.island.wrongWords', { count: wrongWordIdsOf(save).length })
            : t('vrpg.map.reviewLocked')}
        </small>
      </button>
    </div>
  </>
);
