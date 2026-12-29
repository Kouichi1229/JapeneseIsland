import { describe, expect, it } from 'vitest';
import { omamoriLabelLayout } from '@/features/culture/omamoriLabel';

describe('omamoriLabelLayout', () => {
  it('keeps CJK labels on a single line', () => {
    const layout = omamoriLabelLayout('學業成就', false);
    expect(layout.lines).toEqual(['學業成就']);
    expect(layout.fontSize).toBe(10.5);
  });

  it('wraps English labels and shrinks them inside the pouch band', () => {
    const layout = omamoriLabelLayout('Protection from evil and good fortune', true);
    expect(layout.lines.length).toBeLessThanOrEqual(3);
    expect(layout.fontSize).toBeLessThanOrEqual(9.2);
    for (const line of layout.lines) {
      expect(line.length * 0.6 * layout.fontSize).toBeLessThanOrEqual(44.001);
    }
    expect(layout.baselines).toHaveLength(layout.lines.length);
  });

  it('fits realistic two-word labels', () => {
    const layout = omamoriLabelLayout('Traffic safety', true);
    expect(layout.lines).toEqual(['Traffic', 'safety']);
    expect(layout.fontSize * 0.6 * 7).toBeLessThanOrEqual(44.001);
  });

  it('centres baselines inside the name band', () => {
    const layout = omamoriLabelLayout('Traffic safety', true);
    const first = layout.baselines[0];
    const last = layout.baselines[layout.baselines.length - 1];
    expect(first).toBeGreaterThanOrEqual(112);
    expect(last).toBeLessThanOrEqual(134);
  });
});
