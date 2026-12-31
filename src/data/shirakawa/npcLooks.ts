/**
 * 白川鄉 7 位冬夜 NPC 的 Q 版造型資料（純資料）。
 *
 * 全部沿用玩家同款的三頭身骨架與 `ChibiHead`，差別只在衣著、帽飾、五官與道具。
 * 配色集中在這裡，3D 元件不得硬寫色碼；本檔不得引入 React、瀏覽器 API 或 Three.js。
 */
import type { ChibiNpcFace, ChibiNpcWardrobe } from '../character/chibiNpcRig';

export type ShirakawaNpcHat = 'cap' | 'beanie' | 'none';

export interface ShirakawaNpcLook extends ChibiNpcWardrobe {
  hair: string;
  hat: ShirakawaNpcHat;
  hatColor: string;
  /** 毛帽反摺帽緣（與帽體同色系時可省略）。 */
  hatBrim?: string;
  /** 白眉：村長與老爺爺。 */
  brows?: string;
  /** 低馬尾：神社巫女。 */
  lowPonytail?: { tie: string };
  /** 是否需要腮紅；中性少年旅伴關閉。 */
  blush?: boolean;
  /** Q 版五官。 */
  face: Partial<ChibiNpcFace>;
}

export const SHIRAKAWA_NPC_LOOKS: Record<string, ShirakawaNpcLook> = {
  /** 巴士站站員：深藍冬季制服外套＋金色鈕扣＋大盤帽。 */
  'a-bus-attendant': {
    style: 'winter',
    skin: '#F6D9C0',
    coat: '#1B2B44',
    trim: '#D9B45A',
    trousers: '#16233A',
    boots: '#191A1F',
    buttons: '#D9B45A',
    hair: '#2C2A28',
    hat: 'cap',
    hatColor: '#16233A',
    hatBrim: '#0F1B2C',
    arms: 'hold',
    face: { hairStyle: 'short', eyeStyle: 3, eyebrowStyle: 3, mouthStyle: 1 },
  },
  /** 展望台老爺爺：白髮＋咖啡色厚毛呢外套＋暗紅格紋圍巾＋木手杖。 */
  'a-observatory-elder': {
    style: 'winter',
    skin: '#EFD3B8',
    coat: '#594232',
    trim: '#7A5A40',
    trousers: '#3E3229',
    boots: '#2B2118',
    sweater: '#6E5340',
    scarf: '#7B2A2E',
    scarfPlaid: '#C98C8C',
    hair: '#DCD8D0',
    hat: 'none',
    hatColor: '#8E4A3E',
    brows: '#DCD8D0',
    arms: 'hold',
    face: { hairStyle: 'parted', eyeStyle: 1, eyebrowStyle: 2, mouthStyle: 1 },
  },
  /** 和田家女將：紺藍紬織和服＋白色割烹著圍裙＋木托盤熱茶。 */
  'b-wada-hostess': {
    style: 'kimono',
    skin: '#F8DFC8',
    coat: '#28384D',
    trim: '#F2EAD8',
    trousers: '#28384D',
    boots: '#2A2422',
    skirt: '#28384D',
    obi: '#8C2F2F',
    collar: '#F2EAD8',
    apron: '#F4F1E8',
    hair: '#241F1D',
    hat: 'none',
    hatColor: '#241F1D',
    arms: 'hold',
    face: { hairStyle: 'buns', eyeStyle: 1, eyebrowStyle: 2, mouthStyle: 1 },
  },
  /** 白川鄉村長：白髮白眉＋深藍「白川郷」祭典法被＋厚毛衣。 */
  'b-village-chief': {
    style: 'winter',
    skin: '#EBD0B4',
    coat: '#1E3554',
    trim: '#E8E4D8',
    trousers: '#2B3242',
    boots: '#23252A',
    sweater: '#6B5A48',
    happiPattern: '#E8E4D8',
    hair: '#E6E3DC',
    hat: 'none',
    hatColor: '#E6E3DC',
    brows: '#E6E3DC',
    arms: 'hold',
    face: { hairStyle: 'short', eyeStyle: 1, eyebrowStyle: 2, mouthStyle: 1 },
  },
  /** 攝影師大叔：橄欖綠羽絨外套＋毛帽＋胸前單眼相機。 */
  'c-photographer': {
    style: 'winter',
    skin: '#F0D2B4',
    coat: '#4A543B',
    trim: '#6B7355',
    trousers: '#333A2E',
    boots: '#2A2A2A',
    zipper: '#2E3428',
    hood: '#3E4636',
    hair: '#3A3028',
    hat: 'beanie',
    hatColor: '#3B4235',
    hatBrim: '#2E3428',
    arms: 'hold',
    face: { hairStyle: 'spiky', eyeStyle: 3, eyebrowStyle: 3, mouthStyle: 3 },
  },
  /** 神社巫女：白衣小袖＋緋紅色行燈袴＋黑髮低馬尾＋手持繪馬。 */
  'c-shrine-miko': {
    style: 'kimono',
    skin: '#FAE2CE',
    coat: '#F4F2ED',
    trim: '#D8C7B0',
    trousers: '#A82828',
    boots: '#2A2422',
    skirt: '#A82828',
    obi: '#8C1F1F',
    collar: '#FFFFFF',
    hair: '#1E1A18',
    hat: 'none',
    hatColor: '#1E1A18',
    lowPonytail: { tie: '#C23B34' },
    arms: 'hold',
    face: { hairStyle: 'bob', eyeStyle: 1, eyebrowStyle: 5, mouthStyle: 1 },
  },
  /** 橋邊朋友：中性少年旅伴（炭灰反摺毛帽＋墨綠連帽羽絨外套＋米白圍巾）。 */
  'd-bridge-friend': {
    style: 'winter',
    skin: '#FBE3D2',
    coat: '#2E4438',
    trim: '#C9C2B4',
    trousers: '#3A3D42',
    boots: '#4A3A2E',
    scarf: '#F1E8D8',
    zipper: '#B9B2A4',
    hood: '#2E4438',
    hair: '#3B2A20',
    hat: 'beanie',
    hatColor: '#3A4048',
    hatBrim: '#2C3138',
    blush: false,
    arms: 'hold',
    face: { hairStyle: 'short', eyeStyle: 1, eyebrowStyle: 1, mouthStyle: 1 },
  },
};
