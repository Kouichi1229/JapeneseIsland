"use client";

import { GameIcon } from "@/components/ui/GameIcons";

import { useEffect, useState } from "react";
import { OMAMORI_DISCLAIMER_ZH, OMAMORI_ITEMS } from "@/data/culture/omamori";
import { SHRINE_NPC_NAME_ZH } from "@/data/culture/shrineRituals";
import { playSpotCheckIn, playUiClick } from "@/utils/soundEffects";
import OmamoriSvg from "./OmamoriSvg";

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
      setNotice(`「${item.nameZh}」已經收藏在護照裡了。`);
      playUiClick();
      return;
    }
    if (coins < item.price) {
      setNotice(`金幣不足，還差 ${item.price - coins} 枚。去答題、打卡或玩歌牌賺金幣吧！`);
      playUiClick();
      return;
    }
    if (onPurchase(item.id)) {
      playSpotCheckIn();
      setNotice(`已請領「${item.nameZh}」，收藏在護照的御守袋中。`);
    } else {
      setNotice("請領未完成，請再試一次；不會重複扣金幣。");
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
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉御守授與處">×</button>
      <p className="eyebrow">SHAMUSHO · お守り授与所</p>
      <h2 id="omamori-shop-title" className="inline-flex items-center gap-2"><GameIcon name="torii" size={19} />神社社務所・御守授與處</h2>
      <p className="omamori-greeting"><GameIcon name="face" size={13} /> {SHRINE_NPC_NAME_ZH}：歡迎來到社務所。想為自己或家人請一枚御守嗎？</p>

      <div className="omamori-meta">
        <span className="inline-flex items-center gap-1"><GameIcon name="coin" size={13} />持有金幣 <b>{coins}</b></span>
        <span className="inline-flex items-center gap-1"><GameIcon name="medal" size={13} />已請領 <b>{owned.size}</b> / {OMAMORI_ITEMS.length}</span>
        <span className={ritualCompleted ? "is-ready" : ""}>{ritualCompleted ? <><GameIcon name="check" size={12} /> 已參拜，可領御朱印</> : <><GameIcon name="torii" size={12} /> 參拜後可領御朱印</>}</span>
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
                <span className="omamori-price">{got ? "已收藏" : `${item.price} 幣`}</span>
              </header>
              <p className="omamori-reading font-jp" lang="ja">{item.reading}</p>
              <p className="omamori-name-zh">{item.nameZh}・<span>{item.blessingZh}</span></p>
              <p className="omamori-desc">{item.descriptionZh}</p>
              <button
                type="button"
                className={`omamori-buy ${got ? "is-owned" : ""} ${!got && !affordable ? "is-short" : ""}`}
                onClick={() => buy(item.id)}
                disabled={got}
              >
                {got ? <><GameIcon name="medal" size={13} /> 已收藏於護照</> : affordable ? <><GameIcon name="bag" size={13} /> 請領御守（{item.price} 幣）</> : `還差 ${item.price - coins} 幣`}
              </button>
            </div>
          </article>;
        })}
      </div>

      {notice && <p className="omamori-notice" role="status">{notice}</p>}

      <div className="omamori-collection">
        <h3 className="inline-flex items-center gap-1.5"><GameIcon name="medal" size={15} />我的御守袋</h3>
        {owned.size === 0
          ? <p className="omamori-empty">還沒有御守。請領後會保存在這台裝置的護照進度中。</p>
          : <ul>
            {OMAMORI_ITEMS.filter((item) => owned.has(item.id)).map((item) => <li key={item.id}>
              <span className="omamori-chip" lang="ja">{item.nameJa}</span>
              <small>{item.blessingZh}・<span lang="ja" className="font-jp">{item.reading}</span></small>
            </li>)}
          </ul>}
      </div>

      <div className="omamori-footer">
        <button type="button" className="shrine-primary-button" onClick={onOpenGoshuin}><GameIcon name="pencil" size={13} /> 前往御朱印</button>
        <button type="button" className="shrine-ghost-button" onClick={onClose}>回到參道</button>
      </div>
      <p className="omamori-disclaimer" role="note"><GameIcon name="warning" size={13} /> {OMAMORI_DISCLAIMER_ZH}</p>
    </section>
  </div>;
}
