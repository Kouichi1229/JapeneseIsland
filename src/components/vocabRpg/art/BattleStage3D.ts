import * as THREE from 'three';
import { createGradientSky } from './SceneAtmosphere3D';
import { createBattleArena } from './battle/battleArena3D';
import { createBattleBackdrop } from './battle/battleBackdrop3D';
import { createBattleShrineBackdrop } from './battle/battleShrineBackdrop3D';
import { createBattleTownBackdrop } from './battle/battleTownBackdrop3D';
import type { BattleEnvironment } from '../../../utils/vocabRpg/types';

/**
 * 3/4 斜角過肩鏡頭（寶可夢式戰鬥視角）：
 * 攝影機在玩家小人的左後方偏高處，望向妖怪方向，拉出近大遠小的立體縱深。
 */
export const BATTLE_CAMERA = {
  home: new THREE.Vector3(-2.6, 2.5, 4.8),
  look: new THREE.Vector3(0.6, 1.0, -0.8),
  attack: new THREE.Vector3(-1.95, 2.2, 3.75),
  attackLook: new THREE.Vector3(1.05, 1.05, -1.0),
  ultimate: new THREE.Vector3(-0.5, 1.95, 2.55),
  ultimateLook: new THREE.Vector3(1.4, 1.15, -1.3),
  fov: 48,
};

/** 手機直向（aspect < 1，含舞台被壓成短寬條）時，攝影機沿 z 軸退到 6.2，避免右手武器與妖怪被切邊。 */
export const NARROW_CAMERA_Z = 6.2;

/** 依畫面長寬比回傳戰場基準鏡位；窄螢幕只改 z 軸，維持 3/4 過肩視角不變形。 */
export function battleCameraHome(aspect: number): THREE.Vector3 {
  const home = BATTLE_CAMERA.home.clone();
  if (aspect > 0 && aspect < 1) home.z = NARROW_CAMERA_Z;
  return home;
}

/** 玩家小人在左前方、妖怪在右後方，形成強烈的 3D 空間縱深。 */
export const BATTLE_ANCHORS = {
  player: new THREE.Vector3(-1.3, 0, 1.4),
  enemy: new THREE.Vector3(1.7, 0, -1.6),
};

export function frameBattleCamera(camera: THREE.PerspectiveCamera, aspect = 1) {
  camera.position.copy(battleCameraHome(aspect));
  camera.lookAt(BATTLE_CAMERA.look);
  camera.fov = BATTLE_CAMERA.fov;
  camera.updateProjectionMatrix();
}

export interface BattleStageRig {
  sceneGroup: THREE.Group;
  playerAnchor: THREE.Vector3;
  enemyAnchor: THREE.Vector3;
  update: (elapsed: number) => void;
}

/** 和風 3D 戰場：低階神社石陣、中階木造町家古都、高階注連繩神域結界。 */
export function createBattleStage3D(
  theme: 'milk-tea' | 'night-sea',
  env: BattleEnvironment = 'village',
): BattleStageRig {
  const sceneGroup = new THREE.Group();
  sceneGroup.add(createGradientSky(theme));

  const arena = createBattleArena(theme);
  sceneGroup.add(arena.group);

  const backdrop = env === 'town'
    ? createBattleTownBackdrop(theme)
    : env === 'shrine'
      ? createBattleShrineBackdrop(theme)
      : createBattleBackdrop(theme);
  sceneGroup.add(backdrop.group);

  return {
    sceneGroup,
    playerAnchor: BATTLE_ANCHORS.player.clone(),
    enemyAnchor: BATTLE_ANCHORS.enemy.clone(),
    update: (elapsed: number) => {
      arena.update(elapsed);
      backdrop.update(elapsed);
    },
  };
}
