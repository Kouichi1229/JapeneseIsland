"use client";

import { SHRINE_ROUTE_NODES, type ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import type { ShrineCultureItem } from "@/features/culture/types";
import ShrineRouteIcon, { ShrineRouteStateIcon } from "./ShrineRouteIcons";
import { useI18n } from "@/i18n";

export interface ShrineApproachProps {
  shrine: ShrineCultureItem;
  currentNode: ShrineRouteNodeId;
  completedNodeIds: ShrineRouteNodeId[];
  ritualCompleted: boolean;
  eggCompleted: boolean;
  /** 御朱印是否已收藏（社務所節點打勾）。 */
  collected: boolean;
  onSelect: (node: ShrineRouteNodeId) => void;
}

/**
 * 參道動線的快捷導覽（PRD §2.2）。
 *
 * 五個節點：鳥居 → 手水舍 → 拜殿 → 專屬彩蛋 → 社務所。
 * 點擊任一節點會把 Q 版角色移動到該節點並開啟互動，讓已參拜過多座神社的玩家
 * 不必重複走完整段參道；自由走入模式仍可用搖桿或方向鍵操作。
 */
export default function ShrineApproach({
  shrine,
  currentNode,
  completedNodeIds,
  ritualCompleted,
  eggCompleted,
  collected,
  onSelect,
}: ShrineApproachProps) {
  const { t, locale } = useI18n();
  const egg = shrine.scene.specialEgg;

  return <nav className="shrine-approach" aria-label={t("參道動線")}>
    <div className="shrine-approach-head">
      <p className="shrine-approach-title">{t("參道動線")}</p>
      <span className="shrine-approach-mode">{t("走入／快捷")}</span>
    </div>
    <p className="shrine-approach-3d-badge">{t("3D 鏡頭運鏡・境內彩蛋可互動")}</p>
    <p className="shrine-approach-shrine">
      <span lang="ja" className="font-jp">{shrine.nameJa}</span>
      <small>{t(shrine.nameZh)}</small>
    </p>

    <ol className="shrine-route-list">
      {SHRINE_ROUTE_NODES.map((node) => {
        const done = node.id === "shamusho" ? collected : completedNodeIds.includes(node.id);
        const current = node.id === currentNode;
        const locked = node.id === "shamusho" ? !(ritualCompleted && eggCompleted) : false;
        const hint = node.id === "egg"
          ? eggCompleted
            ? t("{egg}・已完成", { egg: egg.nameJa })
            : t("3D 互動・{ja}・{zh}", { ja: egg.nameJa, zh: t(egg.nameZh) })
          : node.id === "shamusho" && locked
            ? ritualCompleted
              ? t("完成境內彩蛋後即可蓋章。")
              : t("完成參拜後即可蓋章。")
            : t(node.cueZh);
        return <li key={node.id}>
          <button
            type="button"
            className={`shrine-route-step ${done ? "is-done" : ""} ${current ? "is-current" : ""} ${locked ? "is-locked" : ""}`}
            aria-current={current ? "step" : undefined}
            aria-disabled={locked ? true : undefined}
            onClick={() => onSelect(node.id)}
          >
            <span className="shrine-route-index" aria-hidden="true">
              <ShrineRouteStateIcon state={done ? "done" : locked ? "locked" : "todo"} order={node.order} size={14} />
            </span>
            <span className="shrine-route-badge" aria-hidden="true">
              <ShrineRouteIcon name={node.icon} size={20} />
            </span>
            <span className="shrine-route-body">
              <strong>
                <span lang="ja" className="font-jp">{node.nameJa}</span>
                <small>{t(node.nameZh)}</small>
              </strong>
              <span>{hint}</span>
            </span>
          </button>
        </li>;
      })}
    </ol>

    <div className="shrine-approach-hint">
      <p className="shrine-approach-hint-title">
        <span lang="ja" className="font-jp">{egg.nameJa}</span>
        <small>{t(egg.nameZh)}</small>
      </p>
      <p className="shrine-approach-hint-body" lang="ja">{egg.triviaJa}</p>
      {locale === "zh-TW" && <p className="shrine-approach-hint-body is-zh">{egg.triviaZh}</p>}
    </div>

    <p className="shrine-approach-note">{t("點節點可快捷跳轉並開啟 3D 互動；彩蛋會拉近鏡頭特寫 3D 物件，實際神社配置與規範依現場公告為準。")}</p>
  </nav>;
}
