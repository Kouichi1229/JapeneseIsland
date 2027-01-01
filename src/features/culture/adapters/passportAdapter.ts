import { GEOGRAPHY_MASTER_GOSHUIN_ID, GOSHUIN_SOURCES } from "../constants";
import { SHRINE_BY_ID } from "@/data/culture/shrines";
import { isTempleGoshuinId } from "@/data/culture/templeGoshuin";
import { toReiwaLabel } from "../date/japaneseEra";
import type { AdapterResult, GoshuinInput, GoshuinRecord, PassportAdapter } from "../types";

/**
 * 護照存取抽象。實作由 React 層以 `useProgress` 注入（見 hooks/useCultureProgress.ts），
 * Adapter 本身不直接讀寫 localStorage，因此可在純 Node 環境測試。
 */
export interface PassportStore {
  getGoshuinRecords(): GoshuinRecord[];
  hasGoshuin(id: string): boolean;
  addGoshuinRecord(record: GoshuinRecord): boolean;
}

export function createPassportAdapter(store: PassportStore): PassportAdapter {
  return {
    hasGoshuin: (id) => store.hasGoshuin(id),
    getGoshuinRecords: () => store.getGoshuinRecords(),
    async addGoshuin(input: GoshuinInput): Promise<AdapterResult> {
      if (!input.id) return { ok: false, reason: "missing-id" };
      if (!GOSHUIN_SOURCES.includes(input.source)) return { ok: false, reason: "invalid-source" };
      if (!input.collectedAtISO || Number.isNaN(Date.parse(input.collectedAtISO))) {
        return { ok: false, reason: "invalid-date" };
      }
      if (input.imageSvg !== undefined && !input.imageSvg.trim()) {
        return { ok: false, reason: "invalid-svg" };
      }
      if (input.source === "geography-master") {
        if (input.id !== GEOGRAPHY_MASTER_GOSHUIN_ID) return { ok: false, reason: "geography-master-id-mismatch" };
      } else if (input.source === "temple-island") {
        // 四大古剎與除夜百八鐘紀念印走獨立 ID 白名單，不佔用八座神社名額。
        if (!isTempleGoshuinId(input.id)) return { ok: false, reason: "unknown-temple" };
      } else if (!SHRINE_BY_ID[input.id] || input.id === GEOGRAPHY_MASTER_GOSHUIN_ID) {
        return { ok: false, reason: "unknown-shrine" };
      }

      // 冪等：已收藏直接回報，不重複寫入。
      if (store.hasGoshuin(input.id)) return { ok: true, reason: "already-collected" };

      let eraLabel: string;
      try {
        eraLabel = toReiwaLabel(new Date(input.collectedAtISO));
      } catch {
        return { ok: false, reason: "before-reiwa" };
      }

      // 以 store 的寫入結果為準：React 端 setState 非同步，寫入後立刻讀回會拿到舊狀態。
      const saved = store.addGoshuinRecord({
        shrineId: input.id,
        collectedAtISO: input.collectedAtISO,
        eraLabel,
        designVersion: 1,
      });
      return saved ? { ok: true } : { ok: false, reason: "write-failed" };
    },
  };
}
