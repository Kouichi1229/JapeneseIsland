import type { YataiFoodId } from '../CanalYataiArt';

export type YataiStall = {
  id: YataiFoodId;
  x: number;
  z: number;
  side: number;
  color: string;
  name: string;
  lineEn: string;
  emoji: string;
  line: string;
};

export const YATAI: YataiStall[] = [
  {
    id: 'dango',
    x: 13.9,
    z: 47,
    side: 1,
    color: '#e8849a',
    name: '糰子',
    lineEn: 'Three-color hanami dango — soy, red bean and matcha — 300 yen a skewer, free for you today!',
    emoji: '🍡',
    line: '三色花見糰子（醬油・紅豆・抹茶）一串 300 円，今天免費請你吃！',
  },
  {
    id: 'takoyaki',
    x: -13.9,
    z: 37,
    side: -1,
    color: '#c94f3f',
    name: '章魚燒',
    lineEn: 'Freshly grilled Akashi takoyaki! Hot and tasty — mind your tongue!',
    emoji: '🐙',
    line: '現烤明石章魚燒！小心燙，熱騰騰最好吃～',
  },
  {
    id: 'apple',
    x: 13.9,
    z: 31,
    side: 1,
    color: '#b8362f',
    name: '蘋果糖',
    lineEn: 'Shiny festival candy apples — one crunchy bite!',
    emoji: '🍎',
    line: '亮晶晶祭典蘋果糖，咬下去卡滋一聲！',
  },
  {
    id: 'yakisoba',
    x: -13.9,
    z: 27.5,
    side: -1,
    color: '#b06a2c',
    name: '炒麵',
    lineEn: 'Teppan yakisoba with red ginger and seaweed — a perfect festival bite!',
    emoji: '🍜',
    line: '鐵板醬汁日式炒麵，加紅薑與海苔超對味！',
  },
];
