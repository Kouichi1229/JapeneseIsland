'use client';

/**
 * 茶街左上角操作卡片與底部提示。
 *
 * 店內時卡片只有「和店員說話」與醒目的「🚪 走出店面」兩個動作，
 * 「返回敬語島」收在右上角 `TeaStreetMenu` 的收合式選單裡，店內不會誤按離開。
 */
import { GameIcon } from '../../ui/GameIcons';
import { KEIGO_UI, KEIGO_UI_TEXT, keigoUiText } from '../../../data/keigo/ui';
import { TEA_STREET_STATIONS, type TeaStreetStationId } from '../../../features/world/engine/teaStreetLayout';
import type { ShopInteriorSpec } from '../../../features/world/engine/teaStreetShopInteriors';

export default function TeaStreetHud({
  english,
  shop,
  completed,
  total,
  freeReview,
  pendingStation,
  travelHint,
  onTalkKeeper,
  onStepOutside,
  onChooseStation,
}: {
  english: boolean;
  shop: ShopInteriorSpec | null;
  completed: TeaStreetStationId[];
  total: number;
  /** 五站見習完成：全街自由複習已解鎖。 */
  freeReview: boolean;
  pendingStation: TeaStreetStationId | null;
  /** 完成一站後的下一站提示；null 代表不顯示。 */
  travelHint: string | null;
  onTalkKeeper: () => void;
  onStepOutside: () => void;
  onChooseStation: (stationId: TeaStreetStationId) => void;
}) {
  return <>
    <div className={`walk-hud ${shop ? 'is-inside-shop' : ''}`}>
      <p className="eyebrow inline-flex items-center gap-1">
        <GameIcon name="torii" size={13} /> {shop
          ? (english ? 'INSIDE THE SHOP' : KEIGO_UI.insideShop)
          : (english ? 'KANAZAWA · HIGASHI CHAYA' : '金澤・東茶屋街')}
      </p>
      <h2>{shop ? (english ? shop.npc.roleEn : shop.npc.roleZh) : (english ? 'Chaya District Immersion' : KEIGO_UI.streetTitle)}</h2>
      <p className="walk-progress">
        <GameIcon name="pin" size={13} /> {shop
          ? (english ? shop.npc.nameEn : shop.npc.nameZh)
          : <>{english ? 'Apprentice Progress' : KEIGO_UI.stationProgress} <b>{completed.length}</b> / {total}</>}
      </p>
      {freeReview && <p className="walk-progress tea-free-review-badge">
        <GameIcon name="sparkle" size={13} /> {keigoUiText(KEIGO_UI_TEXT.freeReviewBadge, english)}
      </p>}
      {shop
        ? <div className="walk-spot-chips is-shop">
          <button type="button" className="walk-spot-chip is-talk" onClick={onTalkKeeper}>
            <GameIcon name="scroll" size={13} /> {english ? 'Talk to the keeper' : KEIGO_UI.talkToKeeper}
          </button>
          <button type="button" className="walk-spot-chip is-talk is-exit" onClick={onStepOutside}>
            🚪 {keigoUiText(KEIGO_UI_TEXT.exitShop, english)}
          </button>
        </div>
        : <div className="walk-spot-chips">{TEA_STREET_STATIONS.map((station) => {
          const isBoard = station.id === 'board';
          const isTarget = !isBoard && pendingStation === station.id;
          const isDone = completed.includes(station.id);
          return <button
            key={station.id}
            type="button"
            className={`walk-spot-chip is-talk ${isTarget ? 'is-target' : ''} ${isDone ? 'is-done' : ''}`}
            onClick={() => onChooseStation(station.id)}
            aria-label={isBoard
              ? (english ? `Walk to the ${station.nameEn} and talk to your friend` : KEIGO_UI.boardApproach)
              : (english ? `Step inside ${station.nameEn}` : KEIGO_UI.enterShopAt(station.nameZh))}
          >
            <GameIcon name={isBoard ? 'scroll' : 'torii'} size={13} /> {english ? station.nameEn : station.nameZh}
            {isDone && freeReview && <small className="walk-spot-chip-review">{keigoUiText(KEIGO_UI_TEXT.reviewChip, english)}</small>}
          </button>;
        })}</div>}
    </div>
    <p className="walk-hint"><GameIcon name="list" size={12} /> {shop
      ? (english ? 'WASD / arrow keys or tap the floor to walk around · tap the golden ring at the doorway to step outside' : keigoUiText(KEIGO_UI_TEXT.exitRingHint, english))
      : (english ? 'Tap a shop to step inside · tap the riverside board to talk to your friend · WASD / arrow keys to move' : KEIGO_UI.walkHint)}</p>
    {travelHint && <p className="tea-street-travel-hint" role="status">
      <GameIcon name="pin" size={13} /> {travelHint}
    </p>}
  </>;
}
