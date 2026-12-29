import type { OmamoriItem, OmamoriMotif } from "@/features/culture/types";
import { omamoriLabelLayout } from "@/features/culture/omamoriLabel";
import { useI18n } from "@/i18n";

function Motif({ motif, accent }: { motif: OmamoriMotif; accent: string }) {
  switch (motif) {
    case "study":
      return <g fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M42 60 Q51 56 60 60 Q69 56 78 60 L78 72 Q69 68 60 72 Q51 68 42 72 Z" fill="#fffaf0" />
        <path d="M60 60 L60 72" />
        <path d="M66 40 L78 52" strokeWidth="3.2" />
        <path d="M78 52 L82 48 L70 36 Z" fill={accent} />
        <path d="M44 80 L76 80" strokeDasharray="3 4" />
      </g>;
    case "matchmaking":
      return <g fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round">
        <circle cx="52" cy="62" r="13" />
        <circle cx="68" cy="62" r="13" />
        <path d="M60 30 C54 36 54 43 60 47 C66 43 66 36 60 30" fill="#fffaf0" />
        <path d="M60 47 L60 52" />
        <path d="M48 82 Q60 88 72 82" strokeWidth="2.4" />
      </g>;
    case "traffic":
      return <g fill="none" stroke={accent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M60 38 L78 45 L76 64 Q73 76 60 82 Q47 76 44 64 L42 45 Z" fill="#fffaf0" />
        <path d="M52 62 L58 68 L70 54" strokeWidth="3.4" />
      </g>;
    case "exam":
      return <g fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="43" y="38" width="34" height="44" rx="3" fill="#fffaf0" />
        <path d="M50 50 L70 50 M50 58 L64 58" />
        <path d="M50 70 L56 76 L71 60" strokeWidth="3.6" />
      </g>;
    case "fortune":
      return <g fill="none" stroke={accent} strokeWidth="2.8" strokeLinecap="round">
        <ellipse cx="60" cy="62" rx="20" ry="13" fill="#fffaf0" />
        <path d="M46 62 L74 62 M50 55 L50 69 M70 55 L70 69" strokeWidth="2.2" />
        <circle cx="76" cy="80" r="7" fill="#fffaf0" />
        <path d="M76 76 L76 84 M73 80 L79 80" strokeWidth="2" />
      </g>;
    default:
      return null;
  }
}

/**
 * 原創御守錦袋 SVG：五角形袋身、繩結與五款圖紋。
 * 顏色與圖紋皆由資料決定，不使用外部圖片，也不含任何使用者輸入。
 */
export default function OmamoriSvg({ omamori, className }: { omamori: OmamoriItem; className?: string }) {
  const { locale, t } = useI18n();
  const gradientId = `omamori-${omamori.id.replace(/[^a-zA-Z0-9]/g, "-")}-gradient`;
  const label = omamoriLabelLayout(t(omamori.blessingZh), locale === "en");

  return <svg
    className={className ?? "omamori-svg"}
    viewBox="0 0 120 160"
    role="img"
    aria-label={t("{name}原創錦袋插畫", { name: t(omamori.nameZh) })}
  >
    <defs>
      <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={omamori.secondaryColor} />
        <stop offset="100%" stopColor={omamori.primaryColor} />
      </linearGradient>
    </defs>

    {/* 掛繩與繩結 */}
    <path d="M60 8 C48 16 48 26 60 32 C72 26 72 16 60 8" fill="none" stroke={omamori.accentColor} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M60 30 L60 40" stroke={omamori.accentColor} strokeWidth="3" strokeLinecap="round" />
    <path d="M52 38 Q60 46 68 38" fill="none" stroke={omamori.accentColor} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M60 38 L56 48 M60 38 L64 48" stroke={omamori.accentColor} strokeWidth="2.2" strokeLinecap="round" />

    {/* 錦袋袋身 */}
    <path
      d="M60 34 C42 34 33 46 31 60 L25 126 C24 139 34 147 47 147 L73 147 C86 147 96 139 95 126 L89 60 C87 46 78 34 60 34 Z"
      fill={`url(#${gradientId})`}
      stroke={omamori.accentColor}
      strokeWidth="2.4"
    />
    <path
      d="M60 34 C42 34 33 46 31 60 L25 126 C24 139 34 147 47 147 L73 147 C86 147 96 139 95 126 L89 60 C87 46 78 34 60 34 Z"
      fill="none"
      stroke="#ffffff"
      strokeOpacity="0.55"
      strokeWidth="1.2"
      strokeDasharray="4 4"
      transform="translate(0 0) scale(0.9) translate(6.6 8)"
    />

    {/* 五角形裝飾線 */}
    <path d="M60 42 L80 56 L72 78 L48 78 L40 56 Z" fill="#ffffff" fillOpacity="0.22" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.2" />

    <Motif motif={omamori.motif} accent={omamori.accentColor} />

    {/* 底部品名帶 */}
    <rect x="34" y="112" width="52" height="22" rx="5" fill="#fffaf0" fillOpacity="0.92" stroke={omamori.accentColor} strokeWidth="1.2" />
    {label.lines.map((line, index) => <text
      key={`${index}-${line}`}
      x="60"
      y={label.baselines[index]}
      textAnchor="middle"
      fontSize={label.fontSize}
      fontWeight="800"
      fill={omamori.primaryColor}
      fontFamily="'Noto Sans TC','Hiragino Sans',sans-serif"
    >
      {line}
    </text>)}

    {/* 小鈴與流蘇 */}
    <circle cx="60" cy="100" r="3.4" fill={omamori.accentColor} />
    <path d="M60 104 L60 110" stroke={omamori.accentColor} strokeWidth="1.6" strokeLinecap="round" />
  </svg>;
}
