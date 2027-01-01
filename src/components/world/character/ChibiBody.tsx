/**
 * Q 版身體的姿勢層：坐姿、敬禮、應援與手持物都由這裡驅動肢體樞紐，
 * 幾何拆件與膝蓋樞紐定義在 `chibiBodyRig`。
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { CharacterAppearance, CharacterHeadwear, CharacterPose } from '../../../types';
import { CharacterClothing } from '../characterArt';
import { YataiFoodModel, type YataiFoodId } from '../CanalYataiArt';
import { createHeadgearMesh } from '../../avatar/headgearFactory';
import { createHandProp } from '../../avatar/handProps';
import { createShavedIceHandProp, disposeShavedIceHandProp } from '../../avatar/shavedIceHandProp';
import { createSanshinBookmarkProp, disposeSanshinBookmarkProp } from '../../avatar/sanshinBookmarkProp';
import { KeepsakeAttachment } from '../keepsakeModels';
import PenlightAttachment, { PENLIGHT_ARM_RAISE, PENLIGHT_ARM_SWING } from '../PenlightAttachment';
import type { OkinawaHandPropId } from '../../../data/okinawa';
import type { OkinawaShavedIceFlavorId } from '../../../data/okinawa/shavedIce';
import { SKIN_TONE_HEX } from '../../../data/cosmetics';
import { isTempleGestureId, templeGestureFrame } from '../../../features/culture/temple/engine/templeGesture';
import { HEAD_RADIUS, ChibiHead, disposeChibiObject } from './ChibiHead';
import { ARM_DOWN_ANGLE, buildChibiBody, type CheerHandAnchors, type ChibiLimb } from './chibiBodyRig';

const CHIBI_HEAD_URL = '/models/chibi-base.glb';
// 戰鬥架式：右手向外側舉起約 25°，讓 3/4 過肩視角下的法器不被身體遮住。
const BATTLE_ARM_RAISE = (25 * Math.PI) / 180;
// 萬歲：雙臂向外上方張成 V 字，約高於水平 72°，讓手掌停在頭側上方。
const CHEER_ARM_ANGLE = (72 * Math.PI) / 180;
const CHEER_ARM_FORWARD = -0.1;
// 胸前捧物：雙臂往內收、往前伸，手掌在胸口前方合攏，不會抬到頭頂。
const HOLD_ARM_ANGLE = (46 * Math.PI) / 180;
const HOLD_ARM_FORWARD = 0.55;
/** 造型資料的 kebab-case 頭飾 ID 對應 headgearFactory 的 snake_case 模組 ID。 */
const HEADWEAR_TO_FACTORY_ID: Record<CharacterHeadwear, string> = {
  none: 'none',
  'straw-hat': 'straw_hat',
  headband: 'japanese_headband',
  'fox-mask': 'fox_mask',
  'sakura-pin': 'sakura_pin',
  'samurai-topknot': 'samurai_topknot',
  'gold-kabuto': 'gold_samurai_helmet',
  'ninja-hood': 'ninja_mask',
  'fuji-crown': 'fuji_crown',
  'fushimi-fox-mask': 'fushimi_white_fox_mask',
  'momiji-hairpin': 'momiji_manju_pin',
  'shirasagi-kabuto': 'white_heron_helmet',
  'lavender-wreath': 'lavender_wreath',
  'deer-antler': 'nara_deer_antlers',
  'edo-tenugui': 'koedo_headband',
  'silver-goggles': 'futuristic_goggles',
  'snow-beanie': 'snow_beanie_goggles',
  'bamboo-hat': 'bamboo_hat',
  eboshi: 'kaga_eboshi',
  'fuji-goraiko-crown': 'fuji_goraiko_crown',
  'sakura-wagashi': 'sakura_nerikiri_pin',
  'apple-candy-hairpin': 'candy_apple_pin',
};

function smooth01(value: number) {
  return THREE.MathUtils.smoothstep(value, 0, 1);
}

function ChibiBody({
  appearance,
  hairColor,
  pose,
  heldFood,
  tasteKey,
  handProp,
  heldShavedIce = null,
  heldBookmark = false,
  moving = false,
  movingRef,
  handAnchorsRef,
  battleStance = false,
  rightArmLiftRef,
  penlightCheer = false,
}: {
  appearance: CharacterAppearance;
  hairColor: string;
  pose: CharacterPose;
  heldFood: YataiFoodId | null;
  tasteKey: number;
  handProp: OkinawaHandPropId | null;
  /** 右手拿著的刨冰口味；比紀念品優先顯示，換口味時直接替換模型。 */
  heldShavedIce?: OkinawaShavedIceFlavorId | null;
  /** 首里民宿第三幕獲得的 3D 三線書籤：演出結束後改為右手手提物。 */
  heldBookmark?: boolean;
  moving?: boolean;
  movingRef?: React.MutableRefObject<{ moving: boolean }>;
  handAnchorsRef?: React.MutableRefObject<CheerHandAnchors | null>;
  battleStance?: boolean;
  rightArmLiftRef?: React.MutableRefObject<number>;
  /** Reina Live 應援：右手高舉紫光螢光棒，隨拍左右揮舞。 */
  penlightCheer?: boolean;
}) {
  const { scene } = useGLTF(CHIBI_HEAD_URL);
  const rig = useMemo(() => buildChibiBody(scene, appearance), [scene, appearance]);
  const { object: body, headCenter, headRadius, height, headStartY, limbs, rightArm } = rig;
  const leftArm = limbs.find((limb) => limb.kind === 'arm' && limb.side === 1) ?? null;
  const headRef = useRef<THREE.Group>(null);
  const foodRef = useRef<THREE.Group>(null);
  const handPropRef = useRef<THREE.Group>(null);
  const rightHandPoint = useRef<THREE.Vector3 | null>(null);
  const handPropObject = useMemo(() => (handProp ? createHandProp(handProp) : null), [handProp]);
  const shavedIceObject = useMemo(() => createShavedIceHandProp(heldShavedIce), [heldShavedIce]);
  const bookmarkObject = useMemo(() => (heldBookmark ? createSanshinBookmarkProp() : null), [heldBookmark]);
  const handItemObject = shavedIceObject ?? bookmarkObject ?? handPropObject;
  useEffect(() => () => disposeShavedIceHandProp(shavedIceObject), [shavedIceObject]);
  useEffect(() => () => disposeSanshinBookmarkProp(bookmarkObject), [bookmarkObject]);
  const tasteStart = useRef(-1);
  const lastTasteKey = useRef(tasteKey);
  // 禮儀動作（鞠躬／撥煙／合掌）以姿勢切換的瞬間起算，時間到就自動回正。
  const poseStart = useRef<{ pose: CharacterPose; at: number }>({ pose: 'none', at: 0 });
  const [tastingMouth, setTastingMouth] = useState(false);

  useEffect(() => {
    if (!tasteKey) return;
    setTastingMouth(true);
    const timer = window.setTimeout(() => setTastingMouth(false), 1500);
    return () => window.clearTimeout(timer);
  }, [tasteKey]);

  useEffect(() => () => {
    body.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.geometry.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => material.dispose());
    });
  }, [body]);

  // 頭飾統一由 headgearFactory 建立；換頭飾時先移除並釋放既有的 headgear_ 子物件。
  useLayoutEffect(() => {
    const head = headRef.current;
    if (!head) return;
    for (const child of [...head.children]) {
      if (!child.name.startsWith('headgear_')) continue;
      head.remove(child);
      disposeChibiObject(child);
    }
    const headgear = createHeadgearMesh(HEADWEAR_TO_FACTORY_ID[appearance.headwear], { headRadius });
    head.add(headgear);
    return () => {
      head.remove(headgear);
      disposeChibiObject(headgear);
    };
  }, [appearance.headwear, headRadius]);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    if (poseStart.current.pose !== pose) poseStart.current = { pose, at: time };
    const gesture = isTempleGestureId(pose)
      ? templeGestureFrame(pose, time - poseStart.current.at)
      : null;
    // tasteKey 歸零代表試吃結束，不可重新觸發動畫。
    if (tasteKey && tasteKey !== lastTasteKey.current) {
      lastTasteKey.current = tasteKey;
      tasteStart.current = time;
    }
    const tasteElapsed = tasteStart.current >= 0 ? time - tasteStart.current : 99;
    const tasting = tasteElapsed >= 0 && tasteElapsed < 2.5;
    const settle = 1 - Math.exp(-delta * 12);
    // 戰鬥抬手要跟上出招光球的瞬間節奏，手臂收斂比日常動作更快。
    const armSettle = 1 - Math.exp(-delta * 26);

    for (const limb of limbs) {
      let targetZ = 0;
      let targetX = 0;
      let kneeTargetX = 0;
      if (limb.kind === 'leg') {
        if (pose === 'sit') {
          // ㄣ 字型坐姿：大腿水平貼椅面前伸 90°，小腿在膝蓋向下彎折 90°。
          targetX = -Math.PI / 2;
          targetZ = limb.side * 0.05;
          kneeTargetX = Math.PI / 2;
        }
      } else {
        const isRight = limb.side === -1;
        targetZ = -limb.side * ARM_DOWN_ANGLE;
        if (pose === 'cheer') {
          targetZ = limb.side * CHEER_ARM_ANGLE;
          targetX = CHEER_ARM_FORWARD;
        }
        else if (pose === 'hold') {
          // 雙手捧在胸口前方：兩臂往內收、往前伸，印章夾在雙掌之間。
          targetZ = limb.side * HOLD_ARM_ANGLE;
          targetX = HOLD_ARM_FORWARD;
        }
        else if (gesture && gesture.weight > 0.001) {
          // 古寺禮儀動作：雙手抬到曲線算出的角度，往前伸的量由同一份資料決定。
          targetZ = limb.side * gesture.armAngle;
          targetX = gesture.armForward;
        }
        else if (pose === 'peace' && isRight) targetZ = -0.79;
        else if (pose === 'sit') {
          targetZ = -limb.side * 0.95;
          targetX = -0.35;
        }
        if (isRight && tasting) {
          // 試吃：右手在 0.45 秒內抬到嘴邊，停頓咬一口，再慢慢放下。
          const raise = smooth01(tasteElapsed / 0.45);
          const lower = smooth01((tasteElapsed - 1.35) / 0.5);
          const hold = raise * (1 - lower);
          targetZ = THREE.MathUtils.lerp(targetZ, -2.02, hold);
          targetX = THREE.MathUtils.lerp(targetX, 0.32, hold);
        }
        // 戰鬥架式：右手向外側舉起 25°；出招時再由 rightArmLiftRef 拉到頭側高舉，
        // 刻意不擺到頭頂正中央，避免 3/4 過肩視角被頭部遮住。
        if (isRight && battleStance && pose === 'none' && !tasting) {
          targetZ = -BATTLE_ARM_RAISE;
          targetX = -0.12;
          const lift = rightArmLiftRef?.current ?? 0;
          if (lift > 0.001) {
            targetZ = THREE.MathUtils.lerp(targetZ, -1.05, lift);
            targetX = THREE.MathUtils.lerp(targetX, 0.18, lift);
          }
        }
        // 裝備手持物時右手微抬至胸前；小跟班在角色左後方，不會與胸前的手重疊。
        if (isRight && (handProp || heldShavedIce || heldBookmark) && pose === 'none' && !tasting) {
          targetZ = -0.85;
          targetX = 0.38;
        }
        // 打 Call：右臂高舉到頭側，隨音樂節拍左右揮舞螢光棒；結束後平滑放下。
        if (isRight && penlightCheer && pose === 'none' && !tasting) {
          targetZ = PENLIGHT_ARM_RAISE + Math.sin(time * 6.4) * PENLIGHT_ARM_SWING;
          targetX = 0.2;
        }
      }
      const limbSettle = limb.kind === 'arm' && battleStance ? armSettle : settle;
      limb.group.rotation.z = THREE.MathUtils.lerp(limb.group.rotation.z, targetZ, limbSettle);
      limb.group.rotation.x = THREE.MathUtils.lerp(limb.group.rotation.x, targetX, limbSettle);
      if (limb.knee) {
        limb.knee.rotation.x = THREE.MathUtils.lerp(limb.knee.rotation.x, kneeTargetX, limbSettle);
      }
    }

    if (handAnchorsRef) {
      const handAt = (limb: ChibiLimb | null) => {
        if (!limb) return new THREE.Vector3();
        const angle = limb.group.rotation.z;
        return new THREE.Vector3(
          limb.pivot.x + limb.side * Math.cos(angle) * limb.length,
          limb.pivot.y + limb.side * Math.sin(angle) * limb.length,
          0.16,
        );
      };
      handAnchorsRef.current = { left: handAt(leftArm), right: handAt(rightArm) };
    }

    if (rightArm) {
      // 掌心座標給 PenlightAttachment：右臂幾何由肩樞紐往外側延伸，位移需乘上 side。
      const handAngle = rightArm.group.rotation.z;
      rightHandPoint.current = new THREE.Vector3(
        rightArm.pivot.x + rightArm.side * Math.cos(handAngle) * rightArm.length,
        rightArm.pivot.y + rightArm.side * Math.sin(handAngle) * rightArm.length,
        0.16,
      );
    } else {
      rightHandPoint.current = null;
    }

    // rightHandAnchor：手持物原點就是掌心，跟著右手樞紐角度定位，不做個別偏移。
    if (handPropRef.current && rightArm) {
      const angle = rightArm.group.rotation.z;
      const handX = rightArm.pivot.x + rightArm.side * Math.cos(angle) * rightArm.length;
      const handY = rightArm.pivot.y + rightArm.side * Math.sin(angle) * rightArm.length;
      handPropRef.current.position.set(handX, handY, 0.26);
      handPropRef.current.rotation.z = angle * 0.22;
    }

    if (headRef.current) {
      const tilt = pose === 'peace' ? 0.14 : 0;
      const pitch = pose === 'cheer' ? -0.12
        : pose === 'hold' ? 0.1
          : pose === 'sit' ? 0.06
            : gesture ? gesture.headPitch
              : 0;
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, tilt, settle);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, pitch, settle);
    }

    const food = foodRef.current;
    if (food) {
      if (!heldFood || !rightArm) {
        food.visible = false;
      } else {
        food.visible = true;
        if (pose === 'sit' && !tasting) {
          // 野餐姿勢時把手中的美食擺到格紋野餐墊上。
          food.position.set(0.55, 0.45, 0.26);
          food.rotation.set(0, -0.3, 0.18);
          food.scale.setScalar(1);
        } else {
          const angle = rightArm.group.rotation.z;
          // 手臂幾何由肩樞紐往身體外側延伸，右手在 -X 方向，因此位移需乘上 side。
          const handX = rightArm.pivot.x + rightArm.side * Math.cos(angle) * rightArm.length;
          const handY = rightArm.pivot.y + rightArm.side * Math.sin(angle) * rightArm.length;
          const mouthBlend = tasting
            ? smooth01((tasteElapsed - 0.32) / 0.38) * (1 - smooth01((tasteElapsed - 1.34) / 0.46))
            : 0;
          const bite = tasting ? Math.sin(smooth01((tasteElapsed - 0.55) / 0.5) * Math.PI) : 0;
          food.position.set(
            THREE.MathUtils.lerp(handX, 0, mouthBlend),
            THREE.MathUtils.lerp(handY, height * 0.66, mouthBlend),
            THREE.MathUtils.lerp(0.14, 0.42, mouthBlend),
          );
          food.rotation.set(0, 0, mouthBlend * 0.32);
          food.scale.setScalar(1 - bite * 0.12);
        }
      }
    }
  });

  const headScale = headRadius / HEAD_RADIUS;
  // 新頭型半徑由 44% 頭部包圍盒推得，底部可能略高於切面；向下微調讓下巴穩穩接住衣領。
  const headBottom = headCenter.y - headRadius * 0.94;
  const headMountY = headCenter.y + Math.min(0, headStartY - headBottom);

  return <>
    <primitive object={body} />
    <CharacterClothing
      outfit={appearance.outfit}
      height={height}
      headStartY={headStartY}
      skin={SKIN_TONE_HEX[appearance.skinTone] ?? SKIN_TONE_HEX.porcelain}
      joints={limbs}
      pose={pose}
    />
    <group ref={headRef} position={[headCenter.x, headMountY, headCenter.z]}>
      <group scale={headScale}>
        <ChibiHead appearance={appearance} hairColor={hairColor} mouthOverride={tastingMouth ? 'open' : undefined} />
      </group>
    </group>
    {heldFood && <group ref={foodRef} visible={false}>
      <YataiFoodModel id={heldFood} scale={0.95} />
    </group>}
    {handItemObject && <group ref={handPropRef}>
      <primitive object={handItemObject} />
    </group>}
    <PenlightAttachment handRef={rightHandPoint} active={penlightCheer} />
    <KeepsakeAttachment
      keepsakeId={appearance.equippedKeepsake ?? null}
      isMoving={moving}
      movingRef={movingRef}
      headCenter={[headCenter.x, headCenter.y, headCenter.z]}
      headRadius={headRadius}
      bodyHeight={height}
    />
  </>;
}


export default ChibiBody;
