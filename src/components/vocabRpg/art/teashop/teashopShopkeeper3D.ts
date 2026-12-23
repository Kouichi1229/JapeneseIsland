import * as THREE from 'three';
import { markShadows, sphereMesh, standardMat } from '../yokai3d/shared';
import { capSegments } from '../../../../utils/canvasQuality';

export interface ShopkeeperRig {
  group: THREE.Group;
  /** `bow` 為 0～1 的鞠躬量，購買成功時掌櫃會欠身答謝。 */
  update: (elapsed: number, bow: number) => void;
}

/** 和風茶屋掌櫃配色：深藍作務衣、白色日式頭巾、米白圍裙。 */
const INDIGO = 0x1f3457;
const INDIGO_DARK = 0x14223c;
const APRON = 0xe8ddc4;
const TENUGUI = 0xf8f5ec;
const SKIN = 0xf3d3b3;
const INK = 0x2b1b17;
const OBI = 0x8b5a2b;

function cloth(width: number, height: number, depth: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(radiusTop: number, radiusBottom: number, height: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 18), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** 掌櫃臉部：眯眼微笑、八字眉與短髭，和玩家小人的大眼娃娃臉明確不同。 */
function createFace(): THREE.Group {
  const face = new THREE.Group();
  const inkMat = standardMat(INK, { roughness: 0.4 });
  [-1, 1].forEach((side) => {
    const eye = sphereMesh(0.022, inkMat, [1.5, 0.55, 0.6]);
    eye.position.set(side * 0.062, 0.03, 0.155);
    face.add(eye);
    const brow = cloth(0.058, 0.013, 0.012, standardMat(INK, { roughness: 0.5 }));
    brow.position.set(side * 0.062, 0.085, 0.15);
    brow.rotation.z = side * -0.16;
    face.add(brow);
  });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.008, 8, 16, Math.PI),
    standardMat(INK, { roughness: 0.5 }),
  );
  smile.rotation.set(Math.PI, 0, Math.PI);
  smile.position.set(0, -0.048, 0.15);
  face.add(smile);
  [-1, 1].forEach((side) => {
    const moustache = cloth(0.055, 0.012, 0.01, standardMat(0x3f2a1d, { roughness: 0.7 }));
    moustache.position.set(side * 0.03, -0.016, 0.152);
    moustache.rotation.z = side * 0.22;
    face.add(moustache);
  });
  return face;
}

/** 白色日式頭巾：額前白布帶＋後腦綁結與兩條垂帶。 */
function createTenugui(): THREE.Group {
  const tenugui = new THREE.Group();
  const clothMat = standardMat(TENUGUI, { roughness: 0.85 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.024, 10, capSegments(24)), clothMat);
  band.rotation.x = Math.PI / 2;
  band.castShadow = true;
  tenugui.add(band);
  const knot = sphereMesh(0.038, clothMat, [1, 1, 0.7]);
  knot.position.set(0, 0.01, -0.15);
  tenugui.add(knot);
  [-1, 1].forEach((side) => {
    const tail = cloth(0.028, 0.11, 0.012, clothMat);
    tail.position.set(side * 0.045, -0.05, -0.16);
    tail.rotation.z = side * 0.32;
    tenugui.add(tail);
  });
  return tenugui;
}

/**
 * 和風茶屋掌櫃 NPC：深藍作務衣、白色頭巾、米白圍裙與雙手交疊的招呼姿勢。
 * 完全獨立的立體造型，不再沿用玩家自訂小人，避免「玩家自己站櫃檯」的穿幫感。
 */
export function createShopkeeperNpc(): ShopkeeperRig {
  const group = new THREE.Group();
  group.name = 'teashop_shopkeeper';

  const kimono = standardMat(INDIGO, { roughness: 0.78 });
  const kimonoDark = standardMat(INDIGO_DARK, { roughness: 0.82 });
  const apronMat = standardMat(APRON, { roughness: 0.88 });
  const obiMat = standardMat(OBI, { roughness: 0.72 });

  const swing = new THREE.Group();

  // 下擺：作務衣長褲與木屐
  const legs = cylinder(0.15, 0.2, 0.34, kimonoDark);
  legs.position.y = 0.2;
  swing.add(legs);
  [-1, 1].forEach((side) => {
    const geta = cloth(0.1, 0.05, 0.16, standardMat(0x6b4a35, { roughness: 0.8 }));
    geta.position.set(side * 0.07, 0.026, 0.02);
    swing.add(geta);
  });

  // 作務衣上身：飽滿的深藍和服輪廓與交叉衣襟
  const torso = cylinder(0.19, 0.17, 0.38, kimono);
  torso.position.y = 0.56;
  swing.add(torso);
  [-1, 1].forEach((side) => {
    const collar = cloth(0.035, 0.24, 0.02, standardMat(TENUGUI, { roughness: 0.85 }));
    collar.position.set(side * 0.055, 0.64, 0.16);
    collar.rotation.z = side * 0.34;
    swing.add(collar);
  });

  // 米白圍裙：前片與腰間綁帶
  const apron = cloth(0.26, 0.36, 0.02, apronMat);
  apron.position.set(0, 0.4, 0.175);
  swing.add(apron);
  const apronPocket = cloth(0.16, 0.1, -0.014, standardMat(0xd8cbb0, { roughness: 0.9 }));
  apronPocket.position.set(0, 0.36, 0.19);
  swing.add(apronPocket);
  const obi = cloth(0.34, 0.07, 0.24, obiMat);
  obi.position.y = 0.55;
  swing.add(obi);

  // 雙臂交疊在身前，呈現櫃檯後的招呼姿勢
  [-1, 1].forEach((side) => {
    const arm = cylinder(0.05, 0.055, 0.24, kimono);
    arm.position.set(side * 0.17, 0.56, 0.06);
    arm.rotation.z = side * 0.42;
    arm.rotation.x = -0.3;
    swing.add(arm);
    const hand = sphereMesh(0.045, standardMat(SKIN, { roughness: 0.6 }), [1, 0.85, 0.9]);
    hand.position.set(side * 0.09, 0.44, 0.2);
    swing.add(hand);
  });

  // 頭部與白色頭巾
  const head = sphereMesh(0.155, standardMat(SKIN, { roughness: 0.62 }), [1, 0.98, 0.96]);
  head.position.y = 0.85;
  swing.add(head);
  const hair = sphereMesh(0.16, standardMat(0x2b2b33, { roughness: 0.75 }), [1, 0.7, 0.98]);
  hair.position.set(0, 0.89, -0.03);
  swing.add(hair);
  const face = createFace();
  face.position.set(0, 0.85, 0);
  swing.add(face);
  const tenugui = createTenugui();
  tenugui.position.set(0, 0.91, 0);
  swing.add(tenugui);

  // 腰間抹布：茶屋掌櫃的日常小道具
  const towel = cloth(0.08, 0.16, 0.012, apronMat);
  towel.position.set(0.16, 0.42, 0.17);
  towel.rotation.z = -0.18;
  swing.add(towel);

  group.add(swing);
  markShadows(group);

  let bowEase = 0;
  const update = (elapsed: number, bow: number) => {
    bowEase = THREE.MathUtils.lerp(bowEase, bow, 0.16);
    swing.rotation.x = bowEase * 0.42;
    swing.position.y = Math.sin(elapsed * 1.6) * 0.008 - bowEase * 0.03;
    swing.rotation.z = Math.sin(elapsed * 1.1) * 0.012;
  };

  return { group, update };
}
