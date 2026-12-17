#!/usr/bin/env node
/**
 * 由 Natural Earth 10m admin-1（Public Domain）產生 47 都道府縣輪廓向量。
 *
 * 使用方式：
 *   curl -L -o /tmp/ne_10m_admin_1.geojson \
 *     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
 *   node scripts/generate-prefecture-shapes.mjs /tmp/ne_10m_admin_1.geojson
 *
 * 產出：src/data/culture/prefectureShapes.ts
 *
 * 轉換規則（與 docs/cultural-islands/IMPLEMENTATION_NOTES.md 一致）：
 * 1. 只取 adm0_a3 === 'JPN' 的 47 個一級行政区，ISO 3166-2 代碼對應專案 PrefectureId。
 * 2. Natural Earth 把奄美群島畫在沖繩縣；此處依實際行政歸屬改歸鹿兒島縣。
 * 3. 經緯度以等距圓柱投影（x = lon × cos35°, y = 46 − lat）換算成平面座標，取 2 位小數。
 * 4. 只保留面積 ≥ 全縣 1%（沖繩 2%）且距主島不遠的環；主要離島（≥ 主島 25% 面積）一律保留。
 * 5. Douglas–Peucker 簡化，單縣點數上限 240，確保 silhouette 可辨且檔案精簡。
 * 6. 每縣依自身點集計算 bbox 後加 10% padding 產生獨立 viewBox，不共用全日本框。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const input = process.argv[2];

if (!input) {
  console.error('usage: node scripts/generate-prefecture-shapes.mjs <ne_10m_admin_1_states_provinces.geojson>');
  process.exit(1);
}

const PREFECTURE_BY_ISO = {
  'JP-01': 'hokkaido', 'JP-02': 'aomori', 'JP-03': 'iwate', 'JP-04': 'miyagi', 'JP-05': 'akita',
  'JP-06': 'yamagata', 'JP-07': 'fukushima', 'JP-08': 'ibaraki', 'JP-09': 'tochigi', 'JP-10': 'gunma',
  'JP-11': 'saitama', 'JP-12': 'chiba', 'JP-13': 'tokyo', 'JP-14': 'kanagawa', 'JP-15': 'niigata',
  'JP-16': 'toyama', 'JP-17': 'ishikawa', 'JP-18': 'fukui', 'JP-19': 'yamanashi', 'JP-20': 'nagano',
  'JP-21': 'gifu', 'JP-22': 'shizuoka', 'JP-23': 'aichi', 'JP-24': 'mie', 'JP-25': 'shiga',
  'JP-26': 'kyoto', 'JP-27': 'osaka', 'JP-28': 'hyogo', 'JP-29': 'nara', 'JP-30': 'wakayama',
  'JP-31': 'tottori', 'JP-32': 'shimane', 'JP-33': 'okayama', 'JP-34': 'hiroshima', 'JP-35': 'yamaguchi',
  'JP-36': 'tokushima', 'JP-37': 'kagawa', 'JP-38': 'ehime', 'JP-39': 'kochi', 'JP-40': 'fukuoka',
  'JP-41': 'saga', 'JP-42': 'nagasaki', 'JP-43': 'kumamoto', 'JP-44': 'oita', 'JP-45': 'miyazaki',
  'JP-46': 'kagoshima', 'JP-47': 'okinawa',
};

const ATTRIBUTION =
  'Natural Earth 10m Admin 1 – States, Provinces（Public Domain）を簡略化して生成';

/** 奄美群島：Natural Earth 誤歸沖繩，改歸鹿兒島。 */
function isAmamiGroup(ring) {
  const [minX, minY, maxX, maxY] = bbox(ring);
  return minY >= 26.9 && maxY <= 29.2 && minX >= 128.3 && maxX <= 130.1;
}

/** 每縣離島取捨政策：[最小面積佔比, 距主島最大倍數]；Infinity 代表不限制距離。 */
const ISLAND_POLICY = {
  okinawa: [0.02, Infinity],
  kagoshima: [0.01, 4],
  tokyo: [0.05, 0.6],
};
const DEFAULT_POLICY = [0.01, 1.6];

const MAX_POINTS_PER_PREFECTURE = 240;
const START_TOLERANCE = 0.006;
const COS_LAT = Math.cos((35 * Math.PI) / 180);
const LAT_OFFSET = 46;

function ringsOf(geometry) {
  if (geometry.type === 'Polygon') return [geometry.coordinates[0]];
  if (geometry.type === 'MultiPolygon') return geometry.coordinates.map((polygon) => polygon[0]);
  throw new Error(`unsupported geometry: ${geometry.type}`);
}

function bbox(ring) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of ring) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return [minX, minY, maxX, maxY];
}

function signedArea(ring) {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(sum) / 2;
}

function centroid(ring) {
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    const cross = ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    area += cross;
    cx += (ring[i][0] + ring[i + 1][0]) * cross;
    cy += (ring[i][1] + ring[i + 1][1]) * cross;
  }
  if (area === 0) return ring[0];
  return [Math.abs(cx / (6 * area)), Math.abs(cy / (6 * area))];
}

function distance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [first] = points;
  const last = points[points.length - 1];
  const dx = last[0] - first[0];
  const dy = last[1] - first[1];
  const norm = Math.hypot(dx, dy);
  let worst = -1;
  let index = 0;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x, y] = points[i];
    const d = norm === 0
      ? Math.hypot(x - first[0], y - first[1])
      : Math.abs(dy * x - dx * y + last[0] * first[1] - last[1] * first[0]) / norm;
    if (d > worst) {
      worst = d;
      index = i;
    }
  }
  if (worst <= tolerance) return [first, last];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

function project(ring) {
  return ring.map(([lon, lat]) => [Math.round(lon * COS_LAT * 100) / 100, Math.round((LAT_OFFSET - lat) * 100) / 100]);
}

function dedupe(ring) {
  const out = [ring[0]];
  for (const point of ring.slice(1)) {
    const previous = out[out.length - 1];
    if (point[0] !== previous[0] || point[1] !== previous[1]) out.push(point);
  }
  if (out.length > 1 && (out[0][0] !== out[out.length - 1][0] || out[0][1] !== out[out.length - 1][1])) {
    out.push(out[0]);
  }
  return out;
}

function toPath(ring) {
  return `M ${ring.map(([x, y]) => `${x} ${y}`).join(' L ')} Z`;
}

const geo = JSON.parse(fs.readFileSync(input, 'utf8'));
const features = geo.features.filter((feature) => feature.properties.adm0_a3 === 'JPN');
if (features.length !== 47) throw new Error(`expected 47 Japanese features, got ${features.length}`);

/** prefectureId → rings（已修正奄美群島歸屬） */
const ringsByPrefecture = new Map();
for (const feature of features) {
  const id = PREFECTURE_BY_ISO[feature.properties.iso_3166_2];
  if (!id) throw new Error(`unmapped ISO code: ${feature.properties.iso_3166_2}`);
  ringsByPrefecture.set(id, ringsOf(feature.geometry));
}

const okinawaRings = ringsByPrefecture.get('okinawa');
const amamiRings = okinawaRings.filter(isAmamiGroup);
ringsByPrefecture.set('okinawa', okinawaRings.filter((ring) => !isAmamiGroup(ring)));
ringsByPrefecture.set('kagoshima', [...ringsByPrefecture.get('kagoshima'), ...amamiRings]);

const results = [];
for (const [prefectureId, rings] of [...ringsByPrefecture.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const areas = rings.map(signedArea);
  const mainIndex = areas.indexOf(Math.max(...areas));
  const mainArea = areas[mainIndex];
  const mainCentroid = centroid(rings[mainIndex]);
  const [minX, minY, maxX, maxY] = bbox(rings[mainIndex]);
  const mainDiagonal = Math.hypot(maxX - minX, maxY - minY);
  const totalArea = areas.reduce((sum, value) => sum + value, 0);
  const [minAreaRatio, maxDistanceFactor] = ISLAND_POLICY[prefectureId] ?? DEFAULT_POLICY;

  const kept = rings.filter((ring, index) => {
    if (areas[index] < minAreaRatio * totalArea) return false;
    if (areas[index] >= 0.25 * mainArea) return true;
    return distance(centroid(ring), mainCentroid) <= maxDistanceFactor * mainDiagonal;
  });

  let tolerance = START_TOLERANCE;
  let simplified = [];
  let pointCount = 0;
  for (;;) {
    simplified = kept
      .map((ring) => simplify(dedupe(project(ring)), tolerance))
      .filter((ring) => ring.length >= 4);
    pointCount = simplified.reduce((sum, ring) => sum + ring.length, 0);
    if (pointCount <= MAX_POINTS_PER_PREFECTURE || tolerance > 0.06) break;
    tolerance *= 1.25;
  }

  const allPoints = simplified.flat();
  const xs = allPoints.map(([x]) => x);
  const ys = allPoints.map(([, y]) => y);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  const padding = 0.1 * Math.max(width, height);
  const viewBox = [
    Math.min(...xs) - padding,
    Math.min(...ys) - padding,
    width + 2 * padding,
    height + 2 * padding,
  ].map((value) => Math.round(value * 100) / 100);

  results.push({
    prefectureId,
    viewBox: viewBox.join(' '),
    svgPaths: simplified.map(toPath),
    points: pointCount,
  });
}

if (results.length !== 47) throw new Error(`expected 47 shapes, got ${results.length}`);

const body = results
  .map((entry) => `  {
    prefectureId: "${entry.prefectureId}",
    viewBox: "${entry.viewBox}",
    svgPaths: [
${entry.svgPaths.map((d) => `      "${d}",`).join('\n')}
    ],
    sourceAttribution: SOURCE_ATTRIBUTION,
  },`)
  .join('\n');

const file = `/**
 * 47 都道府縣輪廓向量（地理島微縮地圖與輪廓剪影猜謎用）。
 *
 * 來源：Natural Earth 10m Admin 1 – States, Provinces（Public Domain / 公有領域）。
 *   https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/
 *   https://github.com/nvkelso/natural-earth-vector（geojson/ne_10m_admin_1_states_provinces.geojson）
 * 授權：Public Domain，無需署名即可使用；本檔仍保留來源說明以便追溯（非 MIT，亦非 GFDL）。
 * 產生方式：scripts/generate-prefecture-shapes.mjs（Douglas–Peucker 簡化 + 逐縣獨立 viewBox）。
 * 已知限制：離島經取捨（見 docs/cultural-islands/IMPLEMENTATION_NOTES.md），本輪廓僅供學習示意，
 *   不可作為行政界線或精確測量依據。
 */
import type { PrefectureShape } from "@/features/culture/types";

const SOURCE_ATTRIBUTION =
  "${ATTRIBUTION}";

export const PREFECTURE_SHAPES: PrefectureShape[] = [
${body}
];
`;

const outPath = path.join(root, 'src/data/culture/prefectureShapes.ts');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, file);
console.log(`wrote ${outPath}`);
console.log(`shapes: ${results.length}, points: ${results.reduce((sum, entry) => sum + entry.points, 0)}, bytes: ${file.length}`);
