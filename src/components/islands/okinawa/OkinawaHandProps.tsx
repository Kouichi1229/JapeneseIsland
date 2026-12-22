'use client';

import { useMemo } from 'react';
import { createHandProp } from '../../avatar/handProps';
import type { OkinawaHandPropId } from '../../../data/okinawa';

/**
 * 以 R3F 渲染單一 3D 手持物。
 *
 * 獎勵彈窗用它做慢速自轉展示；角色手上則由 CharacterModel 直接掛 factory 回傳的 Group。
 */
export default function OkinawaHandProp({
  id,
  scale = 1,
}: {
  id: OkinawaHandPropId;
  scale?: number;
}) {
  const object = useMemo(() => createHandProp(id), [id]);
  if (!object) return null;
  return <primitive object={object} scale={scale} />;
}
