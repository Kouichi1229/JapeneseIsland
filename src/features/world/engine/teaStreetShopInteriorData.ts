import {
  SHOP_ROOM,
  backShelf,
  counter,
  makeShop,
  type ShopInteriorSpec,
} from './teaStreetShopInteriorSpec';

/** 五站店面的室內配置：櫃檯型態、貨架商品、座位、燈籠、招牌道具與店員穿著。 */
export const SHOP_INTERIORS: ShopInteriorSpec[] = [
  makeShop({
    id: 'wagashi',
    floor: 'stone',
    palette: {
      wall: '#efe2c8', wainscot: '#5c3a2b', beam: '#2c2119', ceiling: '#e7d9bd',
      floor: '#b8ab92', floorAlt: '#a79a80', accent: '#b23a35',
    },
    counter: counter(11.85, 'display'),
    shelves: [backShelf(12, ['#e7a3b3', '#d8c47a', '#a8c28e', '#f0e3c8', '#c98a5a', '#e7b7c6'])],
    seats: [{ x: 4.85, z: 10.2, rotY: 0.2, radius: 0.7, bench: true }],
    lamps: [
      { x: 5.85, z: 10.9, drop: 0.5, color: '#ffd9a0' },
      { x: 5.85, z: 13.1, drop: 0.5, color: '#ffd9a0' },
    ],
    features: { glassCase: true },
    obstacles: [],
    npc: {
      nameJa: '店主', nameZh: '店主', nameEn: 'Shop Owner',
      roleZh: '和菓子店主', roleEn: 'Wagashi owner',
      outfit: { style: 'kimono', garment: '#2f4a6b', obi: '#efe0bb', collar: '#f7f1e2', lower: '#243a55', hair: '#2b2320', skin: '#f0cfae' },
    },
  }),
  makeShop({
    id: 'tea-house',
    floor: 'tatami',
    palette: {
      wall: '#f2e7cf', wainscot: '#6b4a33', beam: '#33261b', ceiling: '#eadfc4',
      floor: '#cbbf8c', floorAlt: '#bdb07c', accent: '#8f3a3f',
    },
    counter: counter(3.9, 'table', 2.2),
    shelves: [backShelf(4, ['#7c9a4e', '#e8dcc0', '#8fae5c', '#f2ead8'])],
    seats: [
      { x: 4.95, z: 2.4, rotY: 0.1, radius: 0.5, bench: true },
      { x: 3.85, z: 5.55, rotY: Math.PI, radius: 0.4 },
      { x: 4.85, z: 5.55, rotY: Math.PI, radius: 0.4 },
    ],
    lamps: [
      { x: 5.85, z: 3.05, drop: 0.5, color: '#ffe0b0' },
      { x: 5.85, z: 4.95, drop: 0.5, color: '#ffe0b0' },
    ],
    features: { teaSet: true },
    obstacles: [],
    npc: {
      nameJa: '女将', nameZh: '茶屋老闆娘', nameEn: 'Tea House Hostess',
      roleZh: '茶屋女將', roleEn: 'Tea house hostess',
      outfit: { style: 'kimono', garment: '#8f3a3f', obi: '#e3c47a', collar: '#f8f0dd', lower: '#6f2b30', hair: '#241d1b', skin: '#f4d6b4' },
    },
  }),
  makeShop({
    id: 'inn',
    floor: 'wood',
    palette: {
      wall: '#eee3cc', wainscot: '#4a3122', beam: '#2a2019', ceiling: '#e4d7ba',
      floor: '#a9764a', floorAlt: '#96663d', accent: '#2c3d63',
    },
    counter: counter(-4.15, 'desk', 2.8),
    shelves: [
      { x: 7.6, z: -4.6, axis: 'x', length: 1.6, depth: 0.3, height: 1.6, rows: 4, goods: ['#f4ecd8', '#e8d9b6', '#c9b48c'] },
      { x: 6.2, z: -2.16, axis: 'z', length: 2.2, depth: 0.3, height: 1.5, rows: 3, goods: ['#f0e6cf', '#dcc9a4'] },
    ],
    seats: [{ x: 4.9, z: -5.8, rotY: 0.15, radius: 0.7, bench: true }],
    lamps: [
      { x: 5.85, z: -5.1, drop: 0.5, color: '#ffdca8' },
      { x: 5.85, z: -2.9, drop: 0.5, color: '#ffdca8' },
    ],
    features: { keyRack: true },
    obstacles: [],
    npc: {
      nameJa: '番頭', nameZh: '旅館掌櫃', nameEn: 'Inn Keeper',
      roleZh: '町家旅館掌櫃', roleEn: 'Machiya inn keeper',
      outfit: { style: 'kimono', garment: '#6b4a72', obi: '#e6d3a6', collar: '#f6eee0', lower: '#553a5c', hair: '#241f1c', skin: '#eec9a4' },
    },
  }),
  makeShop({
    id: 'meeting',
    floor: 'wood',
    palette: {
      wall: '#efe4cd', wainscot: '#54382a', beam: '#2b211a', ceiling: '#e5d8bc',
      floor: '#a87b50', floorAlt: '#95693f', accent: '#35503f',
    },
    counter: counter(-11.85, 'table', 2.6),
    shelves: [backShelf(-12, ['#f2ead8', '#b53a34', '#e4d7bd', '#8a6a45'], 2)],
    seats: [
      { x: 4.55, z: -10.6, rotY: Math.PI, radius: 0.4 },
      { x: 4.55, z: -13.1, rotY: 0, radius: 0.4 },
      { x: 3.5, z: -13.35, rotY: Math.PI / 2, radius: 0.4 },
    ],
    lamps: [{ x: 5.85, z: -11.85, drop: 0.5, color: '#ffd9a0' }],
    features: { gifts: true },
    obstacles: [{ x: 4.4, z: -11.85, radius: 0.7 }],
    npc: {
      nameJa: '世話役', nameZh: '街坊主事', nameEn: 'Neighbourhood Host',
      roleZh: '店前會議主事', roleEn: 'Shopfront meeting host',
      outfit: { style: 'kimono', garment: '#35503f', obi: '#e6dcc4', collar: '#f7f2e4', lower: '#2a4033', hair: '#2b2320', skin: '#f0cfae' },
    },
  }),
  makeShop({
    id: 'board',
    floor: 'stone',
    palette: {
      wall: '#ece1c9', wainscot: '#4e3728', beam: '#2a2019', ceiling: '#e2d5b8',
      floor: '#b3a68d', floorAlt: '#a2957c', accent: '#a3352c',
    },
    counter: counter(-18.15, 'desk', 2.4),
    shelves: [{ x: 7.62, z: -18.6, axis: 'x', length: 1.5, depth: 0.3, height: 1.4, rows: 3, goods: ['#f4ecd8', '#e8dcc0', '#d9c9a6'] }],
    seats: [{ x: 4.9, z: -19.7, rotY: 0.2, radius: 0.7, bench: true }],
    lamps: [
      { x: 5.85, z: -19.1, drop: 0.5, color: '#ffdca8' },
      { x: 5.85, z: -16.9, drop: 0.5, color: '#ffdca8' },
    ],
    features: { noticeBoard: true, scrolls: true },
    obstacles: [],
    npc: {
      nameJa: '友だち', nameZh: '朋友', nameEn: 'Friend',
      roleZh: '茶街的朋友', roleEn: 'Friend from the tea street',
      outfit: { style: 'casual', garment: '#3d4a63', obi: '#2f3a4d', collar: '#f2f4f7', lower: '#4a4f57', hair: '#2b2320', skin: '#f2d3b0' },
    },
  }),
];

