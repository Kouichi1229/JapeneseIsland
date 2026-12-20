import React from 'react';

const STROKE = '#4a3525';

/**
 * 1. 12 款日系插畫簡筆風髮型 SVG（無五官純素臉＋蓬鬆髮束＋耳前微尖鬢角＋內部髮流線）
 */
export function HairPreviewSvg({
  hairId,
  hairColor = '#362f32',
  className = 'w-14 h-14',
}: {
  hairId: string;
  hairColor?: string;
  className?: string;
}) {
  // 調整過深或過淺髮色的內部髮流線對比度
  const isVeryDark =
    hairColor.toLowerCase() === '#252124' ||
    hairColor.toLowerCase() === '#1f1b1d' ||
    hairColor.toLowerCase() === '#000000';
  const flowStroke = isVeryDark ? 'rgba(255,255,255,0.28)' : STROKE;

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      xmlns="http://w3.org"
    >
      {/* 後髮層（依髮型渲染馬尾、雙丸子、雙馬尾、麻花辮等） */}
      {hairId === 'ponytail' && (
        <g>
          <path
            d="M62 24 C78 20, 88 38, 82 58 C78 52, 74 54, 70 59 C68 46, 65 36, 58 30 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect
            x="58"
            y="22"
            width="8"
            height="6"
            rx="3"
            transform="rotate(28 58 22)"
            fill="#f43f5e"
            stroke={STROKE}
            strokeWidth="2"
          />
        </g>
      )}

      {hairId === 'ronin' && (
        <g>
          <path
            d="M58 18 C78 12, 92 32, 86 62 C81 54, 77 57, 73 64 C71 53, 68 56, 64 61 C64 44, 61 30, 54 24 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect
            x="55"
            y="16"
            width="9"
            height="6"
            rx="2"
            transform="rotate(25 55 16)"
            fill="#f8fafc"
            stroke={STROKE}
            strokeWidth="2"
          />
        </g>
      )}

      {hairId === 'buns' && (
        <g>
          <circle cx="24" cy="24" r="11" fill={hairColor} stroke={STROKE} strokeWidth="2.4" />
          <circle cx="76" cy="24" r="11" fill={hairColor} stroke={STROKE} strokeWidth="2.4" />
          <path d="M29 33 L35 28" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M71 33 L65 28" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'twintails' && (
        <g>
          <path
            d="M26 42 C14 48, 12 68, 18 82 C22 76, 25 78, 28 82 C29 68, 29 54, 31 46 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M74 42 C86 48, 88 68, 82 82 C78 76, 75 78, 72 82 C71 68, 71 54, 69 46 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="43" r="4" fill="#f472b6" stroke={STROKE} strokeWidth="1.8" />
          <circle cx="74" cy="43" r="4" fill="#f472b6" stroke={STROKE} strokeWidth="1.8" />
        </g>
      )}

      {hairId === 'braids' && (
        <g>
          {/* 左麻花辮 */}
          <ellipse cx="24" cy="58" rx="4.5" ry="5.5" fill={hairColor} stroke={STROKE} strokeWidth="2.2" />
          <ellipse cx="23" cy="67" rx="4.5" ry="5.5" fill={hairColor} stroke={STROKE} strokeWidth="2.2" />
          <ellipse cx="24" cy="76" rx="4.5" ry="5.5" fill={hairColor} stroke={STROKE} strokeWidth="2.2" />
          <path d="M21 82 L27 82 L24 88 Z" fill="#ef4444" stroke={STROKE} strokeWidth="1.8" />
          {/* 右麻花辮 */}
          <ellipse cx="76" cy="58" rx="4.5" ry="5.5" fill={hairColor} stroke={STROKE} strokeWidth="2.2" />
          <ellipse cx="77" cy="67" rx="4.5" ry="5.5" fill={hairColor} stroke={STROKE} strokeWidth="2.2" />
          <ellipse cx="76" cy="76" rx="4.5" ry="5.5" fill={hairColor} stroke={STROKE} strokeWidth="2.2" />
          <path d="M73 82 L79 82 L76 88 Z" fill="#ef4444" stroke={STROKE} strokeWidth="1.8" />
        </g>
      )}

      {(hairId === 'bob' || hairId === 'hime') && (
        <path
          d="M23 44 C21 62, 23 76, 29 79 L71 79 C77 76, 79 62, 77 44 Z"
          fill={hairColor}
          stroke={STROKE}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}

      {hairId === 'samurai' && (
        <g>
          <path
            d="M44 18 C42 9, 58 9, 56 18 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="44" y="16" width="12" height="3.5" rx="1.5" fill="#d97706" stroke={STROKE} strokeWidth="1.6" />
        </g>
      )}

      {hairId === 'fox_ears' && (
        <g>
          <path d="M26 32 L21 10 L40 24 Z" fill={hairColor} stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M28 28 L25 16 L36 24 Z" fill="#fbcfe8" />
          <path d="M74 32 L79 10 L60 24 Z" fill={hairColor} stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M72 28 L75 16 L64 24 Z" fill="#fbcfe8" />
        </g>
      )}

      {/* 無五官純素臉基底（含左右小耳朵，參照日系插畫畫法） */}
      <circle cx="24" cy="56" r="5.5" fill="#ffe8d8" stroke={STROKE} strokeWidth="2.3" />
      <circle cx="76" cy="56" r="5.5" fill="#ffe8d8" stroke={STROKE} strokeWidth="2.3" />
      <path
        d="M26 42 C25 65, 34 81, 50 81 C66 81, 75 65, 74 42 C74 26, 63 19, 50 19 C37 19, 26 26, 26 42 Z"
        fill="#ffe8d8"
        stroke={STROKE}
        strokeWidth="2.4"
      />

      {/* 前髮與頭頂輪廓層（依 12 款造型精細繪製蓬鬆髮絲＋耳前微尖鬢角＋髮流線） */}
      {hairId === 'short' && (
        <g>
          <path
            d="M24 52 C21 32, 32 16, 50 16 C68 16, 79 32, 76 52 L73 43 L68 48 L60 40 L51 49 L43 41 L34 48 L28 42 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M46 18 C42 26, 41 34, 43 41" stroke={flowStroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M54 18 C58 26, 60 33, 60 40" stroke={flowStroke} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'parted' && (
        <g>
          <path
            d="M24 53 C21 31, 33 15, 50 17 C67 15, 79 31, 76 53 L72 44 C68 53, 62 55, 58 48 C54 41, 52 33, 50 28 C48 33, 46 41, 42 48 C38 55, 32 53, 28 44 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M50 18 L50 28" stroke={flowStroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M39 22 C35 30, 34 39, 36 47" stroke={flowStroke} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M61 22 C65 30, 66 39, 64 47" stroke={flowStroke} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'spiky' && (
        <g>
          <path
            d="M24 51 L21 38 L27 35 L25 23 L36 22 L41 12 L50 18 L59 11 L64 21 L75 23 L73 35 L79 39 L76 51 L71 42 L63 48 L55 39 L49 48 L41 39 L33 47 L28 42 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M47 23 L43 37" stroke={flowStroke} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M55 23 L58 37" stroke={flowStroke} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'samurai' && (
        <g>
          <path
            d="M25 51 C23 30, 35 17, 50 17 C65 17, 77 30, 75 51 L72 41 C65 34, 58 32, 50 32 C42 32, 35 34, 28 41 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M38 21 L44 31" stroke={flowStroke} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M62 21 L56 31" stroke={flowStroke} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'ronin' && (
        <g>
          <path
            d="M24 56 C21 33, 33 16, 50 16 C67 16, 79 33, 76 56 L72 62 L70 44 L61 48 L52 39 L44 48 L34 43 L30 62 L28 56 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M48 18 C45 26, 44 33, 45 42" stroke={flowStroke} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'fox_ears' && (
        <g>
          <path
            d="M24 52 C22 33, 33 18, 50 18 C67 18, 78 33, 76 52 L71 43 L62 48 L52 40 L43 48 L34 43 L28 48 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M50 20 L50 38" stroke={flowStroke} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'bob' && (
        <g>
          <path
            d="M23 58 C21 32, 33 16, 50 16 C67 16, 79 32, 77 58 L71 62 L70 44 L30 44 L29 62 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M41 44 L41 37" stroke={flowStroke} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M50 44 L50 36" stroke={flowStroke} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M59 44 L59 37" stroke={flowStroke} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'hime' && (
        <g>
          <path
            d="M22 68 L22 44 C22 27, 34 16, 50 16 C66 16, 78 27, 78 44 L78 68 L72 68 L72 56 L68 56 L68 44 L32 44 L32 56 L28 56 L28 68 Z"
            fill={hairColor}
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* 金色櫻花髮簪 */}
          <circle cx="31" cy="27" r="4.5" fill="#fbbf24" stroke={STROKE} strokeWidth="1.8" />
          <path d="M24 22 L38 32" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

{(hairId === 'ponytail' || hairId === 'buns' || hairId === 'twintails' || hairId === 'braids') && (
)}
);
}
/**
• 
	2. 頭飾貼紙風 SVG（校準佩戴位置：橫綁額頭頭帶、斜戴狐狸面具、雪山護目鏡毛帽等）
*/
export function HeadwearPreviewSvg({
id,
name = '',
className = 'w-14 h-14',
}: {
id: string;
name?: string;
className?: string;
}) {
const key = ${id} ${name}.toLowerCase();
if (key.includes('none') || key.includes('不戴')) {
return (




);
}
// 橫綁額頭和風頭帶＋側邊布結
if (key.includes('headband') || key.includes('頭帶') || key.includes('鉢巻')) {
return (







);
}
// 斜戴右上方額角狐狸面具（不遮住雙眼）
if (key.includes('fox') || key.includes('狐')) {
return (










);
}
// 雪山探險護目鏡毛帽
if (key.includes('snow') || key.includes('goggle') || key.includes('毛帽') || key.includes('雪山')) {
return (








);
}
// 編織草帽 / 斗笠
if (key.includes('straw') || key.includes('草帽') || key.includes('斗笠')) {
return (






);
}
// 武士兜 / 烏帽子 / 皇冠 / 髮飾通用精緻貼紙圖示
return (






);
}
/**
• 
	3. 隨身小跟班貼紙風 SVG（圓潤粗描邊＋水汪汪大眼＋腮紅）
*/
export function CompanionPreviewSvg({
id,
name = '',
className = 'w-14 h-14',
}: {
id: string;
name?: string;
className?: string;
}) {
const key = ${id} ${name}.toLowerCase();
// 抹茶茶碗精靈
if (key.includes('matcha') || key.includes('tea') || key.includes('抹茶')) {
return (










);
}
// 柴犬
if (key.includes('shiba') || key.includes('dog') || key.includes('柴')) {
return (










);
}
// 九尾狐跟班
if (key.includes('fox') || key.includes('kitsune') || key.includes('狐')) {
return (











);
}
// 小海鷗 / 白雷鳥
if (key.includes('gull') || key.includes('bird') || key.includes('海鷗') || key.includes('鳥')) {
return (








);
}
// 白兔（預設）
return (













);
}
/**
• 
	4. 地方名產貼紙風 SVG（供「和風伴手禮圖鑑冊」與「各島名產店」共用）
*/
export function SouvenirPreviewSvg({
id,
name = '',
className = 'w-16 h-16',
}: {
id: string;
name?: string;
className?: string;
}) {
const key = ${id} ${name}.toLowerCase();
// 白川鄉合掌村雪景水晶球
if (key.includes('dome') || key.includes('snow') || key.includes('水晶球') || key.includes('合掌')) {
return (










);
}
// 立山室堂雪白雷鳥
if (key.includes('raicho') || key.includes('ptarmigan') || key.includes('雷鳥')) {
return (







);
}
// 宮島必勝大飯勺
if (key.includes('shamoj') || key.includes('飯勺') || key.includes('必勝')) {
return (





);
}
// 富良野哈密瓜霜淇淋
if (key.includes('melon') || key.includes('哈密瓜') || key.includes('霜淇淋')) {
return (






);
}
// 通用和風御守／伴手禮盒貼紙
return (





);
}
