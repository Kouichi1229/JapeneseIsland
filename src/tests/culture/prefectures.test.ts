import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PREFECTURES, PREFECTURE_SHOP_ISLAND_IDS } from "@/data/culture/prefectures";
import { PREFECTURE_IDS } from "@/features/culture/constants";
import { islands } from "@/data/islands";

const prefectureIds = new Set<string>(PREFECTURE_IDS);

describe("47 都道府縣資料完整性（規格 §14.2）", () => {
  it("剛好 47 筆且 ID 與官方清單一致", () => {
    assert.equal(PREFECTURES.length, 47);
    assert.equal(new Set(PREFECTURES.map((item) => item.id)).size, 47);
    for (const id of PREFECTURE_IDS) {
      assert.ok(PREFECTURES.some((item) => item.id === id), `缺少 ${id}`);
    }
  });

  it("縣廳、面積、人口、鄰縣與方位線索皆不可為空", () => {
    for (const item of PREFECTURES) {
      assert.ok(item.capitalJa.trim(), `${item.id} capitalJa`);
      assert.ok(item.capitalZh.trim(), `${item.id} capitalZh`);
      assert.ok(item.areaKm2 > 0, `${item.id} areaKm2`);
      assert.ok(item.populationApprox.trim(), `${item.id} populationApprox`);
      assert.ok(Array.isArray(item.neighbors), `${item.id} neighbors`);
      assert.ok(item.locationHintZh?.trim(), `${item.id} locationHintZh`);
      assert.ok(item.locationHintJa?.trim(), `${item.id} locationHintJa`);
    }
  });

  it("美食、名勝與祭典皆已補齊，且不出現「資料整理中」", () => {
    for (const item of PREFECTURES) {
      assert.ok(item.specialtyFood, `${item.id} specialtyFood`);
      assert.ok(item.specialtyFood?.nameJa.trim(), `${item.id} specialtyFood.nameJa`);
      assert.ok(item.specialtyFood?.reading.trim(), `${item.id} specialtyFood.reading`);
      assert.ok(item.specialtyFood?.nameZh.trim(), `${item.id} specialtyFood.nameZh`);
      assert.ok(item.specialtyFood?.descriptionZh.trim(), `${item.id} specialtyFood.descriptionZh`);
      assert.ok(item.famousSpots.length >= 1, `${item.id} famousSpots`);
      assert.ok(item.festivals.length >= 1, `${item.id} festivals`);
      assert.ok(!JSON.stringify(item).includes("資料整理中"), `${item.id} 仍有資料整理中`);
    }
  });

  it("鄰縣 ID 合法、不含自己且雙向對稱", () => {
    const byId = new Map(PREFECTURES.map((item) => [item.id, item]));
    for (const item of PREFECTURES) {
      for (const neighbor of item.neighbors ?? []) {
        assert.ok(prefectureIds.has(neighbor), `${item.id} 的鄰縣 ${neighbor} 不存在`);
        assert.notEqual(neighbor, item.id, `${item.id} 不可將自己列為鄰縣`);
        const reverse = byId.get(neighbor)?.neighbors ?? [];
        assert.ok(reverse.includes(item.id), `${neighbor} 未將 ${item.id} 列為鄰縣`);
      }
    }
    assert.deepEqual(byId.get("hokkaido")?.neighbors, []);
    assert.deepEqual(byId.get("okinawa")?.neighbors, []);
  });
});

describe("主題學習島傳送連動（規格 §14.6）", () => {
  const islandIds = new Set(islands.map((island) => island.id));

  it("所有對應島嶼 ID 都存在於 islands registry", () => {
    for (const [prefectureId, ids] of Object.entries(PREFECTURE_SHOP_ISLAND_IDS)) {
      assert.ok(ids && ids.length > 0, `${prefectureId} 對應為空`);
      for (const islandId of ids ?? []) {
        assert.ok(islandIds.has(islandId), `${prefectureId} 指向不存在的島嶼 ${islandId}`);
      }
    }
  });

  it("福井＝原因與理由島、石川＝敬語與正式書面島、大分＝授受與使役被動島", () => {
    assert.deepEqual(PREFECTURE_SHOP_ISLAND_IDS.fukui, ["reason-island"]);
    assert.deepEqual(PREFECTURE_SHOP_ISLAND_IDS.ishikawa, ["keigo-island"]);
    assert.deepEqual(PREFECTURE_SHOP_ISLAND_IDS.oita, ["voice-island"]);
  });

  it("京都只剩五十音初心島，北海道對應多座島嶼", () => {
    assert.deepEqual(PREFECTURE_SHOP_ISLAND_IDS.kyoto, ["kana-island"]);
    const hokkaido = PREFECTURE_SHOP_ISLAND_IDS.hokkaido ?? [];
    assert.ok(hokkaido.includes("adjective-island"));
    assert.ok(hokkaido.includes("photogenic-canal-island"));
    assert.ok(hokkaido.length >= 2);
  });
});
