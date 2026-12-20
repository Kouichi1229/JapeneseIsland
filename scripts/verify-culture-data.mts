/**
 * 文化島資料與契約驗證腳本（專案目前無測試框架，以 `npx tsx` 執行）。
 *
 *   npm run verify:culture
 *
 * 驗證範圍：
 * 1. 47 都道府縣與 8 地方完整性、region 對應一致，以及道廳所在地／面積／人口／祭典擴充欄位
 * 2. 47 筆輪廓向量：獨立 viewBox、路徑落於框內、比例合理（東京／香川等小縣）
 * 3. 特產店島嶼 ID 全部可在既有 islandShops registry 解析
 * 4. 神社／工藝／題庫資料契約（slot 對齊 headwear/outfit/pet、獎勵道具存在且為活動限定）
 * 5. 令和年號邊界（2019-04-30 之前不得轉令和）
 * 6. Adapter 冪等性與錯誤回報
 * 7. 文化進度持久化與遷移容錯（壞 JSON／未知版本不崩潰）
 * 8. 微縮地圖佈局（47 縣市地形、marker 唯一且落在自身範圍內）
 * 9. 輪廓剪影旋轉外接框（0°–360° 旋轉後所有頂點仍在 viewBox 內）
 */
import { PREFECTURES, PREFECTURE_SHOP_ISLAND_IDS } from "@/data/culture/prefectures";
import { JAPAN_REGIONS } from "@/data/culture/regions";
import { PREFECTURE_SHAPES } from "@/data/culture/prefectureShapes";
import { SHRINES, SHRINE_EGG_BY_ID } from "@/data/culture/shrines";
import { CRAFTS } from "@/data/culture/crafts";
import { GEOGRAPHY_QUESTIONS } from "@/data/culture/geographyQuiz";
import { GEOGRAPHY_QUIZ_POOL, generateGeographyQuizRound } from "@/data/culture/geographyQuizGenerator";
import {
  DEFAULT_SANPAI_VARIANT,
  IZUMO_ANCIENT_RITE,
  SHRINE_RITUAL_VARIANTS,
  SHRINE_ROUTE_NODES,
  SHRINE_STATIONS,
  TEMIZU_STEPS,
  getSanpaiSteps,
  getShrineRouteNode,
  isIzumoAncientRite,
  isSanpaiVariantException,
} from "@/data/culture/shrineRituals";
import {
  SANPAI_ANCIENT_CLAP_MIN_GAP_MS,
  SANPAI_CLAP_MIN_GAP_MS,
  SANPAI_RHYTHM_MAX_HALF,
  SANPAI_RHYTHM_PERIOD_MS,
  clapPaceVerdict,
  createSanpaiRhythmState,
  getSanpaiClapPlan,
  isClapCountComplete,
  isRhythmHit,
  resolveRhythmAttempt,
  rhythmCursorAt,
  rhythmZoneBounds,
} from "@/features/culture/shrine/sanpaiRhythm";
import { COSMETIC_ITEMS, EVENT_LIMITED_COSMETIC_IDS, isHeadwearValue, isOutfitValue, isPetValue } from "@/data/cosmetics";
import { findIslandShop } from "@/data/islandShops";
import { OMAMORI_BY_ID, OMAMORI_IDS, OMAMORI_ITEMS } from "@/data/culture/omamori";
import { EMA_MOTIF_OPTIONS, EMA_WISH_TEMPLATES } from "@/data/culture/emaWishes";
import {
  OMIKUJI_COST,
  OMIKUJI_FORTUNES,
  OMIKUJI_FORTUNE_IDS,
  OMIKUJI_UNLUCKY_IDS,
  drawOmikuji,
  isOmikujiFortuneId,
  omikujiDateKey,
} from "@/data/culture/omikuji";
import {
  EMA_WISH_LIMIT,
  EMA_WISH_MAX_LENGTH,
  createEmaWish,
  normalizeEmaWish,
  sanitizeEmaWishes,
  sanitizeOmamoriIds,
  normalizeOmikujiTie,
  sanitizeOmikujiDate,
  sanitizeOmikujiTies,
} from "@/features/culture/keepsakes";
import { islands, islandBridges } from "@/data/islands";
import { CRAFT_WORKSHOPS } from "@/data/culture/craftWorkshops";
import {
  CRAFTS_PLATFORMS,
  CRAFTS_PLATFORM_Y,
  ISLAND_SURFACE_Y,
  craftsPlatformStair,
  getCraftsTerrainHeight,
} from "@/components/world/islandLayout";
import { completeCraftWithStore, type CraftCompletionStore } from "@/features/culture/crafts/craftCompletion";
import {
  MATCHA_WHISK_MIN_SPEED,
  MATCHA_WHISK_TARGET_STROKES,
  createWhiskMotion,
  isWhiskMotionComplete,
  sampleWhiskMotion,
  whiskMotionIntensity,
  whiskMotionProgress,
  type WhiskMotionState,
} from "@/features/culture/crafts/matchaWhisk";
import {
  INDIGO_DYE_DEEP_MS,
  INDIGO_DYE_LIGHT_MS,
  INDIGO_FOLDS,
  INDIGO_MAX_BANDS,
  INDIGO_MAX_DYE_MS,
  INDIGO_MIN_DYE_MS,
  buildIndigoPattern,
  buildIndigoPatternFromBands,
  clampIndigoBands,
  classifyIndigoDye,
  defaultIndigoBands,
  getIndigoFold,
  indigoDyeProgress,
  type IndigoBand,
  type IndigoFoldType,
  type IndigoPattern,
} from "@/features/culture/crafts/indigoDye";
import {
  WAGASHI_DOUGH_RADIUS,
  WAGASHI_GOLD_TARGET,
  WAGASHI_KNEAD_TURNS,
  WAGASHI_PRESS_MIN_LENGTH,
  WAGASHI_PRESS_TARGET,
  WAGASHI_SEASONS,
  accumulateWagashiKnead,
  addWagashiGold,
  addWagashiPress,
  buildWagashiDoughPath,
  createWagashiState,
  findWagashiPressSlot,
  getWagashiPetalAngles,
  isWagashiComplete,
  isWagashiShaped,
  placeWagashiGold,
  wagashiKneadProgress,
  wagashiPressProgress,
} from "@/features/culture/crafts/wagashiSculpt";
import type { CraftId } from "@/features/culture/types";
import { CRAFT_REWARD_SLOTS, CULTURE_STORAGE_KEY, GEOGRAPHY_MASTER_GOSHUIN_ID, GOSHUIN_ILLUSTRATIONS, GOSHUIN_STAMP_SHAPES, PREFECTURE_IDS } from "@/features/culture/constants";
import { toReiwaLabel } from "@/features/culture/date/japaneseEra";
import { createAvatarWardrobeAdapter } from "@/features/culture/adapters/avatarWardrobeAdapter";
import { createPassportAdapter } from "@/features/culture/adapters/passportAdapter";
import { createDefaultCultureProgress, migrateCultureProgress } from "@/features/culture/persistence/cultureMigration";
import { loadCultureProgress, saveCultureProgress, type CultureStorageLike } from "@/features/culture/persistence/cultureStorage";
import { buildGoshuinScene, GOSHUIN_LAYOUT, GOSHUIN_SEAL_TEXT_FILL, isGoshuinIllustration, isValidGoshuinStyle, serializeGoshuinScene } from "@/features/culture/svg/goshuinScene";
import {
  SHAMUSHO_GATE_MESSAGES_ZH,
  getGoshuinGateState,
  getShamushoGateState,
  isShrineEggCompleted,
  isShrineRitualCompleted,
} from "@/features/culture/shrineRitualGate";
import { getGoshuinDisplayItem } from "@/features/culture/selectors";
import type { CultureProgress, GoshuinRecord } from "@/features/culture/types";
import {
  expandViewBoxForRotation,
  parsePathRings,
  parseViewBox,
  rotatePoint,
  viewBoxCenter,
} from "@/features/culture/svg/prefectureGeometry";
import { MINIATURE_MAP_WIDTH, getMiniatureMapLayout } from "@/components/islands/japan-geography/miniatureGeometry";

let failures = 0;
let checks = 0;

function check(label: string, condition: boolean, detail?: unknown) {
  checks += 1;
  if (condition) return;
  failures += 1;
  console.error(`  ✗ ${label}${detail === undefined ? "" : ` → ${JSON.stringify(detail)}`}`);
}

function section(title: string) {
  console.log(`\n${title}`);
}

function assertThrows(label: string, fn: () => unknown) {
  try {
    fn();
    check(label, false, "expected throw");
  } catch {
    check(label, true);
  }
}

// ---------------------------------------------------------------- datasets
section("1. 都道府縣與地方");
check("47 都道府縣", PREFECTURES.length === 47, PREFECTURES.length);
check("ID 不重複", new Set(PREFECTURES.map((p) => p.id)).size === 47);
check("ID 與 constants 白名單一致", PREFECTURE_IDS.length === 47
  && PREFECTURE_IDS.every((id) => PREFECTURES.some((p) => p.id === id)));
check("8 地方", JAPAN_REGIONS.length === 8, JAPAN_REGIONS.length);

const regionUnion = JAPAN_REGIONS.flatMap((region) => region.prefectureIds);
check("地方涵蓋 47 縣且不重複", regionUnion.length === 47 && new Set(regionUnion).size === 47, regionUnion.length);
for (const region of JAPAN_REGIONS) {
  for (const prefectureId of region.prefectureIds) {
    const prefecture = PREFECTURES.find((p) => p.id === prefectureId);
    check(`${prefectureId} 存在於 PREFECTURES`, Boolean(prefecture));
    check(`${prefectureId} 的 regionId 與地方一致`, prefecture?.regionId === region.id, prefecture?.regionId);
  }
}
for (const prefecture of PREFECTURES) {
  check(`${prefecture.id} 有讀音`, /^[ぁ-んー]+$/.test(prefecture.reading), prefecture.reading);
  check(`${prefecture.id} 有名稱`, prefecture.nameJa.length > 0 && prefecture.nameZh.length > 0);
  check(`${prefecture.id} 至少一個景點`, prefecture.famousSpots.length > 0);
  check(`${prefecture.id} 有標籤`, prefecture.tags.length >= 1);
  check(`${prefecture.id} 有道廳／縣廳所在地`, prefecture.capitalJa.length > 0 && prefecture.capitalZh.length > 0, prefecture.capitalJa);
  check(`${prefecture.id} 面積合理`, Number.isFinite(prefecture.areaKm2) && prefecture.areaKm2 >= 1800 && prefecture.areaKm2 <= 84000, prefecture.areaKm2);
  check(`${prefecture.id} 人口格式為「約 N 萬人」`, /^約 [0-9,]+ 萬人$/.test(prefecture.populationApprox), prefecture.populationApprox);
  check(`${prefecture.id} 至少一個祭典`, prefecture.festivals.length >= 1);
  for (const festival of prefecture.festivals) {
    check(`${prefecture.id} 祭典有名稱與中文`, festival.nameJa.length > 0 && festival.nameZh.length > 0, festival.nameJa);
    check(`${prefecture.id} 祭典讀音為平假名`, /^[ぁ-んー]+$/.test(festival.reading), festival.reading);
    check(`${prefecture.id} 祭典有說明`, festival.descriptionZh.length > 0, festival.nameJa);
  }
}

const prefecturesByArea = [...PREFECTURES].sort((a, b) => a.areaKm2 - b.areaKm2);
check("面積最小為香川縣", prefecturesByArea[0].id === "kagawa", prefecturesByArea[0].id);
check("面積最大為北海道", prefecturesByArea[prefecturesByArea.length - 1].id === "hokkaido", prefecturesByArea[prefecturesByArea.length - 1].id);
check("道廳所在地不重複", new Set(PREFECTURES.map((p) => p.capitalJa)).size === 47);

// ---------------------------------------------------------------- shapes
section("2. 輪廓向量與獨立 viewBox");
check("47 筆輪廓", PREFECTURE_SHAPES.length === 47, PREFECTURE_SHAPES.length);
check("輪廓與縣市一對一", new Set(PREFECTURE_SHAPES.map((s) => s.prefectureId)).size === 47
  && PREFECTURE_SHAPES.every((shape) => PREFECTURES.some((p) => p.id === shape.prefectureId)));
check("viewBox 皆不共用同一框", new Set(PREFECTURE_SHAPES.map((s) => s.viewBox)).size === 47);

for (const shape of PREFECTURE_SHAPES) {
  const parts = shape.viewBox.split(/\s+/).map(Number);
  check(`${shape.prefectureId} viewBox 有 4 個數值`, parts.length === 4 && parts.every(Number.isFinite), shape.viewBox);
  const [minX, minY, width, height] = parts;
  check(`${shape.prefectureId} viewBox 尺寸為正`, width > 0 && height > 0, shape.viewBox);
  check(`${shape.prefectureId} 有路徑`, shape.svgPaths.length > 0);
  check(`${shape.prefectureId} 標示來源授權`, /Public Domain/.test(shape.sourceAttribution), shape.sourceAttribution);

  for (const path of shape.svgPaths) {
    check(`${shape.prefectureId} 路徑以 M 開頭`, path.startsWith("M ") && path.endsWith(" Z"));
    const numbers = path.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    check(`${shape.prefectureId} 路徑有座標對`, numbers.length % 2 === 0 && numbers.length >= 6);
    for (let i = 0; i < numbers.length; i += 2) {
      const x = numbers[i];
      const y = numbers[i + 1];
      if (x < minX - 0.01 || x > minX + width + 0.01 || y < minY - 0.01 || y > minY + height + 0.01) {
        check(`${shape.prefectureId} 座標落在 viewBox 內`, false, { x, y, viewBox: shape.viewBox });
        break;
      }
    }
  }

  const aspect = width / height;
  check(`${shape.prefectureId} 長寬比合理`, aspect > 0.3 && aspect < 3.5, aspect);
}

for (const small of ["tokyo", "kagawa", "osaka"]) {
  const shape = PREFECTURE_SHAPES.find((entry) => entry.prefectureId === small);
  const width = Number(shape?.viewBox.split(/\s+/)[2]);
  check(`${small} 為獨立放大的框（寬 < 2）`, width > 0 && width < 2, shape?.viewBox);
}
const hokkaidoWidth = Number(PREFECTURE_SHAPES.find((s) => s.prefectureId === "hokkaido")?.viewBox.split(/\s+/)[2]);
const kagawaWidth = Number(PREFECTURE_SHAPES.find((s) => s.prefectureId === "kagawa")?.viewBox.split(/\s+/)[2]);
check("小縣框明顯小於大縣框（各自縮放）", hokkaidoWidth / kagawaWidth > 3, { hokkaidoWidth, kagawaWidth });

// ---------------------------------------------------------------- shops
section("3. 特產店島嶼 ID");
const shopPrefectures = PREFECTURES.filter((p) => p.hasSpecialtyShop);
check("14 個縣市有主題學習島", shopPrefectures.length === 14, shopPrefectures.length);
for (const prefecture of shopPrefectures) {
  check(`${prefecture.id} 有 specialtyShopId`, Boolean(prefecture.specialtyShopId));
  check(`${prefecture.id} 的商店 ID 可解析`, Boolean(findIslandShop(prefecture.specialtyShopId ?? "")), prefecture.specialtyShopId);
  check(`${prefecture.id} 商店 ID 不是縣市 ID`, !PREFECTURE_IDS.includes((prefecture.specialtyShopId ?? "") as never));
}
for (const [prefectureId, islandIds] of Object.entries(PREFECTURE_SHOP_ISLAND_IDS)) {
  for (const islandId of islandIds ?? []) {
    // 規格 §14.6 已將「特產店」正名為主題學習島，連動來源以 islands registry 為準。
    check(`${prefectureId} → ${islandId} 存在於島嶼 registry`, islands.some((island) => island.id === islandId));
  }
}
check("京都府列出 1 座主題學習島", (PREFECTURE_SHOP_ISLAND_IDS.kyoto ?? []).length === 1);
check("石川縣列出 1 座主題學習島", (PREFECTURE_SHOP_ISLAND_IDS.ishikawa ?? []).length === 1);
const shopIslandIdSet = new Set(Object.values(PREFECTURE_SHOP_ISLAND_IDS).flat());
check("共 15 座主題學習島全部列出", shopIslandIdSet.size === 15, shopIslandIdSet.size);

// ---------------------------------------------------------------- shrines
section("4. 神社與御朱印");
check("8 座神社", SHRINES.length === 8, SHRINES.length);
check("神社 ID 不重複", new Set(SHRINES.map((s) => s.id)).size === 8);
check("神社 ID 不與地理達人御朱印衝突", !SHRINES.some((s) => s.id === GEOGRAPHY_MASTER_GOSHUIN_ID));
for (const shrine of SHRINES) {
  check(`${shrine.id} 縣市有效`, PREFECTURES.some((p) => p.id === shrine.prefectureId), shrine.prefectureId);
  check(`${shrine.id} 印形合法`, (GOSHUIN_STAMP_SHAPES as readonly string[]).includes(shrine.goshuinStyle.stampShape), shrine.goshuinStyle.stampShape);
  check(`${shrine.id} 顏色為 hex`, /^#[0-9a-fA-F]{6}$/.test(shrine.goshuinStyle.primaryColor)
    && /^#[0-9a-fA-F]{6}$/.test(shrine.goshuinStyle.secondaryColor));
  check(`${shrine.id} 標示原創插畫`, shrine.isOriginalIllustration === true);
  check(`${shrine.id} 有禮儀說明`, shrine.etiquetteNoteZh.length > 0);
}

// ---------------------------------------------------------------- crafts
section("5. 工藝與獎勵");
check("3 種工藝", CRAFTS.length === 3, CRAFTS.length);
check("工藝 ID 不重複", new Set(CRAFTS.map((c) => c.id)).size === 3);
check("slot 白名單為 headwear/outfit/pet", CRAFT_REWARD_SLOTS.join(",") === "headwear,outfit,pet");
for (const craft of CRAFTS) {
  check(`${craft.id} slot 合法`, (CRAFT_REWARD_SLOTS as readonly string[]).includes(craft.reward.slot), craft.reward.slot);
  const item = COSMETIC_ITEMS.find((entry) => entry.id === craft.reward.avatarItemId);
  check(`${craft.id} 獎勵道具存在`, Boolean(item), craft.reward.avatarItemId);
  check(`${craft.id} 獎勵道具分類與 slot 一致`, item?.category === craft.reward.slot, item?.category);
  check(`${craft.id} 獎勵道具為活動限定`, item?.eventLimited === true);
  const valueAccepted = item
    ? item.category === "headwear"
      ? isHeadwearValue(item.value)
      : item.category === "outfit"
        ? isOutfitValue(item.value)
        : isPetValue(item.value)
    : false;
  check(`${craft.id} 獎勵道具 value 可被換裝台辨識`, valueAccepted, item?.value);
  check(`${craft.id} 有步驟`, craft.steps.length > 0);
  check(`${craft.id} 有語彙`, craft.vocabulary.length >= 3);
}
check("獎勵 ID 不重複", new Set(CRAFTS.map((c) => c.reward.id)).size === 3);

// ---------------------------------------------------------------- quiz
section("6. 地理題庫");
check("至少 10 題", GEOGRAPHY_QUESTIONS.length >= 10, GEOGRAPHY_QUESTIONS.length);
check("題目 ID 不重複", new Set(GEOGRAPHY_QUESTIONS.map((q) => q.id)).size === GEOGRAPHY_QUESTIONS.length);
check("題幹不重複", new Set(GEOGRAPHY_QUESTIONS.map((q) => q.promptJa)).size === GEOGRAPHY_QUESTIONS.length);
for (const question of GEOGRAPHY_QUESTIONS) {
  check(`${question.id} 有 4 個選項`, question.choices.length === 4);
  check(`${question.id} 選項不重複`, new Set(question.choices).size === 4);
  check(`${question.id} 答案在選項內`, question.choices.includes(question.answer), question.answer);
  check(`${question.id} 選項皆為有效縣市`, question.choices.every((id) => PREFECTURES.some((p) => p.id === id)));
  check(`${question.id} 有詳解`, question.explanationZh.length > 0);
  check(`${question.id} 有日文題幹`, question.promptJa.length > 0);
}

section("6b. 地圖點擊測驗動態題庫");
check("四大題型至少 150 題變化", GEOGRAPHY_QUIZ_POOL.length >= 150, GEOGRAPHY_QUIZ_POOL.length);
check("題目 ID 不重複", new Set(GEOGRAPHY_QUIZ_POOL.map((q) => q.id)).size === GEOGRAPHY_QUIZ_POOL.length);
check("四大題型皆存在", new Set(GEOGRAPHY_QUIZ_POOL.map((q) => q.category)).size === 4);
for (const question of GEOGRAPHY_QUIZ_POOL) {
  check(`${question.id} 答案為有效縣市`, PREFECTURES.some((prefecture) => prefecture.id === question.answer));
  check(`${question.id} 有日文焦點`, question.focusJa.trim().length > 0);
  check(`${question.id} 有文化回饋`, question.cultureNoteZh.trim().length > 0);
}
check("10 題快速局長度正確", generateGeographyQuizRound({ length: 10, seed: "verify" }).length === 10);
check("20 題完整局長度正確", generateGeographyQuizRound({ length: 20, seed: "verify" }).length === 20);
check("同一 seed 可重現", JSON.stringify(generateGeographyQuizRound({ length: 20, seed: "verify" }))
  === JSON.stringify(generateGeographyQuizRound({ length: 20, seed: "verify" })));

// ---------------------------------------------------------------- era
section("7. 令和年號邊界");
assertThrows("2019-04-30 不可轉令和", () => toReiwaLabel(new Date("2019-04-30T14:59:59Z")));
check("2019-05-01 為令和元年", toReiwaLabel(new Date("2019-04-30T15:00:00Z")) === "令和元年五月一日", toReiwaLabel(new Date("2019-04-30T15:00:00Z")));
check("2020-01-01 為令和二年", toReiwaLabel(new Date("2020-01-01T03:00:00Z")) === "令和二年一月一日", toReiwaLabel(new Date("2020-01-01T03:00:00Z")));
check("2026-12-17 為令和八年", toReiwaLabel(new Date("2026-12-17T03:00:00Z")) === "令和八年十二月十七日", toReiwaLabel(new Date("2026-12-17T03:00:00Z")));
check("跨時區以東京日為準", toReiwaLabel(new Date("2025-12-31T16:00:00Z")) === "令和八年一月一日", toReiwaLabel(new Date("2025-12-31T16:00:00Z")));
check("東京 23:59 仍為 12/17", toReiwaLabel(new Date("2026-12-17T14:59:59Z")) === "令和八年十二月十七日", toReiwaLabel(new Date("2026-12-17T14:59:59Z")));
check("東京跨日 00:00 為 12/18", toReiwaLabel(new Date("2026-12-17T15:00:00Z")) === "令和八年十二月十八日", toReiwaLabel(new Date("2026-12-17T15:00:00Z")));

// ---------------------------------------------------------------- adapters
section("8. Adapter 冪等性");
const goshuinRecords: GoshuinRecord[] = [];
let writes = 0;
const passport = createPassportAdapter({
  getGoshuinRecords: () => goshuinRecords,
  hasGoshuin: (id) => goshuinRecords.some((record) => record.shrineId === id),
  addGoshuinRecord: (record) => {
    writes += 1;
    goshuinRecords.push(record);
    return true;
  },
});

const first = await passport.addGoshuin({ id: "ise-jingu", title: "伊勢神宮", collectedAtISO: "2026-12-17T03:00:00.000Z", source: "culture-island" });
check("首次收藏成功", first.ok === true);
const second = await passport.addGoshuin({ id: "ise-jingu", title: "伊勢神宮", collectedAtISO: "2026-12-18T03:00:00.000Z", source: "culture-island" });
check("重複收藏回報 already-collected", second.ok === true && second.reason === "already-collected", second);
check("重複收藏不重複寫入", writes === 1 && goshuinRecords.length === 1, writes);
check("收藏寫入令和標籤", goshuinRecords[0]?.eraLabel === "令和八年十二月十七日", goshuinRecords[0]?.eraLabel);

const unknown = await passport.addGoshuin({ id: "no-such-shrine", title: "?", collectedAtISO: "2026-12-17T03:00:00.000Z", source: "culture-island" });
check("未知神社被拒絕", unknown.ok === false && unknown.reason === "unknown-shrine", unknown);
const mismatch = await passport.addGoshuin({ id: "ise-jingu", title: "地理達人", collectedAtISO: "2026-12-17T03:00:00.000Z", source: "geography-master" });
check("地理達人 ID 不符被拒絕", mismatch.ok === false && mismatch.reason === "geography-master-id-mismatch", mismatch);
const preReiwa = await passport.addGoshuin({ id: "shimogamo", title: "下鴨神社", collectedAtISO: "2019-04-30T03:00:00.000Z", source: "culture-island" });
check("令和以前不可發行御朱印", preReiwa.ok === false && preReiwa.reason === "before-reiwa", preReiwa);
const master = await passport.addGoshuin({ id: GEOGRAPHY_MASTER_GOSHUIN_ID, title: "地理達人", collectedAtISO: "2026-12-17T03:00:00.000Z", source: "geography-master" });
check("地理達人御朱印可發行", master.ok === true, master);
check("護照共 2 筆（神社 + 地理達人）", passport.getGoshuinRecords().length === 2, passport.getGoshuinRecords().length);

const unlocked = new Set<string>();
let grants = 0;
const wardrobe = createAvatarWardrobeAdapter({
  getUnlockedItemIds: () => [...unlocked],
  hasItem: (itemId) => COSMETIC_ITEMS.some((item) => item.id === itemId),
  grantItem: (itemId) => {
    grants += 1;
    unlocked.add(itemId);
    return true;
  },
});
const unlockFirst = await wardrobe.unlockItem("pet:matcha-bowl");
check("免費解鎖成功", unlockFirst.ok === true);
const unlockAgain = await wardrobe.unlockItem("pet:matcha-bowl");
check("重複解鎖回報 already-unlocked", unlockAgain.ok === true && unlockAgain.reason === "already-unlocked", unlockAgain);
check("重複解鎖不重複授予", grants === 1, grants);
const unlockUnknown = await wardrobe.unlockItem("pet:dragon");
check("未知道具被拒絕", unlockUnknown.ok === false && unlockUnknown.reason === "unknown-item", unlockUnknown);

const rejectingPassport = createPassportAdapter({
  getGoshuinRecords: () => [],
  hasGoshuin: () => false,
  addGoshuinRecord: () => false,
});
const writeFailed = await rejectingPassport.addGoshuin({ id: "asakusa", title: "淺草神社", collectedAtISO: "2026-12-17T03:00:00.000Z", source: "culture-island" });
check("寫入失敗回報 write-failed", writeFailed.ok === false && writeFailed.reason === "write-failed", writeFailed);

const rejectingWardrobe = createAvatarWardrobeAdapter({
  getUnlockedItemIds: () => [],
  hasItem: (itemId) => COSMETIC_ITEMS.some((item) => item.id === itemId),
  grantItem: () => false,
});
const grantRejected = await rejectingWardrobe.unlockItem("outfit:indigo-dye-haori");
check("授予失敗回報 grant-rejected", grantRejected.ok === false && grantRejected.reason === "grant-rejected", grantRejected);

// ---------------------------------------------------------------- persistence
section("9. 持久化與遷移");
const [cultureKeyExpected, passportKey] = ["jli-culture-progress", "jli-progress"];
const cultureKey = String(CULTURE_STORAGE_KEY);
check("文化進度 key 與既有 passport key 分離", cultureKey === cultureKeyExpected && cultureKey !== passportKey, cultureKey);

class MemoryStorage implements CultureStorageLike {
  map = new Map<string, string>();
  writes: string[] = [];
  getItem(key: string) { return this.map.get(key) ?? null; }
  setItem(key: string, value: string) { this.writes.push(key); this.map.set(key, value); }
}

const storage = new MemoryStorage();
check("無資料回傳預設", loadCultureProgress(storage).diagnostics.includes("empty"));
storage.map.set(CULTURE_STORAGE_KEY, "{not json");
check("壞 JSON 回退預設", loadCultureProgress(storage).diagnostics.includes("bad-json"));
storage.map.set(CULTURE_STORAGE_KEY, JSON.stringify({ schemaVersion: 99, exploredPrefectureIds: ["tokyo"] }));
const unknownVersion = loadCultureProgress(storage);
check("未知版本回退預設並診斷", unknownVersion.progress.exploredPrefectureIds.length === 0
  && unknownVersion.diagnostics.some((d) => d.startsWith("unsupported-schema-version")));

const legacy = migrateCultureProgress({
  exploredPrefectureIds: ["tokyo", "nowhere", 42],
  completedCraftIds: ["matcha", "bogus"],
  collectedGoshuin: [
    { shrineId: "ise-jingu", collectedAtISO: "2026-01-02T00:00:00.000Z", eraLabel: "令和八年一月二日", designVersion: 1 },
    { shrineId: "ise-jingu", collectedAtISO: "2026-01-03T00:00:00.000Z", eraLabel: "令和八年一月三日", designVersion: 1 },
    { shrineId: "bad-date", collectedAtISO: "not-a-date", eraLabel: "x", designVersion: 1 },
    null,
  ],
  geographyQuizBestStreak: -3,
});
check("舊資料保留合法縣市", legacy.progress.exploredPrefectureIds.join(",") === "tokyo", legacy.progress.exploredPrefectureIds);
check("舊資料保留合法工藝", legacy.progress.completedCraftIds.join(",") === "matcha", legacy.progress.completedCraftIds);
check("御朱印去重並剔除壞資料", legacy.progress.collectedGoshuin.length === 1, legacy.progress.collectedGoshuin.length);
check("負數 streak 歸零", legacy.progress.geographyQuizBestStreak === 0);
check("缺 schemaVersion 有診斷", legacy.diagnostics.some((d) => d.startsWith("missing-schema-version")));

const roundtrip: CultureProgress = {
  ...createDefaultCultureProgress(),
  exploredPrefectureIds: ["tokyo", "kyoto"],
  completedCraftIds: ["indigo"],
  collectedGoshuin: [{ shrineId: "ise-jingu", collectedAtISO: "2026-01-02T00:00:00.000Z", eraLabel: "令和八年一月二日", designVersion: 1 }],
};
check("寫入成功", saveCultureProgress(storage, roundtrip) === true);
check("只寫入文化進度 key", storage.writes.every((key) => key === CULTURE_STORAGE_KEY), storage.writes);
const reloaded = loadCultureProgress(storage);
check("讀回內容一致", JSON.stringify(reloaded.progress) === JSON.stringify(roundtrip), reloaded.progress);
check("讀回無診斷", reloaded.diagnostics.length === 0, reloaded.diagnostics);

// ---------------------------------------------------------------- miniature map
section("10. 微縮地圖佈局");
const layout = getMiniatureMapLayout();
check("47 個縣市地形", layout.prefectures.length === 47, layout.prefectures.length);
check("地圖寬度等於設定值", Math.abs(layout.width - MINIATURE_MAP_WIDTH) < 1e-9, layout.width);
check("地圖深度為正", layout.depth > 0, layout.depth);
check("縮放比例為正", layout.scale > 0, layout.scale);
const markerKeys = new Set<string>();
let terrainVertices = 0;
let minMarkerDistance = Infinity;
const markerList = layout.prefectures.map((prefecture) => ({ id: prefecture.id, ...prefecture.marker }));
for (const prefecture of layout.prefectures) {
  const { marker, bounds } = prefecture;
  check(`${prefecture.id} marker 座標有限`, Number.isFinite(marker.x) && Number.isFinite(marker.z));
  check(`${prefecture.id} marker 落在自身範圍內`, marker.x >= bounds.minX - 1e-6
    && marker.x <= bounds.maxX + 1e-6
    && marker.z >= bounds.minZ - 1e-6
    && marker.z <= bounds.maxZ + 1e-6, { marker, bounds });
  check(`${prefecture.id} 至少一個環`, prefecture.rings.length >= 1);
  terrainVertices += prefecture.rings.reduce((sum, ring) => sum + ring.length, 0);
  markerKeys.add(`${marker.x.toFixed(3)},${marker.z.toFixed(3)}`);
}
check("47 個 marker 位置互不重疊", markerKeys.size === 47, markerKeys.size);
for (let i = 0; i < markerList.length; i += 1) {
  for (let j = i + 1; j < markerList.length; j += 1) {
    const distance = Math.hypot(markerList[i].x - markerList[j].x, markerList[i].z - markerList[j].z);
    if (distance < minMarkerDistance) minMarkerDistance = distance;
  }
}
check("最密集 marker 間距仍大於 0.3 世界單位", minMarkerDistance > 0.3, minMarkerDistance);
check("微縮地形頂點數在 8,000 預算內", terrainVertices <= 8000, terrainVertices);

// ---------------------------------------------------------------- silhouette rotation
section("11. 輪廓剪影旋轉外接框");
const rotationAngles = [0, 15, 45, 90, 137, 180, 225, 270, 315, 359];
for (const shape of PREFECTURE_SHAPES) {
  const viewBox = parseViewBox(shape.viewBox);
  check(`${shape.prefectureId} viewBox 可解析`, Boolean(viewBox), shape.viewBox);
  if (!viewBox) continue;
  const center = viewBoxCenter(viewBox);
  const points = shape.svgPaths.flatMap((path) => parsePathRings(path).flat());
  check(`${shape.prefectureId} 路徑可解析為頂點`, points.length >= 3, points.length);
  check(`${shape.prefectureId} 0° 保持原 viewBox`, expandViewBoxForRotation(shape.viewBox, 0) === shape.viewBox);
  check(`${shape.prefectureId} 360° 等同 0°`, expandViewBoxForRotation(shape.viewBox, 360) === shape.viewBox);

  for (const angle of rotationAngles) {
    const expanded = parseViewBox(expandViewBoxForRotation(shape.viewBox, angle));
    if (!expanded) {
      check(`${shape.prefectureId} ${angle}° 外接框可解析`, false);
      continue;
    }
    const epsilon = 1e-6;
    const inside = points.every((point) => {
      const rotated = rotatePoint(point, center, angle);
      return rotated.x >= expanded.minX - epsilon
        && rotated.x <= expanded.minX + expanded.width + epsilon
        && rotated.y >= expanded.minY - epsilon
        && rotated.y <= expanded.minY + expanded.height + epsilon;
    });
    check(`${shape.prefectureId} ${angle}° 旋轉後不裁切`, inside, {
      viewBox: shape.viewBox,
      expanded: expandViewBoxForRotation(shape.viewBox, angle),
    });
  }
}

// ---------------------------------------------------------------- shrine rituals
section("12. 神社參拜流程資料");
check("參道 4 個站點", SHRINE_STATIONS.length === 4, SHRINE_STATIONS.length);
check("站點順序 torii→temizuya→haiden→shamusho",
  SHRINE_STATIONS.map((station) => station.id).join(",") === "torii,temizuya,haiden,shamusho",
  SHRINE_STATIONS.map((station) => station.id));
SHRINE_STATIONS.forEach((station, index) => {
  check(`${station.id} 排序為 ${index + 1}`, station.order === index + 1, station.order);
  check(`${station.id} 有中日文說明`, station.nameJa.length > 0 && station.nameZh.length > 0 && station.descriptionZh.length > 0);
});

check("手水 4 個步驟", TEMIZU_STEPS.length === 4, TEMIZU_STEPS.length);
check("手水順序 左手→右手→漱口→立起勺子",
  TEMIZU_STEPS.map((step) => step.id).join(",") === "left-hand,right-hand,rinse-mouth,stand-ladle",
  TEMIZU_STEPS.map((step) => step.id));
TEMIZU_STEPS.forEach((step, index) => check(`手水 ${step.id} 排序為 ${index + 1}`, step.order === index + 1, step.order));

const generalSteps = getSanpaiSteps(DEFAULT_SANPAI_VARIANT);
check("一般流程共 6 個步驟", generalSteps.length === 6, generalSteps.map((step) => step.key));
check("一般流程先賽錢再搖鈴", generalSteps[0]?.action === "coin" && generalSteps[1]?.action === "bell", generalSteps.map((step) => step.action));
check("一般流程為二拜", generalSteps.find((step) => step.key === "bow-before")?.count === 2);
check("一般流程為二拍手", generalSteps.find((step) => step.action === "clap")?.count === 2);
check("一般流程為一拜", generalSteps.find((step) => step.key === "bow-after")?.count === 1);
check("一般流程順序為 賽錢→鈴→拜→拍手→許願→拜",
  generalSteps.map((step) => step.action).join(",") === "coin,bell,bow,clap,wish,bow",
  generalSteps.map((step) => step.action));
check("每個參拜步驟都有中日文說明",
  generalSteps.every((step) => step.titleJa.length > 0 && step.titleZh.length > 0 && step.instructionZh.length > 0));

const izumoVariant = SHRINE_RITUAL_VARIANTS["izumo-taisha"];
check("出雲大社為四拍手", izumoVariant?.clapCount === 4, izumoVariant?.clapCount);
const izumoSteps = izumoVariant ? getSanpaiSteps(izumoVariant) : [];
check("出雲流程拍手步驟為 4 次", izumoSteps.find((step) => step.action === "clap")?.count === 4);
check("出雲大社被標記為例外", isSanpaiVariantException("izumo-taisha"));
check("一般神社不誤標例外", !isSanpaiVariantException("ise-jingu") && !isSanpaiVariantException());
check("例外神社 ID 都存在於八社", Object.keys(SHRINE_RITUAL_VARIANTS).every((id) => SHRINES.some((shrine) => shrine.id === id)));
check("例外說明非空", Object.values(SHRINE_RITUAL_VARIANTS).every((variant) => variant.noteZh.length > 0 && variant.summaryZh.length > 0));

// ---------------------------------------------------------------- sanpai rhythm
section("12b. 賽錢節奏判定條");
check("游標起點在軌道底部", rhythmCursorAt(0) === 0, rhythmCursorAt(0));
check("游標半週期抵達頂部", rhythmCursorAt(SANPAI_RHYTHM_PERIOD_MS / 2) === 1, rhythmCursorAt(SANPAI_RHYTHM_PERIOD_MS / 2));
check("游標整週期回到原點", Math.abs(rhythmCursorAt(SANPAI_RHYTHM_PERIOD_MS)) < 1e-9);
check("游標永遠落在 0～1",
  Array.from({ length: 61 }, (_, index) => rhythmCursorAt(index * 137)).every((value) => value >= 0 && value <= 1));
const baseRhythm = createSanpaiRhythmState();
const baseZone = rhythmZoneBounds(baseRhythm.half);
check("綠色區間以軌道中央為中心", baseZone.from < 0.5 && baseZone.to > 0.5, baseZone);
check("區間內算命中", isRhythmHit(0.5, baseRhythm.half));
check("區間外不算命中", !isRhythmHit(0.02, baseRhythm.half) && !isRhythmHit(0.98, baseRhythm.half));
const firstMiss = resolveRhythmAttempt(baseRhythm, 0);
check("第一次失誤不會放寬", !firstMiss.hit && !firstMiss.widened && firstMiss.state.missStreak === 1, firstMiss.state);
const secondMiss = resolveRhythmAttempt(firstMiss.state, 0);
check("連續兩次失誤自動放寬", secondMiss.widened && secondMiss.state.half > firstMiss.state.half, secondMiss.state);
check("放寬後連續失誤歸零", secondMiss.state.missStreak === 0, secondMiss.state.missStreak);
let widenState = createSanpaiRhythmState();
for (let index = 0; index < 60; index += 1) widenState = resolveRhythmAttempt(widenState, 0).state;
check("區間放寬有上限", widenState.half <= SANPAI_RHYTHM_MAX_HALF + 1e-9, widenState.half);
const hitAttempt = resolveRhythmAttempt({ ...createSanpaiRhythmState(), missStreak: 1 }, 0.5);
check("命中後連續失誤歸零並累計命中",
  hitAttempt.hit && hitAttempt.state.missStreak === 0 && hitAttempt.state.hits === 1, hitAttempt.state);

// ---------------------------------------------------------------- shrine scene & eggs
section("12c. 八社 3D 造景與專屬彩蛋");

const GROUND_THEME_IDS = [
  "vermilion-gravel", "moss-stone", "edo-paving", "sakura-petal",
  "white-gravel", "pine-sand", "tamagaki-white", "sea-boardwalk",
] as const;
const LANDMARK_IDS = [
  "senbon-torii", "fox-statues", "omokaru-stone",
  "tadasu-forest", "mitarashi-stream", "maiden-hall", "water-fortune-table",
  "kaminarimon-lantern", "nakamise-stalls", "jokoro-incense", "omikuji-stall",
  "kawazu-sakura", "petal-drift", "copper-irimoya", "enmusubi-rail",
  "shiraishi-path", "odan-dan-stairs", "two-story-roumon", "bushi-ema-rack",
  "great-shimenawa", "chigi-roof", "inaba-rabbit",
  "shinmei-hall", "white-maku", "tamagaki-gravel", "ancient-cedar",
  "sea-surface", "overwater-corridor", "hirabutai-stage", "offshore-torii",
] as const;
const EGG_KIND_IDS = [
  "lift-stone", "water-fortune", "shake-omikuji", "tie-ribbon",
  "climb-view", "four-clap", "gravel-listen", "photo-spot",
] as const;

check("八社都有場景主題", SHRINES.every((shrine) => Boolean(shrine.scene)));
for (const shrine of SHRINES) {
  const scene = shrine.scene;
  check(`${shrine.id} 地面主題合法`, (GROUND_THEME_IDS as readonly string[]).includes(scene.groundTheme), scene.groundTheme);
  check(`${shrine.id} 地標至少 3 組`, scene.landmarks.length >= 3, scene.landmarks.length);
  check(`${shrine.id} 地標不重複`, new Set(scene.landmarks).size === scene.landmarks.length);
  check(`${shrine.id} 地標 ID 合法`,
    scene.landmarks.every((landmark) => (LANDMARK_IDS as readonly string[]).includes(landmark)));
  check(`${shrine.id} 場景主色為 hex`, /^#[0-9a-fA-F]{6}$/.test(scene.accentColor) && /^#[0-9a-fA-F]{6}$/.test(scene.skyTint));
  const egg = scene.specialEgg;
  check(`${shrine.id} 彩蛋 ID 以神社開頭`, egg.id.startsWith(shrine.id.split("-")[0]), egg.id);
  check(`${shrine.id} 彩蛋種類合法`, (EGG_KIND_IDS as readonly string[]).includes(egg.kind), egg.kind);
  check(`${shrine.id} 彩蛋中日文名稱非空`, egg.nameJa.length > 0 && egg.nameZh.length > 0 && egg.actionLabelZh.length > 0);
  check(`${shrine.id} 彩蛋有日語文化小知識`, egg.triviaJa.length > 0 && egg.triviaZh.length > 0);
  check(`${shrine.id} 彩蛋座標在境內`,
    Number.isFinite(egg.anchor.x) && Number.isFinite(egg.anchor.z)
    && Math.abs(egg.anchor.x) <= 8 && egg.anchor.z >= -20 && egg.anchor.z <= 20,
    egg.anchor);
}

check("八社地標組合互不相同", new Set(SHRINES.map((shrine) => shrine.scene.landmarks.join("|"))).size === SHRINES.length);
check("八社地面主題互不相同", new Set(SHRINES.map((shrine) => shrine.scene.groundTheme)).size === SHRINES.length);
const eggIds = SHRINES.map((shrine) => shrine.scene.specialEgg.id);
check("八個彩蛋 ID 不重複", new Set(eggIds).size === SHRINES.length, eggIds.length);
check("彩蛋索引可回查神社", eggIds.every((id) => SHRINE_EGG_BY_ID[id]?.scene.specialEgg.id === id));
const eggKinds = SHRINES.map((shrine) => shrine.scene.specialEgg.kind);
check("八種彩蛋互動各出現一次", new Set(eggKinds).size === EGG_KIND_IDS.length, eggKinds.join(","));
check("出雲大社為四拍手彩蛋", SHRINES.find((shrine) => shrine.id === "izumo-taisha")?.scene.specialEgg.kind === "four-clap");
check("嚴島神社為海上打卡彩蛋", SHRINES.find((shrine) => shrine.id === "itsukushima")?.scene.specialEgg.kind === "photo-spot");
check("伊勢神宮為玉砂利彩蛋", SHRINES.find((shrine) => shrine.id === "ise-jingu")?.scene.specialEgg.kind === "gravel-listen");

check("參道動線 5 個節點", SHRINE_ROUTE_NODES.length === 5, SHRINE_ROUTE_NODES.length);
check("動線順序為 鳥居→手水舍→拜殿→彩蛋→社務所",
  SHRINE_ROUTE_NODES.map((node) => node.id).join(",") === "torii,temizuya,haiden,egg,shamusho",
  SHRINE_ROUTE_NODES.map((node) => node.id));
SHRINE_ROUTE_NODES.forEach((node, index) => {
  check(`動線 ${node.id} 排序為 ${index + 1}`, node.order === index + 1, node.order);
  check(`動線 ${node.id} 有中日文與圖示`, node.nameJa.length > 0 && node.nameZh.length > 0 && node.icon.length > 0);
});
check("動線節點可依 ID 查找", getShrineRouteNode("egg").id === "egg" && getShrineRouteNode("shamusho").icon === "goshuin");

check("出雲古禮資料完整",
  IZUMO_ANCIENT_RITE.summaryZh === "二拜四拍手一拜"
  && IZUMO_ANCIENT_RITE.bodyJa.length > 0 && IZUMO_ANCIENT_RITE.bodyZh.length > 0);
check("只有出雲大社使用古禮", isIzumoAncientRite("izumo-taisha") && !isIzumoAncientRite("ise-jingu"));

const izumoClapPlan = getSanpaiClapPlan("izumo-taisha");
check("出雲拍手計畫為 4 次", izumoClapPlan.clapCount === 4 && izumoClapPlan.isAncientRite, izumoClapPlan.clapCount);
check("出雲拍手計畫有古禮提示", Boolean(izumoClapPlan.ancientNoteJa && izumoClapPlan.ancientNoteZh));
check("出雲拍手節奏較緊湊", izumoClapPlan.minGapMs === SANPAI_ANCIENT_CLAP_MIN_GAP_MS);
check("四拍手需完成 4 次", !isClapCountComplete(3, izumoClapPlan) && isClapCountComplete(4, izumoClapPlan));
check("拍手太快會被判定 too-fast", clapPaceVerdict(SANPAI_ANCIENT_CLAP_MIN_GAP_MS - 20, izumoClapPlan) === "too-fast");
check("拍手間隔足夠為 ok", clapPaceVerdict(SANPAI_ANCIENT_CLAP_MIN_GAP_MS + 40, izumoClapPlan) === "ok");

for (const shrine of SHRINES) {
  const plan = getSanpaiClapPlan(shrine.id);
  const expected = shrine.id === "izumo-taisha" ? 4 : 2;
  check(`${shrine.id} 拍手次數為 ${expected}`, plan.clapCount === expected, plan.clapCount);
  check(`${shrine.id} 拍手計畫摘要正確`, plan.summaryZh === (expected === 4 ? "二拜四拍手一拜" : "二拜二拍手一拜"), plan.summaryZh);
  check(`${shrine.id} 拍手節奏門檻為正`, plan.minGapMs > 0 && plan.guideZh.length > 0);
}
check("一般神社拍手門檻為預設值", getSanpaiClapPlan("fushimi-inari").minGapMs === SANPAI_CLAP_MIN_GAP_MS);
check("未指定神社時使用一般流程", getSanpaiClapPlan().clapCount === 2 && !getSanpaiClapPlan().isAncientRite);

// 社務所蓋章門檻：參拜 → 彩蛋 → 可蓋章
check("社務所門檻訊息齊全",
  Object.values(SHAMUSHO_GATE_MESSAGES_ZH).every((message) => message.length > 0));
check("未參拜時鎖住社務所",
  getShamushoGateState({ collected: false, ritualCompleted: false, eggCompleted: false }) === "ritual-required");
check("參拜後但未完成彩蛋仍鎖住",
  getShamushoGateState({ collected: false, ritualCompleted: true, eggCompleted: false }) === "egg-required");
check("參拜與彩蛋完成才可蓋章",
  getShamushoGateState({ collected: false, ritualCompleted: true, eggCompleted: true }) === "ready");
check("已收藏時顯示 collected",
  getShamushoGateState({ collected: true, ritualCompleted: true, eggCompleted: true }) === "collected");
check("彩蛋完成查詢", isShrineEggCompleted(["ise-jingu"], "ise-jingu") && !isShrineEggCompleted([], "ise-jingu"));

// 彩蛋完成度寫入文化進度並保留舊存檔
const eggLegacy = migrateCultureProgress({
  visitedShrineIds: ["ise-jingu"],
  completedShrineEggIds: ["ise-jingu", "ise-jingu", "bogus-shrine"],
});
check("舊存檔保留彩蛋完成清單", eggLegacy.progress.completedShrineEggIds.join(",") === "ise-jingu", eggLegacy.progress.completedShrineEggIds);
const eggRoundtrip: CultureProgress = {
  ...createDefaultCultureProgress(),
  completedShrineEggIds: ["fushimi-inari", "izumo-taisha"],
};
check("彩蛋完成清單可寫入", saveCultureProgress(storage, eggRoundtrip) === true);
check("彩蛋完成清單可讀回",
  loadCultureProgress(storage).progress.completedShrineEggIds.join(",") === "fushimi-inari,izumo-taisha");

// ---------------------------------------------------------------- goshuin svg
section("13. 八神社御朱印 SVG");
const goshuinSerials = new Set<string>();

interface Box { left: number; right: number; top: number; bottom: number }
function textBox(primitive: { x: number; y: number; text: string; size: number }): Box {
  const halfWidth = (primitive.size * 0.62 * Array.from(primitive.text).length) / 2;
  return {
    left: primitive.x - halfWidth,
    right: primitive.x + halfWidth,
    top: primitive.y - primitive.size * 0.9,
    bottom: primitive.y + primitive.size * 0.25,
  };
}
function boxesOverlap(a: Box, b: Box): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
const stampBox: Box = {
  left: GOSHUIN_LAYOUT.stamp.cx - GOSHUIN_LAYOUT.stamp.size / 2,
  right: GOSHUIN_LAYOUT.stamp.cx + GOSHUIN_LAYOUT.stamp.size / 2,
  top: GOSHUIN_LAYOUT.stamp.cy - GOSHUIN_LAYOUT.stamp.size / 2,
  bottom: GOSHUIN_LAYOUT.stamp.cy + GOSHUIN_LAYOUT.stamp.size / 2,
};
const cornerSealBox: Box = {
  left: GOSHUIN_LAYOUT.cornerSeal.x - GOSHUIN_LAYOUT.cornerSeal.size / 2,
  right: GOSHUIN_LAYOUT.cornerSeal.x + GOSHUIN_LAYOUT.cornerSeal.size / 2,
  top: GOSHUIN_LAYOUT.cornerSeal.y - GOSHUIN_LAYOUT.cornerSeal.size / 2,
  bottom: GOSHUIN_LAYOUT.cornerSeal.y + GOSHUIN_LAYOUT.cornerSeal.size / 2,
};
const honorificSealBox: Box = {
  left: GOSHUIN_LAYOUT.honorificSeal.cx - GOSHUIN_LAYOUT.honorificSeal.size / 2,
  right: GOSHUIN_LAYOUT.honorificSeal.cx + GOSHUIN_LAYOUT.honorificSeal.size / 2,
  top: GOSHUIN_LAYOUT.honorificSeal.cy - GOSHUIN_LAYOUT.honorificSeal.size / 2,
  bottom: GOSHUIN_LAYOUT.honorificSeal.cy + GOSHUIN_LAYOUT.honorificSeal.size / 2,
};
const innerFrame: Box = {
  left: GOSHUIN_LAYOUT.frame.inner,
  right: 240 - GOSHUIN_LAYOUT.frame.inner,
  top: GOSHUIN_LAYOUT.frame.inner,
  bottom: 320 - GOSHUIN_LAYOUT.frame.inner,
};
const insideInner = (box: Box) => box.left >= innerFrame.left && box.right <= innerFrame.right
  && box.top >= innerFrame.top && box.bottom <= innerFrame.bottom;

check("大型神紋印落在內框內", insideInner(stampBox), stampBox);
check("右下方形社名朱印落在內框內", insideInner(cornerSealBox), cornerSealBox);
check("右上奉拝印落在內框內", insideInner(honorificSealBox), honorificSealBox);
check("令和日期欄在題字欄左側", GOSHUIN_LAYOUT.dateX < GOSHUIN_LAYOUT.calligraphyX - 30,
  { dateX: GOSHUIN_LAYOUT.dateX, calligraphyX: GOSHUIN_LAYOUT.calligraphyX });
check("奉拝直書在題字欄右側", GOSHUIN_LAYOUT.honorific.x > GOSHUIN_LAYOUT.calligraphyX + 30,
  { honorificX: GOSHUIN_LAYOUT.honorific.x, calligraphyX: GOSHUIN_LAYOUT.calligraphyX });
const sixCharBlockHeight = 5 * GOSHUIN_LAYOUT.calligraphyGap + 27;
check("六字社名題字不壓右下朱印",
  GOSHUIN_LAYOUT.calligraphyCenterY + sixCharBlockHeight / 2 + 8 < cornerSealBox.top,
  { calligraphyBottom: GOSHUIN_LAYOUT.calligraphyCenterY + sixCharBlockHeight / 2 + 8, sealTop: cornerSealBox.top });
check("插畫主題白名單共 9 種", GOSHUIN_ILLUSTRATIONS.length === 9, GOSHUIN_ILLUSTRATIONS.length);

for (const shrine of SHRINES) {
  check(`${shrine.id} 樣式合法`, isValidGoshuinStyle(shrine.goshuinStyle));
  check(`${shrine.id} 題字為完整社名`, shrine.goshuinStyle.calligraphyText === shrine.nameJa,
    { calligraphy: shrine.goshuinStyle.calligraphyText, nameJa: shrine.nameJa });
  check(`${shrine.id} 配置專屬插畫`, Boolean(shrine.goshuinStyle.illustration) && isGoshuinIllustration(shrine.goshuinStyle.illustration ?? ""),
    shrine.goshuinStyle.illustration);
  const scene = buildGoshuinScene(shrine.goshuinStyle, "令和八年十二月十七日", { title: shrine.nameJa });
  check(`${shrine.id} 有固定 viewBox`, scene.viewBox === "0 0 240 320", scene.viewBox);
  check(`${shrine.id} 圖元數量合理`, scene.primitives.length >= 10, scene.primitives.length);
  check(`${shrine.id} 印形有實際幾何`, scene.primitives.some((primitive) => primitive.kind === "path" || primitive.kind === "circle" || primitive.kind === "rect"));
  check(`${shrine.id} 含和紙纖維`, scene.primitives.filter((primitive) => primitive.kind === "path" && primitive.strokeWidth === 0.55).length >= 10);
  check(`${shrine.id} 含金紅雙線框`,
    scene.primitives.some((primitive) => primitive.kind === "rect" && primitive.stroke === shrine.goshuinStyle.primaryColor && primitive.strokeWidth === 2.4)
    && scene.primitives.some((primitive) => primitive.kind === "rect" && primitive.stroke === shrine.goshuinStyle.secondaryColor && primitive.strokeWidth === 1.1));

  const layoutTexts = scene.primitives.filter((primitive) => primitive.kind === "text" && primitive.fill !== GOSHUIN_SEAL_TEXT_FILL);
  check(`${shrine.id} 題字/日期/奉拝都在內框內`,
    layoutTexts.every((primitive) => primitive.kind !== "text" || insideInner(textBox(primitive))),
    layoutTexts.filter((primitive) => primitive.kind === "text" && !insideInner(textBox(primitive))));
  check(`${shrine.id} 題字/日期不壓右下社名朱印`,
    layoutTexts.every((primitive) => primitive.kind !== "text" || !boxesOverlap(textBox(primitive), cornerSealBox)),
    layoutTexts.filter((primitive) => primitive.kind === "text" && boxesOverlap(textBox(primitive), cornerSealBox)));
  check(`${shrine.id} 題字/日期不壓奉拝印`,
    layoutTexts.every((primitive) => primitive.kind !== "text" || !boxesOverlap(textBox(primitive), honorificSealBox)),
    layoutTexts.filter((primitive) => primitive.kind === "text" && boxesOverlap(textBox(primitive), honorificSealBox)));
  const watermarkIndex = scene.primitives.findIndex((primitive) => primitive.kind === "circle"
    && primitive.cx === GOSHUIN_LAYOUT.stamp.cx && primitive.cy === GOSHUIN_LAYOUT.stamp.cy
    && primitive.r === GOSHUIN_LAYOUT.stamp.size * 0.5);
  const firstNameIndex = scene.primitives.findIndex((primitive) => primitive.kind === "text"
    && primitive.text === Array.from(shrine.nameJa)[0]);
  check(`${shrine.id} 中央神紋印為半透明浮水印且在題字之下`,
    watermarkIndex >= 0 && firstNameIndex > watermarkIndex
    && scene.primitives.some((primitive) => primitive.kind === "circle"
      && primitive.cx === GOSHUIN_LAYOUT.stamp.cx && primitive.cy === GOSHUIN_LAYOUT.stamp.cy
      && primitive.fill === shrine.goshuinStyle.primaryColor && (primitive.opacity ?? 1) <= 0.15),
    { watermarkIndex, firstNameIndex });

  const calligraphyChars = scene.primitives.filter((primitive) => primitive.kind === "text"
    && primitive.x === GOSHUIN_LAYOUT.calligraphyX && (primitive.opacity ?? 1) === 1);
  check(`${shrine.id} 直書社名逐字筆直不歪斜`,
    calligraphyChars.length === Array.from(shrine.nameJa).length
    && calligraphyChars.every((primitive) => primitive.kind === "text" && primitive.rotate === undefined),
    { count: calligraphyChars.length, expected: Array.from(shrine.nameJa).length });
  check(`${shrine.id} 御朱印不含多餘括號符號`,
    !scene.primitives.some((primitive) => primitive.kind === "text" && /[()（）]/.test(primitive.text)));

  const compactScene = buildGoshuinScene(shrine.goshuinStyle, "令和八年十二月十七日", { title: shrine.nameJa, compact: true });
  const compactTexts = compactScene.primitives.filter((primitive) => primitive.kind === "text" && primitive.fill !== GOSHUIN_SEAL_TEXT_FILL);
  check(`${shrine.id} 縮圖版題字/日期在內框內`,
    compactTexts.every((primitive) => primitive.kind !== "text" || insideInner(textBox(primitive))));
  check(`${shrine.id} 縮圖版題字不壓右下社名朱印`,
    compactTexts.every((primitive) => primitive.kind !== "text" || !boxesOverlap(textBox(primitive), cornerSealBox)));

  const svg = serializeGoshuinScene(scene);
  check(`${shrine.id} 可獨立輸出 SVG`, svg.startsWith("<svg ") && svg.endsWith("</svg>"));
  check(`${shrine.id} 含 viewBox 與尺寸`, svg.includes('viewBox="0 0 240 320"') && svg.includes('width="240"') && svg.includes('height="320"'));
  check(`${shrine.id} 不含 script 標籤`, !/<script/i.test(svg));
  check(`${shrine.id} 不含事件屬性`, !/\son[a-z]+\s*=/i.test(svg));
  check(`${shrine.id} 不含 javascript:`, !/javascript:/i.test(svg));
  check(`${shrine.id} 不含 dangerously 注入痕跡`, !/<foreignObject/i.test(svg) && !/<iframe/i.test(svg));
  check(`${shrine.id} 逐字輸出毛筆題字`,
    Array.from(shrine.goshuinStyle.calligraphyText).every((char) => svg.includes(`>${char}</text>`)));
  check(`${shrine.id} 包含令和日期`, svg.includes(">令<") && svg.includes(">八<"));
  goshuinSerials.add(svg);
}
check("八神社 SVG 互不相同", goshuinSerials.size === SHRINES.length, goshuinSerials.size);

const escapedSvg = serializeGoshuinScene(buildGoshuinScene(
  SHRINES[0].goshuinStyle,
  "令和八年十二月十七日",
  { title: '<script>alert("x")</script>' },
));
check("標題中的標籤會被轉義", escapedSvg.includes("&lt;script&gt;") && !escapedSvg.includes("<script>alert"), escapedSvg.slice(0, 120));

assertThrows("非法顏色會被拒絕", () => buildGoshuinScene(
  { ...SHRINES[0].goshuinStyle, primaryColor: "red" as never },
  "令和八年十二月十七日",
  { title: "x" },
));
assertThrows("未知印章形狀會被拒絕", () => buildGoshuinScene(
  { ...SHRINES[0].goshuinStyle, stampShape: "dragon" as never },
  "令和八年十二月十七日",
  { title: "x" },
));
assertThrows("空白題字會被拒絕", () => buildGoshuinScene(
  { ...SHRINES[0].goshuinStyle, calligraphyText: "" },
  "令和八年十二月十七日",
  { title: "x" },
));

// ---------------------------------------------------------------- shrine collection idempotency
section("14. 八神社收藏冪等性");
const shrineRecords: GoshuinRecord[] = [];
let shrineWrites = 0;
const shrinePassport = createPassportAdapter({
  getGoshuinRecords: () => shrineRecords,
  hasGoshuin: (id) => shrineRecords.some((record) => record.shrineId === id),
  addGoshuinRecord: (record) => {
    shrineWrites += 1;
    shrineRecords.push(record);
    return true;
  },
});
for (const shrine of SHRINES) {
  const result = await shrinePassport.addGoshuin({
    id: shrine.id,
    title: shrine.nameZh,
    collectedAtISO: "2026-12-17T03:00:00.000Z",
    source: "culture-island",
  });
  check(`${shrine.id} 收藏成功`, result.ok === true, result);
}
check("八神社共 8 筆紀錄", shrineRecords.length === 8, shrineRecords.length);
check("每筆都寫入令和日期", shrineRecords.every((record) => /^令和/.test(record.eraLabel)), shrineRecords.map((record) => record.eraLabel));
check("每筆設計版本為 1", shrineRecords.every((record) => record.designVersion === 1));
check("地理達人未佔用八社額度", shrineRecords.every((record) => record.shrineId !== GEOGRAPHY_MASTER_GOSHUIN_ID));

for (const shrine of SHRINES) {
  const again = await shrinePassport.addGoshuin({
    id: shrine.id,
    title: shrine.nameZh,
    collectedAtISO: "2026-12-18T03:00:00.000Z",
    source: "culture-island",
  });
  check(`${shrine.id} 重複收藏回報 already-collected`, again.ok === true && again.reason === "already-collected", again);
}
check("重複收藏不新增紀錄", shrineRecords.length === 8 && shrineWrites === 8, { records: shrineRecords.length, writes: shrineWrites });

const masterRecord = await shrinePassport.addGoshuin({
  id: GEOGRAPHY_MASTER_GOSHUIN_ID,
  title: "地理達人",
  collectedAtISO: "2026-12-17T03:00:00.000Z",
  source: "geography-master",
});
check("地理達人御朱印可獨立收藏", masterRecord.ok === true, masterRecord);
check("地理達人成為第 9 筆（不佔用八社）", shrineRecords.length === 9, shrineRecords.length);

for (const shrine of SHRINES) {
  const display = getGoshuinDisplayItem(shrine.id);
  check(`${shrine.id} 圖鑑資料可解析`, display?.source === "culture-island"
    && display.style.stampShape === shrine.goshuinStyle.stampShape
    && display.title === shrine.nameJa);
}
const masterDisplay = getGoshuinDisplayItem(GEOGRAPHY_MASTER_GOSHUIN_ID);
check("地理達人圖鑑資料可解析", masterDisplay?.source === "geography-master" && isValidGoshuinStyle(masterDisplay.style));
check("未知御朱印 ID 回傳 undefined", getGoshuinDisplayItem("no-such-goshuin") === undefined);


// ---------------------------------------------------------------- craft island & minigames
section("15. 工藝島註冊與小遊戲邏輯");
const craftIsland = islands.find((island) => island.id === "traditional-crafts");
check("工藝島已註冊", Boolean(craftIsland), "traditional-crafts");
check("工藝島屬於文化群島", craftIsland?.region === "culture", craftIsland?.region);
check("工藝島 landmarkType 為 craft-workshops", craftIsland?.landmarkType === "craft-workshops", craftIsland?.landmarkType);
check("工藝島有 3 個景點", craftIsland?.spots.length === 3, craftIsland?.spots.length);
check("工藝島有跨海橋", islandBridges.some(([from, to]) => from === "traditional-crafts" || to === "traditional-crafts"));
check("三棟工坊資料", CRAFT_WORKSHOPS.length === 3, CRAFT_WORKSHOPS.length);

// 文化群島必須獨立於文法群島：木橋只能出現在文化島彼此之間（地理 ↔ 神社 ↔ 職人）。
const cultureIslandIds = new Set(islands.filter((island) => island.region === "culture").map((island) => island.id));
const cultureBridges = islandBridges.filter(([from, to]) => cultureIslandIds.has(from) || cultureIslandIds.has(to));
const hasCultureBridge = (left: string, right: string) => cultureBridges
  .some(([from, to]) => (from === left && to === right) || (from === right && to === left));
check("文化群島木橋不跨越到文法島", cultureBridges.every(([from, to]) => cultureIslandIds.has(from) && cultureIslandIds.has(to)), cultureBridges);
check("地理島與神社島以木橋相連", hasCultureBridge("japan-geography", "shrine-goshuin"), cultureBridges);
check("神社島與職人島以木橋相連", hasCultureBridge("shrine-goshuin", "traditional-crafts"), cultureBridges);
check("文化群島恰好兩座木橋", cultureBridges.length === 2, cultureBridges);
check("文化群島不與舊群島以木橋相連", islandBridges.every(([from, to]) => cultureIslandIds.has(from) === cultureIslandIds.has(to)));

// 文化三島必須位於獨立海域：與所有非文化島保持安全距離，木橋也不得穿過任何舊島。
function pointToSegmentDistance(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const dx = bx - ax;
  const dz = bz - az;
  const lengthSquared = dx * dx + dz * dz;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lengthSquared));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

const cultureIslands = islands.filter((island) => cultureIslandIds.has(island.id));
const otherIslands = islands.filter((island) => !cultureIslandIds.has(island.id));
for (const island of cultureIslands) {
  const radius = island.radius ?? 3.5;
  const clearance = otherIslands.reduce((min, other) => Math.min(
    min,
    Math.hypot(island.position[0] - other.position[0], island.position[2] - other.position[2])
      - radius - (other.radius ?? 3.5),
  ), Infinity);
  check(`${island.id} 與舊群島保持安全距離`, clearance >= 10, clearance);
}
for (const [from, to] of cultureBridges) {
  const a = islands.find((island) => island.id === from);
  const b = islands.find((island) => island.id === to);
  if (!a || !b) {
    check(`文化木橋 ${from}-${to} 端點存在`, false);
    continue;
  }
  const clearance = otherIslands.reduce((min, other) => Math.min(
    min,
    pointToSegmentDistance(other.position[0], other.position[2], a.position[0], a.position[2], b.position[0], b.position[2])
      - (other.radius ?? 3.5),
  ), Infinity);
  check(`文化木橋 ${from}-${to} 不穿過舊島`, clearance >= 8, clearance);
}

check("工坊 craftId 不重複", new Set(CRAFT_WORKSHOPS.map((workshop) => workshop.craftId)).size === 3);
check("職人島三座獨立平台", CRAFTS_PLATFORMS.length === 3, CRAFTS_PLATFORMS.length);
for (const platform of CRAFTS_PLATFORMS) {
  check(`${platform.craftId} 平台位於職人島內`, Math.hypot(platform.x, platform.z) + Math.max(platform.halfWidth, platform.halfDepth) <= (craftIsland?.radius ?? 11.5) * 0.95);
  check(`${platform.craftId} 平台高度正確`, getCraftsTerrainHeight(platform.x, platform.z) === CRAFTS_PLATFORM_Y);
  const stair = craftsPlatformStair(platform);
  const stairMid = (stair.start + stair.end) / 2;
  const stairHeight = getCraftsTerrainHeight(platform.x, stairMid);
  check(`${platform.craftId} 石階銜接平台`, stairHeight > ISLAND_SURFACE_Y && stairHeight < CRAFTS_PLATFORM_Y);
}
for (let i = 0; i < CRAFTS_PLATFORMS.length; i += 1) {
  for (let j = i + 1; j < CRAFTS_PLATFORMS.length; j += 1) {
    const a = CRAFTS_PLATFORMS[i];
    const b = CRAFTS_PLATFORMS[j];
    const xGap = Math.abs(a.x - b.x) - (a.halfWidth + b.halfWidth);
    const zGap = Math.abs(a.z - b.z) - (a.halfDepth + b.halfDepth);
    check(`${a.craftId} 與 ${b.craftId} 平台不重疊`, Math.max(xGap, zGap) >= 0.5, { xGap, zGap });
  }
}
for (const workshop of CRAFT_WORKSHOPS) {
  check(`${workshop.craftId} 工坊對應既有工藝`, CRAFTS.some((craft) => craft.id === workshop.craftId));
  check(`${workshop.craftId} 工坊座標有效`, workshop.position.every((value) => Number.isFinite(value)));
  check(`${workshop.craftId} 工坊有中日文名稱`, workshop.buildingZh.length > 0 && workshop.buildingJa.length > 0);
}

// 抹茶：速度＋方向折返判定（不靠計時）
check("有效折返目標為正整數", Number.isInteger(MATCHA_WHISK_TARGET_STROKES) && MATCHA_WHISK_TARGET_STROKES > 0, MATCHA_WHISK_TARGET_STROKES);
check("最小有效速度為正", MATCHA_WHISK_MIN_SPEED > 0, MATCHA_WHISK_MIN_SPEED);

function oscillateWhisk(cycles: number, halfWidth = 40, stepMs = 90): WhiskMotionState {
  let motion = createWhiskMotion();
  let t = 0;
  for (let cycle = 0; cycle < cycles; cycle += 1) {
    motion = sampleWhiskMotion(motion, { x: 100 - halfWidth, y: 100, t });
    t += stepMs;
    motion = sampleWhiskMotion(motion, { x: 100 + halfWidth, y: 100, t });
    t += stepMs;
  }
  return motion;
}

const idleWhisk = (() => {
  let motion = createWhiskMotion();
  for (let t = 0; t < 2000; t += 40) motion = sampleWhiskMotion(motion, { x: 100, y: 100, t });
  return motion;
})();
check("按住不動不會累計折返", idleWhisk.strokes === 0, idleWhisk.strokes);
const singleSweep = (() => {
  let motion = createWhiskMotion();
  for (let t = 0; t <= 400; t += 40) motion = sampleWhiskMotion(motion, { x: 20 + t / 2, y: 100, t });
  return motion;
})();
check("單向刷動不算折返", singleSweep.strokes === 0, singleSweep.strokes);
const tinyWhisk = (() => {
  let motion = createWhiskMotion();
  let t = 0;
  for (let cycle = 0; cycle < 20; cycle += 1) {
    motion = sampleWhiskMotion(motion, { x: 99, y: 100, t });
    t += 200;
    motion = sampleWhiskMotion(motion, { x: 101, y: 100, t });
    t += 200;
  }
  return motion;
})();
check("位移太小不算有效刷動", tinyWhisk.strokes === 0, tinyWhisk.strokes);
const yWhisk = (() => {
  let motion = createWhiskMotion();
  let t = 0;
  for (let cycle = 0; cycle < 4; cycle += 1) {
    motion = sampleWhiskMotion(motion, { x: 100, y: 40, t });
    t += 80;
    motion = sampleWhiskMotion(motion, { x: 100, y: 160, t });
    t += 80;
  }
  return motion;
})();
check("Y 軸折返同樣有效", yWhisk.strokes > 0, yWhisk.strokes);
const steadyWhisk = oscillateWhisk(20);
check("快速來回刷動可累積折返", steadyWhisk.strokes > 0, steadyWhisk.strokes);
check("穩定刷動可完成點茶", isWhiskMotionComplete(steadyWhisk), steadyWhisk.strokes);
check("完成時進度為 100%", whiskMotionProgress(steadyWhisk) === 1);
check("刷動強度介於 0–1", whiskMotionIntensity(steadyWhisk) >= 0 && whiskMotionIntensity(steadyWhisk) <= 1);
const briefWhisk = oscillateWhisk(2);
check("短暫刷動尚未完成", !isWhiskMotionComplete(briefWhisk), briefWhisk.strokes);

// 藍染：折法、染色深淺、橡皮筋位置與決定性
check("兩種折法", INDIGO_FOLDS.length === 2, INDIGO_FOLDS.length);
check("折法 ID 不重複", new Set(INDIGO_FOLDS.map((fold) => fold.id)).size === 2);
check("淺藍門檻晚於最低浸染時間", INDIGO_DYE_LIGHT_MS > INDIGO_MIN_DYE_MS);
check("深藍門檻晚於淺藍", INDIGO_DYE_DEEP_MS > INDIGO_DYE_LIGHT_MS);
check("浸染手感上限為 5 秒", INDIGO_MAX_DYE_MS === 5000, INDIGO_MAX_DYE_MS);
check("淺藍時長判定為淺藍", classifyIndigoDye(INDIGO_DYE_LIGHT_MS) === "light");
check("深藍前一刻仍為淺藍", classifyIndigoDye(INDIGO_DYE_DEEP_MS - 1) === "light");
check("深藍時長判定為深藍", classifyIndigoDye(INDIGO_DYE_DEEP_MS) === "deep");
check("過短的浸染回傳 null", classifyIndigoDye(INDIGO_MIN_DYE_MS - 1) === null);
check("浸染進度介於 0–1", indigoDyeProgress(0) === 0 && indigoDyeProgress(INDIGO_MAX_DYE_MS) === 1 && indigoDyeProgress(999999) === 1);
check("未知折法丟 RangeError", (() => {
  try {
    getIndigoFold("origami" as IndigoFoldType);
    return false;
  } catch {
    return true;
  }
})());

const trianglePattern = buildIndigoPattern("triangle", INDIGO_DYE_LIGHT_MS);
const triangleAgain = buildIndigoPattern("triangle", INDIGO_DYE_LIGHT_MS);
check("相同藍染輸入產生相同圖案", JSON.stringify(trianglePattern) === JSON.stringify(triangleAgain));
check("同一深淺的不同毫秒數仍為相同圖案",
  JSON.stringify(buildIndigoPattern("triangle", INDIGO_DYE_LIGHT_MS + 200)) === JSON.stringify(trianglePattern));
check("不同折法產生不同圖案",
  JSON.stringify(buildIndigoPattern("accordion", INDIGO_DYE_LIGHT_MS)) !== JSON.stringify(trianglePattern));
check("不同深淺產生不同圖案",
  JSON.stringify(buildIndigoPattern("triangle", INDIGO_DYE_DEEP_MS)) !== JSON.stringify(trianglePattern));
check("橡皮筋數被折法上限夾住", buildIndigoPattern("triangle", INDIGO_DYE_LIGHT_MS, 99).bandCount === getIndigoFold("triangle").bandCount);
check("預設橡皮筋數量等於折法上限", defaultIndigoBands("triangle").length === getIndigoFold("triangle").bandCount);

function pathPoints(d: string): Array<[number, number]> {
  const numbers = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  const points: Array<[number, number]> = [];
  for (let index = 0; index + 1 < numbers.length; index += 2) points.push([numbers[index], numbers[index + 1]]);
  return points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
function pointSetsMatch(left: Array<[number, number]>, right: Array<[number, number]>): boolean {
  if (left.length !== right.length) return false;
  return left.every(([x, y], index) => Math.abs(x - right[index][0]) < 0.25 && Math.abs(y - right[index][1]) < 0.25);
}
function assertPatternSymmetry(
  label: string,
  pattern: IndigoPattern,
  transform: (point: [number, number]) => [number, number],
) {
  const motifPoints = pattern.shapes
    .filter((shape) => shape.kind === "path" && shape.d)
    .map((shape) => pathPoints(shape.d as string));
  const transformed = motifPoints.map((points) => points.map(transform).sort((a, b) => a[0] - b[0] || a[1] - b[1]));
  const matched = transformed.every((points) => motifPoints.some((candidate) => pointSetsMatch(points, candidate)));
  check(label, matched && motifPoints.length > 0, motifPoints.length);
  const inBounds = motifPoints.every((points) => points.every(([x, y]) => x >= 0 && x <= 200 && y >= 0 && y <= 200));
  check(`${label}：所有座標落在 200×200 畫布內`, inBounds);
}
function assertSymmetry(label: string, foldType: IndigoFoldType, transform: (point: [number, number]) => [number, number]) {
  assertPatternSymmetry(label, buildIndigoPattern(foldType, INDIGO_DYE_LIGHT_MS), transform);
}
assertSymmetry("三角折旋轉 180° 仍對稱", "triangle", ([x, y]) => [200 - x, 200 - y]);
assertSymmetry("蛇腹折上下鏡射仍對稱", "accordion", ([x, y]) => [x, 200 - y]);
check("藍染形狀有綁染圈數", trianglePattern.shapes.filter((shape) => shape.kind === "circle").length === trianglePattern.bandCount);

const customBands: IndigoBand[] = [
  { x: 0.34, y: 0.62, angle: 18, tension: 0.7 },
  { x: 0.66, y: 0.4, angle: -12, tension: 0.45 },
];
const customPattern = buildIndigoPatternFromBands("triangle", INDIGO_DYE_LIGHT_MS, customBands);
check("自訂橡皮筋數反映在花紋", customPattern.bandCount === 2, customPattern.bandCount);
check("每條橡皮筋都有白色結心", customPattern.shapes.filter((shape) => shape.kind === "circle").length === 2);
check("每條橡皮筋產生一對對稱防染白紋", customPattern.shapes.filter((shape) => shape.role === "resist").length === 4);
check("相同橡皮筋輸入產生相同花紋",
  JSON.stringify(customPattern) === JSON.stringify(buildIndigoPatternFromBands("triangle", INDIGO_DYE_LIGHT_MS, customBands)));
check("不同橡皮筋位置產生不同花紋",
  JSON.stringify(customPattern) !== JSON.stringify(buildIndigoPatternFromBands("triangle", INDIGO_DYE_LIGHT_MS, [customBands[0]])));
assertPatternSymmetry("自訂橡皮筋花紋仍對稱", customPattern, ([x, y]) => [200 - x, 200 - y]);
const accordionCustom = buildIndigoPatternFromBands("accordion", INDIGO_DYE_DEEP_MS, customBands);
assertPatternSymmetry("蛇腹折自訂橡皮筋仍上下對稱", accordionCustom, ([x, y]) => [x, 200 - y]);
check("橡皮筋最多保留 3 條",
  clampIndigoBands(Array.from({ length: 5 }, (_, index) => ({ x: 0.3 + index * 0.05, y: 0.5, angle: 0, tension: 0.6 }))).length === INDIGO_MAX_BANDS);
const clampedBand = clampIndigoBands([{ x: -5, y: 9, angle: 400, tension: 2 }])[0];
check("橡皮筋位置被夾在畫布安全區", clampedBand.x >= 0.24 && clampedBand.x <= 0.76 && clampedBand.y >= 0.24 && clampedBand.y <= 0.76, clampedBand);
check("橡皮筋緊度被夾在 0.15–1", clampedBand.tension >= 0.15 && clampedBand.tension <= 1, clampedBand.tension);

// 和菓子：四季、揉捏、三角棒壓紋、金箔
check("四季主題", WAGASHI_SEASONS.length === 4, WAGASHI_SEASONS.length);
check("季節 ID 不重複", new Set(WAGASHI_SEASONS.map((season) => season.id)).size === 4);
check("四季軌跡互不相同", new Set(WAGASHI_SEASONS.map((season) => JSON.stringify(season.targetPoints))).size === 4);
for (const season of WAGASHI_SEASONS) {
  check(`${season.id} 至少 5 個參考節點`, season.targetPoints.length >= 5, season.targetPoints.length);
  check(`${season.id} 節點落在畫布內`, season.targetPoints.every((point) => point.x > 0 && point.x < 200 && point.y > 0 && point.y < 200));
  check(`${season.id} 至少 2 種壓紋`, season.stampPatterns.length >= 2, season.stampPatterns.length);
  check(`${season.id} 有 ${WAGASHI_GOLD_TARGET} 片金箔位置`, season.goldFlakes.length === WAGASHI_GOLD_TARGET);
  check(`${season.id} 有日語詞彙`, season.vocabulary.ja.length > 0 && season.vocabulary.reading.length > 0);
}

const freshWagashi = createWagashiState("spring");
check("初始未塑形", !isWagashiShaped(freshWagashi));
check("初始揉捏進度為 0", wagashiKneadProgress(freshWagashi) === 0);
check("單次揉捏會累計角度", accumulateWagashiKnead(freshWagashi, 0.4).kneadAngle > 0);
check("反向揉捏會抵銷角度",
  Math.abs(accumulateWagashiKnead(accumulateWagashiKnead(freshWagashi, 0.4), -0.4).kneadAngle) < 1e-6);
check("單次揉捏角度被夾住", accumulateWagashiKnead(freshWagashi, 5).kneadAngle <= 0.5501);

let wagashiState = freshWagashi;
for (let index = 0; index < 60; index += 1) wagashiState = accumulateWagashiKnead(wagashiState, 0.5);
check("持續揉捏可塑形成圓球", isWagashiShaped(wagashiState));
check("塑形後揉捏進度為 100%", wagashiKneadProgress(wagashiState) === 1);
check("繞行圈數達到目標", wagashiState.kneadTurns >= WAGASHI_KNEAD_TURNS, wagashiState.kneadTurns);
check("未塑形時不能壓紋", addWagashiPress(freshWagashi, 0, 1).pressStrokes.length === 0);
check("太短的劃痕不算", addWagashiPress(wagashiState, 0, WAGASHI_PRESS_MIN_LENGTH - 0.01).pressStrokes.length === 0);

let pressedState = addWagashiPress(wagashiState, 0, 0.9);
check("由中心向外劃可壓出凹痕", pressedState.pressStrokes.length === 1, pressedState.pressStrokes.length);
check("凹痕吸附到最近花瓣槽位", pressedState.pressStrokes[0].slot === findWagashiPressSlot(0, []), pressedState.pressStrokes[0]);
const duplicatePress = addWagashiPress(pressedState, 0, 0.9);
check("同一角度重複壓紋會換到空槽",
  duplicatePress.pressStrokes.length === 2 && duplicatePress.pressStrokes[1].slot !== pressedState.pressStrokes[0].slot,
  duplicatePress.pressStrokes);
check("花瓣槽位數量等於壓紋目標", getWagashiPetalAngles().length === WAGASHI_PRESS_TARGET);

let petalState = wagashiState;
for (const angle of getWagashiPetalAngles()) petalState = addWagashiPress(petalState, angle, 0.85);
check("五瓣全數壓出", petalState.pressStrokes.length === WAGASHI_PRESS_TARGET, petalState.pressStrokes.length);
check("壓滿後進度為 100%", wagashiPressProgress(petalState) === 1);
check("第六道凹痕被忽略", addWagashiPress(petalState, 45, 0.9).pressStrokes.length === WAGASHI_PRESS_TARGET);
check("五個槽位互不重複", new Set(petalState.pressStrokes.map((stroke) => stroke.slot)).size === WAGASHI_PRESS_TARGET);

const goldOnce = placeWagashiGold(petalState, { x: 120, y: 80 });
check("金箔可自由落點", goldOnce.goldPlacements.length === 1, goldOnce.goldPlacements.length);
const goldClamped = placeWagashiGold(petalState, { x: 400, y: 100 });
check("超出菓子的金箔落點被夾回內圈",
  Math.hypot(goldClamped.goldPlacements[0].x - 100, goldClamped.goldPlacements[0].y - 100) <= WAGASHI_DOUGH_RADIUS - 7.9,
  goldClamped.goldPlacements[0]);
let goldState = goldOnce;
for (let index = 0; index < WAGASHI_GOLD_TARGET + 2; index += 1) goldState = addWagashiGold(goldState);
check("金箔數量上限", goldState.goldPlacements.length === WAGASHI_GOLD_TARGET, goldState.goldPlacements.length);
check("四季主題完成", isWagashiComplete(goldState));
check("缺金箔不算完成", !isWagashiComplete(petalState));

const doughStart = buildWagashiDoughPath("spring", 0);
const doughDone = buildWagashiDoughPath("spring", 1);
check("麵團路徑具決定性", doughStart === buildWagashiDoughPath("spring", 0));
check("揉捏後麵團形狀改變", doughStart !== doughDone);
function pathRadii(d: string): number[] {
  const numbers = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  const radii: number[] = [];
  for (let index = 0; index + 1 < numbers.length; index += 2) {
    radii.push(Math.hypot(numbers[index] - 100, numbers[index + 1] - 100));
  }
  return radii;
}
const startRadii = pathRadii(doughStart);
const doneRadii = pathRadii(doughDone);
check("初始麵團是不規則形狀", Math.max(...startRadii) - Math.min(...startRadii) > 6, Math.max(...startRadii) - Math.min(...startRadii));
check("揉捏完成後輪廓接近正圓",
  doneRadii.every((radius) => Math.abs(radius - WAGASHI_DOUGH_RADIUS) < 3),
  Math.max(...doneRadii.map((radius) => Math.abs(radius - WAGASHI_DOUGH_RADIUS))));
check("不同季節麵團形狀不同", buildWagashiDoughPath("spring", 0) !== buildWagashiDoughPath("autumn", 0));

// ---------------------------------------------------------------- craft rewards
section("16. 工藝獎勵解鎖冪等性");
const REQUIRED_CRAFT_REWARDS: Record<string, { itemId: string; slot: string }> = {
  matcha: { itemId: "pet:matcha-bowl", slot: "pet" },
  indigo: { itemId: "outfit:indigo-dye-haori", slot: "outfit" },
  wagashi: { itemId: "headwear:sakura-wagashi", slot: "headwear" },
};
for (const craft of CRAFTS) {
  const required = REQUIRED_CRAFT_REWARDS[craft.id];
  check(`${craft.id} 對應指定配件 ID`, craft.reward.avatarItemId === required?.itemId, craft.reward.avatarItemId);
  check(`${craft.id} 對應指定槽位`, craft.reward.slot === required?.slot, craft.reward.slot);
  check(`${craft.id} 配件為活動限定免費解鎖`, EVENT_LIMITED_COSMETIC_IDS.includes(craft.reward.avatarItemId));
}

const completedCrafts: CraftId[] = [];
const rewardedIds: string[] = [];
const grantedItems = new Set<string>();
let grantCalls = 0;
const craftWardrobe = createAvatarWardrobeAdapter({
  getUnlockedItemIds: () => [...grantedItems],
  hasItem: (itemId) => COSMETIC_ITEMS.some((item) => item.id === itemId),
  grantItem: (itemId) => {
    grantCalls += 1;
    grantedItems.add(itemId);
    return true;
  },
});
const craftStore: CraftCompletionStore = {
  getCompletedCraftIds: () => completedCrafts,
  markCraftCompleted: (craftId, rewardId) => {
    completedCrafts.push(craftId);
    rewardedIds.push(rewardId);
  },
  wardrobe: craftWardrobe,
};

for (const craft of CRAFTS) {
  const first = await completeCraftWithStore(craft.id, craftStore);
  check(`${craft.id} 首次完成解鎖成功`, first.ok === true && first.rewardItemId === craft.reward.avatarItemId, first);
  check(`${craft.id} 配件寫入衣櫃`, grantedItems.has(craft.reward.avatarItemId));
  check(`${craft.id} 獎勵 ID 已記錄`, rewardedIds.includes(craft.reward.id));
}
check("三種工藝共解鎖 3 件配件", grantedItems.size === 3, grantedItems.size);
check("三種工藝共授予 3 次", grantCalls === 3, grantCalls);
check("已完成清單 3 筆", completedCrafts.length === 3, completedCrafts.length);

for (const craft of CRAFTS) {
  const again = await completeCraftWithStore(craft.id, craftStore);
  check(`${craft.id} 重複完成回報 already-completed`, again.ok === true && again.reason === "already-completed", again);
}
check("重複完成不重複授予", grantCalls === 3, grantCalls);
check("重複完成不重複記錄", completedCrafts.length === 3 && rewardedIds.length === 3, { completedCrafts: completedCrafts.length, rewardedIds: rewardedIds.length });
check("重複完成不會產生重複配件", new Set(grantedItems).size === 3);

const missingStore: CraftCompletionStore = {
  getCompletedCraftIds: () => [],
  markCraftCompleted: () => {
    throw new Error("missing item must not mark craft completed");
  },
  wardrobe: createAvatarWardrobeAdapter({
    getUnlockedItemIds: () => [],
    hasItem: () => false,
    grantItem: () => true,
  }),
};
const missingItem = await completeCraftWithStore("matcha", missingStore);
check("配件不存在時不發獎", missingItem.ok === false && missingItem.reason === "missing-avatar-item", missingItem);

let rejectedMarks = 0;
const rejectedStore: CraftCompletionStore = {
  getCompletedCraftIds: () => [],
  markCraftCompleted: () => {
    rejectedMarks += 1;
  },
  wardrobe: createAvatarWardrobeAdapter({
    getUnlockedItemIds: () => [],
    hasItem: (itemId) => COSMETIC_ITEMS.some((item) => item.id === itemId),
    grantItem: () => false,
  }),
};
const rejected = await completeCraftWithStore("indigo", rejectedStore);
check("授予被拒時不發獎", rejected.ok === false && rejected.reason === "grant-rejected", rejected);
check("授予被拒時不標記完成", rejectedMarks === 0, rejectedMarks);

const unknownCraft = await completeCraftWithStore("origami", craftStore);
check("未知工藝不發獎", unknownCraft.ok === false && unknownCraft.reason === "unknown-craft", unknownCraft);

// ---------------------------------------------------------------- goshuin gate
section("17. 御朱印參拜門檻");
check("未參拜時神社不列入已完成", !isShrineRitualCompleted([], "ise-jingu"));
check("參拜後神社列入已完成", isShrineRitualCompleted(["ise-jingu"], "ise-jingu"));
check("只參拜別社不算完成", !isShrineRitualCompleted(["asakusa"], "ise-jingu"));
for (const shrine of SHRINES) {
  check(`${shrine.id} 未參拜時為 ritual-required`,
    getGoshuinGateState({ shrineId: shrine.id, collected: false, visitedShrineIds: [] }) === "ritual-required");
  check(`${shrine.id} 參拜後為 ready`,
    getGoshuinGateState({ shrineId: shrine.id, collected: false, visitedShrineIds: [shrine.id] }) === "ready");
  check(`${shrine.id} 已收藏時為 collected`,
    getGoshuinGateState({ shrineId: shrine.id, collected: true, visitedShrineIds: [] }) === "collected");
  check(`${shrine.id} 別社參拜不影響本社`,
    getGoshuinGateState({ shrineId: shrine.id, collected: false, visitedShrineIds: SHRINES.filter((entry) => entry.id !== shrine.id).map((entry) => entry.id) }) === "ritual-required");
}
check("未知神社 ID 未參拜仍為 ritual-required",
  getGoshuinGateState({ shrineId: "no-such-shrine", collected: false, visitedShrineIds: [] }) === "ritual-required");

// ---------------------------------------------------------------- omamori & ema
section("18. 社務所御守與繪馬彩蛋");
check("5 款御守", OMAMORI_ITEMS.length === 5, OMAMORI_ITEMS.length);
check("御守 ID 不重複", new Set(OMAMORI_IDS).size === OMAMORI_ITEMS.length);
check("御守 ID 全部可解析", OMAMORI_IDS.every((id) => Boolean(OMAMORI_BY_ID[id])));
check("未知御守 ID 不可解析", OMAMORI_BY_ID["omamori:dragon"] === undefined);
for (const item of OMAMORI_ITEMS) {
  check(`${item.id} 使用 omamori: 前綴`, item.id.startsWith("omamori:"));
  check(`${item.id} 讀音為平假名`, /^[ぁ-んー]+$/.test(item.reading), item.reading);
  check(`${item.id} 有中日文名稱與祈願`, item.nameJa.length > 0 && item.nameZh.length > 0 && item.blessingZh.length > 0);
  check(`${item.id} 有文化解說`, item.descriptionZh.length >= 20, item.descriptionZh.length);
  check(`${item.id} 價格為正整數`, Number.isInteger(item.price) && item.price > 0 && item.price <= 500, item.price);
  check(`${item.id} 三個顏色皆為 hex`, /^#[0-9a-fA-F]{6}$/.test(item.primaryColor)
    && /^#[0-9a-fA-F]{6}$/.test(item.secondaryColor)
    && /^#[0-9a-fA-F]{6}$/.test(item.accentColor));
  check(`${item.id} 圖紋主題有效`, ["study", "matchmaking", "traffic", "exam", "fortune"].includes(item.motif), item.motif);
}
check("御守價格不是全部相同", new Set(OMAMORI_ITEMS.map((item) => item.price)).size > 1);
check("御守圖紋至少 5 種", new Set(OMAMORI_ITEMS.map((item) => item.motif)).size === 5);

const validOmamori = sanitizeOmamoriIds(
  [OMAMORI_IDS[0], OMAMORI_IDS[0], "omamori:dragon", 42, OMAMORI_IDS[1], null],
  OMAMORI_IDS,
);
check("御守收藏去重並剔除未知 ID", validOmamori.join(",") === [OMAMORI_IDS[0], OMAMORI_IDS[1]].join(","), validOmamori);
check("非陣列的御守收藏回退空陣列", sanitizeOmamoriIds("omamori:gakugyo", OMAMORI_IDS).length === 0);
check("御守收藏數量有上限",
  sanitizeOmamoriIds([...OMAMORI_IDS, ...OMAMORI_IDS], OMAMORI_IDS, 2).length === 2);

check("4 種繪馬圖案", EMA_MOTIF_OPTIONS.length === 4, EMA_MOTIF_OPTIONS.length);
check("繪馬圖案 ID 不重複", new Set(EMA_MOTIF_OPTIONS.map((option) => option.id)).size === 4);
check("繪馬圖案為鳥居／狐狸／櫻花／達摩",
  EMA_MOTIF_OPTIONS.map((option) => option.id).join(",") === "torii,fox,sakura,daruma",
  EMA_MOTIF_OPTIONS.map((option) => option.id));
for (const option of EMA_MOTIF_OPTIONS) {
  check(`${option.id} 有中日文名稱`, option.nameJa.length > 0 && option.nameZh.length > 0);
  check(`${option.id} 有圖示`, option.emoji.length > 0);
}

check("至少 4 個日語祈願範本", EMA_WISH_TEMPLATES.length >= 4, EMA_WISH_TEMPLATES.length);
check("祈願範本 ID 不重複", new Set(EMA_WISH_TEMPLATES.map((template) => template.id)).size === EMA_WISH_TEMPLATES.length);
check("祈願範本包含「日本語が上手になりますように」",
  EMA_WISH_TEMPLATES.some((template) => template.ja === "日本語が上手になりますように"));
for (const template of EMA_WISH_TEMPLATES) {
  check(`${template.id} 範本含日語假名`, /[ぁ-ん]/.test(template.ja), template.ja);
  check(`${template.id} 範本有中文翻譯`, template.zh.length > 0, template.zh);
}

const validWish = createEmaWish({
  id: "ema-test-1",
  motif: "fox",
  text: "  日本語が上手になりますように  ",
  createdAtISO: "2026-12-17T03:00:00.000Z",
});
check("合法繪馬可建立", Boolean(validWish), validWish);
check("繪馬文字會去除前後空白", validWish?.text === "日本語が上手になりますように", validWish?.text);
check("空白願望會被拒絕", normalizeEmaWish({ id: "ema-empty", motif: "torii", text: "   ", createdAtISO: "2026-12-17T03:00:00.000Z" }) === null);
check("過長願望會被拒絕", normalizeEmaWish({
  id: "ema-long",
  motif: "torii",
  text: "あ".repeat(EMA_WISH_MAX_LENGTH + 1),
  createdAtISO: "2026-12-17T03:00:00.000Z",
}) === null);
check("上限長度願望可建立", Boolean(normalizeEmaWish({
  id: "ema-max",
  motif: "sakura",
  text: "あ".repeat(EMA_WISH_MAX_LENGTH),
  createdAtISO: "2026-12-17T03:00:00.000Z",
})));
check("未知繪馬圖案會被拒絕", normalizeEmaWish({
  id: "ema-bad-motif",
  motif: "dragon" as never,
  text: "夢が叶いますように",
  createdAtISO: "2026-12-17T03:00:00.000Z",
}) === null);
check("壞日期會被拒絕", normalizeEmaWish({
  id: "ema-bad-date",
  motif: "torii",
  text: "夢が叶いますように",
  createdAtISO: "not-a-date",
}) === null);
check("缺 id 會被拒絕", normalizeEmaWish({
  id: "",
  motif: "torii",
  text: "夢が叶いますように",
  createdAtISO: "2026-12-17T03:00:00.000Z",
}) === null);

const wishList = sanitizeEmaWishes([
  validWish,
  { ...validWish, text: "重複 ID 應被剔除" },
  { id: "ema-test-2", motif: "sakura", text: "合格できますように", createdAtISO: "2026-12-18T03:00:00.000Z" },
  null,
  { id: "ema-test-3", motif: "dragon", text: "x", createdAtISO: "2026-12-18T03:00:00.000Z" },
]);
check("繪馬清單去重並剔除壞資料", wishList.length === 2, wishList.length);
check("繪馬清單保留第一筆重複 ID", wishList[0]?.text === "日本語が上手になりますように", wishList[0]?.text);
check("非陣列繪馬清單回退空陣列", sanitizeEmaWishes("not-array").length === 0);
check("繪馬清單數量有上限", sanitizeEmaWishes(
  Array.from({ length: EMA_WISH_LIMIT + 5 }, (_, index) => ({
    id: `ema-cap-${index}`,
    motif: "torii",
    text: `願望 ${index}`,
    createdAtISO: "2026-12-17T03:00:00.000Z",
  })),
).length === EMA_WISH_LIMIT);

// ---------------------------------------------------------------- 籤詩亭
check("六種日本神籤", OMIKUJI_FORTUNES.length === 6, OMIKUJI_FORTUNES.length);
check("神籤 ID 不重複", new Set(OMIKUJI_FORTUNE_IDS).size === 6);
check("神籤依序為大吉／中吉／小吉／吉／末吉／凶",
  OMIKUJI_FORTUNES.map((fortune) => fortune.labelJa).join(",") === "大吉,中吉,小吉,吉,末吉,凶",
  OMIKUJI_FORTUNES.map((fortune) => fortune.labelJa));
check("神籤權重合計 100", OMIKUJI_FORTUNES.reduce((sum, fortune) => sum + fortune.weight, 0) === 100);
for (const fortune of OMIKUJI_FORTUNES) {
  check(`${fortune.id} 有日文籤詩`, /[ぁ-ん]/.test(fortune.poemJa), fortune.poemJa);
  check(`${fortune.id} 有學習運勢小語`, fortune.studyJa.length > 0 && fortune.studyZh.length > 0);
  check(`${fortune.id} 有代表色`, /^#[0-9a-fA-F]{6}$/.test(fortune.color), fortune.color);
}
check("末吉與凶會提示可綁籤", OMIKUJI_UNLUCKY_IDS.includes("suekichi") && OMIKUJI_UNLUCKY_IDS.includes("kyo"));
check("抽籤費用為正數", OMIKUJI_COST > 0, OMIKUJI_COST);
check("亂數 0 抽出大吉", drawOmikuji(() => 0).id === "daikichi", drawOmikuji(() => 0).id);
check("亂數接近 1 抽出凶", drawOmikuji(() => 0.999).id === "kyo", drawOmikuji(() => 0.999).id);
check("未知神籤 ID 會被拒絕", !isOmikujiFortuneId("chudaiichi"));
check("本機日期 key 為 YYYY-MM-DD", /^\d{4}-\d{2}-\d{2}$/.test(omikujiDateKey(new Date(2026, 11, 18))), omikujiDateKey(new Date(2026, 11, 18)));

const validTie = normalizeOmikujiTie({ id: "omikuji-test-1", fortune: "suekichi", createdAtISO: "2026-12-18T03:00:00.000Z" });
check("合法綁籤可建立", Boolean(validTie), validTie);
check("未知運勢的綁籤會被拒絕", normalizeOmikujiTie({ id: "omikuji-bad", fortune: "chudaiichi", createdAtISO: "2026-12-18T03:00:00.000Z" }) === null);
check("壞日期的綁籤會被拒絕", normalizeOmikujiTie({ id: "omikuji-bad-date", fortune: "kyo", createdAtISO: "not-a-date" }) === null);
check("缺 id 的綁籤會被拒絕", normalizeOmikujiTie({ id: "", fortune: "kyo", createdAtISO: "2026-12-18T03:00:00.000Z" }) === null);

const tieList = sanitizeOmikujiTies([
  validTie,
  { ...validTie, fortune: "daikichi" },
  { id: "omikuji-test-2", fortune: "kyo", createdAtISO: "2026-12-18T04:00:00.000Z" },
  null,
  { id: "omikuji-test-3", fortune: "unknown", createdAtISO: "2026-12-18T04:00:00.000Z" },
]);
check("綁籤清單去重並剔除壞資料", tieList.length === 2, tieList.length);
check("綁籤清單保留第一筆重複 ID", tieList[0]?.fortune === "suekichi", tieList[0]?.fortune);
check("非陣列綁籤清單回退空陣列", sanitizeOmikujiTies("not-array").length === 0);
check("綁籤清單數量有上限", sanitizeOmikujiTies(
  Array.from({ length: 30 }, (_, index) => ({
    id: `omikuji-cap-${index}`,
    fortune: "kichi",
    createdAtISO: "2026-12-18T03:00:00.000Z",
  })),
  8,
).length === 8);
check("合法每日日期會保留", sanitizeOmikujiDate("2026-12-18") === "2026-12-18");
check("非法每日日期會清空", sanitizeOmikujiDate("2026/12/18") === "");


console.log(`\n${failures === 0 ? "PASS" : "FAIL"}: ${checks - failures}/${checks} checks passed`);
if (failures > 0) process.exit(1);
