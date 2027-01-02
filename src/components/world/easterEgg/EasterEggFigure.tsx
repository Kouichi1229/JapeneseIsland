'use client';

/**
 * 彩蛋角色造型的派發器：依 `kind` 選出對應的幾何角色。
 * 造型拆成「獸形」與「人形」兩組，單檔維持在 400 行以內。
 */
import type { EasterEggCharacter } from '../../../data/easterEggNpcs';
import { CatFigure, ForestFigure, TigerFigure } from './creatureFigures';
import { BreadFigure, DetectiveFigure, MoonFigure, SlayerFigure, StudentFigure } from './humanFigures';

export type EasterEggFigureProps = { character: EasterEggCharacter; wave: boolean };

export function EasterEggFigure({ character, wave }: EasterEggFigureProps) {
  if (character.kind === 'cat') return <CatFigure character={character} wave={wave} />;
  if (character.kind === 'tiger') return <TigerFigure character={character} wave={wave} />;
  if (character.kind === 'forest') return <ForestFigure character={character} wave={wave} />;
  if (character.kind === 'detective') return <DetectiveFigure character={character} wave={wave} />;
  if (character.kind === 'bread') return <BreadFigure character={character} wave={wave} />;
  if (character.kind === 'slayer') return <SlayerFigure character={character} wave={wave} />;
  if (character.kind === 'student') return <StudentFigure character={character} wave={wave} />;
  return <MoonFigure character={character} wave={wave} />;
}

export default EasterEggFigure;
