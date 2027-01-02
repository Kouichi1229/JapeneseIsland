'use client';

/**
 * 北海道・富良野島的世界地圖地標：波浪緩坡彩虹花海 ＋ 十勝岳連峰 ＋ 美瑛白金青池
 * ＋ 富田農場的荷蘭風車（四葉扇葉緩慢旋轉）。
 *
 * 靜態量體全部來自 `features/world/engine/furanoParts`（純幾何片段），由
 * `DistrictInstancedBatch` 依「同幾何＋同材質」壓成少量 InstancedMesh：
 * 7 道花毯、168 朵花叢、三條連峰稜線與池畔點景都各只佔少數 draw call。
 * 只有會轉動的風車扇葉留在獨立的旋轉群組（仍以 InstancedMesh 繪製）。
 * 兩個打卡點街區（森林精靈露台、風景牧場）由 `districts/modifierDistricts` 繪製，
 * 走面高度與碰撞見 `islandLayout`。
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { DistrictInstancedBatch } from '../../districts/DistrictInstancedBatch';
import { furanoLandmarkParts } from '@/features/world/engine/furanoParts';
import { furanoWindmillBladeParts, furanoWindmillHubPosition } from '@/features/world/engine/furanoWindmill';
import { FURANO_WINDMILL } from '@/features/world/engine/furanoClusters';

/**
 * 風車扇葉：繞塔身正面木軸筒的輪轂緩慢旋轉（每秒 0.35 弧度，約 18 秒一圈）。
 * 軸心座標由 `furanoWindmillFrame` 推導，與塔身共用同一組塔身中心，
 * 不會再出現轉輪飄到塔身左上角半空中的分離現象。
 */
function FuranoWindmillRotor() {
  const blades = useMemo(() => furanoWindmillBladeParts(), []);
  const hub = useMemo(() => furanoWindmillHubPosition(), []);
  const rotor = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (rotor.current) rotor.current.rotation.z = clock.elapsedTime * FURANO_WINDMILL.spinSpeed;
  });
  return <group name="furano-windmill-rotor" position={hub}>
    <group ref={rotor}>
      <DistrictInstancedBatch groups={blades} />
    </group>
  </group>;
}

export function FuranoLandmark() {
  const parts = useMemo(() => furanoLandmarkParts(), []);
  return <group name="furano-landmark">
    <DistrictInstancedBatch groups={parts} />
    <FuranoWindmillRotor />
  </group>;
}
