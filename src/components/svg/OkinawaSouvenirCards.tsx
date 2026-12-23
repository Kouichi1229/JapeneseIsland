import React from "react";
import type { OkinawaSvgId } from "../../data/okinawa";

export type { OkinawaSvgId };

interface SouvenirCardProps {
  id: OkinawaSvgId;
  unlocked: boolean;
  className?: string;
}

export const OkinawaSouvenirCard: React.FC<SouvenirCardProps> = ({
  id,
  unlocked,
  className = "",
}) => {
  const renderIllustration = () => {
    switch (id) {
      case "customs_stamp":
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full">
            <rect width="240" height="160" rx="12" fill="#F7F4EB" />
            {/* 紀念章外雙圓環 */}
            <circle
              cx="120"
              cy="80"
              r="62"
              fill="none"
              stroke="#C83E2B"
              strokeWidth="3"
            />
            <circle
              cx="120"
              cy="80"
              r="55"
              fill="none"
              stroke="#C83E2B"
              strokeWidth="1.2"
              strokeDasharray="4 2"
            />
            {/* 頂部弧形文字 */}
            <text
              x="120"
              y="47"
              textAnchor="middle"
              fill="#C83E2B"
              fontSize="11"
              fontWeight="bold"
              letterSpacing="2"
            >
              沖縄到着記念
            </text>
            {/* 棕櫚樹剪影 */}
            <path
              d="M118 96 Q116 76 112 64 L117 64 Q121 76 122 96 Z"
              fill="#C83E2B"
            />
            <path
              d="M114 64 Q98 58 92 67 Q102 64 114 66 M114 64 Q102 50 96 54 Q106 55 115 63 M115 64 Q130 56 136 65 Q126 63 115 66 M115 64 Q126 49 133 53 Q123 55 115 63"
              fill="none"
              stroke="#C83E2B"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* 海浪線條 */}
            <path
              d="M78 100 Q92 94 106 100 T134 100 T162 100"
              fill="none"
              stroke="#C83E2B"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M86 108 Q100 102 114 108 T142 108 T154 108"
              fill="none"
              stroke="#C83E2B"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* 底部英文與日期框 */}
            <text
              x="120"
              y="124"
              textAnchor="middle"
              fill="#C83E2B"
              fontSize="9.5"
              fontWeight="bold"
              letterSpacing="1.5"
            >
              OKINAWA AIR
            </text>
          </svg>
        );

      case "bingata_bookmark":
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full">
            <rect width="240" height="160" rx="12" fill="#EFECE2" />
            {/* 書籤本體（微傾斜呈現立體感） */}
            <g transform="translate(88, 12)">
              {/* 書籤底色：傳統紅型鬱金黃 */}
              <rect
                x="0"
                y="14"
                width="64"
                height="122"
                rx="6"
                fill="#E8B938"
                stroke="#3A3226"
                strokeWidth="1.5"
              />
              {/* 群青藍海波底紋 */}
              <path
                d="M0 98 Q16 90 32 98 T64 98 L64 130 Q64 136 58 136 L6 136 Q0 136 0 130 Z"
                fill="#2E5C8A"
              />
              <path
                d="M0 112 Q16 104 32 112 T64 112"
                fill="none"
                stroke="#F7F4EB"
                strokeWidth="2"
              />
              {/* 朱紅扶桑花紋樣 */}
              <g transform="translate(32, 62)">
                <circle cx="0" cy="-14" r="10" fill="#D94A38" />
                <circle cx="13" cy="-4" r="10" fill="#D94A38" />
                <circle cx="8" cy="11" r="10" fill="#D94A38" />
                <circle cx="-8" cy="11" r="10" fill="#D94A38" />
                <circle cx="-13" cy="-4" r="10" fill="#D94A38" />
                <circle cx="0" cy="0" r="6" fill="#F7F4EB" />
                <circle cx="0" cy="0" r="3" fill="#3A3226" />
              </g>
              {/* 頂部穿孔與流蘇 */}
              <circle
                cx="32"
                cy="24"
                r="3.5"
                fill="#EFECE2"
                stroke="#3A3226"
                strokeWidth="1.2"
              />
              <path
                d="M32 24 C32 6, 48 2, 54 14 M32 24 C30 8, 44 6, 50 18"
                fill="none"
                stroke="#D94A38"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          </svg>
        );

      case "star_sand_bottle":
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full">
            <rect width="240" height="160" rx="12" fill="#F2F6F7" />
            {/* 軟木塞 */}
            <path
              d="M111 26 L129 26 L127 40 L113 40 Z"
              fill="#C49A6C"
              stroke="#5A4632"
              strokeWidth="1.5"
            />
            {/* 玻璃瓶輪廓 */}
            <path
              d="M113 40 L127 40 L127 52 C142 58, 148 74, 148 96 C148 122, 138 134, 120 134 C102 134, 92 122, 92 96 C92 74, 98 58, 113 52 Z"
              fill="#FFFFFF"
              fillOpacity="0.7"
              stroke="#6897A8"
              strokeWidth="2"
            />
            {/* 瓶內海藍細沙 */}
            <path
              d="M94 102 Q108 97 120 102 T146 102 C145 123, 136 132, 120 132 C104 132, 95 123, 94 102 Z"
              fill="#8ECAE6"
            />
            {/* 星砂（金色五角星散落） */}
            {[
              { x: 108, y: 112, s: 0.75, r: 15 },
              { x: 124, y: 109, s: 0.85, r: -20 },
              { x: 134, y: 118, s: 0.7, r: 40 },
              { x: 115, y: 123, s: 0.8, r: 5 },
              { x: 103, y: 121, s: 0.65, r: -35 },
              { x: 127, y: 125, s: 0.65, r: 25 },
            ].map((star, idx) => (
              <polygon
                key={idx}
                points="0,-6 1.8,-1.8 6,-1.8 2.6,1 3.8,5.2 0,2.6 -3.8,5.2 -2.6,1 -6,-1.8 -1.8,-1.8"
                fill="#F4B942"
                stroke="#B88218"
                strokeWidth="0.6"
                transform={`translate(${star.x}, ${star.y}) scale(${star.s}) rotate(${star.r})`}
              />
            ))}
            {/* 瓶身反光高光 */}
            <path
              d="M101 68 C99 80, 99 92, 101 100"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        );

      case "senaga_terrace":
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full">
            <defs>
              <linearGradient id="senaga-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7EC8F0" />
                <stop offset="70%" stopColor="#CDEFFB" />
                <stop offset="100%" stopColor="#FFE6C4" />
              </linearGradient>
              <linearGradient id="senaga-sea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6FD3DE" />
                <stop offset="55%" stopColor="#2E9EC4" />
                <stop offset="100%" stopColor="#1D5F8A" />
              </linearGradient>
              <linearGradient id="senaga-sun" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF2C4" />
                <stop offset="100%" stopColor="#F6A85C" />
              </linearGradient>
            </defs>
            <rect width="240" height="160" rx="12" fill="url(#senaga-sky)" />
            {/* 夕陽與海平線 */}
            <circle cx="150" cy="72" r="22" fill="url(#senaga-sun)" opacity="0.95" />
            <rect x="0" y="86" width="240" height="74" fill="url(#senaga-sea)" />
            <path d="M0 86 Q60 82 120 86 T240 86" fill="none" stroke="#FFD9A0" strokeWidth="2" opacity="0.85" />
            {[96, 106, 118, 132].map((y, index) => (
              <path
                key={y}
                d={`M${8 + index * 6} ${y} Q40 ${y - 4} 72 ${y} T136 ${y}`}
                fill="none"
                stroke="#EAF8FB"
                strokeWidth="1.6"
                opacity={0.55 - index * 0.08}
              />
            ))}
            {/* 白色階梯式海景露台 */}
            <g>
              <path d="M104 128 L232 128 L232 138 L104 138 Z" fill="#FBFDFF" />
              <path d="M120 114 L232 114 L232 126 L120 126 Z" fill="#F4FAFD" />
              <path d="M136 100 L232 100 L232 112 L136 112 Z" fill="#FBFDFF" />
              <path d="M152 88 L232 88 L232 98 L152 98 Z" fill="#F4FAFD" />
              {[110, 124, 138].map((x) => (
                <rect key={x} x={x} y={88 + (x - 110) * 0.1} width="2" height={40 - (x - 110) * 0.1} fill="#DDEBEF" />
              ))}
            </g>
            {/* 觀海欄杆 */}
            <g stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round">
              <line x1="154" y1="82" x2="232" y2="82" />
              <line x1="154" y1="88" x2="232" y2="88" opacity="0.7" />
              {[158, 176, 194, 212, 230].map((x) => <line key={x} x1={x} y1="82" x2={x} y2="94" opacity="0.85" />)}
            </g>
            {/* 海風棕櫚剪影 */}
            <path d="M28 138 Q30 118 26 108" fill="none" stroke="#7A5A3A" strokeWidth="3" strokeLinecap="round" />
            <path d="M26 108 Q12 100 6 108 M26 108 Q16 92 10 96 M26 108 Q40 98 48 106 M26 108 Q38 92 44 96" fill="none" stroke="#4F8A44" strokeWidth="3" strokeLinecap="round" />
            {/* 海鷗 */}
            <path d="M62 44 q6 -6 12 0 M80 38 q6 -6 12 0" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <text x="20" y="150" fill="#F7FBFF" fontSize="10" fontWeight="bold" letterSpacing="1.4">SENAGA ISLAND</text>
            <text x="20" y="30" fill="#1D5F8A" fontSize="12" fontWeight="bold" letterSpacing="1.2">瀬長島・海風の白い階段</text>
          </svg>
        );

      case "okinawa_postcard":
        return (
          <svg viewBox="0 0 240 160" className="w-full h-full">
            <rect width="240" height="160" rx="12" fill="#F7F4EB" />
            {/* 明信片外框 */}
            <rect
              x="16"
              y="18"
              width="208"
              height="124"
              rx="4"
              fill="#FFFDF9"
              stroke="#B8AE9C"
              strokeWidth="1.5"
            />
            {/* 左半部：美ら海插畫 */}
            <rect
              x="24"
              y="26"
              width="114"
              height="108"
              rx="2"
              fill="#4895EF"
            />
            {/* 海面光影波紋 */}
            <path
              d="M24 46 Q52 40 80 46 T138 46"
              fill="none"
              stroke="#90E0EF"
              strokeWidth="2"
              opacity="0.7"
            />
            {/* 底部白沙灘 */}
            <path
              d="M24 114 Q75 106 138 118 L138 134 L24 134 Z"
              fill="#F4E8C1"
            />
            {/* 鯨鯊剪影 */}
            <g transform="translate(78, 76) rotate(-12)">
              <path
                d="M-32 0 C-20 -12, 10 -12, 26 -3 L36 -10 L33 0 L36 10 L26 3 C10 12, -20 12, -32 0 Z"
                fill="#1D3557"
              />
              {/* 鯨鯊背鰭與胸鰭 */}
              <path d="M-4 -9 L4 -18 L8 -8 Z" fill="#1D3557" />
              <path d="M-8 6 L-2 18 L6 6 Z" fill="#1D3557" />
              {/* 鯨鯊白色斑點 */}
              <circle cx="-14" cy="-3" r="1.3" fill="#FFFFFF" />
              <circle cx="-6" cy="-4" r="1.3" fill="#FFFFFF" />
              <circle cx="2" cy="-3" r="1.3" fill="#FFFFFF" />
              <circle cx="-10" cy="2" r="1.3" fill="#FFFFFF" />
              <circle cx="-2" cy="2" r="1.3" fill="#FFFFFF" />
              <circle cx="6" cy="1" r="1.3" fill="#FFFFFF" />
            </g>
            {/* 右半部：郵票框與通關文字 */}
            <rect
              x="184"
              y="28"
              width="28"
              height="34"
              fill="#F7F4EB"
              stroke="#C83E2B"
              strokeWidth="1.2"
              strokeDasharray="2 1.5"
            />
            <circle cx="198" cy="45" r="7" fill="#E8B938" />
            <line
              x1="148"
              y1="84"
              x2="212"
              y2="84"
              stroke="#D6CFC2"
              strokeWidth="1.2"
            />
            <line
              x1="148"
              y1="102"
              x2="212"
              y2="102"
              stroke="#D6CFC2"
              strokeWidth="1.2"
            />
            <line
              x1="148"
              y1="120"
              x2="212"
              y2="120"
              stroke="#D6CFC2"
              strokeWidth="1.2"
            />
            <text
              x="148"
              y="79"
              fill="#3A3226"
              fontSize="9.5"
              fontWeight="bold"
              className="font-jp"
            >
              沖縄旅行
            </text>
            <text x="148" y="97" fill="#C83E2B" fontSize="9" fontWeight="bold" className="font-jp">
              コンプリート！
            </text>
          </svg>
        );
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[#DED8C8] shadow-sm select-none ${className}`}
    >
      {/* 主插畫層：未解鎖時套用灰階與半透明 */}
      <div
        className={`w-full h-full transition-all duration-300 ${
          unlocked ? "opacity-100" : "grayscale opacity-35 blur-[1px]"
        }`}
      >
        {renderIllustration()}
      </div>

      {/* 未解鎖遮罩 */}
      {!unlocked && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#3A3226]/15">
          <span className="px-2.5 py-1 text-xs font-bold tracking-wider text-[#F7F4EB] bg-[#3A3226]/75 rounded-full">
            ？？？
          </span>
        </div>
      )}
    </div>
  );
};
