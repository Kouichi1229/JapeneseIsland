"use client";

import { GameIcon } from "@/components/ui/GameIcons";

import { useEffect, useState } from "react";
import { OMAMORI_DISCLAIMER_ZH, OMAMORI_ITEMS } from "@/data/culture/omamori";
import { SHRINE_NPC_NAME_ZH } from "@/data/culture/shrineRituals";
import { playSpotCheckIn, playUiClick } from "@/utils/soundEffects";
import OmamoriSvg from "./OmamoriSvg";
import { useI18n } from "@/i18n";

export interface OmamoriShopModalProps {
  coins: number;
  ownedIds: string[];
  /** 完成參拜後才顯示御朱印入口的提示。 */
  ritualCompleted: boolean;
  onClose: () => void;
  onPurchase: (id: string) => boolean;
  onOpenGoshuin: () => void;
}

/**
 * 神社島專屬社務所（お守り授与所）：以遊戲金幣請領五款御守。
 *
 * 御守資料與錦袋插畫皆為原創示意，購買後寫入既有 `jli-progress` 存檔；
 * 已持有的御守不會重複扣款。
 */
export default function OmamoriShopModal({
  coins,
  ownedIds,
  ritualCompleted,
  onClose,
  onPurchase,
  onOpenGoshuin,
}: OmamoriShopModalProps) {
  const { t } = useI18n();
  const [notice, setNotice] = useState<string | null>(null);
  const owned = new Set(ownedIds);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const buy = (id: string) => {
    const item = OMAMORI_ITEMS.find((entry) => entry.id === id);
    if (!item) return;
    if (owned.has(item.id)) {
      setNotice(t("「{name}」已經收藏在護照裡了。", { name: t(item.nameZh) }));
      playUiClick();
      return;
    }
    if (coins < item.price) {
      setNotice(t("金幣不足，還差 {missing} 枚。去答題、打卡或玩歌牌賺金幣吧！", { missing: item.price - coins }));
      playUiClick();
      return;
    }
    if (onPurchase(item.id)) {
      playSpotCheckIn();
      setNotice(t("已請領「{name}」，收藏在護照的御守袋中。", { name: t(item.nameZh) }));
    } else {
      setNotice(t("請領未完成，請再試一次；不會重複扣金幣。"));
    }
  };

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal omamori-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="omamori-shop-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label={t("關閉御守授與處")}>×</button>
      <p className="eyebrow">SHAMUSHO · お守り授与所</p>
      <h2 id="omamori-shop-title" className="inline-flex items-center gap-2"><GameIcon name="torii" size={19} />{t("神社社務所・御守授與處")}</h2>
      <p className="omamori-greeting"><GameIcon name="face" size={13} /> {t("{npc}：歡迎來到社務所。想為自己或家人請一枚御守嗎？", { npc: t(SHRINE_NPC_NAME_ZH) })}</p>

      <div className="omamori-meta">
        <span className="inline-flex items-center gap-1"><GameIcon name="coin" size={13} />{t("持有金幣")} <b>{coins}</b></span>
        <span className="inline-flex items-center gap-1"><GameIcon name="medal" size={13} />{t("已請領")} <b>{owned.size}</b> / {OMAMORI_ITEMS.length}</span>
        <span className={ritualCompleted ? "is-ready" : ""}>{ritualCompleted
          ? <><GameIcon name="check" size={12} /> {t("已參拜，可領御朱印")}</>
          : <><GameIcon name="torii" size={12} /> {t("參拜後可領御朱印")}</>}</span>
      </div>

      <div className="omamori-grid">
        {OMAMORI_ITEMS.map((item) => {
          const got = owned.has(item.id);
          const affordable = coins >= item.price;
          return <article key={item.id} className={`omamori-card ${got ? "is-owned" : ""}`}>
            <div className="omamori-art">
              <OmamoriSvg omamori={item} />
              {got && <span className="omamori-stamp">授与済</span>}
            </div>
            <div className="omamori-card-body">
              <header>
                <h3 lang="ja" className="font-jp">{item.nameJa}</h3>
                <span className="omamori-price">{got ? t("已收藏") : t("{price} 幣", { price: item.price })}</span>
              </header>
              <p className="omamori-reading font-jp" lang="ja">{item.reading}</p>
              <p className="omamori-name-zh">{t(item.nameZh)}・<span>{t(item.blessingZh)}</span></p>
              <p className="omamori-desc">{t(item.descriptionZh)}</p>
              <button
                type="button"
                className={`omamori-buy ${got ? "is-owned" : ""} ${!got && !affordable ? "is-short" : ""}`}
                onClick={() => buy(item.id)}
                disabled={got}
              >
                {got
                  ? <><GameIcon name="medal" size={13} /> {t("已收藏於護照")}</>
                  : affordable
                    ? <><GameIcon name="bag" size={13} /> {t("請領御守（{price} 幣）", { price: item.price })}</>
                    : t("還差 {missing} 幣", { missing: item.price - coins })}
              </button>
            </div>
          </article>;
        })}
      </div>

      {notice && <p className="omamori-notice" role="status">{notice}</p>}

      <div className="omamori-collection">
        <h3 className="inline-flex items-center gap-1.5"><GameIcon name="medal" size={15} />{t("我的御守袋")}</h3>
        {owned.size === 0
          ? <p className="omamori-empty">{t("還沒有御守。請領後會保存在這台裝置的護照進度中。")}</p>
          : <ul>
            {OMAMORI_ITEMS.filter((item) => owned.has(item.id)).map((item) => <li key={item.id}>
              <span className="omamori-chip" lang="ja">{item.nameJa}</span>
              <small>{t(item.blessingZh)}・<span lang="ja" className="font-jp">{item.reading}</span></small>
            </li>)}
          </ul>}
      </div>

      <div className="omamori-footer">
        <button type="button" className="shrine-primary-button" onClick={onOpenGoshuin}><GameIcon name="pencil" size={13} /> {t("前往御朱印")}</button>
        <button type="button" className="shrine-ghost-button" onClick={onClose}>{t("回到參道")}</button>
      </div>
      <p className="omamori-disclaimer" role="note"><GameIcon name="warning" size={13} /> {t(OMAMORI_DISCLAIMER_ZH)}</p>
    </section>
  </div>;
}
