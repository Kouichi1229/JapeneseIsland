'use client';

/**
 * 戀愛心動島場景的組裝層。
 *
 * 互動熱點搜尋在 `features/love/engine/loveInteractTargets`、行走與跟隨鏡頭在
 * `useLoveWalker`、天空與光照在 `LoveIslandEnvironment`、NPC 群組在
 * `LoveIslandCast`；本檔只負責把島嶼分區、角色與劇場鏡頭組起來。
 */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { CharacterAppearance } from '../../../types';
import type { LovePlayerProfile, LoveNpcId } from '../../../features/love/types';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { LOVE_NPC_BY_ID, loveNpcsForSchedule } from '../../../data/love/npcs';
import { LOVE_BOTTLE_QUOTES } from '../../../data/love/island';
import {
  loveCutscenePatrolNpcs,
  loveCutsceneSingerId,
} from '../../../features/love/selectors/loveCutsceneCast';
import { LOVE_CUTSCENE_GROUND_OFFSET } from '../../../features/love/constants';
import {
  buildLoveInteractCandidates,
  findLoveTarget,
  type LoveInteractCandidate,
} from '../../../features/love/engine/loveInteractTargets';
import { playUiClick } from '../../../utils/soundEffects';
import type { WorldTheme } from '../WorldScene';
import { useI18n } from '../../../i18n';
import LoveTerrain from './LoveTerrain';
import { LoveCoastZone, LoveDockZone } from './LoveZoneDockCoast';
import { LoveShrineZone } from './LoveZoneShrine';
import { LoveMarketZone, LoveStageZone } from './LoveZoneMarketStage';
import LoveIslandCast from './LoveIslandCast';
import LoveIslandEnvironment from './LoveIslandEnvironment';
import LoveStageSinger from './LoveStageSinger';
import LoveCutsceneCamera from './LoveCutsceneCamera';
import LovePlayerActor from './LovePlayerActor';
import LoveStageStairs from './loveStageStairs';
import { useLoveIslandCamera } from './useLoveIslandCamera';
import { useLoveWalker } from './useLoveWalker';
import LoveTheaterStage from './theater/LoveTheaterStage';
import { loveTheaterFloorY, loveTheaterSceneFor, loveTheaterStageCenter } from '../../../features/love/selectors/loveTheaterScene';
import {
  LOVE_SPAWN,
  getLoveGroundHeight,
  loveCutscenePlacement,
  loveStageSingerSpec,
} from './loveLayout';

export type LoveViewMode = 'god' | 'follow';

export type LoveTeleportRequest = {
  x: number;
  z: number;
  label: string;
  key: number;
  /** 心動劇場傳送：腳底改用 getLoveGroundHeight + LOVE_CUTSCENE_GROUND_OFFSET 貼地。 */
  cutscene?: boolean;
} | null;

type LoveIslandSceneProps = {
  theme: WorldTheme;
  appearance: CharacterAppearance;
  viewMode: LoveViewMode;
  mobile: boolean;
  modalOpen: boolean;
  teleportRequest: LoveTeleportRequest;
  virtualDirection?: string | null;
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal?: number;
  talkingNpcId?: string | null;
  /** 心動劇場期間把指定 NPC 帶到約會地點，並交給電影運鏡。 */
  heartCutscene?: { npcId: LoveNpcId; x: number; z: number } | null;
  /** 星光 Live 模式：歌姬站上舞台麥克風前演唱，舞台燈光同步律動。 */
  livePerform?: { npcId: LoveNpcId } | null;
  /** 玩家走進夜海星光舞台時通知外層（夜間解鎖後自動觸發 Live 模式）。 */
  onEnterStageZone?: () => void;
  /** 星光 Live 應援中：玩家右手高舉紫光螢光棒打 Call。 */
  cheering?: boolean;
  npcLevels?: Record<string, number>;
  specialSignals?: Record<string, number>;
  greetSignals?: Record<string, number>;
  playerProfile?: LovePlayerProfile | null;
  onSelectNpc: (npc: LoveNpcSpec) => void;
  onNpcWave?: (npc: LoveNpcSpec) => void;
  onOpenRadar: () => void;
  onReadBottle: (index: number) => void;
  onDrawOmikuji: () => void;
  onPlayerPosition: (x: number, z: number) => void;
  onNotice: (message: string) => void;
  onContextActionChange?: (label: string | null) => void;
};

export default function LoveIslandScene({
  theme, appearance, viewMode, mobile, modalOpen, teleportRequest,
  virtualDirection = null, virtualMoveRef, actionSignal = 0, talkingNpcId = null, heartCutscene = null,
  livePerform = null, onEnterStageZone, cheering = false,
  npcLevels = {}, specialSignals = {}, greetSignals = {}, playerProfile = null,
  onSelectNpc, onNpcWave, onOpenRadar, onReadBottle, onDrawOmikuji, onPlayerPosition, onNotice, onContextActionChange,
}: LoveIslandSceneProps) {
  const night = theme === 'night';
  const { t } = useI18n();
  const spawn = useMemo(() => new THREE.Vector3(LOVE_SPAWN[0], getLoveGroundHeight(...LOVE_SPAWN), LOVE_SPAWN[1]), []);
  const actor = useRef(spawn.clone());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const controls = useRef<Controls>(null);
  const followTarget = useRef(new THREE.Vector3(spawn.x, spawn.y + 1.0, spawn.z));
  const { camera, size } = useThree();
  const portrait = size.height > size.width;
  const activeNpcs = useMemo(
    () => loveCutscenePatrolNpcs(
      loveNpcsForSchedule(night ? 'night' : 'day'),
      heartCutscene?.npcId,
      livePerform?.npcId,
    ),
    [heartCutscene?.npcId, livePerform?.npcId, night],
  );
  const cutsceneSpec = useMemo<LoveNpcSpec | null>(() => {
    if (!heartCutscene) return null;
    const spec = LOVE_NPC_BY_ID.get(heartCutscene.npcId);
    if (!spec) return null;
    // 站位一律經 getLoveGroundHeight + isLoveBlocked 驗證，避免 momo 落水或 shion 陷沙。
    const placement = loveCutscenePlacement(heartCutscene.npcId);
    const x = placement?.npc.x ?? heartCutscene.x;
    const z = placement?.npc.z ?? heartCutscene.z;
    // 劇場角色不受晝夜班表限制，直接在約會地點面向玩家站立；
    // groundOffset 與玩家的傳送貼地偏移共用同一份常數，任何角度都踩在同一片表面。
    return { ...spec, position: [x, z], rotation: 0, stationary: true, groundOffset: LOVE_CUTSCENE_GROUND_OFFSET };
  }, [heartCutscene?.npcId, heartCutscene?.x, heartCutscene?.z]);
  // haru／ren 的心動劇場會切換到劇場限定專屬場景；其餘四位角色沿用戀愛島實景。
  const theaterKind = loveTheaterSceneFor(heartCutscene?.npcId);
  const theaterStage = useMemo(() => {
    if (!theaterKind || !heartCutscene) return null;
    const placement = loveCutscenePlacement(heartCutscene.npcId);
    if (!placement) return null;
    const center = loveTheaterStageCenter({
      x: placement.npc.x,
      z: placement.npc.z,
      player: { x: placement.player.x, z: placement.player.z },
    });
    return { kind: theaterKind, center, groundY: loveTheaterFloorY(center, getLoveGroundHeight) };
  }, [heartCutscene?.npcId, theaterKind]);
  const singerId = loveCutsceneSingerId(livePerform?.npcId, heartCutscene?.npcId);
  const singerSpec = useMemo(
    () => (singerId ? loveStageSingerSpec(singerId as LoveNpcId) : null),
    [singerId],
  );
  const npcPositionsRef = useRef<Record<string, { x: number; z: number }>>({});
  const handleTeleported = useCallback((label: string) => {
    onNotice(t('已瞬移到「{label}」', { label }));
  }, [onNotice, t]);

  useLoveIslandCamera({
    camera,
    controls,
    followTarget,
    actor,
    walkTarget,
    spawn,
    viewMode,
    mobile,
    portrait,
    teleportRequest,
    heartCutsceneActive: Boolean(heartCutscene),
    onTeleported: handleTeleported,
  });

  const reportContext = useRef<string | null>(null);
  const setContext = useCallback((label: string | null) => {
    if (reportContext.current === label) return;
    reportContext.current = label;
    onContextActionChange?.(label);
  }, [onContextActionChange]);
  useEffect(() => () => onContextActionChange?.(null), [onContextActionChange]);

  const findTarget = useCallback(() => findLoveTarget(actor.current, buildLoveInteractCandidates({
    npcs: activeNpcs,
    npcPositions: npcPositionsRef.current,
    bottles: LOVE_BOTTLE_QUOTES,
    labels: {
      npc: (name) => t('和 {name} 聊聊', { name }),
      bottle: t('讀取語錄漂流瓶'),
      bulletin: t('查看戀愛公告欄'),
      omikuji: t('搖鈴抽戀愛御神籤'),
    },
  })), [activeNpcs, t]);

  const runTarget = useCallback((target: LoveInteractCandidate) => {
    playUiClick();
    if (target.kind === 'npc') {
      const npc = target.npcId ? LOVE_NPC_BY_ID.get(target.npcId as LoveNpcId) : null;
      if (npc) onSelectNpc(npc);
      return;
    }
    if (target.kind === 'bottle' && target.bottleIndex !== undefined) {
      onReadBottle(target.bottleIndex);
      return;
    }
    if (target.kind === 'bulletin') {
      onOpenRadar();
      return;
    }
    onDrawOmikuji();
  }, [onDrawOmikuji, onOpenRadar, onReadBottle, onSelectNpc]);

  const handledAction = useRef(0);
  useEffect(() => {
    if (!actionSignal || actionSignal === handledAction.current) return;
    handledAction.current = actionSignal;
    const target = findTarget();
    if (target) runTarget(target);
  }, [actionSignal, findTarget, runTarget]);

  const zoneLabels = useMemo<Record<string, string>>(() => ({
    dock: t('心動廣場'),
    coast: t('海風木棧道'),
    shrine: t('結緣神社高地'),
    market: t('運河祭典街'),
    stage: t('夜海星光舞台'),
  }), [t]);
  const handleZoneEnter = useCallback((zone: string) => {
    onNotice(t('抵達「{zone}」', { zone: zoneLabels[zone] ?? zone }));
  }, [onNotice, t, zoneLabels]);

  const { moving, direction } = useLoveWalker({
    camera,
    controls,
    actor,
    followTarget,
    walkTarget,
    viewMode,
    modalOpen,
    paused: Boolean(heartCutscene),
    virtualDirection,
    virtualMoveRef,
    findContextLabel: () => findTarget()?.label ?? null,
    onContextActionChange: setContext,
    onZoneEnter: handleZoneEnter,
    onEnterStageZone,
    onPlayerPosition,
  });

  const groundClick = useCallback((event: { point: THREE.Vector3; stopPropagation: () => void }) => {
    if (modalOpen || viewMode === 'god') return;
    event.stopPropagation();
    const x = THREE.MathUtils.clamp(event.point.x, -64, 64);
    const z = THREE.MathUtils.clamp(event.point.z, -50, 55);
    if (getLoveGroundHeight(x, z) > 5.9 && Math.abs(x) > 24) return;
    walkTarget.current = new THREE.Vector3(x, getLoveGroundHeight(x, z), z);
  }, [modalOpen, viewMode]);

  return <>
    <LoveIslandEnvironment theme={theme} night={night} viewMode={viewMode} onGroundClick={groundClick} />
    <OrbitControls
      ref={controls}
      enabled={!heartCutscene}
      enableDamping
      dampingFactor={0.12}
      enablePan={viewMode === 'god'}
      minDistance={viewMode === 'god' ? 24 : 4.4}
      maxDistance={viewMode === 'god' ? 280 : 30}
      minPolarAngle={viewMode === 'god' ? 0.18 : 0.24}
      maxPolarAngle={viewMode === 'god' ? Math.PI * 0.48 : Math.PI * 0.46}
    />
    {theaterStage
      ? <LoveTheaterStage
          kind={theaterStage.kind}
          center={theaterStage.center}
          groundY={theaterStage.groundY}
          night={night}
        />
      : <>
          <LoveTerrain night={night} />
          <LoveStageStairs night={night} />
          <LoveDockZone night={night} onOpenRadar={onOpenRadar} />
          <LoveCoastZone night={night} onReadBottle={onReadBottle} />
          <LoveShrineZone night={night} onDrawOmikuji={() => { playUiClick(); onDrawOmikuji(); }} />
          <LoveMarketZone night={night} />
          <LoveStageZone night={night} live={Boolean(livePerform)} />
        </>}
    <LoveIslandCast
      npcs={theaterStage ? [] : activeNpcs}
      cutsceneSpec={cutsceneSpec}
      night={night}
      playerRef={actor}
      npcPositionsRef={npcPositionsRef}
      talkingNpcId={talkingNpcId}
      npcLevels={npcLevels}
      specialSignals={specialSignals}
      greetSignals={greetSignals}
      playerProfile={playerProfile}
      onSelectNpc={onSelectNpc}
      onNpcWave={onNpcWave}
    />
    {!theaterStage && singerSpec && <LoveStageSinger npc={singerSpec} night={night} playerRef={actor} npcPositionsRef={npcPositionsRef}
      affectionLevel={npcLevels[singerSpec.id] ?? 1} playerProfile={playerProfile} />}
    {heartCutscene && <LoveCutsceneCamera target={heartCutscene} player={actor} direction={direction} moving={moving} portrait={portrait} />}
    <LovePlayerActor actor={actor} moving={moving} direction={direction} appearance={appearance} cutsceneFacing={Boolean(heartCutscene)} cheering={cheering} />
  </>;
}
