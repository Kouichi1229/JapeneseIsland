'use client';

import { useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { islands } from '../../../data/islands';
import { ISLAND_TOTALS } from '../../../data/cosmetics';
import { COMING_SOON_ISLAND_IDS, DIRECT_ENTER_ISLAND_IDS, ISLAND_HITBOX_SCALE } from '../../../data/worldArchipelagoLayout';
import type { IslandShop } from '../../../data/islandShops';
import {
  FUJI_MIHO_MATSUBARA,
  ISLAND_SURFACE_Y,
  SEASON_STYLE,
  islandGroundHeight,
  islandLandmarkBaseY,
  islandNpcPosition,
  islandShopPosition,
  resolveIslandSpots,
} from '../islandLayout';
import { LOVE_LANDMARK_PLAN, WORD_ADVENTURE_LANDMARK_PLAN } from '../../../features/world/engine/islandLandmarkPlan';
import { NATURAL_SPOT_IDS, NIGHT_AMBER, NightModeContext, isNaturalIsland, isNaturalSpot } from '../nightLighting';
import NpcSpeechBubble from '../NpcSpeechBubble';
import { playIslandTap } from '../../../utils/soundEffects';
import type { IslandSpot } from '../../../types';
import { IslandPathwork } from '../spotDistricts';
import SpotLandmarkMesh from '../SpotLandmarkMesh';
import { EmojiIcon, GameIcon } from '../../ui/GameIcons';
import { WORLD_FLOAT_LABEL_CLASS } from '../WorldFloatLabel';
import { BEPPU_SEASONAL_AVOID, type WorldTheme, islandById, islandCenter, bridgePoint } from './worldConfig';
import { Fireflies } from './WorldEnvironment';
import { Bunny, DailyBottle, MasteryCrown, NPC_LINES, SecretCloudHalo, TownNpc } from './WorldActors';
import { FallingLeaves, GlowOrb, Lantern, SeasonalLandscaping, SeasonalParticles, Torii } from './worldDecor';
import { useI18n } from '../../../i18n';
import { KanaSpotMarker } from './landmarks/kyoto';
import { MiyajimaMountain, MiyajimaSummitMarker } from './landmarks/miyajima';
import { FukuiSpotProp } from './landmarks/fukui';
import { KyotoSlopePortal, Landmark, SouvenirShopBooth, ThemedSpotMarker } from './WorldLandmarks';

export function IslandBridge({ from, to }: { from: string; to: string }) {
  const baseA = useMemo(() => islandCenter(from), [from]);
  const baseB = useMemo(() => islandCenter(to), [to]);
  const direction = useMemo(() => baseB.clone().sub(baseA).setY(0).normalize(), [baseA, baseB]);
  const a = useMemo(() => baseA.clone().addScaledVector(direction, (islandById.get(from)?.radius ?? 3.5) * 0.86), [baseA, direction, from]);
  const b = useMemo(() => baseB.clone().addScaledVector(direction, -(islandById.get(to)?.radius ?? 3.5) * 0.86), [baseB, direction, to]);
  const length = a.distanceTo(b);
  const yaw = Math.atan2(b.x - a.x, b.z - a.z);
  const vermilion = from === 'adjective-island' && to === 'reason-island';
  const plankCount = Math.max(10, Math.min(30, Math.round(length / 1.4)));
  const railCurves = useMemo(() => [-0.66, 0.66].map((side) => {
    const points = Array.from({ length: 16 }, (_, i) => bridgePoint(a, b, i / 15, side).add(new THREE.Vector3(0, 0.58, 0)));
    return new THREE.CatmullRomCurve3(points);
  }), [a, b]);
  const rails = useMemo(() => railCurves.map((curve) => new THREE.TubeGeometry(curve, 24, 0.045, 4, false)), [railCurves]);
  return <group>
    {Array.from({ length: plankCount }, (_, index) => {
      const t = (index + 0.5) / plankCount;
      const p = bridgePoint(a, b, t);
      return <mesh key={`plank-${index}`} position={p} rotation={[0, yaw, 0]} receiveShadow>
        <boxGeometry args={[1.08, 0.13, length / plankCount + 0.06]} />
        <meshStandardMaterial color={vermilion ? (index % 2 ? '#9f4637' : '#bd5945') : (index % 2 ? '#9a6545' : '#ae7650')} flatShading roughness={0.9} />
      </mesh>;
    })}
    {rails.map((geometry, rail) => <mesh key={`rail-${rail}`} geometry={geometry}>
      <meshStandardMaterial color={vermilion ? (rail ? '#73372f' : '#a94335') : (rail ? '#6e4031' : '#854b35')} flatShading />
    </mesh>)}
    {Array.from({ length: 5 }, (_, index) => {
      const t = index / 4;
      const p = bridgePoint(a, b, t);
      return [-0.66, 0.66].map((side) => {
        const post = bridgePoint(a, b, t, side);
        return <mesh key={`post-${index}-${side}`} position={[post.x, p.y + 0.28, post.z]}>
          <boxGeometry args={[0.13, 0.58, 0.13]} />
          <meshStandardMaterial color={vermilion ? '#9f4637' : '#71432e'} flatShading />
        </mesh>;
      });
    })}
  </group>;
}

export type IslandViewProps = {
  item: (typeof islands)[number];
  index?: number;
  onTravel: (id: string) => void;
  theme: WorldTheme;
  completion?: number;
  dailyBottleVisible?: boolean;
  onOpenBottle?: () => void;
  npcConversation?: { islandId: string; line: string } | null;
  onNpcSpeak?: (id: string) => void;
  onPetInteract?: () => void;
  visitedSpotIds?: string[];
  onVisitSpot: (spot: IslandSpot) => void;
  modalOpen?: boolean;
  shop?: IslandShop;
  onOpenShop?: (id: string) => void;
  mobile?: boolean;
  /** 觀光模式：把整座島搬到原點、關閉漂浮動畫 */
  positionOverride?: [number, number, number];
  float?: boolean;
  showLabel?: boolean;
  onGroundClick?: (x: number, z: number) => void;
  onEnterWalk?: (id: string) => void;
  /** 走入京都島的傳送光圈時，切換到二年坂・三年坂獨立沙盒場景 */
  onEnterKyotoSlope?: () => void;
  /** 觀光模式：在特產店與主建築旁保留 2 盞柔和暖光點光源 */
  nightGlow?: boolean;
  /** 無橋秘境尚未取得通行證 */
  locked?: boolean;
  /** 單島觀光模式：文化島地標使用可步行的戶外場景版本 */
  walkMode?: boolean;
  /** 知識之島：點擊樓門或主殿開啟分潤書櫃 */
  onOpenKnowledgeShop?: () => void;
};

export function IslandView({ item, index = 0, onTravel, theme, completion = 0, dailyBottleVisible = false, onOpenBottle, npcConversation = null, onNpcSpeak, onPetInteract, visitedSpotIds = [], onVisitSpot, modalOpen = false, shop, onOpenShop, mobile = false, positionOverride, float = true, showLabel = true, onGroundClick, onEnterWalk, onEnterKyotoSlope, nightGlow = false, locked = false, walkMode = false, onOpenKnowledgeShop }: IslandViewProps) {
  const { t } = useI18n();
  const root = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const [x, y, z] = positionOverride ?? item.position;
  const radius = item.radius ?? 3.5;
  const foundation = item.region === 'foundation';
  const seasonStyle = SEASON_STYLE[item.season];
  const mastered = completion >= 100;
  // 只有文法島（有完成度計算）未開始時才塗灰；戀愛島、沖繩等體驗島不塗灰，
  // 否則心形沙灘與鐘樓會被灰色底座蓋成石板。
  const dimmed = completion === 0 && item.id in ISLAND_TOTALS;
  const hasGuide = Object.prototype.hasOwnProperty.call(NPC_LINES, item.id);
  const night = theme === 'night';
  const natural = isNaturalIsland(item.id);
  const shopSpot = shop ? islandShopPosition(radius, item) : null;
  // 京都島的打卡點改用島上三大景點分區的實際座標，與碰撞箱、步道共用同一份資料。
  const spots = useMemo(() => resolveIslandSpots(item), [item]);
  const [guideX, guideZ] = islandNpcPosition(radius, item);
  const naturalSpotSet = useMemo(() => new Set(item.spots.map((spot) => spot.id)), [item.spots]);
  // 手機觸控模式：關閉 3D 建築／景點的遠距離點擊，只保留頭頂 2D 浮動標籤與右下角情境大按鈕。
  const tapVisit = (spot: IslandSpot) => { if (!mobile) onVisitSpot(spot); };
  const groundTint = useMemo(() => {
    if (!night) return seasonStyle.grass;
    return `#${new THREE.Color(seasonStyle.grass).multiplyScalar(0.46).lerp(new THREE.Color('#2c4a6b'), 0.3).getHexString()}`;
  }, [night, seasonStyle.grass]);
  useFrame(({ clock }) => { if (root.current) root.current.position.y = y + (float ? Math.sin(clock.elapsedTime * 0.8 + index) * 0.13 : 0); });
  const grand = item.id === 'n1-challenge-island';
  const directEnter = DIRECT_ENTER_ISLAND_IDS.includes(item.id);
  const immersiveModel = item.landmarkType === 'love-island' || item.landmarkType === 'vocab-rpg';
  // 沉浸式地標（戀愛島／單字冒險島）自繪大島基，裝飾與花瓣都貼齊這層島面。
  const immersiveRadius = item.landmarkType === 'love-island'
    ? LOVE_LANDMARK_PLAN.baseRadius
    : item.landmarkType === 'vocab-rpg' ? WORD_ADVENTURE_LANDMARK_PLAN.baseRadius : radius;
  const surfaceRadius = immersiveModel ? immersiveRadius : radius;
  const showSpotPins = !immersiveModel;
  const tapIsland = () => {
    playIslandTap();
    if (directEnter && onEnterWalk) { onEnterWalk(item.id); return; }
    onTravel(item.id);
  };
  // 只有真的有神社地標的島嶼才會在入口廣場旁立紅色鳥居；
  // 地標本身已自帶鳥居的島嶼（京都千本鳥居、宮島海上大鳥居、富士淺間、神社島、別府入口鳥居）不重複擺放。
  const entranceTorii = Boolean(item.hasShrine) && !['fushimi-torii', 'itsukushima', 'fuji-shrine', 'shrine-goshuin', 'temple-joya', 'arashiyama-bridge'].includes(item.landmarkType);
  return <NightModeContext.Provider value={night && !natural}>
  <group ref={root} position={[x, y, z]} scale={float ? [1, 0.94 + (index % 3) * 0.07, 1] : [1, 1, 1]}
    onClick={(event) => {
      event.stopPropagation();
      if (onGroundClick) { onGroundClick(event.point.x, event.point.z); return; }
      tapIsland();
    }}
    onDoubleClick={mobile ? undefined : (event) => { event.stopPropagation(); onEnterWalk?.(item.id); }}
    onPointerOver={(event) => { event.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { setHover(false); document.body.style.cursor = 'auto'; }}>
    {/* 沉浸式地標（戀愛島／單字冒險島）自繪雙層島基，不再疊上通用灰色十角岩盤 */}
    {!immersiveModel && <>
      {/* 島體基座：草地直接鋪在岩層圓柱上，中央不再有多餘的低面數錐體山丘 */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow><cylinderGeometry args={[radius * 0.91, radius * 1.07, 0.72, 10, 2]} /><meshStandardMaterial color={item.season === 'winter' ? '#a8c1cc' : item.season === 'autumn' ? '#a38354' : foundation ? '#92785d' : '#77718f'} flatShading roughness={0.94} /></mesh>
      <mesh position={[0, 0.43, 0]} castShadow receiveShadow><cylinderGeometry args={[radius, radius, 0.24, 12]} /><meshStandardMaterial color={dimmed ? '#64716f' : groundTint} flatShading roughness={0.94} emissive={mastered ? '#b48c32' : natural && night ? '#3d5a86' : '#000000'} emissiveIntensity={mastered ? 0.16 : natural && night ? 0.24 : 0} /></mesh>
    </>}
    {item.hidden && item.landmarkType !== 'energy-dome' && <SecretCloudHalo radius={surfaceRadius} unlocked={!locked} />}
    {item.landmarkType !== 'energy-dome' && !immersiveModel && <SeasonalLandscaping season={item.season} radius={radius} spots={spots} night={night} groundDetail={item.id === 'keigo-island' ? 4 : 14} avoid={item.id === 'voice-island' ? BEPPU_SEASONAL_AVOID : undefined} treeAvoid={item.landmarkType === 'fuji-shrine' ? FUJI_MIHO_MATSUBARA.treeAvoid : undefined} />}
    {/* 別府島的步道、池畔與溪谷全部由地標自繪，不再疊加通用造景水池。 */}
    {!immersiveModel && item.landmarkType !== 'shrine-goshuin' && item.landmarkType !== 'temple-joya' && item.landmarkType !== 'japan-map' && item.landmarkType !== 'fuji-shrine' && item.landmarkType !== 'knowledge-island' && !['kana-island', 'keigo-island', 'conjecture-island', 'voice-island'].includes(item.id) && <IslandPathwork radius={radius} spots={spots} naturalSpotIds={natural ? naturalSpotSet : NATURAL_SPOT_IDS} />}
    {showSpotPins && spots.map((spot) => {
      if (spot.id === 'particle-spot-2') {
        return <group key={spot.id}>
          <MiyajimaMountain night={night} onVisit={() => tapVisit(spot)} />
          <MiyajimaSummitMarker spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} />
        </group>;
      }
      if (item.id === 'kana-island') {
        return <KanaSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} />;
      }
      if (item.id === 'reason-island') {
        return <ThemedSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])}>
          <FukuiSpotProp spotId={spot.id} night={night} />
        </ThemedSpotMarker>;
      }
      if (item.id === 'voice-island') {
        // 海地獄、金鱗湖與九重夢大吊橋各只有一座，實體模型由島嶼地標提供，打卡點僅標示位置。
        return <ThemedSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])} />;
      }
      if (item.id === 'keigo-island' || item.id === 'conjecture-island') {
        // 兼六園與台場的實景（霞ヶ池、雪吊松、自由女神、彩虹大橋）全部由地標提供，
        // 打卡點只標示位置，避免同一座水池／燈籠／雕像在島上重複出現。
        return <ThemedSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])} />;
      }
      if (item.landmarkType === 'craft-workshops') {
        // 職人島的打卡點貼齊島嶼草地地表：石階／基壇高度只給角色站立使用，
        // 若跟著 getCraftsTerrainHeight 抬高，直徑 4.8 單位的圓形石板地會浮在半空。
        return <SpotLandmarkMesh key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={ISLAND_SURFACE_Y} districtRadius={1.35} />;
      }
      if (item.landmarkType === 'knowledge-island') {
        // 樓門、主殿、太鼓橋與紫藤花架的實景全部由知識之島地標提供，
        // 打卡點只標示位置，避免通用鳥居或石碑疊在朱紅樓門上。
        return <ThemedSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])} />;
      }
      if (item.landmarkType === 'fuji-shrine') {
        // 淺間大社、白絲瀑布與山頂奧宮的實景全部由富士山島地標提供，
        // 打卡點只標示位置，島上不再出現重複的迷你紅鳥居與黑色方塊碑。
        return <ThemedSpotMarker key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandGroundHeight(item, spot.offset[0], spot.offset[1])} />;
      }
      // 地標基準高度由 islandLandmarkBaseY 決定：會自繪登頂階梯的景點（沖繩瀨長島白色露台）
      // 固定在島面，階梯高度只影響角色站立高度，群組本身不會被抬高。
      return <SpotLandmarkMesh key={spot.id} spot={spot} visited={visitedSpotIds.includes(spot.id)} onVisit={() => tapVisit(spot)} groundY={islandLandmarkBaseY(item, spot)} />;
    })}
    {!natural && !immersiveModel && item.landmarkType !== 'energy-dome' && !['keigo-island', 'conjecture-island'].includes(item.id) && [[-radius * 0.78, 0.58, -radius * 0.04], [radius * 0.78, 0.58, -radius * 0.04]].map((position, i) => <Lantern key={`season-lantern-${i}`} position={position as [number, number, number]} night={night || mastered} />)}
    {natural && night && <Fireflies position={[0, 0.62, 0]} radius={radius * 0.7} count={mobile ? 12 : 22} />}
    {night && item.spots.filter((spot) => isNaturalSpot(spot.id)).map((spot) => <Fireflies key={`firefly-${spot.id}`} position={[spot.offset[0], 0.6, spot.offset[1]]} radius={2.1} count={10} />)}
    {night && nightGlow && <>
      <pointLight position={[0, 2.4, radius * 0.32]} color={NIGHT_AMBER} intensity={2.6} distance={radius * 1.6} decay={1.7} />
      {shopSpot && <pointLight position={[shopSpot[0], 1.35, shopSpot[1]]} color={NIGHT_AMBER} intensity={1.8} distance={radius * 0.9} decay={1.7} />}
    </>}
    <Landmark item={item} theme={theme} walkMode={walkMode} modalOpen={modalOpen} onOpenKnowledgeShop={onOpenKnowledgeShop} hovered={hover} />
    {!walkMode && entranceTorii && <Torii position={[0, 0.58, radius * 0.72]} scale={1.05} />}
    {/* 傳送光圈只在「登島觀光漫遊」的京都島內出現：先逛千本鳥居與十石舟，再走進光圈進入二年坂沙盒 */}
    {walkMode && item.id === 'kana-island' && onEnterKyotoSlope && <KyotoSlopePortal modalOpen={modalOpen} onEnter={onEnterKyotoSlope} />}
    {item.landmarkType !== 'energy-dome' && <SeasonalParticles season={item.season} radius={surfaceRadius} theme={theme} mobile={mobile} />}
    {item.landmarkType === 'nara-pagoda' && <FallingLeaves />}
    {['kana-island', 'reason-island', 'adjective-island', 'onomatopoeia-island'].includes(item.id) && <Bunny phase={index} onInteract={() => onPetInteract?.()} tapEnabled={!mobile} />}
    {hasGuide && <>
      <TownNpc position={[guideX, 0.58, guideZ]} kind={['kana-island', 'particle-island', 'keigo-island'].includes(item.id) ? 'miko' : 'villager'} onSpeak={() => onNpcSpeak?.(item.id)} tapEnabled={!mobile} />
      {npcConversation?.islandId === item.id && <NpcSpeechBubble position={[guideX + 0.6, 2.6, guideZ]} distanceFactor={13}>{npcConversation.line}</NpcSpeechBubble>}
    </>}
    {dailyBottleVisible && item.id === 'particle-island' && <DailyBottle position={[radius * 0.16, 0.68, radius * 0.52]} onOpen={() => onOpenBottle?.()} modalOpen={modalOpen} tapEnabled={!mobile} />}
    {shop && shopSpot && <SouvenirShopBooth shop={shop} position={shopSpot} theme={theme} modalOpen={modalOpen} onOpen={() => onOpenShop?.(item.id)} tapEnabled={!mobile} />}
    {completion > 0 && completion < 100 && <group position={[radius * 0.66, 0.58, -radius * 0.12]}><mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.035, 0.045, 1.25, 5]} /><meshStandardMaterial color="#68462d" /></mesh><mesh position={[0.23, 0.96, 0]}><coneGeometry args={[0.27, 0.48, 3]} /><meshStandardMaterial color={seasonStyle.flower} roughness={0.8} flatShading /></mesh></group>}
    {mastered && <><MasteryCrown y={item.id === 'n1-challenge-island' ? 9.3 : 3.65} /><GlowOrb position={[0, 2.6, 0]} color="#ffda72" size={0.5} />
      <mesh position={[-0.8, 0.59, -0.48]}><boxGeometry args={[0.28, 0.3, 0.06]} /><meshStandardMaterial color="#ffe59a" emissive="#ffc44d" emissiveIntensity={2.2} /></mesh>
      <mesh position={[0.8, 0.59, -0.48]}><boxGeometry args={[0.28, 0.3, 0.06]} /><meshStandardMaterial color="#ffe59a" emissive="#ffc44d" emissiveIntensity={2.2} /></mesh>
    </>}
    {!mastered && !immersiveModel && theme === 'night' && <><mesh position={[-0.8, 0.59, -0.48]}><boxGeometry args={[0.26, 0.28, 0.06]} /><meshStandardMaterial color="#b8bdad" emissive="#ffcf68" emissiveIntensity={dimmed ? 0.1 : 1} /></mesh><mesh position={[0.8, 0.59, -0.48]}><boxGeometry args={[0.26, 0.28, 0.06]} /><meshStandardMaterial color="#b8bdad" emissive="#ffcf68" emissiveIntensity={dimmed ? 0.1 : 1} /></mesh></>}
    {mobile && !walkMode && <mesh
      position={[0, 1.15, 0]}
      onPointerOver={(event) => { event.stopPropagation(); setHover(true); }}
      onPointerOut={() => setHover(false)}
      onClick={(event) => { event.stopPropagation(); tapIsland(); }}
    >
      <cylinderGeometry args={[radius * ISLAND_HITBOX_SCALE, radius * ISLAND_HITBOX_SCALE, 2.7, 20]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} color="#ffffff" />
    </mesh>}
    {showLabel && <Html position={[0, grand ? 12.2 : item.landmarkType === 'energy-dome' ? 13.4 : item.landmarkType === 'fuji-tv' ? 7.2 : item.landmarkType === 'shrine-goshuin' ? 6.6 : item.landmarkType === 'temple-joya' ? 6.0 : item.landmarkType === 'japan-map' ? 5.1 : item.landmarkType === 'craft-workshops' ? 4.4 : item.landmarkType === 'love-island' ? 13.4 : item.landmarkType === 'vocab-rpg' ? 13.2 : 4.2, 0]} center distanceFactor={grand ? 24 : 18} zIndexRange={[1, 10]} style={{ pointerEvents: modalOpen ? 'none' : 'auto' }}>
      <button className={`island-float-label ${WORLD_FLOAT_LABEL_CLASS} ${grand ? 'challenge-island-label' : ''} ${hover ? 'island-float-label-active' : ''}`} onClick={(event) => { event.stopPropagation(); tapIsland(); }}>
        <span className="island-label-title">{mastered ? <GameIcon name="crown" size={12} /> : null}{item.hidden ? (locked ? <GameIcon name="lock" size={12} /> : <GameIcon name="sparkle" size={12} />) : null}{grand ? t('N1～N5 綜合試煉神殿') : item.name}{COMING_SOON_ISLAND_IDS.includes(item.id) ? <em className="coming-soon-badge">COMING SOON</em> : null}<i className={`season-badge season-${item.season}`} title={t(`${seasonStyle.label}季`)}><EmojiIcon emoji={seasonStyle.icon} size={12} /></i></span><small>{item.prefecture} · {item.landmarkName}{completion > 0 ? ` · ${completion}%` : ''}</small>
      </button>
    </Html>}
  </group>
  </NightModeContext.Provider>;
}
