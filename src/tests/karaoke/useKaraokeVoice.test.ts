import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_RECOGNITION_FAILURES,
  RECOGNITION_HEALTHY_MS,
  classifySpeechError,
  isMicBlocked,
  nextFailureCount,
  shouldRestartRecognition,
} from "@/components/games/karaoke/useKaraokeVoice";

describe("朗讀模式麥克風錯誤分類", () => {
  it("權限被拒（not-allowed / service-not-allowed）標記為 denied", () => {
    for (const code of ["not-allowed", "service-not-allowed"]) {
      const info = classifySpeechError(code);
      assert.equal(info.kind, "denied");
      assert.match(info.message, /麥克風權限/);
    }
  });

  it("audio-capture 與 network 標記為 error 並說明原因", () => {
    const capture = classifySpeechError("audio-capture");
    assert.equal(capture.kind, "error");
    assert.match(capture.message, /麥克風裝置/);

    const network = classifySpeechError("network");
    assert.equal(network.kind, "error");
    assert.match(network.message, /網路/);
  });

  it("no-speech 與 aborted 視為可重啟，不擋住跟讀", () => {
    for (const code of ["no-speech", "aborted"]) {
      const info = classifySpeechError(code);
      assert.equal(info.kind, "recoverable");
      assert.equal(info.message, "");
    }
  });

  it("未知錯誤給出明確提示而不是靜默失敗", () => {
    const info = classifySpeechError("bad-grammar");
    assert.equal(info.kind, "error");
    assert.ok(info.message.trim().length > 0);
  });
});

describe("onend 自動重啟上限", () => {
  it("連續失敗未達上限仍可重啟", () => {
    assert.equal(shouldRestartRecognition(0), true);
    assert.equal(shouldRestartRecognition(MAX_RECOGNITION_FAILURES - 1), true);
  });

  it("連續 3 次失敗後停止重啟", () => {
    assert.equal(MAX_RECOGNITION_FAILURES, 3);
    assert.equal(shouldRestartRecognition(MAX_RECOGNITION_FAILURES), false);
    assert.equal(shouldRestartRecognition(MAX_RECOGNITION_FAILURES + 1), false);
  });
});

describe("onend 失敗計數只看啟動後存活時間", () => {
  it("onstart 後不滿 2 秒就 onend：累計失敗", () => {
    assert.equal(RECOGNITION_HEALTHY_MS, 2000);
    assert.equal(nextFailureCount(0, 1000, 1500), 1);
    assert.equal(nextFailureCount(2, 1000, 1500), 3);
  });

  it("正常聆聽滿 2 秒才 onend：計數歸零", () => {
    assert.equal(nextFailureCount(2, 1000, 3000), 0);
    assert.equal(nextFailureCount(2, 1000, 9000), 0);
  });

  it("沒有成功 onstart 就 onend：視為失敗", () => {
    assert.equal(nextFailureCount(1, null, 5000), 2);
  });

  it("快速結束累計到上限後停止重啟", () => {
    let failures = 0;
    for (let i = 0; i < MAX_RECOGNITION_FAILURES; i += 1) {
      failures = nextFailureCount(failures, 1000 + i * 100, 1100 + i * 100);
    }
    assert.equal(failures, MAX_RECOGNITION_FAILURES);
    assert.equal(shouldRestartRecognition(failures), false);
  });
});

describe("麥克風狀態分流", () => {
  it("只有 denied / unsupported / error 會擋住跟讀", () => {
    assert.equal(isMicBlocked("denied"), true);
    assert.equal(isMicBlocked("unsupported"), true);
    assert.equal(isMicBlocked("error"), true);
    assert.equal(isMicBlocked("listening"), false);
    assert.equal(isMicBlocked("idle"), false);
  });
});
