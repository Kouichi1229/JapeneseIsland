"use client";

import { CRAFT_BY_ID, CRAFTS } from "@/data/culture/crafts";
import { CRAFT_WORKSHOPS } from "@/data/culture/craftWorkshops";
import type { CraftId } from "@/features/culture/types";
import { useI18n } from "@/i18n";

const CRAFT_ICON: Record<CraftId, string> = {
  matcha: "🍵",
  indigo: "🌀",
  wagashi: "🌸",
};

export interface CraftWorkshopSelectorProps {
  selectedCraftId: CraftId | null;
  completedCraftIds: string[];
  unlockedRewardIds: string[];
  onSelect: (craftId: CraftId) => void;
  onOpen: (craftId: CraftId) => void;
}

/** 三棟工坊的 2D 入口卡：與 3D 場景共用同一份 CRAFT_WORKSHOPS 資料。 */
export default function CraftWorkshopSelector({
  selectedCraftId,
  completedCraftIds,
  unlockedRewardIds,
  onSelect,
  onOpen,
}: CraftWorkshopSelectorProps) {
  const { t } = useI18n();
  return <section className="craft-catalog" aria-label="三棟職人工坊">
    <div className="craft-catalog-head">
      <div>
        <p className="eyebrow">WORKSHOPS · 三棟工坊</p>
        <h2>選一棟工坊，開始手作體驗</h2>
      </div>
      <p className="craft-catalog-hint">完成後免費解鎖換裝台配件，重複完成不會重複發獎。</p>
    </div>

    <div className="craft-catalog-grid">
      {CRAFT_WORKSHOPS.map((workshop) => {
        const craft = CRAFT_BY_ID[workshop.craftId] ?? CRAFTS.find((entry) => entry.id === workshop.craftId);
        if (!craft) return null;
        const completed = completedCraftIds.includes(craft.id);
        const unlocked = unlockedRewardIds.includes(craft.reward.avatarItemId);
        return <article
          key={craft.id}
          className={`craft-workshop-card ${selectedCraftId === craft.id ? "is-selected" : ""} ${completed ? "is-completed" : ""}`}
          style={{ ["--craft-accent" as string]: workshop.accent }}
        >
          <header className="craft-workshop-head">
            <span className="craft-workshop-icon" aria-hidden="true">{CRAFT_ICON[craft.id]}</span>
            <div>
              <h3>{t(workshop.buildingZh)}</h3>
              <p><span lang="ja" className="font-jp">{workshop.buildingJa}・{craft.nameJa}</span></p>
            </div>
            {completed && <span className="craft-completed-pill">✓ {t("已完成")}</span>}
          </header>

          <p className="craft-workshop-blurb">{t(workshop.blurbZh)}</p>

          <ul className="craft-workshop-vocab" aria-label={t("{name}日語詞彙", { name: t(craft.nameZh) })}>
            {craft.vocabulary.slice(0, 3).map((word) => <li key={word.ja}>
              <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small>
            </li>)}
          </ul>

          <p className={`craft-workshop-reward ${unlocked ? "is-unlocked" : ""}`}>
            {`${unlocked ? t("🎁 配件已解鎖：") : t("🎁 完成解鎖：")} ${t(craft.reward.nameZh)}`}
            <small>{` (${t(`craft.slot.${craft.reward.slot}`)})`}</small>
          </p>

          <div className="craft-workshop-actions">
            <button type="button" className="craft-ghost-button" onClick={() => onSelect(craft.id)}>
              {t("查看說明")}
            </button>
            <button type="button" className="craft-primary-button" onClick={() => onOpen(craft.id)}>
              {completed ? t("再玩一次") : t("進入工坊")}
            </button>
          </div>
        </article>;
      })}
    </div>
  </section>;
}
