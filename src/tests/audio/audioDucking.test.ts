import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isAudioDucked,
  releaseAudioDuck,
  requestAudioDuck,
  subscribeAudioDuck,
} from "@/features/audio/context/audioDucking";

describe("BGM 降音狀態", () => {
  it("單一來源請求與釋放會通知訂閱者", () => {
    const events: boolean[] = [];
    const unsubscribe = subscribeAudioDuck((ducked) => events.push(ducked));

    requestAudioDuck("mic");
    assert.equal(isAudioDucked(), true);
    releaseAudioDuck("mic");
    assert.equal(isAudioDucked(), false);

    unsubscribe();
    assert.deepEqual(events, [true, false]);
  });

  it("多個來源重疊時，全部釋放後才恢復", () => {
    const events: boolean[] = [];
    const unsubscribe = subscribeAudioDuck((ducked) => events.push(ducked));

    requestAudioDuck("mic");
    requestAudioDuck("example-voice");
    releaseAudioDuck("mic");
    assert.equal(isAudioDucked(), true);

    releaseAudioDuck("example-voice");
    assert.equal(isAudioDucked(), false);

    unsubscribe();
    assert.deepEqual(events, [true, false]);
  });

  it("重複請求同一來源不會重複通知，未知來源釋放不會改變狀態", () => {
    const events: boolean[] = [];
    const unsubscribe = subscribeAudioDuck((ducked) => events.push(ducked));

    requestAudioDuck("tts");
    requestAudioDuck("tts");
    releaseAudioDuck("unknown");
    assert.equal(isAudioDucked(), true);

    releaseAudioDuck("tts");
    assert.equal(isAudioDucked(), false);

    unsubscribe();
    assert.deepEqual(events, [true, false]);
  });
});
