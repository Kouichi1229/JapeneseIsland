import { CULTURE_SCHEMA_VERSION, PREFECTURE_IDS } from "../constants";
import { SHRINE_BY_ID } from "@/data/culture/shrines";
import type { CraftId, CultureProgress, GoshuinRecord, PrefectureId } from "../types";

export interface MigrationResult {
  progress: CultureProgress;
  diagnostics: string[];
}

const PREFECTURE_ID_SET = new Set<string>(PREFECTURE_IDS);
const CRAFT_ID_SET = new Set<string>(["matcha", "indigo", "wagashi"]);

export function createDefaultCultureProgress(): CultureProgress {
  return {
    schemaVersion: CULTURE_SCHEMA_VERSION,
    exploredPrefectureIds: [],
    visitedShrineIds: [],
    completedShrineEggIds: [],
    collectedGoshuin: [],
    completedCraftIds: [],
    unlockedRewardIds: [],
    geographyQuizBestStreak: 0,
    silhouetteQuizBestStreak: 0,
    geographyMasterGoshuinUnlocked: false,
  };
}

function uniqueStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((entry): entry is string => typeof entry === "string" && entry.length > 0))];
}

function nonNegativeInt(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function sanitizeGoshuin(value: unknown): GoshuinRecord[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const records: GoshuinRecord[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Partial<GoshuinRecord>;
    if (typeof record.shrineId !== "string" || !record.shrineId || seen.has(record.shrineId)) continue;
    if (typeof record.collectedAtISO !== "string" || Number.isNaN(Date.parse(record.collectedAtISO))) continue;
    if (typeof record.eraLabel !== "string" || !record.eraLabel) continue;
    seen.add(record.shrineId);
    records.push({
      shrineId: record.shrineId,
      collectedAtISO: record.collectedAtISO,
      eraLabel: record.eraLabel,
      designVersion: 1,
    });
  }
  return records;
}

/**
 * 將任意來源的文化進度正規化為目前 schema。
 * 壞 JSON、缺欄位、未知版本、型別錯誤一律回退安全預設值並記錄診斷，不拋出例外。
 */
export function migrateCultureProgress(raw: unknown): MigrationResult {
  const diagnostics: string[] = [];
  const fallback = createDefaultCultureProgress();

  if (raw === null || raw === undefined) {
    diagnostics.push("empty");
    return { progress: fallback, diagnostics };
  }
  if (typeof raw !== "object" || Array.isArray(raw)) {
    diagnostics.push("invalid-shape");
    return { progress: fallback, diagnostics };
  }

  const record = raw as Record<string, unknown>;
  const version = record.schemaVersion;
  if (version === undefined) {
    diagnostics.push("missing-schema-version:treated-as-v1");
  } else if (version !== CULTURE_SCHEMA_VERSION) {
    diagnostics.push(`unsupported-schema-version:${String(version)}`);
    return { progress: fallback, diagnostics };
  }

  const explored = uniqueStrings(record.exploredPrefectureIds)
    .filter((id): id is PrefectureId => PREFECTURE_ID_SET.has(id));
  if (Array.isArray(record.exploredPrefectureIds) && explored.length !== record.exploredPrefectureIds.length) {
    diagnostics.push("dropped-unknown-prefecture-ids");
  }

  const completedCrafts = uniqueStrings(record.completedCraftIds)
    .filter((id): id is CraftId => CRAFT_ID_SET.has(id));
  if (Array.isArray(record.completedCraftIds) && completedCrafts.length !== record.completedCraftIds.length) {
    diagnostics.push("dropped-unknown-craft-ids");
  }

  return {
    progress: {
      schemaVersion: CULTURE_SCHEMA_VERSION,
      exploredPrefectureIds: explored,
      visitedShrineIds: uniqueStrings(record.visitedShrineIds),
      completedShrineEggIds: uniqueStrings(record.completedShrineEggIds)
        .filter((id) => Boolean(SHRINE_BY_ID[id])),
      collectedGoshuin: sanitizeGoshuin(record.collectedGoshuin),
      completedCraftIds: completedCrafts,
      unlockedRewardIds: uniqueStrings(record.unlockedRewardIds),
      geographyQuizBestStreak: nonNegativeInt(record.geographyQuizBestStreak),
      silhouetteQuizBestStreak: nonNegativeInt(record.silhouetteQuizBestStreak),
      geographyMasterGoshuinUnlocked: record.geographyMasterGoshuinUnlocked === true,
    },
    diagnostics,
  };
}
