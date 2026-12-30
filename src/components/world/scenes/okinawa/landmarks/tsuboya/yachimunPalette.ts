/** 壺屋やちむん工坊共用的色票：赤瓦、原木、石灰岩與三種窯變釉色。 */
export const YACHIMUN_COLORS = {
  roofTile: '#B8523A',
  roofTileShade: '#9C4230',
  plaster: '#E8DFD1',
  ridge: '#6E4E34',
  woodPost: '#6E4E34',
  woodBeam: '#6E4E34',
  woodDeck: '#B99A72',
  woodShelf: '#7A5A3A',
  woodStool: '#7A5638',
  limestone: '#CFC8B6',
  limestoneShade: '#B6AE9B',
  kilnBrick: '#A84A32',
  kilnBrickShade: '#8C3B28',
  ember: '#E07A38',
  firewood: '#7A5638',
  firewoodCut: '#C39A6B',
  wheelMetal: '#3F4448',
  basin: '#8A8F93',
  wetClay: '#9C6644',
  unfiredClay: '#C29B70',
  seaGlaze: '#2E6F8E',
  amberGlaze: '#5C3A21',
  whiteGlaze: '#E8DFD1',
} as const;

/** 三種上釉成品＋未燒製素坯的材質描述。 */
export const YACHIMUN_FINISHES = [
  { id: 'bisque', color: YACHIMUN_COLORS.unfiredClay, roughness: 0.96, metalness: 0 },
  { id: 'sea-glaze', color: YACHIMUN_COLORS.seaGlaze, roughness: 0.32, metalness: 0.05 },
  { id: 'amber-glaze', color: YACHIMUN_COLORS.amberGlaze, roughness: 0.28, metalness: 0.08 },
  { id: 'karakusa-white', color: YACHIMUN_COLORS.whiteGlaze, roughness: 0.4, metalness: 0.02 },
] as const;
