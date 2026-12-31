'use client';

/**
 * NPC 身體入口：依衣著骨架切到和服或冬季大衣，兩者共用同一副三頭身比例。
 */
import type { ChibiNpcWardrobe } from '../../../data/character/chibiNpcRig';
import KimonoNpcBody from './chibiNpcKimono';
import WinterNpcBody from './chibiNpcWinter';

export default function ChibiNpcBody({ wardrobe }: { wardrobe: ChibiNpcWardrobe }) {
  return wardrobe.style === 'kimono'
    ? <KimonoNpcBody wardrobe={wardrobe} />
    : <WinterNpcBody wardrobe={wardrobe} />;
}
