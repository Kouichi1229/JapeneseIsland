/**
 * 六位角色的心動劇場約會站位（純資料）。
 *
 * 每場事件都沿用同一份站位：角色（x, z）與玩家面對面傳送點（player）相距約 1.8～2.0 單位，
 * 兩點都必須通過 loveLayout 的 `isLoveBlocked` 碰撞檢測，且貼合該處地面／橋面／舞台表面。
 * 實際高度一律由 `getLoveGroundHeight` 現場計算，這裡不寫死 Y 值。
 *
 * 座標校正紀錄：
 * - momo：跨運河紅橋（運河參數 0.3）的橋心約為 (33.44, 19.77)，橋面沿運河切線方向拱起。
 *   兩人改站在橋心正中央、以橋心為對稱點沿「橫跨運河」方向各退 0.9，避免掉進橋下運河水裡。
 * - reina：避開舞台中央的立式麥克風架 (37.15, -26)，改站在台面偏右後方的寬敞木地板。
 * - shion：原本站在沙灘斜坡上會陷腳，改到海風木棧道甲板中央（甲板頂面 0.3m、x -40.1～-33.9），
 *   就在海景長椅與海岸路燈旁。甲板是一整片水平 box，兩點高度完全相同、周圍 0.6m 也零高低差。
 */
import type { LoveHeartEventLocation } from './heartEvents/types';
import type { LoveNpcId } from '../../features/love/types';

export const LOVE_DATE_SPOTS: Record<LoveNpcId, LoveHeartEventLocation> = {
  haru: {
    x: -44, z: 24,
    player: { x: -44, z: 25.9 },
    label: '花田涼亭', labelZh: '花田涼亭', labelEn: 'Flower gazebo',
  },
  momo: {
    // 紅橋橋心 (33.44, 19.77)，橫跨方向單位向量 (0.970, -0.243)。
    x: 32.57, z: 19.99,
    player: { x: 34.32, z: 19.55 },
    label: '跨運河紅橋', labelZh: '跨運河紅橋', labelEn: 'Red canal bridge',
  },
  ren: {
    x: 45, z: 7.2,
    player: { x: 45, z: 9.1 },
    label: '風鈴工坊', labelZh: '風鈴工坊', labelEn: 'Wind-chime workshop',
  },
  kotoha: {
    x: 2.6, z: -31.5,
    player: { x: 2.6, z: -29.6 },
    label: '紅結神社', labelZh: '紅結神社', labelEn: 'Kurenai Musubi Shrine',
  },
  shion: {
    // 海風木棧道甲板中央（甲板頂面 0.3m、x -40.1～-33.9），海景長椅與海岸路燈旁；
    // 甲板是水平 box，兩點與周圍 0.6m 高度完全一致，雙腳不會陷進沙灘斜坡。
    x: -37.2, z: 15.6,
    player: { x: -37.2, z: 17.4 },
    label: '海邊靜謐長椅', labelZh: '海邊靜謐長椅', labelEn: 'Quiet seaside bench',
  },
  reina: {
    x: 39.2, z: -27.2,
    player: { x: 39.2, z: -25.3 },
    label: '夜海星光舞台', labelZh: '夜海星光舞台', labelEn: 'Starlight seaside stage',
  },
};
