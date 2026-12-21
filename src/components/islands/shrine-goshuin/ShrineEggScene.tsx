"use client";

import type { CharacterAppearance } from "@/types";
import type { ShrineCultureItem } from "@/features/culture/types";
import ClimbViewEgg from "./egg/ClimbViewEgg";
import FourClapEgg from "./egg/FourClapEgg";
import GravelListenEgg from "./egg/GravelListenEgg";
import LiftStoneEgg from "./egg/LiftStoneEgg";
import PhotoSpotEgg from "./egg/PhotoSpotEgg";
import ShakeOmikujiEgg from "./egg/ShakeOmikujiEgg";
import TieRibbonEgg from "./egg/TieRibbonEgg";
import WaterFortuneEgg from "./egg/WaterFortuneEgg";

export interface ShrineEggSceneProps {
  shrine: ShrineCultureItem;
  appearance: CharacterAppearance;
  finished: boolean;
  onFinish: () => void;
  onReset?: () => void;
  onOpenOmikuji?: () => void;
  onOpenEma?: () => void;
}

/**
 * 八社專屬彩蛋的 3D 互動舞台。
 *
 * 每座神社都有專屬鏡頭運鏡與可點擊的 3D 物件：
 * 輕重石寶珠、水占卜和紙、六角籤筒、結緣花帶、大石段俯瞰、四拍手古禮、
 * 玉砂利音景、海上同框自由取景。所有物件都補上大範圍隱形命中區，
 * 網頁版與手機版一律由玩家主動點擊 3D 物件或按鈕觸發，沒有任何裝置差異的捷徑。
 * 完成後由外層寫入 CultureProgress.completedShrineEggIds。
 */
export default function ShrineEggScene(props: ShrineEggSceneProps) {
  const kind = props.shrine.scene.specialEgg.kind;
  const content = (() => {
    switch (kind) {
      case "lift-stone": return <LiftStoneEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} />;
      case "water-fortune": return <WaterFortuneEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} />;
      case "shake-omikuji": return <ShakeOmikujiEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} onOpenOmikuji={props.onOpenOmikuji} />;
      case "tie-ribbon": return <TieRibbonEgg shrine={props.shrine} finished={props.finished} onFinish={props.onFinish} />;
      case "climb-view": return <ClimbViewEgg shrine={props.shrine} appearance={props.appearance} finished={props.finished} onFinish={props.onFinish} onOpenEma={props.onOpenEma} />;
      case "four-clap": return <FourClapEgg shrine={props.shrine} appearance={props.appearance} onFinish={props.onFinish} onReset={props.onReset} />;
      case "gravel-listen": return <GravelListenEgg shrine={props.shrine} appearance={props.appearance} finished={props.finished} onFinish={props.onFinish} />;
      case "photo-spot": return <PhotoSpotEgg shrine={props.shrine} appearance={props.appearance} finished={props.finished} onFinish={props.onFinish} />;
      default: return null;
    }
  })();

  return <div className="shrine-egg3d" data-egg-kind={kind}>{content}</div>;
}
