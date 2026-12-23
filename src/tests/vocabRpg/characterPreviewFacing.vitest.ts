import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PREVIEW_FRONT_YAW, PREVIEW_IDLE_SWAY, previewYawAt } from '../../components/vocabRpg/previewPose';

const SOURCE = readFileSync(join(__dirname, '../../components/vocabRpg/CharacterPreviewCanvas.tsx'), 'utf8');

describe('角色裝備預覽：正面偏微側朝向鏡頭', () => {
  it('定格角度落在正面 3/4（0 < yaw < 45°），不會背對鏡頭', () => {
    expect(PREVIEW_FRONT_YAW).toBeGreaterThan(0);
    expect(PREVIEW_FRONT_YAW).toBeLessThan(Math.PI / 4);
    expect(previewYawAt(0, false)).toBe(PREVIEW_FRONT_YAW);
  });

  it('左右擺動始終留在正面視線內，任何時刻都不會轉到背面', () => {
    for (let time = 0; time <= 30; time += 0.25) {
      const yaw = previewYawAt(time);
      expect(Math.abs(yaw - PREVIEW_FRONT_YAW)).toBeLessThanOrEqual(PREVIEW_IDLE_SWAY + 1e-9);
      expect(Math.abs(yaw)).toBeLessThan(Math.PI / 2);
    }
  });

  it('預覽舞台採用新的朝向計算，已移除整圈自轉', () => {
    expect(SOURCE).toContain('previewYawAt(time, sway)');
    expect(SOURCE).not.toContain('SPIN_SPEED');
    expect(SOURCE).toContain('sway = true');
  });
});
