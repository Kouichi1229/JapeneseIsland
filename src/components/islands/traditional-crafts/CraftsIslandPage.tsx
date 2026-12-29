"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { GameIcon } from "@/components/ui/GameIcons";
import type { Island } from "@/types";
import { useBgm } from "@/components/audio/BgmManager";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import { useCultureProgress } from "@/features/culture/hooks/useCultureProgress";
import { CRAFT_BY_ID, CRAFTS } from "@/data/culture/crafts";
import { getCraftWorkshop } from "@/data/culture/craftWorkshops";
import type { CraftId } from "@/features/culture/types";
import { playIslandTap, playUiClick } from "@/utils/soundEffects";
import { useI18n } from "@/i18n";
import CraftsIslandScene from "./CraftsIslandScene";
import CraftWorkshopSelector from "./CraftWorkshopSelector";
import MatchaWorkshop from "./MatchaWorkshop";
import IndigoWorkshop from "./IndigoWorkshop";
import WagashiWorkshop from "./WagashiWorkshop";

/**
 * 和風職人體驗島頁面（掛在既有 /island/traditional-crafts 動態路由下）。
 *
 * 3D 工坊場景只佔自己的容器；三種工藝都是 2D Modal，開啟時停用 render loop。
 * BGM 沿用既有 BgmManager 的 islands 曲目，音效全部呼叫 soundEffects 的合成音。
 */
export default function CraftsIslandPage({ island }: { island: Island }) {
  const { t, locale } = useI18n();
  const mobile = useMobileViewport();
  const culture = useCultureProgress();
  const { setScene } = useBgm();
  const [selectedCraftId, setSelectedCraftId] = useState<CraftId>("matcha");
  const [activeCraftId, setActiveCraftId] = useState<CraftId | null>(null);

  useEffect(() => {
    setScene("islands");
  }, [setScene]);

  const handleSelect = useCallback((craftId: CraftId) => {
    setSelectedCraftId(craftId);
    playUiClick();
  }, []);

  const handleOpen = useCallback((craftId: CraftId) => {
    setSelectedCraftId(craftId);
    setActiveCraftId(craftId);
    playIslandTap();
  }, []);

  const handleComplete = useCallback(
    (craftId: CraftId) => culture.completeCraft(craftId),
    [culture],
  );

  const selectedCraft = CRAFT_BY_ID[selectedCraftId];
  const selectedWorkshop = getCraftWorkshop(selectedCraftId);
  const activeCraft = activeCraftId ? CRAFT_BY_ID[activeCraftId] : null;
  const completedCount = CRAFTS.filter((craft) => culture.isCraftCompleted(craft.id)).length;
  const unlockedCount = CRAFTS.filter((craft) => culture.isRewardUnlocked(craft.reward.avatarItemId)).length;

  return <main className="island-page crafts-island-page">
    <Link href="/" className="back-link">← 返回群島地圖</Link>

    <header className="island-heading crafts-island-heading">
      <p className="eyebrow">CULTURE ARCHIPELAGO · {island.landmarkName}</p>
      <h1>{island.name}</h1>
      <p>{island.description}</p>
      <div className="crafts-island-badges">
        <span className="crafts-disclaimer-badge inline-flex items-center gap-1"><GameIcon name="pencil" size={13} />{t("手作流程為學習示意・實際工法依各流派")}</span>
        <span className="crafts-disclaimer-badge is-free inline-flex items-center gap-1"><GameIcon name="gift" size={13} />{t("完成工藝免費解鎖配件")}</span>
      </div>
      <div className="crafts-island-stats">
        <span className="inline-flex items-center gap-1"><GameIcon name="scissors" size={13} />{t("已完成工藝")} <b>{completedCount}</b> / {CRAFTS.length}</span>
        <span className="inline-flex items-center gap-1"><GameIcon name="gift" size={13} />{t("已解鎖配件")} <b>{unlockedCount}</b> / {CRAFTS.length}</span>
        <Link href="/?customize=1" className="crafts-wardrobe-link inline-flex items-center gap-1"><GameIcon name="shirt" size={13} />{t("前往換裝台")}</Link>
      </div>
    </header>

    <div className="crafts-stage">
      <CraftsIslandScene
        mobile={mobile}
        active={!activeCraftId}
        selectedCraftId={selectedCraftId}
        onSelectCraft={handleSelect}
      />

      {selectedCraft && selectedWorkshop && <section className="craft-selected-panel" aria-label={t("目前選擇的工坊")}>
        <p className="eyebrow">NOW SELECTED</p>
        <h2>{t(selectedWorkshop.buildingZh)}</h2>
        <p className="craft-selected-reading"><span lang="ja" className="font-jp">{selectedWorkshop.buildingJa}・{selectedCraft.nameJa}</span>{locale === "en" ? ` (${t(selectedCraft.nameZh)})` : `（${selectedCraft.nameZh}）`}</p>
        <p className="craft-selected-blurb">{t(selectedWorkshop.blurbZh)}</p>

        <ol className="craft-selected-steps">
          {selectedCraft.steps.map((step, index) => <li key={step}>
            <span>{index + 1}</span>
            {stepLabel(selectedCraft.id, step)}
          </li>)}
        </ol>

        <ul className="craft-word-list">
          {selectedCraft.vocabulary.map((word) => <li key={word.ja}>
            <strong lang="ja" className="font-jp">{word.ja}</strong><small lang="ja" className="font-jp">{word.reading}</small><span>{t(word.zh)}</span>
          </li>)}
        </ul>

        <p className={`craft-selected-reward ${culture.isRewardUnlocked(selectedCraft.reward.avatarItemId) ? "is-unlocked" : ""}`}>
          {culture.isRewardUnlocked(selectedCraft.reward.avatarItemId)
            ? <><GameIcon name="check" size={12} />{` ${t("已解鎖：")} ${t(selectedCraft.reward.nameZh)} (${t(`craft.slot.${selectedCraft.reward.slot}`)})`}</>
            : `${t("完成解鎖：")} ${t(selectedCraft.reward.nameZh)} (${t(`craft.slot.${selectedCraft.reward.slot}`)})`}
        </p>

        <div className="craft-selected-actions">
          <button type="button" className="craft-primary-button" onClick={() => handleOpen(selectedCraft.id)}>
            <><GameIcon name="pencil" size={13} /> {culture.isCraftCompleted(selectedCraft.id) ? t("再玩一次") : t("進入工坊")}</>
          </button>
          <Link href="/?customize=1" className="craft-ghost-button">{t("前往換裝台")}</Link>
        </div>
      </section>}
    </div>

    <CraftWorkshopSelector
      selectedCraftId={selectedCraftId}
      completedCraftIds={culture.completedCraftIds}
      unlockedRewardIds={CRAFTS
        .filter((craft) => culture.isRewardUnlocked(craft.reward.avatarItemId))
        .map((craft) => craft.reward.avatarItemId)}
      onSelect={handleSelect}
      onOpen={handleOpen}
    />

    <p className="crafts-flow-hint">
      {t("竹林茶室：篩抹茶粉 → 按住注熱水 → 手指快速刷茶（速度＋方向折返）；木造染坊：摺布 → 拖曳綁橡皮筋 → 按住拖入染缸控時浸染；町家菓子屋：選四季 → 畫圈揉捏 → 三角棒壓紋 → 點綴金箔。手機直向觸控可直接操作，互動區不會帶動頁面捲動。")}
    </p>

    {activeCraft && activeCraft.id === "matcha" && <MatchaWorkshop
      craft={activeCraft}
      completed={culture.isCraftCompleted(activeCraft.id)}
      onClose={() => setActiveCraftId(null)}
      onComplete={() => handleComplete(activeCraft.id)}
    />}
    {activeCraft && activeCraft.id === "indigo" && <IndigoWorkshop
      craft={activeCraft}
      completed={culture.isCraftCompleted(activeCraft.id)}
      onClose={() => setActiveCraftId(null)}
      onComplete={() => handleComplete(activeCraft.id)}
    />}
    {activeCraft && activeCraft.id === "wagashi" && <WagashiWorkshop
      craft={activeCraft}
      completed={culture.isCraftCompleted(activeCraft.id)}
      onClose={() => setActiveCraftId(null)}
      onComplete={() => handleComplete(activeCraft.id)}
    />}
  </main>;
}

const STEP_LABELS: Record<string, string> = {
  "add-powder": "放入抹茶粉",
  "pour-water": "注入熱水",
  whisk: "刷茶（茶筅）",
  "fold-fabric": "選擇摺法",
  "tie-rubber-band": "綁橡皮筋",
  "dye-fabric": "控時浸染",
  "reveal-pattern": "展開花紋",
  "choose-season": "選擇季節",
  "shape-dough": "揉捏塑形",
  "press-pattern": "三角棒壓紋",
  "add-decoration": "點綴金箔",
};

function stepLabel(craftId: CraftId, step: string): string {
  const label = STEP_LABELS[step];
  if (label) return label;
  return craftId === "matcha" ? "刷茶" : craftId === "indigo" ? "浸染" : "塑形";
}
