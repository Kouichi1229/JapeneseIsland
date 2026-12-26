'use client';

import { GameIcon } from '../../ui/GameIcons';
import { LOVE_LANDMARKS } from './loveLayout';
import { loveNpcTeleportTarget } from '../../../features/love/engine/loveTeleportTargets';
import { LOVE_ZONE_BY_ID } from '../../../data/love/island';
import { LOVE_NPCS, type LoveNpcSchedule } from '../../../data/love/npcs';
import { useI18n } from '../../../i18n';

type LoveNpcRadarProps = {
  night: boolean;
  schedule: LoveNpcSchedule;
  playerPosition: { x: number; z: number };
  onTeleport: (x: number, z: number, label: string, yaw?: number) => void;
  onClose: () => void;
};

export default function LoveNpcRadar({ night, schedule, playerPosition, onTeleport, onClose }: LoveNpcRadarProps) {
  const { t } = useI18n();
  return <div className="love-radar-backdrop" role="presentation" onClick={onClose}>
    <section className={`love-radar ${night ? 'is-night' : ''}`} role="dialog" aria-modal="true" aria-labelledby="love-radar-title" onClick={(event) => event.stopPropagation()}>
      <button type="button" className="love-dialog-close" onClick={onClose} aria-label={t('關閉 NPC 雷達')}>×</button>
      <header className="love-radar-head">
        <span className="love-dialog-eyebrow"><GameIcon name="pin" size={14} /> NPC POSITION RADAR</span>
        <h3 id="love-radar-title">{t('戀愛公告欄・NPC 位置雷達')}</h3>
        <p>{t('目前時段：')}{schedule === 'day' ? t('奶茶米晴朗白天') : t('夜海燈籠時段')}{t('。點擊任一角色或地標即可一鍵瞬移。')}</p>
      </header>

      <div className="love-radar-body">
        <section>
          <h4>{t('現在出沒的 NPC')}</h4>
          <div className="love-radar-list">
            {LOVE_NPCS.map((npc) => {
              const zone = LOVE_ZONE_BY_ID.get(npc.zone);
              const active = npc.schedule === schedule;
              const distance = Math.hypot(playerPosition.x - npc.position[0], playerPosition.z - npc.position[1]);
              const target = loveNpcTeleportTarget(npc.id);
              return <button
                key={npc.id}
                type="button"
                className={`love-radar-row ${active ? 'active' : 'sleeping'}`}
                onClick={() => target && onTeleport(target.x, target.z, npc.name, target.yaw)}
              >
                <span className="love-radar-dot" style={{ background: npc.palette.accent }} />
                <span className="love-radar-main">
                  <b>{npc.name}</b>
                  <small>{t(npc.role)}・{t(zone?.eyebrow ?? '')}・{npc.schedule === 'day' ? t('白天') : t('夜海')}</small>
                </span>
                <span className="love-radar-meta">
                  <em>{active ? `${Math.round(distance)}m` : t('未出沒')}</em>
                  <i>{active ? t('瞬移') : t('等待')}</i>
                </span>
              </button>;
            })}
          </div>
        </section>

        <section>
          <h4>{t('五大區塊快速瞬移')}</h4>
          <div className="love-radar-landmarks">
            {LOVE_LANDMARKS.map((landmark) => <button
              key={landmark.id}
              type="button"
              className="love-radar-landmark"
              onClick={() => onTeleport(landmark.x, landmark.z, t(landmark.name), landmark.yaw)}
            >
              <GameIcon name="bolt" size={13} /> {t(landmark.name)}
            </button>)}
          </div>
        </section>
      </div>
      <p className="love-radar-hint"><GameIcon name="heart" size={13} /> {t('站長提示：切換白天／夜海主題，就能遇見另一組角色。')}</p>
    </section>
  </div>;
}
