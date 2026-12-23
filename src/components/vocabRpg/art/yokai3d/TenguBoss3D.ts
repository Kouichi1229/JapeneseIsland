import { createTengu3D } from './Tengu3D';
import type { Yokai3DModel } from './shared';

/**
 * 中階守關首領「大天狗首領」：放大版天狗面具客，
 * 額外環繞三層朱紅護盾，對應 N3 同音異義逆向辨析的高壓戰。
 */
export function createTenguBoss3D(): Yokai3DModel {
  const model = createTengu3D(true);
  model.group.scale.setScalar(1.08);
  return model;
}
