import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { karaokeSongs } from '@/data/karaokeSongs';
import { grammarById } from '@/data/grammarRegistry';
import { islands } from '@/data/islands';

const islandIds = new Set(islands.map((island) => island.id));

describe('karaoke capsule grammarId 對映', () => {
  it('所有 grammarId 都存在於 src/data/grammars', () => {
    const invalid: string[] = [];
    for (const song of karaokeSongs) {
      for (const line of song.lines) {
        for (const capsule of line.capsules) {
          if (capsule.grammarId && !grammarById.has(capsule.grammarId)) {
            invalid.push(`${song.id}: ${capsule.term} -> ${capsule.grammarId}`);
          }
        }
      }
    }
    assert.deepEqual(invalid, []);
  });

  it('對映文法的 islandId 都指向真實島嶼', () => {
    const invalid: string[] = [];
    for (const song of karaokeSongs) {
      for (const line of song.lines) {
        for (const capsule of line.capsules) {
          if (!capsule.grammarId) continue;
          const grammar = grammarById.get(capsule.grammarId);
          if (!grammar || !islandIds.has(grammar.islandId)) {
            invalid.push(`${song.id}: ${capsule.term} -> ${capsule.grammarId}`);
          }
        }
      }
    }
    assert.deepEqual(invalid, []);
  });

  it('每首歌都至少有一個可點亮的文法', () => {
    const withoutMapping = karaokeSongs
      .filter((song) => !song.lines.some((line) => line.capsules.some((capsule) => capsule.grammarId)))
      .map((song) => song.id);
    assert.deepEqual(withoutMapping, []);
  });
});
