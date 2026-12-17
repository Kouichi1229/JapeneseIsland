import type { EmaMotif } from "@/features/culture/types";

const MOTIF_LABELS: Record<EmaMotif, string> = {
  torii: "鳥居",
  fox: "狐狸",
  sakura: "櫻花",
  daruma: "達摩",
};

function MotifArt({ motif }: { motif: EmaMotif }) {
  switch (motif) {
    case "torii":
      return <g fill="#b23a2c">
        <rect x="38" y="52" width="6" height="38" rx="2" />
        <rect x="76" y="52" width="6" height="38" rx="2" />
        <rect x="32" y="48" width="56" height="8" rx="3" />
        <rect x="38" y="61" width="44" height="5" rx="2" />
      </g>;
    case "fox":
      return <g>
        <path d="M60 44 L44 58 L48 86 L72 86 L76 58 Z" fill="#e8a45c" />
        <path d="M46 46 L44 60 L56 56 Z" fill="#c97b38" />
        <path d="M74 46 L76 60 L64 56 Z" fill="#c97b38" />
        <circle cx="54" cy="66" r="2.4" fill="#3d2a1c" />
        <circle cx="66" cy="66" r="2.4" fill="#3d2a1c" />
        <path d="M56 76 Q60 80 64 76" fill="none" stroke="#3d2a1c" strokeWidth="2" strokeLinecap="round" />
      </g>;
    case "sakura":
      return <g fill="#e78aa5">
        {[0, 72, 144, 216, 288].map((angle) => <ellipse
          key={angle}
          cx={60 + Math.cos((angle * Math.PI) / 180) * 15}
          cy={66 + Math.sin((angle * Math.PI) / 180) * 15}
          rx="10"
          ry="7"
          transform={`rotate(${angle} ${60 + Math.cos((angle * Math.PI) / 180) * 15} ${66 + Math.sin((angle * Math.PI) / 180) * 15})`}
        />)}
        <circle cx="60" cy="66" r="5" fill="#f6d365" />
      </g>;
    case "daruma":
      return <g>
        <circle cx="60" cy="66" r="22" fill="#c8402f" />
        <circle cx="60" cy="66" r="22" fill="none" stroke="#8f2a20" strokeWidth="3" />
        <circle cx="52" cy="62" r="5" fill="#fff8ec" />
        <circle cx="68" cy="62" r="5" fill="#fff8ec" />
        <circle cx="52" cy="62" r="2" fill="#2b1b16" />
        <circle cx="68" cy="62" r="2" fill="#2b1b16" />
        <path d="M52 76 Q60 82 68 76" fill="none" stroke="#2b1b16" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M44 50 Q60 42 76 50" fill="none" stroke="#f6d365" strokeWidth="3" strokeLinecap="round" />
      </g>;
    default:
      return null;
  }
}

/** 五角形木製繪馬的 2D 預覽（3D 場景使用相同輪廓的 ExtrudeGeometry）。 */
export default function EmaPlaqueSvg({ motif, className }: { motif: EmaMotif; className?: string }) {
  return <svg
    className={className ?? "ema-plaque-svg"}
    viewBox="0 0 120 130"
    role="img"
    aria-label={`${MOTIF_LABELS[motif]}圖案的繪馬`}
  >
    <path d="M22 20 L98 20 L98 82 L60 112 L22 82 Z" fill="#e7cfa3" stroke="#9a7442" strokeWidth="3" />
    <path d="M30 28 L90 28 L90 78 L60 102 L30 78 Z" fill="#f3e2bd" stroke="#c9a878" strokeWidth="1.4" />
    <MotifArt motif={motif} />
    <circle cx="60" cy="14" r="3" fill="#7d5a34" />
    <path d="M60 6 L60 14" stroke="#7d5a34" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}
