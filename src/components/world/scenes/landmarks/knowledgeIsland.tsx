'use client';

import { Html } from '@react-three/drei';
import { GameIcon } from '../../../ui/GameIcons';
import { KNOWLEDGE_HALL } from '../../knowledgeIslandLayout';
import { playUiClick } from '../../../../utils/soundEffects';
import KnowledgeGate from './knowledge/Gate';
import KnowledgeLandscape from './knowledge/Landscape';
import KnowledgeMainHall from './knowledge/MainHall';

export interface KnowledgeIslandLandmarkProps {
  night: boolean;
  walkMode?: boolean;
  modalOpen?: boolean;
  /** 登島漫遊時提供：點擊樓門或主殿開啟分潤書櫃。 */
  onOpenShop?: () => void;
}

/**
 * 知識之島（學問之神島）地標：朱紅雙層樓門、天滿宮主殿、
 * 紫藤花架、朱紅太鼓橋水池、御神牛與紅白梅。
 * 主世界只負責展示；登島漫遊時樓門與主殿可點擊開啟書櫃。
 */
export default function KnowledgeIslandLandmark({ night, walkMode = false, modalOpen = false, onOpenShop }: KnowledgeIslandLandmarkProps) {
  const open = onOpenShop ? () => { playUiClick(); onOpenShop(); } : undefined;
  return <group>
    <KnowledgeLandscape night={night} />
    <KnowledgeGate night={night} onOpen={open} />
    <KnowledgeMainHall night={night} onOpen={open} />
    {walkMode && open && !modalOpen && <Html
      position={[KNOWLEDGE_HALL.x, 6.4, KNOWLEDGE_HALL.z + KNOWLEDGE_HALL.depth + 0.6]}
      center
      distanceFactor={18}
      zIndexRange={[1, 10]}
      style={{ pointerEvents: 'auto' }}
    >
      <button type="button" className="knowledge-shelf-label" onClick={(event) => { event.stopPropagation(); open(); }}>
        <GameIcon name="book" size={12} /> 知識書櫃
      </button>
    </Html>}
  </group>;
}
