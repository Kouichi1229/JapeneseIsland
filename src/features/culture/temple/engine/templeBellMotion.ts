/**
 * 弁天山鐘樓的撞鐘動畫與聲波光環（純計算）。
 *
 * 一次敲鐘分兩段：撞木先往後蓄力擺動，再往前撞上青銅大梵鐘；梵鐘被撞後
 * 以阻尼振盪來回晃動，同時由鐘身向外擴散三圈暖金色（#FFB84D）聲波光環。
 * 3D 元件只把這裡算出的角度與半徑貼到群組上，動畫節奏與守門測試共用同一份數值。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
export const TEMPLE_BELL_SWING = {
  /** 撞木往後蓄力的時間。 */
  chargeSeconds: 0.36,
  /** 撞木從後擺到撞上鐘面的時間。 */
  hitSeconds: 0.14,
  /** 撞擊後的回彈與梵鐘晃動長度。 */
  settleSeconds: 1.5,
  /** 蓄力時撞木往後的角度（弧度）。 */
  chargeAngle: -0.44,
  /** 撞上鐘面時的角度（弧度）。 */
  hitAngle: 0.3,
  /** 梵鐘被撞後的最大擺幅（弧度）。 */
  bellAmplitude: 0.16,
  /** 梵鐘阻尼振盪的角頻率（弧度／秒）。 */
  bellFrequency: 7.4,
  /** 梵鐘阻尼係數。 */
  bellDamping: 2.4,
} as const;

export interface TempleBellSwingFrame {
  /** 撞木繞屋樑的擺動角度（弧度，負值往後蓄力）。 */
  striker: number;
  /** 梵鐘的擺動角度（弧度）。 */
  bell: number;
  /** 是否已經撞上鐘面。 */
  struck: boolean;
  /** 整段動作是否結束。 */
  done: boolean;
}

function easeOutCubic(value: number): number {
  const t = Math.min(1, Math.max(0, value));
  return 1 - (1 - t) ** 3;
}

/** 第 `elapsed` 秒的撞木與梵鐘角度。 */
export function templeBellSwing(elapsed: number): TempleBellSwingFrame {
  const { chargeSeconds, hitSeconds, settleSeconds, chargeAngle, hitAngle } = TEMPLE_BELL_SWING;
  const strikeAt = chargeSeconds + hitSeconds;
  const done = elapsed >= strikeAt + settleSeconds;
  if (!(elapsed > 0)) return { striker: 0, bell: 0, struck: false, done: false };

  if (elapsed < chargeSeconds) {
    // 往後蓄力：角度由 0 平滑走到 chargeAngle。
    return { striker: chargeAngle * easeOutCubic(elapsed / chargeSeconds), bell: 0, struck: false, done };
  }
  if (elapsed < strikeAt) {
    // 往前撞：蓄力角度直接掃到撞擊角度。
    const t = (elapsed - chargeSeconds) / hitSeconds;
    return {
      striker: chargeAngle + (hitAngle - chargeAngle) * t * t,
      bell: 0,
      struck: false,
      done,
    };
  }
  // 撞擊後：撞木快速回彈並收斂，梵鐘做阻尼振盪。
  const after = elapsed - strikeAt;
  const { bellAmplitude, bellFrequency, bellDamping } = TEMPLE_BELL_SWING;
  return {
    striker: hitAngle * Math.exp(-after * 6) * Math.cos(after * 9),
    bell: bellAmplitude * Math.exp(-after * bellDamping) * Math.sin(after * bellFrequency),
    struck: true,
    done,
  };
}

/** 整段撞鐘動畫長度（秒）。 */
export const TEMPLE_BELL_SWING_SECONDS = TEMPLE_BELL_SWING.chargeSeconds
  + TEMPLE_BELL_SWING.hitSeconds
  + TEMPLE_BELL_SWING.settleSeconds;

export const TEMPLE_BELL_WAVE = {
  /** 三圈聲波光環。 */
  ringCount: 3,
  /** 每一圈光環的擴散時間（秒）。 */
  seconds: 1.6,
  /** 相鄰兩圈的起跑延遲（秒）。 */
  delaySeconds: 0.16,
  /** 光環起始與結束半徑（公尺，環繞梵鐘鐘身）。 */
  startRadius: 0.62,
  endRadius: 3.5,
  /** 起始不透明度與淡出曲線指數。 */
  startOpacity: 0.62,
  fadePower: 1.35,
  /** 暖金色聲波光環（施工單指定色）。 */
  color: '#FFB84D',
} as const;

export interface TempleBellWaveRing {
  index: number;
  /** 目前半徑（公尺）。 */
  radius: number;
  /** 目前不透明度（0～1）。 */
  opacity: number;
  /** 這一圈是否還在畫面上。 */
  visible: boolean;
}

/** 第 `elapsed` 秒時三圈聲波光環的半徑與不透明度。 */
export function templeBellWaveRings(elapsed: number): TempleBellWaveRing[] {
  const { ringCount, seconds, delaySeconds, startRadius, endRadius, startOpacity, fadePower } = TEMPLE_BELL_WAVE;
  return Array.from({ length: ringCount }, (_, index) => {
    const started = elapsed - index * delaySeconds;
    if (!(started > 0) || started >= seconds) {
      return { index, radius: startRadius, opacity: 0, visible: false };
    }
    const t = started / seconds;
    return {
      index,
      radius: startRadius + (endRadius - startRadius) * easeOutCubic(t),
      opacity: startOpacity * (1 - t) ** fadePower,
      visible: true,
    };
  });
}

/** 聲波光環是否還在演出中（超過時間就不再畫，省下每幀計算）。 */
export function templeBellWaveActive(elapsed: number): boolean {
  return elapsed >= 0 && elapsed < TEMPLE_BELL_WAVE.seconds + TEMPLE_BELL_WAVE.delaySeconds * (TEMPLE_BELL_WAVE.ringCount - 1);
}
