import React from "react";

export type HandPropIconId =
  | "none"
  | "sanshin"
  | "blue_seal_icecream"
  | "yui_rail"
  | "shisa_figurine";

interface HandPropIconProps {
  id: HandPropIconId;
  className?: string;
}

export const HandPropIcon: React.FC<HandPropIconProps> = ({
  id,
  className = "w-14 h-14",
}) => {
  switch (id) {
    case "none":
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <circle
            cx="40"
            cy="40"
            r="22"
            fill="none"
            stroke="#9C9283"
            strokeWidth="3.5"
            strokeDasharray="6 4"
          />
          <line
            x1="26"
            y1="54"
            x2="54"
            y2="26"
            stroke="#9C9283"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case "sanshin":
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <g transform="translate(40, 40) rotate(35) translate(-40, -40)">
            {/* 琴頸 */}
            <rect
              x="37"
              y="10"
              width="6"
              height="44"
              rx="2"
              fill="#5C3A21"
              stroke="#3A281C"
              strokeWidth="2.5"
            />
            {/* 琴軸 */}
            <line
              x1="32"
              y1="16"
              x2="48"
              y2="16"
              stroke="#D4AF37"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="33"
              y1="22"
              x2="47"
              y2="22"
              stroke="#D4AF37"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* 琴身黑框 */}
            <circle
              cx="40"
              cy="54"
              r="15"
              fill="#262220"
              stroke="#3A281C"
              strokeWidth="2.5"
            />
            {/* 琴面皮膜 */}
            <circle cx="40" cy="54" r="10.5" fill="#EDE4D0" />
            {/* 金邊點綴 */}
            <circle
              cx="40"
              cy="54"
              r="12"
              fill="none"
              stroke="#D4AF37"
              strokeWidth="1.5"
            />
            {/* 琴弦 */}
            <line
              x1="38.5"
              y1="14"
              x2="38.5"
              y2="66"
              stroke="#D4AF37"
              strokeWidth="1"
            />
            <line
              x1="41.5"
              y1="14"
              x2="41.5"
              y2="66"
              stroke="#D4AF37"
              strokeWidth="1"
            />
          </g>
        </svg>
      );

    case "blue_seal_icecream":
      return (
        <svg viewBox="0 0 80 80" className={className}>
          {/* 餅乾片 */}
          <rect
            x="45"
            y="14"
            width="10"
            height="14"
            rx="2"
            transform="rotate(20 50 21)"
            fill="#E5B87B"
            stroke="#3A281C"
            strokeWidth="2.2"
          />
          {/* 上球：沖繩紅芋 */}
          <circle
            cx="40"
            cy="26"
            r="12"
            fill="#9359A3"
            stroke="#3A281C"
            strokeWidth="2.5"
          />
          {/* 下球：海鹽蘇打 */}
          <circle
            cx="40"
            cy="39"
            r="14"
            fill="#7CC6FE"
            stroke="#3A281C"
            strokeWidth="2.5"
          />
          {/* 脆皮甜筒 */}
          <polygon
            points="27,42 53,42 40,69"
            fill="#D2995B"
            stroke="#3A281C"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* 甜筒格紋 */}
          <line
            x1="33"
            y1="48"
            x2="45"
            y2="57"
            stroke="#A6723B"
            strokeWidth="1.8"
          />
          <line
            x1="47"
            y1="48"
            x2="35"
            y2="57"
            stroke="#A6723B"
            strokeWidth="1.8"
          />
        </svg>
      );

    case "yui_rail":
      return (
        <svg viewBox="0 0 80 80" className={className}>
          {/* 單軌軌道底座 */}
          <rect
            x="12"
            y="54"
            width="56"
            height="8"
            rx="2"
            fill="#787E87"
            stroke="#3A281C"
            strokeWidth="2.5"
          />
          {/* 列車白車身 */}
          <rect
            x="16"
            y="26"
            width="48"
            height="28"
            rx="7"
            fill="#F8F9FA"
            stroke="#3A281C"
            strokeWidth="2.5"
          />
          {/* 沖繩紅彩繪腰線 */}
          <rect x="17.5" y="42" width="45" height="6" fill="#D93829" />
          {/* 車窗 */}
          <rect x="22" y="31" width="11" height="8" rx="2" fill="#2B3A42" />
          <rect x="36" y="31" width="11" height="8" rx="2" fill="#2B3A42" />
          <rect x="50" y="31" width="9" height="8" rx="2" fill="#2B3A42" />
          {/* 車頭燈 */}
          <circle cx="59" cy="49" r="2" fill="#F6C844" />
        </svg>
      );

    case "shisa_figurine":
      return (
        <svg viewBox="0 0 80 80" className={className}>
          {/* 頭頂雙捲毛 */}
          <circle
            cx="24"
            cy="24"
            r="7"
            fill="#E09F3E"
            stroke="#3A281C"
            strokeWidth="2.5"
          />
          <circle
            cx="56"
            cy="24"
            r="7"
            fill="#E09F3E"
            stroke="#3A281C"
            strokeWidth="2.5"
          />
          {/* 底座身體 */}
          <rect
            x="24"
            y="50"
            width="32"
            height="14"
            rx="5"
            fill="#C85A32"
            stroke="#3A281C"
            strokeWidth="2.5"
          />
          {/* Q版大頭 */}
          <rect
            x="20"
            y="22"
            width="40"
            height="32"
            rx="10"
            fill="#C85A32"
            stroke="#3A281C"
            strokeWidth="2.5"
          />
          {/* 大眼睛 */}
          <circle
            cx="31"
            cy="34"
            r="5"
            fill="#FFFFFF"
            stroke="#3A281C"
            strokeWidth="2"
          />
          <circle cx="31" cy="34" r="2.2" fill="#262220" />
          <circle
            cx="49"
            cy="34"
            r="5"
            fill="#FFFFFF"
            stroke="#3A281C"
            strokeWidth="2"
          />
          <circle cx="49" cy="34" r="2.2" fill="#262220" />
          {/* 張開的大嘴與紅舌 */}
          <rect x="28" y="42" width="24" height="7" rx="3" fill="#3E1A11" />
          <rect x="33" y="45" width="14" height="3.5" rx="1.5" fill="#E63946" />
        </svg>
      );
  }
};
