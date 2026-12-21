import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  deterministicShuffle,
  shuffleRandom,
} from "@/features/quiz/engine/optionShuffler";

const ITEMS = ["A", "B", "C", "D", "E"];

describe("選項亂數（optionShuffler）", () => {
  describe("deterministicShuffle", () => {
    it("同一 seed 產生相同順序", () => {
      assert.deepEqual(
        deterministicShuffle(ITEMS, "quiz-1"),
        deterministicShuffle(ITEMS, "quiz-1"),
      );
    });

    it("不同 seed 會改變順序", () => {
      assert.notDeepEqual(
        deterministicShuffle(ITEMS, "quiz-1"),
        deterministicShuffle(ITEMS, "quiz-3"),
      );
    });

    it("只換位置，不增減元素，也不改動傳入陣列", () => {
      const input = [...ITEMS];
      const result = deterministicShuffle(input, "quiz-1");
      assert.deepEqual([...result].sort(), [...ITEMS].sort());
      assert.deepEqual(input, ITEMS);
      assert.notEqual(result, input);
    });

    it("空陣列與單一元素不會出錯", () => {
      assert.deepEqual(deterministicShuffle([], "seed"), []);
      assert.deepEqual(deterministicShuffle(["only"], "seed"), ["only"]);
    });
  });

  describe("shuffleRandom", () => {
    it("保留所有元素且不改動傳入陣列", () => {
      const input = [...ITEMS];
      const result = shuffleRandom(input);
      assert.deepEqual([...result].sort(), [...ITEMS].sort());
      assert.deepEqual(input, ITEMS);
      assert.notEqual(result, input);
    });

    it("空陣列與單一元素不會出錯", () => {
      assert.deepEqual(shuffleRandom([]), []);
      assert.deepEqual(shuffleRandom(["only"]), ["only"]);
    });
  });
});
