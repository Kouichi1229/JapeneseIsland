"use client";

/**
 * 左上角 HUD 的「🏯 切換古剎 ▾」快速選擇器。
 *
 * 手機在全螢幕 3D 畫面下只有這一排狀態膠囊：點一下就在原位展開和風選單，
 * 列出四座古剎（附上該座古剎的御朱印收集狀態），一鍵切換整座 3D 建築群。
 * 文案全部來自 `templeSwitchCopy`，`.tsx` 不留中文常值。
 */
import { useState } from "react";
import { TEMPLE_SHRINE_GOSHUIN, type TempleGoshuinId } from "@/data/culture/templeGoshuin";
import { templeSwitchCopy } from "@/data/culture/templeSwitchCopy";
import { useI18n } from "@/i18n";

export default function TempleHudSwitcher({
  selectedId,
  collectedIds,
  onSelect,
}: {
  selectedId: TempleGoshuinId;
  collectedIds: Iterable<string>;
  onSelect: (id: TempleGoshuinId) => void;
}) {
  const { locale } = useI18n();
  const copy = templeSwitchCopy(locale);
  const english = locale === "en";
  const [open, setOpen] = useState(false);
  const collected = new Set(collectedIds);
  const current = TEMPLE_SHRINE_GOSHUIN.find((temple) => temple.id === selectedId)
    ?? TEMPLE_SHRINE_GOSHUIN[0];
  const currentName = english ? current.nameEn : current.nameZh;

  return <div className="temple-hud-switcher">
    <button
      type="button"
      className="shrine-hud-pill is-temple-switcher"
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={`${copy.aria}: ${currentName}`}
      onClick={() => setOpen((value) => !value)}
    >
      <span aria-hidden="true">🏯</span> {currentName} ▾
    </button>
    {open && <>
      <button
        type="button"
        className="temple-hud-switcher-scrim"
        aria-label={copy.close}
        onClick={() => setOpen(false)}
      />
      <div className="temple-hud-switcher-menu" role="menu" aria-label={copy.menuTitle}>
        <p className="temple-hud-switcher-title">{copy.menuTitle}</p>
        {TEMPLE_SHRINE_GOSHUIN.map((temple) => {
          const owned = collected.has(temple.id);
          const selected = temple.id === selectedId;
          return <button
            key={temple.id}
            type="button"
            role="menuitem"
            className={`temple-hud-switcher-option ${selected ? "is-selected" : ""}`}
            aria-checked={selected}
            onClick={() => {
              setOpen(false);
              if (!selected) onSelect(temple.id);
            }}
          >
            <span className="temple-hud-switcher-name" lang="ja">{temple.nameJa}</span>
            <small>{english ? temple.locationEn : temple.locationZh}</small>
            <em className={owned ? "is-owned" : ""}>
              {owned ? `✓ ${copy.collected}` : copy.notCollected}
            </em>
            {selected && <b className="temple-hud-switcher-badge">{copy.current}</b>}
          </button>;
        })}
      </div>
    </>}
  </div>;
}
