/**
 * 戀愛心動島 GLB 瘦身：貼圖上限 512²（JPEG）、網格簡化至約 30% 面數、
 * 去重（dedup）、焊接頂點（weld）與清除未引用資源（prune），最後重新 Draco 壓縮。
 *
 * 用法：npm run optimize:love-models
 * 原始 AI 生成模型為 2048² PNG ＋ 約 50 萬面，六檔合計約 30MB；
 * 手機 GPU 解碼後會膨脹到數百 MB，因此只保留 Q 版外觀仍圓潤的面數。
 */
import { NodeIO } from '@gltf-transform/core';
import { KHRDracoMeshCompression } from '@gltf-transform/extensions';
import { dedup, draco, prune, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3d';
import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const MODEL_DIR = 'public/models/love';
const TEXTURE_SIZE = 512;
const SIMPLIFY_RATIO = 0.3;
const SIMPLIFY_ERROR = 0.005;

const io = new NodeIO()
  .registerExtensions([KHRDracoMeshCompression])
  .registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'draco3d.encoder': await draco3d.createEncoderModule(),
  });

await MeshoptSimplifier.ready;

const kb = (bytes) => `${Math.round(bytes / 1024)}KB`;
const files = (await readdir(MODEL_DIR)).filter((name) => name.endsWith('.glb')).sort();

let before = 0;
let after = 0;
for (const name of files) {
  const file = path.join(MODEL_DIR, name);
  const originalBytes = (await stat(file)).size;
  before += originalBytes;
  const doc = await io.read(file);
  const root = doc.getRoot();
  let triangles = 0;
  for (const mesh of root.listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      const indices = primitive.getIndices();
      const position = primitive.getAttribute('POSITION');
      triangles += (indices ? indices.getCount() : position ? position.getCount() : 0) / 3;
    }
  }

  await doc.transform(
    dedup(),
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: SIMPLIFY_RATIO, error: SIMPLIFY_ERROR }),
    textureCompress({
      encoder: sharp,
      targetFormat: 'jpeg',
      resize: [TEXTURE_SIZE, TEXTURE_SIZE],
      quality: 85,
    }),
    prune(),
    draco({ method: 'edgebreaker' }),
  );

  await io.write(file, doc);
  const nextBytes = (await stat(file)).size;
  after += nextBytes;
  const nextTriangles = (() => {
    let count = 0;
    for (const mesh of doc.getRoot().listMeshes()) {
      for (const primitive of mesh.listPrimitives()) {
        const indices = primitive.getIndices();
        const position = primitive.getAttribute('POSITION');
        count += (indices ? indices.getCount() : position ? position.getCount() : 0) / 3;
      }
    }
    return count;
  })();
  console.log(
    `${name}: ${kb(originalBytes)} → ${kb(nextBytes)}`
    + ` | tris ${Math.round(triangles)} → ${Math.round(nextTriangles)}`
    + ` (${Math.round((nextTriangles / triangles) * 100)}%)`,
  );
}

console.log(`total: ${kb(before)} → ${kb(after)} (${Math.round((after / before) * 100)}%)`);
