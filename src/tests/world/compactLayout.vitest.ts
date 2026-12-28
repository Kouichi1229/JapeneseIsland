import { describe, expect, it } from 'vitest';
import { COMING_SOON_ISLAND_IDS, WORLD_ISLAND_POSITIONS } from '../../data/worldArchipelagoLayout';

describe('世界群島緊湊座標', () => {
  const entries = Object.entries(WORLD_ISLAND_POSITIONS);

  it('23 島全在海平面且收攏於緊湊海域', () => {
    expect(entries).toHaveLength(23);
    for (const [, [x, y, z]] of entries) {
      expect(y).toBe(0);
      expect(Math.abs(x)).toBeLessThanOrEqual(125);
      expect(Math.abs(z)).toBeLessThanOrEqual(90);
    }
  });

  it('島體不重疊：任兩島中心距大於直徑 21', () => {
    for (let i = 0; i < entries.length; i += 1) {
      for (let j = i + 1; j < entries.length; j += 1) {
        const [ax, , az] = entries[i][1];
        const [bx, , bz] = entries[j][1];
        expect(Math.hypot(ax - bx, az - bz), `${entries[i][0]} vs ${entries[j][0]}`).toBeGreaterThan(21);
      }
    }
  });

  it('三大王牌主島帶 COMING SOON 標記', () => {
    expect(COMING_SOON_ISLAND_IDS).toEqual(
      expect.arrayContaining(['love-island', 'vocab-rpg-island', 'okinawa-island']),
    );
  });
});
