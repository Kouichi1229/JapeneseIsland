/**
 * MP3（MPEG Layer III）長度計算（純函式，吃位元組陣列）。
 *
 * 用途：讓「行駛動畫長度對齊 AivisSpeech 廣播」這件事可以被量測與驗證。
 * `scripts/measure-okinawa-broadcast-audio.mts` 與
 * `src/tests/okinawa/okinawaBroadcastTiming.test.ts` 都讀同一份實作，
 * 因此 `okinawaRailBroadcast.ts`／`shuttleBus.ts` 的秒數表一旦過期就會被測試抓到。
 *
 * 本檔不碰檔案系統、不碰瀏覽器 API，也不引入 three／React。
 * 長度優先讀 Xing／Info（VBR）標頭的影格數，沒有標頭才逐格掃描。
 */

const MPEG1_LAYER3_BITRATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const MPEG2_LAYER3_BITRATES = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const SAMPLE_RATES: Record<number, readonly number[]> = {
  3: [44100, 48000, 32000],
  2: [22050, 24000, 16000],
  0: [11025, 12000, 8000],
};

interface Mp3FrameHeader {
  versionBits: number;
  bitrate: number;
  sampleRate: number;
  padding: number;
  mono: boolean;
  frameLength: number;
  samplesPerFrame: number;
}

function readUint32(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

function readAscii(bytes: Uint8Array, offset: number, length: number): string {
  let text = '';
  for (let index = 0; index < length; index += 1) text += String.fromCharCode(bytes[offset + index] ?? 0);
  return text;
}

/** 跳過 ID3v2 標籤（含 footer），回傳第一個可能的音訊位元組位置。 */
function skipId3v2(bytes: Uint8Array): number {
  if (bytes.length < 10 || readAscii(bytes, 0, 3) !== 'ID3') return 0;
  const size = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f);
  const hasFooter = (bytes[5] & 0x10) !== 0;
  return 10 + size + (hasFooter ? 10 : 0);
}

function parseFrameHeader(bytes: Uint8Array, offset: number): Mp3FrameHeader | null {
  if (offset + 4 > bytes.length) return null;
  const [b0, b1, b2, b3] = [bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]];
  if (b0 !== 0xff || (b1 & 0xe0) !== 0xe0) return null;
  const versionBits = (b1 >> 3) & 0x03;
  const layerBits = (b1 >> 1) & 0x03;
  const bitrateIndex = (b2 >> 4) & 0x0f;
  const sampleRateIndex = (b2 >> 2) & 0x03;
  // 本站只出 Layer III（.mp3）；保留位、自由位元率與其他 Layer 一律視為無效影格。
  if (layerBits !== 0x01 || versionBits === 0x01) return null;
  if (bitrateIndex === 0 || bitrateIndex === 0x0f || sampleRateIndex === 0x03) return null;
  const sampleRate = SAMPLE_RATES[versionBits]?.[sampleRateIndex];
  if (!sampleRate) return null;
  const table = versionBits === 3 ? MPEG1_LAYER3_BITRATES : MPEG2_LAYER3_BITRATES;
  const bitrate = table[bitrateIndex] * 1000;
  if (!bitrate) return null;
  const padding = (b2 >> 1) & 0x01;
  const samplesPerFrame = versionBits === 3 ? 1152 : 576;
  return {
    versionBits,
    bitrate,
    sampleRate,
    padding,
    mono: (b3 >> 6) === 0x03,
    frameLength: Math.floor((samplesPerFrame / 8) * bitrate / sampleRate) + padding,
    samplesPerFrame,
  };
}

/** 找出第一個合法影格，容忍串流開頭的雜訊（例如殘留的 APE 標籤）。 */
function findFirstFrame(bytes: Uint8Array, from: number): { offset: number; header: Mp3FrameHeader } | null {
  for (let offset = from; offset + 4 <= bytes.length; offset += 1) {
    const header = parseFrameHeader(bytes, offset);
    if (header && header.frameLength > 0) return { offset, header };
  }
  return null;
}

/** 讀 Xing／Info 標頭內的影格數；沒有標頭回傳 null。 */
function readXingFrames(bytes: Uint8Array, frame: { offset: number; header: Mp3FrameHeader }): number | null {
  const sideInfo = frame.header.versionBits === 3
    ? (frame.header.mono ? 17 : 32)
    : (frame.header.mono ? 9 : 17);
  const tagOffset = frame.offset + 4 + sideInfo;
  const tag = readAscii(bytes, tagOffset, 4);
  if (tag !== 'Xing' && tag !== 'Info') return null;
  const flags = readUint32(bytes, tagOffset + 4);
  if ((flags & 0x0001) === 0) return null;
  const frames = readUint32(bytes, tagOffset + 8);
  return frames > 0 ? frames : null;
}

function scanFrames(bytes: Uint8Array, frame: { offset: number; header: Mp3FrameHeader }): number {
  let samples = 0;
  let offset = frame.offset;
  while (offset + 4 <= bytes.length) {
    const header = parseFrameHeader(bytes, offset);
    if (!header || header.frameLength <= 0) break;
    samples += header.samplesPerFrame;
    offset += header.frameLength;
  }
  return samples;
}

/**
 * MP3 長度（秒）。無法解析時回傳 0，呼叫端一律視為「沒有可用音檔」，
 * 改用字幕估算長度，絕不會讓乘車動畫卡住。
 */
export function mp3DurationSeconds(bytes: Uint8Array): number {
  if (!bytes || bytes.length < 4) return 0;
  const frame = findFirstFrame(bytes, skipId3v2(bytes));
  if (!frame) return 0;
  const xingFrames = readXingFrames(bytes, frame);
  const samples = xingFrames !== null
    ? xingFrames * frame.header.samplesPerFrame
    : scanFrames(bytes, frame);
  if (samples > 0) return samples / frame.header.sampleRate;
  const audioBytes = bytes.length - frame.offset;
  return audioBytes > 0 ? (audioBytes * 8) / frame.header.bitrate : 0;
}
