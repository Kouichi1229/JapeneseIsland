/**
 * 沖繩跟讀評分。
 *
 * 刻意重用卡拉 OK 模式 A 的語音辨識與模糊比對：
 * `normalizeHeard`、`hiraganaSimilarity` 與 65% 門檻都直接從 `karaokeVoice`
 * 取用，不另外複製一套語音引擎或評分公式。
 */

import { toHiragana, type KaraokeLine } from '../../../data/karaokeSongs';
import type { OkinawaExample } from '../../../data/okinawa';
import { hiraganaSimilarity, normalizeHeard } from '../../../components/games/karaoke/karaokeVoice';
import type { MicStatus } from '../../../components/games/karaoke/karaokeTypes';
import { OKINAWA_FALLBACK_AFTER_FAILURES, OKINAWA_PASS_THRESHOLD } from '../constants';

export interface FollowAlongResult {
  heard: string;
  score: number;
  passed: boolean;
}

/** 把範例句包成 KaraokeLine 的最小形狀，只為重用 normalizeHeard。 */
function asKaraokeLine(example: OkinawaExample): KaraokeLine {
  return {
    startTime: 0,
    endTime: 0,
    jp: example.furigana || example.jp,
    kana: example.kana,
    zh: example.zh,
    beats: 0,
    words: [],
    capsules: [],
  };
}

/**
 * 評分一次跟讀。分數取「漢字轉讀音後的模糊比對」與「原始辨識結果直接比對」
 * 兩者較高者，容忍漏字、增字與同音誤判。
 */
export function scoreFollowAlong(heardRaw: string, example: OkinawaExample): FollowAlongResult {
  const target = toHiragana(example.kana);
  const normalized = normalizeHeard(heardRaw, asKaraokeLine(example));
  const direct = toHiragana(heardRaw);
  const score = Math.max(hiraganaSimilarity(normalized, target), hiraganaSimilarity(direct, target));
  return {
    heard: normalized,
    score: Math.max(0, Math.min(1, score)),
    passed: score >= OKINAWA_PASS_THRESHOLD,
  };
}

/** 以 0～100 的整數顯示分數。 */
export function followAlongPercent(score: number): number {
  return Math.round(Math.max(0, Math.min(1, score)) * 100);
}

/** 真的跟讀時的回饋；只有這個來源才顯示「跟讀分數」。 */
export interface VoiceAttemptResult extends FollowAlongResult {
  via: 'voice';
}

/** 聽力選擇題備援的回饋；沒有跟讀分數，只記錄是否通過。 */
export interface ListeningFallbackResult {
  heard: string;
  passed: boolean;
  via: 'listening';
}

export type FollowAlongOutcome =
  | { kind: 'mic-blocked'; status: 'denied' | 'unsupported' | 'error' }
  | { kind: 'scored'; result: FollowAlongResult; failures: number; enterFallback: boolean };

/**
 * 判定一次收音結果。麥克風權限／裝置／辨識錯誤不算一次失敗，
 * 也不評分、不推進備援，讓玩家重新允許麥克風或主動選備援。
 */
export function resolveFollowAlongAttempt({
  micStatus,
  heard,
  example,
  failures,
}: {
  micStatus: MicStatus;
  heard: string;
  example: OkinawaExample;
  failures: number;
}): FollowAlongOutcome {
  if (micStatus === 'denied' || micStatus === 'unsupported' || micStatus === 'error') {
    return { kind: 'mic-blocked', status: micStatus };
  }
  const result = scoreFollowAlong(heard, example);
  if (result.passed) return { kind: 'scored', result, failures, enterFallback: false };
  const nextFailures = failures + 1;
  return {
    kind: 'scored',
    result,
    failures: nextFailures,
    enterFallback: nextFailures >= OKINAWA_FALLBACK_AFTER_FAILURES,
  };
}

/** 三選一備援只判斷對錯，不產生跟讀分數。 */
export function scoreListeningFallback(option: string, correctJp: string): ListeningFallbackResult {
  return { heard: option, passed: option === correctJp, via: 'listening' };
}
