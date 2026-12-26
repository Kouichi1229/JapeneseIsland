import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  isLoveVoicePlaying,
  playLoveVoice,
  stopLoveVoice,
} from '../../features/love/audio/loveVoicePlayer';

class FakeAudio {
  static instances: FakeAudio[] = [];

  src: string;
  preload = '';
  volume = 1;
  currentTime = 0;
  paused = true;
  pauseCalls = 0;
  loadCalls = 0;
  onplaying: (() => void) | null = null;
  oncanplaythrough: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  private readonly attrs = new Map<string, string>();
  private readonly playResolvers: Array<() => void> = [];

  constructor(src?: string) {
    this.src = src ?? '';
    FakeAudio.instances.push(this);
  }

  setAttribute(name: string, value: string) { this.attrs.set(name, value); }

  removeAttribute(name: string) {
    this.attrs.delete(name);
    if (name === 'src') this.src = '';
  }

  load() { this.loadCalls += 1; }

  pause() { this.pauseCalls += 1; this.paused = true; }

  play(): Promise<void> {
    return new Promise((resolve) => {
      this.playResolvers.push(() => {
        this.paused = false;
        resolve();
      });
    });
  }

  /** 模擬瀏覽器非同步完成的 play() Promise。 */
  resolvePlay() { this.playResolvers.shift()?.(); }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const speechCancel = vi.fn();

beforeEach(() => {
  FakeAudio.instances = [];
  speechCancel.mockClear();
  (globalThis as Record<string, unknown>).Audio = FakeAudio;
  (globalThis as Record<string, unknown>).window = {
    setTimeout: (callback: () => void, ms: number) => globalThis.setTimeout(callback, ms),
    clearTimeout: (id: number) => globalThis.clearTimeout(id),
    speechSynthesis: { cancel: speechCancel },
  };
});

afterEach(() => {
  stopLoveVoice();
  delete (globalThis as Record<string, unknown>).Audio;
  delete (globalThis as Record<string, unknown>).window;
});

describe('loveVoicePlayer 單軌互斥', () => {
  it('連續快速播音時，前一條音軌的非同步 play() 解析後會立刻被暫停與釋放', async () => {
    playLoveVoice('haru', 'race-first', 'こんにちは');
    const first = FakeAudio.instances[0];
    expect(first.src).toBe('/audio/love/haru/race-first.mp3');

    playLoveVoice('haru', 'race-second', 'おはよう');
    const second = FakeAudio.instances[1];

    expect(FakeAudio.instances).toHaveLength(2);
    expect(first.pauseCalls).toBeGreaterThanOrEqual(1);
    expect(first.src).toBe('');

    // 舊音軌的 play() 現在才解析：序號已過期，必須保持暫停且不得出聲。
    first.resolvePlay();
    await flush();
    first.oncanplaythrough?.();
    first.onplaying?.();
    expect(first.paused).toBe(true);
    expect(first.src).toBe('');
    expect(isLoveVoicePlaying()).toBe(false);

    second.onplaying?.();
    expect(isLoveVoicePlaying()).toBe(true);
  });

  it('stopLoveVoice 之後才解析的 play() 也不得出聲', async () => {
    playLoveVoice('momo', 'race-stop', 'やっほー');
    const audio = FakeAudio.instances[0];

    stopLoveVoice();
    audio.resolvePlay();
    await flush();
    audio.onplaying?.();

    expect(audio.paused).toBe(true);
    expect(audio.src).toBe('');
    expect(isLoveVoicePlaying()).toBe(false);
    expect(speechCancel).toHaveBeenCalled();
  });

  it('音檔錯誤時安靜略過，不會啟動任何語音合成', async () => {
    playLoveVoice('ren', 'race-missing', '……来たんだ');
    const audio = FakeAudio.instances[0];

    audio.onerror?.();
    await flush();

    expect(audio.paused).toBe(true);
    expect(audio.src).toBe('');
    expect(isLoveVoicePlaying()).toBe(false);
    expect(speechCancel).not.toHaveBeenCalled();
  });
});
