import {
  SHOP_ROOM,
  backShelf,
  counter,
  makeShop,
  type ShopInteriorSpec,
} from './teaStreetShopInteriorSpec';

/** 前四站店面的室內配置：櫃檯型態、貨架商品、座位、燈籠、招牌道具與店員穿著。 */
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
      outfit: {
        garment: '#2F4A6B', obi: '#E3D3A6', collar: '#F7F1E2', lower: '#243A55',
        boots: '#4A3A2C', apron: '#F7F1E2', headscarf: '#F1EDE2',
        hair: '#2B2320', skin: '#F0CFAE',
        hairStyle: 'short', eyeStyle: 1, mouthStyle: 1, prop: 'tray',
      },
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
      outfit: {
        garment: '#3F5B45', obi: '#C9A85C', collar: '#F3EBD9', lower: '#33492F',
        boots: '#3A302A', apron: '#EFE6D2',
        hair: '#241D1B', skin: '#F4D6B4',
        hairStyle: 'bob', eyeStyle: 1, mouthStyle: 1, prop: 'matcha-bowl',
      },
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
      nameJa: '女将', nameZh: '旅館女將', nameEn: 'Inn Hostess',
      roleZh: '町家旅館女將', roleEn: 'Machiya inn hostess',
      outfit: {
        garment: '#9A93AE', obi: '#D4B15E', collar: '#F6EEE0', lower: '#8A839C',
        boots: '#2A2422',
        hair: '#241F1C', skin: '#EEC9A4',
        hairStyle: 'buns', eyeStyle: 2, mouthStyle: 1, prop: 'ledger',
      },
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
      nameJa: '主人', nameZh: '老舖主人', nameEn: 'Salon Proprietor',
      roleZh: '老舖會客席主人', roleEn: 'Merchant salon proprietor',
      outfit: {
        garment: '#4A4A4E', obi: '#7A5A3A', collar: '#EFE7D6', lower: '#3A3A3E',
        boots: '#241F1C', haori: '#1F1F22',
        hair: '#2B2320', skin: '#F0CFAE',
        hairStyle: 'short', eyeStyle: 4, mouthStyle: 4, prop: 'gift-box',
      },
    },
  }),
];

