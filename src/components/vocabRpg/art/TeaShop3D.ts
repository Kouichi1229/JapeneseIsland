import * as THREE from 'three';
import { setLowDetailMode } from '../../../utils/canvasQuality';
import { createGradientSky } from './SceneAtmosphere3D';
import { createShopEnvironment } from './teashop/teashopEnvironment3D';
import { createShopBooth, SHOP_NPC_ANCHOR } from './teashop/teashopBooth3D';
import { createGoodsDisplay } from './teashop/teashopGoods3D';
import { createShopkeeperNpc } from './teashop/teashopShopkeeper3D';

/** 道具屋鏡頭：略高俯視，完整收入挑高屋簷、階梯展示架與櫃檯後老闆。 */
export function frameTeaShopCamera(camera: THREE.PerspectiveCamera) {
  camera.position.set(0, 2.05, 5.8);
  camera.lookAt(0, 1.12, 0);
  camera.fov = 44;
  camera.updateProjectionMatrix();
}

export interface TeaShopRig {
  root: THREE.Group;
  npcAnchor: THREE.Vector3; // 掌櫃 NPC 的站立座標
  shopkeeper: THREE.Group; // 獨立造型的和風茶屋掌櫃（不沿用玩家外觀）
  interactiveHitbox: THREE.Mesh; // 供 Raycaster 點擊開啟道具屋的透明碰撞箱
  update: (elapsed: number) => void;
  /** 購買／裝備成功時觸發：商品同步閃爍金光，掌櫃欠身答謝。 */
  celebrate: (elapsed: number) => void;
}

const GLOW_SECONDS = 1.15;
const BOW_SECONDS = 1.4;

/** 擺滿商品的日式道具屋展示攤位：石板地、櫻花樹、石燈籠與遠山雲霧。 */
export function createTeaShop3D(theme: 'milk-tea' | 'night-sea', mobile = false): TeaShopRig {
  setLowDetailMode(mobile);
  const root = new THREE.Group();
  root.add(createGradientSky(theme));

  const environment = createShopEnvironment(theme);
  const booth = createShopBooth(theme);
  const goods = createGoodsDisplay();
  const shopkeeper = createShopkeeperNpc();
  shopkeeper.group.position.copy(SHOP_NPC_ANCHOR);
  root.add(environment.group, booth.group, goods.group, shopkeeper.group);

  let glowStartedAt = -Infinity;
  let bowStartedAt = -Infinity;

  return {
    root,
    npcAnchor: SHOP_NPC_ANCHOR.clone(),
    shopkeeper: shopkeeper.group,
    interactiveHitbox: booth.interactiveHitbox,
    update: (elapsed: number) => {
      environment.update(elapsed);
      booth.update(elapsed);
      const since = elapsed - glowStartedAt;
      const flashing = since >= 0 && since < GLOW_SECONDS;
      const intensity = flashing ? Math.max(0, Math.sin((since / GLOW_SECONDS) * Math.PI)) * 1.5 : 0;
      for (const material of goods.glowMaterials) material.emissiveIntensity = intensity;

      const bowSince = elapsed - bowStartedAt;
      const bow = bowSince >= 0 && bowSince < BOW_SECONDS
        ? Math.sin((bowSince / BOW_SECONDS) * Math.PI)
        : 0;
      shopkeeper.update(elapsed, bow);
    },
    celebrate: (elapsed: number) => {
      glowStartedAt = elapsed;
      bowStartedAt = elapsed;
    },
  };
}
