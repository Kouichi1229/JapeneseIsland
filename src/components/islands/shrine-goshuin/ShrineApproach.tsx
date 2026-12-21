"use client";

import { SHRINE_ROUTE_NODES, type ShrineRouteNodeId } from "@/data/culture/shrineRituals";
import type { ShrineCultureItem } from "@/features/culture/types";
import ShrineRouteIcon, { ShrineRouteStateIcon } from "./ShrineRouteIcons";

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
 * 手機橫向時，彩蛋 3D 舞台中央的浮動文字牌與底部提示條會壓到 Q 版小人。
 * 隱藏出雲古禮的中央文字牌（HUD 已顯示同一句口訣），並把底部文字提示與拍手圓點
 * 壓縮到畫布最底緣、緊貼底部按鈕上方，讓合掌拍手與鞠躬動作完整露出。
 */
const MOBILE_LANDSCAPE_EGG_HUD_CSS = `
@media (orientation: landscape) and (max-height: 540px) {
  .shrine-egg-stage .shrine-egg-hud {
    padding: 8px 8px 3px;
    gap: 2px;
  }
  .shrine-egg-stage .shrine-egg-chant {
    font-size: .68rem;
  }
  .shrine-egg-stage .shrine-egg-hud-hint {
    font-size: .6rem;
    line-height: 1.3;
  }
  .shrine-egg-stage .shrine-egg-dots {
    gap: 4px;
  }
  .shrine-egg-stage .shrine-egg-dots span {
    width: 9px;
    height: 9px;
  }
  .shrine-egg-stage .shrine-egg-dots .shrine-egg-bow-dot {
    width: 18px;
    height: 18px;
    font-size: .55rem;
  }
  .shrine-egg-stage .shrine-egg-hud-actions .shrine-primary-button,
  .shrine-egg-stage .shrine-egg-hud-actions .shrine-ghost-button {
    min-height: 30px;
    padding: 4px 11px;
    font-size: .68rem;
  }
  .shrine-egg-stage .shrine-egg3d[data-egg-kind="four-clap"] .shrine-egg3d-tag {
    display: none;
  }
}
`;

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
  const egg = shrine.scene.specialEgg;

  return <nav className="shrine-approach" aria-label="參道動線">
    <style>{MOBILE_LANDSCAPE_EGG_HUD_CSS}</style>
    <div className="shrine-approach-head">
      <p className="shrine-approach-title">參道動線</p>
      <span className="shrine-approach-mode">走入／快捷</span>
    </div>
    <p className="shrine-approach-3d-badge">3D 鏡頭運鏡・境內彩蛋可互動</p>
    <p className="shrine-approach-shrine">
      <span lang="ja" className="font-jp">{shrine.nameJa}</span>
      <small>{shrine.nameZh}</small>
    </p>

    <ol className="shrine-route-list">
      {SHRINE_ROUTE_NODES.map((node) => {
        const done = node.id === "shamusho" ? collected : completedNodeIds.includes(node.id);
        const current = node.id === currentNode;
        const locked = node.id === "shamusho" ? !(ritualCompleted && eggCompleted) : false;
        const hint = node.id === "egg"
          ? eggCompleted
            ? `${egg.nameJa}・已完成`
            : `3D 互動・${egg.nameJa}・${egg.nameZh}`
          : node.id === "shamusho" && locked
            ? ritualCompleted
              ? "完成境內彩蛋後即可蓋章。"
              : "完成參拜後即可蓋章。"
            : node.cueZh;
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
                <small>{node.nameZh}</small>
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
        <small>{egg.nameZh}</small>
      </p>
      <p className="shrine-approach-hint-body" lang="ja">{egg.triviaJa}</p>
      <p className="shrine-approach-hint-body is-zh">{egg.triviaZh}</p>
    </div>

    <p className="shrine-approach-note">點節點可快捷跳轉並開啟 3D 互動；彩蛋會拉近鏡頭特寫 3D 物件，實際神社配置與規範依現場公告為準。</p>
  </nav>;
}
