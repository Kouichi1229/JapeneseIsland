import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { KaraokeLine, KaraokeSong } from "@/data/karaokeSongs";
import {
  HIT_LEAD_SECONDS,
  LANE_COUNT,
  MAX_GAP_SHIFT_SECONDS,
  MIN_NOTE_GAP,
  buildChart,
} from "@/components/games/karaoke/karaokeChart";

const KANA = "あいうえおかきくけこ";

function makeLine(overrides: Partial<KaraokeLine> = {}): KaraokeLine {
  return {
    startTime: 10,
    endTime: 20,
    jp: "あ",
    kana: KANA,
    zh: "",
    beats: 4,
    words: [],
    capsules: [],
    ...overrides,
  };
}

function makeSong(lines: KaraokeLine[]): KaraokeSong {
  return {
    id: "test-song",
    title: "テスト",
    titleKana: "てすと",
    artist: "テスト",
    artistKana: "てすと",
    era: "2020s",
    year: 2024,
    level: "N5",
    levelLabel: "N5",
    style: "jpop",
    styleLabel: "J-POP",
    tempo: 120,
    accent: "#fff",
    description: "",
    videoId: "test",
    videoTitle: "test",
    channel: "test",
    segmentLabel: "test",
    lines,
  };
}

function word(jp: string, kana: string, hitTime?: number) {
  return { jp, kana, meaningZh: "", ...(hitTime == null ? {} : { hitTime }) };
}

function close(actual: number, expected: number, message?: string) {
  assert.ok(Math.abs(actual - expected) < 1e-9, message ?? `${actual} ≈ ${expected}`);
}

describe("karaokeChart 譜面落點", () => {
  it("有 hitTime 時以 hitTime - HIT_LEAD_SECONDS 為落點，優先於 ratio 推估", () => {
    const line = makeLine({
      words: [word("あ", "あ", 15), word("か", "か", 18)],
    });
    const notes = buildChart(makeSong([line]));

    assert.equal(notes.length, 2);
    // ratio 會落在 10 與 14.8；人工 hitTime 必須覆寫
    close(notes[0].hitTime, 15 - HIT_LEAD_SECONDS);
    close(notes[1].hitTime, 18 - HIT_LEAD_SECONDS);
  });

  it("hitTime 仍 clamp 在句內", () => {
    const early = buildChart(makeSong([makeLine({ words: [word("あ", "あ", 5)] })]));
    close(early[0].hitTime, 10);

    const late = buildChart(makeSong([makeLine({ words: [word("か", "か", 25)] })]));
    close(late[0].hitTime, 20 - 0.15);
  });

  it("缺 hitTime 時 ratio fallback 與現行等速推估一致", () => {
    const line = makeLine({
      words: [word("あ", "あ"), word("か", "か")],
    });
    const notes = buildChart(makeSong([line]));

    // あ ratio=0 → 10 - 0.2 clamp 到句首 10；か ratio=0.5 → 10 + 5 - 0.2
    close(notes[0].hitTime, 10);
    close(notes[1].hitTime, 14.8);
  });

  it("MIN_NOTE_GAP 推擠偏離超過上限時丟棄該卡，不硬推", () => {
    const line = makeLine({
      words: [word("あ", "あ"), word("い", "い")],
    });
    const notes = buildChart(makeSong([line]));

    // 原始落點 10 與 10.8，間隔 0.8；硬推會到 11.8，偏離 1.0 > 0.3
    assert.equal(notes.length, 1);
    assert.equal(notes[0].id, "0-0");
    assert.ok(Math.abs(11.8 - 10.8) > MAX_GAP_SHIFT_SECONDS);
  });

  it("推擠偏離在容許值內時仍保留並拉開間隔", () => {
    const line = makeLine({
      kana: "あいうえおかきくけこさしすせそたちつてとなにぬねの",
      words: [word("か", "か"), word("こ", "こ")],
    });
    const notes = buildChart(makeSong([line]));

    // 原始落點 11.8 與 13.4，間隔 1.6；推到 13.6 只偏離 0.2
    assert.equal(notes.length, 2);
    close(notes[1].hitTime, 11.8 + MIN_NOTE_GAP);
    assert.ok(Math.abs(13.6 - 13.4) <= MAX_GAP_SHIFT_SECONDS);
  });

  it("lane 分佈維持 (lineIndex*2+wordIndex) % LANE_COUNT", () => {
    const lines = Array.from({ length: 4 }, (_, index) => makeLine({
      startTime: 10 + index * 15,
      endTime: 20 + index * 15,
      words: [word("あ", "あ"), word("か", "か")],
    }));
    const notes = buildChart(makeSong(lines));

    assert.equal(notes.length, 8);
    for (const note of notes) {
      assert.equal(note.lane, (note.lineIndex * 2 + note.wordIndex) % LANE_COUNT);
      assert.ok(note.lane >= 0 && note.lane < LANE_COUNT);
    }
  });
});
