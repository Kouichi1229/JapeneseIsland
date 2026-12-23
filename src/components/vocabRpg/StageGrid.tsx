import React from 'react';
import { chapterBoss, chapterReview, chapterStages } from '../../data/vocabRpg/chapters';
import { clearedStageCount, isStageUnlocked, wrongWordIdsOf } from '../../utils/vocabRpg/stageFlow';
import { CHAPTER_1_ID } from '../../utils/vocabRpg/constants';
import type { VocabRpgSaveData } from '../../utils/vocabRpg/types';
import type { VrpgT } from './text';

export interface StageGridProps {
  t: VrpgT;
  save: VocabRpgSaveData;
  onSelectStage: (stageId: string) => void;
  /** 目前戰區對應的章節；預設第一章，維持舊呼叫端行為。 */
  chapterId?: string;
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
export const StageGrid: React.FC<StageGridProps> = ({ t, save, onSelectStage, chapterId = CHAPTER_1_ID }) => {
  const stages = chapterStages(chapterId);
  const boss = chapterBoss(chapterId);
  const review = chapterReview(chapterId);
  const cleared = clearedStageCount(save, chapterId);
  const wrongCount = wrongWordIdsOf(save, chapterId).length;

  return (
    <>
      <div className="vrpg-card vrpg-progress-card">
        <p className="vrpg-eyebrow">{t('vrpg.map.progressLabel')}</p>
        <div className="vrpg-progress-bar"><i style={{ width: `${(cleared / stages.length) * 100}%` }} /></div>
        <small className="vrpg-sub">{t('vrpg.island.cleared', { cleared, total: stages.length })}</small>
        <small className="vrpg-sub">{t('vrpg.island.wrongWords', { count: wrongCount })}</small>
      </div>

      <div className="vrpg-stage-grid">
        {stages.map((stage) => {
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
          className={`vrpg-stage-card vrpg-card boss shadow-sm hover:shadow-md transition-all ${isStageUnlocked(save, boss.id) ? '' : 'locked'}`}
          disabled={!isStageUnlocked(save, boss.id)}
          onClick={() => onSelectStage(boss.id)}
        >
          <span className="vrpg-boss-seal" aria-hidden="true">{t('vrpg.map.bossSeal')}</span>
          <strong className="vrpg-stage-card-title">{t('vrpg.map.bossStage')}</strong>
          <StarRow stars={save.clearedStages[boss.id] ?? 0} />
          <small className="vrpg-stage-card-enemy">{t(`vrpg.yokai.${boss.enemyId}`)}</small>
        </button>
        <button
          type="button"
          className={`vrpg-stage-card vrpg-card review shadow-sm hover:shadow-md transition-all ${isStageUnlocked(save, review.id) ? '' : 'locked'}`}
          disabled={!isStageUnlocked(save, review.id)}
          onClick={() => onSelectStage(review.id)}
        >
          <strong className="vrpg-stage-card-title">{t('vrpg.map.reviewStage')}</strong>
          <small className="vrpg-stage-card-enemy">
            {isStageUnlocked(save, review.id)
              ? t('vrpg.island.wrongWords', { count: wrongCount })
              : t('vrpg.map.reviewLocked')}
          </small>
        </button>
      </div>
    </>
  );
};

export default StageGrid;
