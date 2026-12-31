/**
 * 相逢橋「全村瞬間亮燈」大結局的鏡頭拉遠曲線（純計算）。
 *
 * 蓋下第六枚點燈印章後，鏡頭從橋南端的過肩視角平滑升高後退，
 * 帶出相逢橋兩岸整座合掌村與莊川河面；窗光與地面投射燈由近到遠亮起。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
export interface ShirakawaFinalePose {
  position: [number, number, number];
  target: [number, number, number];
  /** 0～1 的拉遠進度。 */
  progress: number;
}

export const SHIRAKAWA_FINALE_CAMERA = {
  /** 蓋章後先停一下，讓印章卡動畫演完。 */
  holdSeconds: 0.6,
  /** 鏡頭拉遠時間（秒）。 */
  pullSeconds: 3.6,
  start: {
    position: [0, 6.6, 21],
    target: [0, 2.2, -6],
  },
  end: {
    position: [0, 13.5, 36],
    target: [0, 3.6, -18],
  },
} as const;

function smoothstep(value: number): number {
  const clamped = Math.min(1, Math.max(0, value));
  return clamped * clamped * (3 - 2 * clamped);
}

function mix(from: number, to: number, ratio: number): number {
  return from + (to - from) * ratio;
}

/** 演出第 `elapsed` 秒的鏡頭機位；尚未開始拉遠時停在起始機位。 */
export function shirakawaFinalePose(elapsed: number): ShirakawaFinalePose {
  const ratio = smoothstep((elapsed - SHIRAKAWA_FINALE_CAMERA.holdSeconds) / SHIRAKAWA_FINALE_CAMERA.pullSeconds);
  const { start, end } = SHIRAKAWA_FINALE_CAMERA;
  return {
    position: [
      mix(start.position[0], end.position[0], ratio),
      mix(start.position[1], end.position[1], ratio),
      mix(start.position[2], end.position[2], ratio),
    ],
    target: [
      mix(start.target[0], end.target[0], ratio),
      mix(start.target[1], end.target[1], ratio),
      mix(start.target[2], end.target[2], ratio),
    ],
    progress: ratio,
  };
}

/** 演出總長度：拉遠結束後鏡頭停在遠景，證書才會跳出。 */
export const SHIRAKAWA_FINALE_SECONDS =
  SHIRAKAWA_FINALE_CAMERA.holdSeconds + SHIRAKAWA_FINALE_CAMERA.pullSeconds;

/** 拉遠是否已經完成（證書在此刻之後才顯示）。 */
export function shirakawaFinaleDone(elapsed: number): boolean {
  return elapsed >= SHIRAKAWA_FINALE_SECONDS;
}
