import type { EmaMotif } from "@/features/culture/types";

export interface EmaMotifOption {
  id: EmaMotif;
  nameJa: string;
  nameZh: string;
  emoji: string;
}

/** 繪馬圖案選項：鳥居、狐狸、櫻花、達摩。 */
export const EMA_MOTIF_OPTIONS: EmaMotifOption[] = [
  { id: "torii", nameJa: "鳥居", nameZh: "鳥居", emoji: "⛩️" },
  { id: "fox", nameJa: "狐", nameZh: "狐狸", emoji: "🦊" },
  { id: "sakura", nameJa: "桜", nameZh: "櫻花", emoji: "🌸" },
  { id: "daruma", nameJa: "達磨", nameZh: "達摩", emoji: "🎯" },
];

export const EMA_MOTIF_IDS = EMA_MOTIF_OPTIONS.map((option) => option.id);

export interface EmaWishTemplate {
  id: string;
  ja: string;
  zh: string;
}

/** 常用日語祈願範本，點擊即可填入輸入框。 */
export const EMA_WISH_TEMPLATES: EmaWishTemplate[] = [
  { id: "japanese", ja: "日本語が上手になりますように", zh: "希望日語越來越進步" },
  { id: "exam", ja: "合格できますように", zh: "希望考試合格" },
  { id: "family", ja: "家族が健康でいられますように", zh: "希望家人健康平安" },
  { id: "enmusubi", ja: "素敵なご縁がありますように", zh: "希望遇見美好的緣分" },
  { id: "travel", ja: "安全な旅ができますように", zh: "希望旅途平安" },
  { id: "dream", ja: "夢が叶いますように", zh: "希望夢想實現" },
];

/** 3D 繪馬架同時展示的玩家繪馬數量；完整願望仍保存在護照中。 */
export const EMA_RACK_DISPLAY_LIMIT = 6;

export const EMA_RACK_NAME_ZH = "繪馬掛所";
export const EMA_RACK_NAME_JA = "絵馬掛け";

export const EMA_DISCLAIMER_ZH = "繪馬與願望只保存在這台裝置的遊戲進度中，不會送到任何神社。";
