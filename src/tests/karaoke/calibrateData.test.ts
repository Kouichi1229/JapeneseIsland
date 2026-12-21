import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { KaraokeLine, KaraokeSong } from "@/data/karaokeSongs";
import {
  buildCalibrationExport,
  initialMarks,
  nextUnmarkedTarget,
  ratioOpeningEstimate,
  wordKey,
} from "@/components/games/karaoke/CalibrateData";

function makeLine(overrides: Partial<KaraokeLine> = {}): KaraokeLine {
  return {
    startTime: 10,
    endTime: 20,
    jp: "あ",
    kana: "あいうえおかきくけこ",
    zh: "",
    beats: 4,
    words: [
      { jp: "あ", kana: "あ", meaningZh: "" },
      { jp: "か", kana: "か", meaningZh: "" },
    ],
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

describe("卡拉 OK 校準工具資料", () => {
  it("既有 hitTime 會預填成已校準標記", () => {
    const song = makeSong([
      makeLine({
        words: [
          { jp: "あ", kana: "あ", meaningZh: "", hitTime: 12.5 },
          { jp: "か", kana: "か", meaningZh: "" },
        ],
      }),
    ]);
    const marks = initialMarks(song);
    assert.equal(marks[wordKey(0, 0)], 12.5);
    assert.equal(marks[wordKey(0, 1)], undefined);
  });

  it("ratio 推估開口時間可作為未校準提示", () => {
    const line = makeLine();
    assert.equal(ratioOpeningEstimate(line, 0), 10);
    assert.equal(ratioOpeningEstimate(line, 1), 15);
  });

  it("從目前句往後找下一個未標記單字", () => {
    const song = makeSong([
      makeLine(),
      makeLine({ startTime: 30, endTime: 40 }),
    ]);
    const marks = { [wordKey(0, 0)]: 12, [wordKey(0, 1)]: 15 };
    assert.deepEqual(nextUnmarkedTarget(song, marks, 0), { lineIndex: 1, wordIndex: 0 });

    marks[wordKey(1, 0)] = 32;
    marks[wordKey(1, 1)] = 35;
    assert.equal(nextUnmarkedTarget(song, marks, 0), null);
  });

  it("匯出 JSON 會套用句首微調與 hitTime，未標記為 null", () => {
    const song = makeSong([makeLine()]);
    const exported = buildCalibrationExport(
      song,
      { [wordKey(0, 0)]: 12.3456 },
      { 0: 0.1 },
    );
    assert.ok(exported);
    assert.equal(exported.songId, "test-song");
    assert.equal(exported.lines[0].startTime, 10.1);
    assert.equal(exported.lines[0].startDelta, 0.1);
    assert.equal(exported.lines[0].words[0].hitTime, 12.346);
    assert.equal(exported.lines[0].words[1].hitTime, null);
  });
});
