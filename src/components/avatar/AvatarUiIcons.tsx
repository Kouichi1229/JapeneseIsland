import React from 'react';

/** 日系貼紙風共用描邊色：所有圖示共用同一組線寬與色票，縮到 56px 仍能維持辨識度。 */
const INK = '#4a3525';
const SKIN = '#ffe8d8';
const BLUSH = '#f7b3bd';

type IconProps = {
  className?: string;
};

function Svg({
  className = 'h-full w-full',
  viewBox = '0 0 100 100',
  children,
}: IconProps & { viewBox?: string; children: React.ReactNode }) {
  return (
    <svg viewBox={viewBox} className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {children}
    </svg>
  );
}

/** 素臉基底：左右小耳朵＋無五官臉型，12 款髮型縮圖共用同一張臉。 */
function HairFace() {
  return (
    <>
      <circle cx="24" cy="56" r="5.5" fill={SKIN} stroke={INK} strokeWidth="2.3" />
      <circle cx="76" cy="56" r="5.5" fill={SKIN} stroke={INK} strokeWidth="2.3" />
      <path
        d="M26 42 C25 65, 34 81, 50 81 C66 81, 75 65, 74 42 C74 26, 63 19, 50 19 C37 19, 26 26, 26 42 Z"
        fill={SKIN}
        stroke={INK}
        strokeWidth="2.4"
      />
    </>
  );
}

/**
 * 1. 12 款日系插畫簡筆風髮型 SVG（無五官純素臉＋蓬鬆髮束＋耳前微尖鬢角＋內部髮流線）
 * 後髮層先畫、素臉居中、前髮最後疊上，確保馬尾與丸子頭不會蓋住臉型。
 */
export function HairPreviewSvg({
  hairId,
  hairColor = '#362f32',
  className = 'h-full w-full',
}: IconProps & {
  hairId: string;
  hairColor?: string;
}) {
  const isVeryDark = ['#252124', '#1f1b1d', '#000000'].includes(hairColor.toLowerCase());
  const flow = isVeryDark ? 'rgba(255,255,255,.32)' : 'rgba(74,53,37,.5)';

  const back = (
    <>
      {hairId === 'ponytail' && (
        <g>
          <path
            d="M62 24 C78 20, 88 38, 82 58 C78 52, 74 54, 70 59 C68 46, 65 36, 58 30 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="58" y="22" width="8" height="6" rx="3" transform="rotate(28 58 22)" fill="#f43f5e" stroke={INK} strokeWidth="2" />
        </g>
      )}

      {hairId === 'ronin' && (
        <g>
          <path
            d="M58 18 C78 12, 92 32, 86 62 C81 54, 77 57, 73 64 C71 53, 68 56, 64 61 C64 44, 61 30, 54 24 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="55" y="16" width="9" height="6" rx="2" transform="rotate(25 55 16)" fill="#f8fafc" stroke={INK} strokeWidth="2" />
        </g>
      )}

      {hairId === 'buns' && (
        <g>
          <circle cx="24" cy="24" r="11" fill={hairColor} stroke={INK} strokeWidth="2.4" />
          <circle cx="76" cy="24" r="11" fill={hairColor} stroke={INK} strokeWidth="2.4" />
          <path d="M29 33 L35 28" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M71 33 L65 28" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'twintails' && (
        <g>
          <path
            d="M26 42 C14 48, 12 68, 18 82 C22 76, 25 78, 28 82 C29 68, 29 54, 31 46 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M74 42 C86 48, 88 68, 82 82 C78 76, 75 78, 72 82 C71 68, 71 54, 69 46 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="43" r="4" fill="#f472b6" stroke={INK} strokeWidth="1.8" />
          <circle cx="74" cy="43" r="4" fill="#f472b6" stroke={INK} strokeWidth="1.8" />
        </g>
      )}

      {hairId === 'braids' && (
        <g>
          <ellipse cx="24" cy="58" rx="4.5" ry="5.5" fill={hairColor} stroke={INK} strokeWidth="2.2" />
          <ellipse cx="23" cy="67" rx="4.5" ry="5.5" fill={hairColor} stroke={INK} strokeWidth="2.2" />
          <ellipse cx="24" cy="76" rx="4.5" ry="5.5" fill={hairColor} stroke={INK} strokeWidth="2.2" />
          <path d="M21 82 L27 82 L24 88 Z" fill="#ef4444" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="76" cy="58" rx="4.5" ry="5.5" fill={hairColor} stroke={INK} strokeWidth="2.2" />
          <ellipse cx="77" cy="67" rx="4.5" ry="5.5" fill={hairColor} stroke={INK} strokeWidth="2.2" />
          <ellipse cx="76" cy="76" rx="4.5" ry="5.5" fill={hairColor} stroke={INK} strokeWidth="2.2" />
          <path d="M73 82 L79 82 L76 88 Z" fill="#ef4444" stroke={INK} strokeWidth="1.8" />
        </g>
      )}

      {(hairId === 'bob' || hairId === 'hime') && (
        <path
          d="M23 44 C21 62, 23 76, 29 79 L71 79 C77 76, 79 62, 77 44 Z"
          fill={hairColor}
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}

      {hairId === 'samurai' && (
        <g>
          <path d="M44 18 C42 9, 58 9, 56 18 Z" fill={hairColor} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="44" y="16" width="12" height="3.5" rx="1.5" fill="#d97706" stroke={INK} strokeWidth="1.6" />
        </g>
      )}

      {hairId === 'fox_ears' && (
        <g>
          <path d="M26 32 L21 10 L40 24 Z" fill={hairColor} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M28 28 L25 16 L36 24 Z" fill="#fbcfe8" />
          <path d="M74 32 L79 10 L60 24 Z" fill={hairColor} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M72 28 L75 16 L64 24 Z" fill="#fbcfe8" />
        </g>
      )}
    </>
  );

  const front = (
    <>
      {hairId === 'short' && (
        <g>
          <path
            d="M24 52 C21 32, 32 16, 50 16 C68 16, 79 32, 76 52 L73 43 L68 48 L60 40 L51 49 L43 41 L34 48 L28 42 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M46 18 C42 26, 41 34, 43 41" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M54 18 C58 26, 60 33, 60 40" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'parted' && (
        <g>
          <path
            d="M24 53 C21 31, 33 15, 50 17 C67 15, 79 31, 76 53 L72 44 C68 53, 62 55, 58 48 C54 41, 52 33, 50 28 C48 33, 46 41, 42 48 C38 55, 32 53, 28 44 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M50 18 L50 28" stroke={flow} strokeWidth="2" strokeLinecap="round" />
          <path d="M39 22 C35 30, 34 39, 36 47" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M61 22 C65 30, 66 39, 64 47" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'spiky' && (
        <g>
          <path
            d="M24 51 L21 38 L27 35 L25 23 L36 22 L41 12 L50 18 L59 11 L64 21 L75 23 L73 35 L79 39 L76 51 L71 42 L63 48 L55 39 L49 48 L41 39 L33 47 L28 42 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M47 23 L43 37" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M55 23 L58 37" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'samurai' && (
        <g>
          <path
            d="M25 51 C23 30, 35 17, 50 17 C65 17, 77 30, 75 51 L72 41 C65 34, 58 32, 50 32 C42 32, 35 34, 28 41 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M38 21 L44 31" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M62 21 L56 31" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'ronin' && (
        <g>
          <path
            d="M24 56 C21 33, 33 16, 50 16 C67 16, 79 33, 76 56 L72 62 L70 44 L61 48 L52 39 L44 48 L34 43 L30 62 L28 56 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M48 18 C45 26, 44 33, 45 42" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'fox_ears' && (
        <g>
          <path
            d="M24 52 C22 33, 33 18, 50 18 C67 18, 78 33, 76 52 L71 43 L62 48 L52 40 L43 48 L34 43 L28 48 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M50 20 L50 38" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'bob' && (
        <g>
          <path
            d="M23 58 C21 32, 33 16, 50 16 C67 16, 79 32, 77 58 L71 62 L70 44 L30 44 L29 62 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M41 44 L41 37" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M50 44 L50 36" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M59 44 L59 37" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'hime' && (
        <g>
          <path
            d="M22 68 L22 44 C22 27, 34 16, 50 16 C66 16, 78 27, 78 44 L78 68 L72 68 L72 56 L68 56 L68 44 L32 44 L32 56 L28 56 L28 68 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="31" cy="27" r="4.5" fill="#fbbf24" stroke={INK} strokeWidth="1.8" />
          <path d="M24 22 L38 32" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'ponytail' && (
        <g>
          <path
            d="M24 52 C22 31, 33 16, 50 16 C67 16, 78 31, 76 52 L72 44 C68 51, 62 53, 57 46 L50 38 L43 46 C38 53, 32 51, 28 44 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M44 20 C40 28, 40 34, 43 41" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M56 20 C60 28, 61 34, 59 42" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'buns' && (
        <g>
          <path
            d="M24 52 C21 32, 32 16, 50 16 C68 16, 79 32, 76 52 L72 44 L64 49 L55 41 L46 49 L37 42 L29 48 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M50 20 L50 40" stroke={flow} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'twintails' && (
        <g>
          <path
            d="M24 53 C22 32, 32 16, 50 16 C68 16, 78 32, 76 53 L72 45 C67 52, 60 54, 55 47 L50 40 L45 47 C40 54, 33 52, 28 45 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M41 21 C37 29, 36 35, 38 42" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M59 21 C63 29, 64 35, 62 42" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {hairId === 'braids' && (
        <g>
          <path
            d="M24 54 C21 33, 32 16, 50 16 C68 16, 79 33, 76 54 L72 45 L64 50 L55 42 L46 50 L37 43 L29 49 Z"
            fill={hairColor}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M43 20 C39 27, 39 33, 42 40" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M57 20 C61 27, 61 33, 58 40" stroke={flow} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}
    </>
  );

  return (
    <Svg className={className}>
      {back}
      <HairFace />
      {front}
    </Svg>
  );
}

/**
 * 2. 頭飾貼紙風 SVG（含佩戴位置示意：橫綁額頭頭帶、斜戴狐狸面具、雪山護目鏡毛帽等）
 * 以 id＋name 關鍵字比對，商店與衣櫃共用同一份插畫。
 */
export function HeadwearPreviewSvg({ id, name = '', className = 'h-full w-full' }: IconProps & { id: string; name?: string }) {
  const key = `${id} ${name}`.toLowerCase();

  let art: React.ReactNode;

  if (key.includes('none') || key.includes('不戴')) {
    art = (
      <>
        <circle cx="50" cy="50" r="28" fill="none" stroke="#b9a98d" strokeWidth="2.4" strokeDasharray="5 5" />
        <path d="M31 31 L69 69" stroke="#b9a98d" strokeWidth="2.4" strokeLinecap="round" />
      </>
    );
  } else if (key.includes('fox') || key.includes('狐')) {
    // 斜戴右上方額角狐狸面具（不遮住雙眼）；伏見白狐面具用更亮的白底
    const maskFill = key.includes('fushimi') || key.includes('伏見') ? '#fffdf7' : '#f7f1e6';
    art = (
      <g transform="rotate(-12 60 32)">
        <path
          d="M36 26 L40 6 L52 17 L60 4 L68 17 L80 6 L84 26 C88 44 76 54 60 58 C44 54 32 44 36 26 Z"
          fill={maskFill}
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M40 24 L38 12 L47 18 Z" fill="#d94a3d" />
        <path d="M80 24 L82 12 L73 18 Z" fill="#d94a3d" />
        <circle cx="52" cy="33" r="3.2" fill="#2c2731" />
        <circle cx="68" cy="33" r="3.2" fill="#2c2731" />
        <path d="M56 44 Q60 48 64 44" stroke="#d94a3d" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M42 28 L32 25 M78 28 L88 25" stroke="#d94a3d" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M60 44 L60 50" stroke="#d94a3d" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  } else if (key.includes('kabuto') || key.includes('兜')) {
    // 武士兜：純白盔身（白鷺城）或金色盔身，搭配金色前立
    const shell = key.includes('shirasagi') || key.includes('白鷺') ? '#fbf8f1' : '#e8b64a';
    art = (
      <g>
        <path d="M20 48 C22 26 34 15 50 15 C66 15 78 26 80 48 Z" fill={shell} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M18 48 C24 56 36 60 50 60 C64 60 76 56 82 48 L78 55 C70 61 60 63 50 63 C40 63 30 61 22 55 Z" fill="#c99a24" stroke={INK} strokeWidth="2" />
        <path d="M50 14 C45 5 37 3 31 6 C38 8 42 12 44 19 Z" fill="#f6d35a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M50 14 C55 5 63 3 69 6 C62 8 58 12 56 19 Z" fill="#f6d35a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="50" cy="27" r="4" fill="#f8dd6d" stroke={INK} strokeWidth="1.8" />
      </g>
    );
  } else if (key.includes('crown') || key.includes('皇冠') || key.includes('冠')) {
    // 富士山御來光皇冠用藍白山峰造型，其餘皇冠用五峰金冠
    const fuji = key.includes('fuji') || key.includes('富士');
    const goraiko = key.includes('goraiko') || key.includes('御來光');
    art = fuji ? (
      <g>
        {goraiko && <circle cx="50" cy="26" r="10" fill="#ffe08a" opacity="0.75" />}
        <path d="M26 46 L34 20 L44 32 L50 17 L56 32 L66 20 L74 46 Z" fill="#4a7fb5" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M35 31 L43 24 L50 31 L57 24 L65 31" fill="none" stroke="#fbfdff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="23" y="44" width="54" height="11" rx="5.5" fill="#f6d05a" stroke={INK} strokeWidth="2" />
        <circle cx="50" cy="15" r="3.4" fill="#ffd75e" stroke={INK} strokeWidth="1.4" />
      </g>
    ) : (
      <g>
        <path d="M24 46 L28 18 L40 31 L50 13 L60 31 L72 18 L76 46 Z" fill="#f6d05a" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <rect x="23" y="44" width="54" height="11" rx="5.5" fill="#e0b23c" stroke={INK} strokeWidth="2" />
        <circle cx="38" cy="38" r="3" fill="#e0647d" />
        <circle cx="50" cy="31" r="3" fill="#7fb3e8" />
        <circle cx="62" cy="38" r="3" fill="#8fd18a" />
      </g>
    );
  } else if (key.includes('wreath') || key.includes('花環') || key.includes('花圈')) {
    art = (
      <g>
        <path d="M22 50 C22 26 34 15 50 15 C66 15 78 26 78 50" fill="none" stroke="#7f9b5c" strokeWidth="8" strokeLinecap="round" />
        {[26, 34, 42, 50, 58, 66, 74].map((x, index) => (
          <ellipse
            key={x}
            cx={x}
            cy={24 + (index % 2) * 7}
            rx="5"
            ry="3.4"
            fill={index % 2 ? '#b9a0e0' : '#a48ad6'}
            stroke="#8f76c4"
            strokeWidth="1.2"
          />
        ))}
        <circle cx="22" cy="50" r="4" fill="#8f76c4" />
        <circle cx="78" cy="50" r="4" fill="#8f76c4" />
      </g>
    );
  } else if (key.includes('antler') || key.includes('鹿角')) {
    art = (
      <g>
        <path
          d="M36 34 C28 26 26 16 30 8 C32 16 36 20 40 22 C36 16 36 8 40 2 C40 10 44 16 48 20"
          fill="none"
          stroke="#8a5f3c"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M64 34 C72 26 74 16 70 8 C68 16 64 20 60 22 C64 16 64 8 60 2 C60 10 56 16 52 20"
          fill="none"
          stroke="#8a5f3c"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx="34" cy="38" rx="9" ry="6.5" fill="#c99a6d" stroke={INK} strokeWidth="2.2" />
        <ellipse cx="66" cy="38" rx="9" ry="6.5" fill="#c99a6d" stroke={INK} strokeWidth="2.2" />
      </g>
    );
  } else if (key.includes('goggle') || key.includes('護目鏡') || key.includes('snow') || key.includes('雪山') || key.includes('毛帽')) {
    // 雪山探險＝護目鏡毛帽；銀色護目鏡＝未來感單獨護目鏡
    const withBeanie = key.includes('snow') || key.includes('雪山') || key.includes('毛帽');
    art = withBeanie ? (
      <g>
        <path d="M22 46 C22 24 34 14 50 14 C66 14 78 24 78 46 Z" fill="#eef4fb" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <rect x="19" y="41" width="62" height="12" rx="6" fill="#cfd9e6" stroke={INK} strokeWidth="2.2" />
        <circle cx="50" cy="14" r="5.5" fill="#f7fbff" stroke={INK} strokeWidth="2" />
        <circle cx="36" cy="57" r="9" fill="#cfe6f5" stroke="#7c8fa0" strokeWidth="2.6" />
        <circle cx="64" cy="57" r="9" fill="#cfe6f5" stroke="#7c8fa0" strokeWidth="2.6" />
        <path d="M45 57 H55" stroke="#7c8fa0" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    ) : (
      <g>
        <path d="M18 44 C26 34 74 34 82 44" fill="none" stroke="#9aa8b4" strokeWidth="4" strokeLinecap="round" />
        <circle cx="34" cy="50" r="14" fill="#d9ecf8" stroke="#9aa8b4" strokeWidth="3" />
        <circle cx="66" cy="50" r="14" fill="#d9ecf8" stroke="#9aa8b4" strokeWidth="3" />
        <circle cx="29" cy="45" r="4" fill="#ffffff" opacity="0.9" />
        <circle cx="61" cy="45" r="4" fill="#ffffff" opacity="0.9" />
        <path d="M48 50 H52" stroke="#9aa8b4" strokeWidth="3" strokeLinecap="round" />
        <path d="M80 44 L90 40 M20 44 L10 40" stroke="#c9d3da" strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  } else if (
    key.includes('tenugui') ||
    key.includes('手拭') ||
    key.includes('頭巾') ||
    key.includes('headband') ||
    key.includes('頭帶') ||
    key.includes('鉢巻')
  ) {
    // 橫綁額頭和風頭帶＋側邊布結；小江戶頭巾用藏青色布巾配白色紋樣
    const tenugui = key.includes('tenugui') || key.includes('手拭') || key.includes('頭巾');
    const band = tenugui ? '#3f6fa8' : '#c34a3e';
    art = (
      <g>
        <path d="M26 51 Q50 47 74 51 L74 59 Q50 55 26 59 Z" fill={band} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M74 55 L87 48 L84 56 L89 62 L74 58 Z" fill={band} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="74" cy="55" r="4.2" fill={band} stroke={INK} strokeWidth="2" />
        {tenugui && [36, 50, 64].map((x) => <path key={x} d={`M${x} 53 l1.6 4`} stroke="#f4f7fb" strokeWidth="1.6" strokeLinecap="round" />)}
        {!tenugui && <circle cx="50" cy="55" r="3" fill="#f8ecdf" stroke={INK} strokeWidth="1.4" />}
      </g>
    );
  } else if (key.includes('桶') || key.includes('bucket')) {
    // 溫泉小木桶頭飾＋熱氣
    art = (
      <g>
        <path d="M28 26 L72 26 L65 56 L35 56 Z" fill="#d8b183" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <rect x="25" y="21" width="50" height="9" rx="4.5" fill="#c39a68" stroke={INK} strokeWidth="2.2" />
        <path d="M31 40 L69 40" stroke="#a97f52" strokeWidth="3" />
        <path
          d="M40 17 C38 11 44 9 42 3 M53 15 C51 9 57 7 55 1 M66 17 C64 11 70 9 68 3"
          stroke="#cfd9e6"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
    );
  } else if (key.includes('straw') || key.includes('草帽') || key.includes('斗笠') || key.includes('bamboo') || key.includes('竹笠')) {
    art = (
      <g>
        <ellipse cx="50" cy="42" rx="42" ry="13" fill="#e5b267" stroke={INK} strokeWidth="2.6" />
        <path d="M30 42 C32 21 40 13 50 13 C60 13 68 21 70 42 Z" fill="#eec37f" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <rect x="30" y="36" width="40" height="7" rx="3.5" fill="#b5473c" stroke={INK} strokeWidth="1.8" />
      </g>
    );
  } else if (key.includes('eboshi') || key.includes('烏帽子')) {
    art = (
      <g>
        <path d="M33 46 C33 25 39 11 50 11 C61 11 67 25 67 46 Z" fill="#1d1c24" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M26 46 C34 52 66 52 74 46 L72 55 C64 59 36 59 28 55 Z" fill="#23222b" stroke={INK} strokeWidth="2" />
        <circle cx="50" cy="17" r="3" fill="#c9a54a" />
        <circle cx="42" cy="30" r="1.6" fill="#e2c74a" />
        <circle cx="58" cy="26" r="1.4" fill="#e2c74a" />
      </g>
    );
  } else if (key.includes('hood') || key.includes('面罩')) {
    art = (
      <g>
        <path
          d="M20 54 C20 28 34 16 50 16 C66 16 80 28 80 54 C80 60 78 64 76 68 H24 C22 64 20 60 20 54 Z"
          fill="#232733"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <rect x="24" y="48" width="52" height="14" rx="7" fill={SKIN} stroke={INK} strokeWidth="2" />
        <circle cx="40" cy="55" r="2.6" fill="#2c2731" />
        <circle cx="60" cy="55" r="2.6" fill="#2c2731" />
      </g>
    );
  } else if (key.includes('topknot') || key.includes('髮髻')) {
    art = (
      <g>
        <circle cx="50" cy="22" r="10" fill="#2b2730" stroke={INK} strokeWidth="2.4" />
        <rect x="42" y="30" width="16" height="6" rx="3" fill="#d9a04f" stroke={INK} strokeWidth="1.8" />
      </g>
    );
  } else if (key.includes('momiji') || key.includes('紅葉')) {
    art = (
      <g>
        <path
          d="M66 10 L72 18 L82 15 L78 25 L88 30 L78 34 L80 44 L70 38 L62 46 L60 34 L50 32 L58 25 L54 15 L64 19 Z"
          fill="#e2582f"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M64 34 L58 48" stroke="#8a5a3b" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    );
  } else if (key.includes('wagashi') || key.includes('練切') || key.includes('菓子')) {
    // 櫻花練切髮飾：三瓣和菓子＋葉片＋金箔點綴
    art = (
      <g>
        {[-60, 0, 60].map((angle) => (
          <ellipse key={angle} cx="64" cy="28" rx="9" ry="6" fill="#f7c3d2" stroke={INK} strokeWidth="1.8" transform={`rotate(${angle} 64 30)`} />
        ))}
        <path d="M52 40 Q46 48 50 56 Q58 52 60 44 Z" fill="#8aa86a" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="64" cy="30" r="4" fill="#f3dd8e" stroke={INK} strokeWidth="1.6" />
        <circle cx="76" cy="44" r="2.2" fill="#f4d16b" />
        <circle cx="82" cy="36" r="1.6" fill="#f4d16b" />
      </g>
    );
  } else {
    // 櫻花髮飾（sakura-pin 等通用款）
    art = (
      <g>
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="66" cy="30" rx="8" ry="5" fill="#f4a6bd" stroke={INK} strokeWidth="1.8" transform={`rotate(${angle} 66 30)`} />
        ))}
        <circle cx="66" cy="30" r="4" fill="#f6d76b" stroke={INK} strokeWidth="1.6" />
        <path d="M60 36 L50 48" stroke="#c9a24d" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="49" cy="50" r="3" fill="#f6d76b" stroke={INK} strokeWidth="1.4" />
      </g>
    );
  }

  return (
    <Svg className={className}>
      <g opacity="0.5">
        <circle cx="50" cy="62" r="24" fill={SKIN} stroke={INK} strokeWidth="2" />
      </g>
      {art}
    </Svg>
  );
}

/**
 * 3. 隨身小跟班貼紙風 SVG（圓潤粗描邊＋水汪汪大眼＋腮紅）
 */
export function CompanionPreviewSvg({ id, name = '', className = 'h-full w-full' }: IconProps & { id: string; name?: string }) {
  const key = `${id} ${name}`.toLowerCase();
  const face = (
    <>
      <circle cx="42" cy="46" r="3.6" fill="#3a2b22" />
      <circle cx="58" cy="46" r="3.6" fill="#3a2b22" />
      <circle cx="43.4" cy="44.4" r="1.3" fill="#fff" />
      <circle cx="59.4" cy="44.4" r="1.3" fill="#fff" />
      <circle cx="33" cy="54" r="4.4" fill={BLUSH} opacity="0.7" />
      <circle cx="67" cy="54" r="4.4" fill={BLUSH} opacity="0.7" />
    </>
  );

  let art: React.ReactNode;

  if (key.includes('none') || key.includes('無')) {
    art = (
      <>
        <circle cx="50" cy="50" r="28" fill="none" stroke="#b9a98d" strokeWidth="2.4" strokeDasharray="5 5" />
        <path d="M31 31 L69 69" stroke="#b9a98d" strokeWidth="2.4" strokeLinecap="round" />
      </>
    );
  } else if (key.includes('matcha') || key.includes('tea') || key.includes('抹茶')) {
    // 抹茶茶碗精靈
    art = (
      <g>
        <ellipse cx="50" cy="88" rx="30" ry="7" fill="#00000012" />
        <path d="M18 44 H82 L74 80 H26 Z" fill="#e8ddc4" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="50" cy="44" rx="32" ry="10" fill="#6f9e57" stroke={INK} strokeWidth="3" />
        <ellipse cx="50" cy="43" rx="24" ry="6.5" fill="#8fbf74" />
        {face}
        <path d="M47 56 Q50 59 53 56" stroke="#4b6b3b" strokeWidth="2.4" strokeLinecap="round" />
        <path
          d="M36 32 C33 24 40 22 37 14 M50 28 C47 20 54 18 51 10 M64 32 C61 24 68 22 65 14"
          stroke="#b9c9ae"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
    );
  } else if (key.includes('shiba') || key.includes('dog') || key.includes('柴')) {
    art = (
      <g>
        <ellipse cx="50" cy="88" rx="28" ry="7" fill="#00000012" />
        <ellipse cx="50" cy="72" rx="25" ry="17" fill="#d98d4e" stroke={INK} strokeWidth="3" />
        <circle cx="50" cy="46" r="21" fill="#df9858" stroke={INK} strokeWidth="3" />
        <path d="M31 32 L34 14 L46 24 Z" fill="#b96e42" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M69 32 L66 14 L54 24 Z" fill="#b96e42" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="50" cy="54" rx="11" ry="8" fill="#f7efdf" stroke={INK} strokeWidth="2" />
        {face}
        <ellipse cx="50" cy="50" rx="3.4" ry="2.6" fill="#3a2b22" />
        <path d="M46 58 Q50 62 54 58" stroke="#6b4226" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M74 64 C84 60 86 70 80 76" stroke="#e7b27a" strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  } else if (key.includes('fox') || key.includes('kitsune') || key.includes('狐')) {
    // 九尾狐跟班
    art = (
      <g>
        <ellipse cx="50" cy="88" rx="28" ry="7" fill="#00000012" />
        <path d="M74 62 C92 54 96 74 84 84 C76 90 66 86 64 78 C70 74 72 68 74 62 Z" fill="#fb923c" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M78 66 C86 62 88 72 82 78" stroke="#fff7ed" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="50" cy="72" rx="24" ry="17" fill="#fff7ed" stroke={INK} strokeWidth="3" />
        <circle cx="50" cy="46" r="21" fill="#ffedd5" stroke={INK} strokeWidth="3" />
        <path d="M31 32 L33 12 L46 24 Z" fill="#ea580c" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M69 32 L67 12 L54 24 Z" fill="#ea580c" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M34 29 L35 18 L43 25 Z" fill="#fbcfe8" />
        <path d="M66 29 L65 18 L57 25 Z" fill="#fbcfe8" />
        {face}
        <path d="M47 56 Q50 59 53 56" stroke="#c2410c" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    );
  } else if (key.includes('gull') || key.includes('bird') || key.includes('海鷗') || key.includes('鳥')) {
    // 小海鷗
    art = (
      <g>
        <ellipse cx="50" cy="88" rx="26" ry="6" fill="#00000012" />
        <ellipse cx="50" cy="66" rx="23" ry="18" fill="#f8f6ee" stroke={INK} strokeWidth="3" />
        <circle cx="50" cy="42" r="17" fill="#fdfcf7" stroke={INK} strokeWidth="3" />
        <path d="M28 62 C18 64 13 70 15 78 C24 76 31 72 35 66 Z" fill="#dfe7e5" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M72 62 C82 64 87 70 85 78 C76 76 69 72 65 66 Z" fill="#dfe7e5" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M62 38 L80 44 L62 49 Z" fill="#e6a14b" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        {face}
        <path d="M42 84 L38 92 M58 84 L62 92" stroke="#e6a14b" strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  } else {
    // 白兔（預設）
    art = (
      <g>
        <ellipse cx="50" cy="88" rx="27" ry="7" fill="#00000012" />
        <ellipse cx="50" cy="70" rx="24" ry="17" fill="#fffaf2" stroke={INK} strokeWidth="3" />
        <ellipse cx="40" cy="22" rx="7.5" ry="17" fill="#f8ecdf" stroke={INK} strokeWidth="3" transform="rotate(-10 40 22)" />
        <ellipse cx="60" cy="22" rx="7.5" ry="17" fill="#f8ecdf" stroke={INK} strokeWidth="3" transform="rotate(10 60 22)" />
        <ellipse cx="40" cy="24" rx="3" ry="9" fill="#f9c7d2" transform="rotate(-10 40 24)" />
        <ellipse cx="60" cy="24" rx="3" ry="9" fill="#f9c7d2" transform="rotate(10 60 24)" />
        <circle cx="50" cy="48" r="20" fill="#fffdf7" stroke={INK} strokeWidth="3" />
        {face}
        <path d="M47 56 Q50 59 53 56" stroke="#d9737f" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M50 52 L50 55" stroke="#c98a6a" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  return <Svg className={className}>{art}</Svg>;
}

/**
 * 4. 地方名產貼紙風 SVG（供「和風伴手禮圖鑑冊」與「各島名產店」共用）
 * 以 id＋name 關鍵字比對；水晶球與雷鳥另加雪景、羽毛層次提升插畫精緻度。
 */
export function SouvenirPreviewSvg({ id, name = '', className = 'h-full w-full' }: IconProps & { id: string; name?: string }) {
  const key = `${id} ${name}`.toLowerCase();
  let art: React.ReactNode;

  if (key.includes('shika') || key.includes('鹿')) {
    // 奈良鹿仙貝
    art = (
      <>
        <circle cx="60" cy="62" r="41" fill="#e6d3a8" stroke="#c9ae7c" strokeWidth="3" />
        <circle cx="60" cy="62" r="32" fill="#f0e2bd" opacity="0.7" />
        <path d="M46 74 Q46 52 58 50 Q68 50 70 60 L76 60 L82 54 L80 64 L74 68 L70 68 Q68 80 56 82 Q48 82 46 74 Z" fill="#8a5f3c" />
        <path d="M54 52 L48 34 M52 50 L44 42 M62 50 L68 32 M64 52 L72 42" stroke="#8a5f3c" strokeWidth="3" strokeLinecap="round" />
        <circle cx="63" cy="59" r="2.2" fill="#2b1e1a" />
        <path d="M72 62 Q78 63 80 60" stroke="#6b4529" strokeWidth="2" strokeLinecap="round" />
        <rect x="28" y="88" width="64" height="12" rx="3" fill="#f6efe0" stroke="#c9ae7c" strokeWidth="1.5" transform="rotate(-6 60 94)" />
      </>
    );
  } else if (key.includes('蟹') || key.includes('カツ') || key.includes('katsu') || key.includes('crab')) {
    // 越前蟹與醬汁豬排丼
    art = (
      <>
        <path d="M18 60 Q60 102 102 60 Q98 92 60 96 Q22 92 18 60 Z" fill="#c8323f" stroke="#9c2432" strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="60" cy="60" rx="42" ry="12" fill="#fbf6ec" stroke="#d9cbb2" strokeWidth="2" />
        <ellipse cx="60" cy="58" rx="34" ry="8" fill="#fffdf7" />
        <g transform="rotate(-8 44 52)">
          <rect x="30" y="44" width="26" height="15" rx="4" fill="#d99a3a" stroke="#a8702a" strokeWidth="2" />
          <path d="M34 48 h18 M34 53 h18" stroke="#b5762a" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <g transform="rotate(6 66 50)">
          <rect x="54" y="42" width="26" height="15" rx="4" fill="#e0a445" stroke="#a8702a" strokeWidth="2" />
          <path d="M58 46 h18 M58 51 h18" stroke="#b5762a" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <g transform="rotate(-4 74 60)">
          <rect x="62" y="54" width="24" height="13" rx="4" fill="#d99a3a" stroke="#a8702a" strokeWidth="2" />
        </g>
        <path d="M36 60 Q60 68 84 58" fill="none" stroke="#6b3a1f" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
        <path d="M96 40 C108 34 112 46 104 52 C100 55 94 53 94 48 C96 45 96 43 96 40 Z" fill="#e0533c" stroke="#a83224" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M92 34 C88 28 82 28 80 32 C86 32 88 36 90 40 Z" fill="#e0533c" stroke="#a83224" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M44 36 C40 28 46 26 43 18 M60 32 C56 24 62 22 59 14" stroke="#e8eef2" strokeWidth="3" strokeLinecap="round" />
        <path d="M22 76 Q30 82 38 78" stroke="#f8ecdf" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
      </>
    );
  } else if (key.includes('senbei') || key.includes('煎餅')) {
    // 稻荷狐狸煎餅
    art = (
      <>
        <circle cx="60" cy="64" r="40" fill="#e8b45a" stroke="#c98b36" strokeWidth="3" />
        <path d="M30 40 L42 18 L54 38 Z" fill="#e8b45a" stroke="#c98b36" strokeWidth="3" strokeLinejoin="round" />
        <path d="M90 40 L78 18 L66 38 Z" fill="#e8b45a" stroke="#c98b36" strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="48" cy="58" rx="5" ry="7" fill="#3a2b22" />
        <ellipse cx="72" cy="58" rx="5" ry="7" fill="#3a2b22" />
        <circle cx="46" cy="55" r="1.8" fill="#fff" />
        <circle cx="70" cy="55" r="1.8" fill="#fff" />
        <path d="M55 70 Q60 76 65 70" stroke="#3a2b22" strokeWidth="3" strokeLinecap="round" />
        <circle cx="60" cy="74" r="5" fill="#3a2b22" />
        <path d="M36 82 Q60 98 84 82 L80 98 Q60 108 40 98 Z" fill="#c8323f" />
        <rect x="34" y="88" width="52" height="6" rx="3" fill="#20262a" opacity="0.85" />
        <circle cx="24" cy="30" r="4" fill="#f3a8bd" />
        <circle cx="98" cy="86" r="5" fill="#f3a8bd" />
      </>
    );
  } else if (key.includes('shamoji') || key.includes('飯勺') || key.includes('しゃもじ')) {
    // 宮島必勝大飯勺
    art = (
      <>
        <g transform="rotate(-16 60 60)">
          <rect x="54" y="58" width="12" height="48" rx="6" fill="#c48a4f" stroke="#a8703c" strokeWidth="2" />
          <ellipse cx="60" cy="44" rx="28" ry="35" fill="#d9a869" stroke="#a8703c" strokeWidth="3" />
          <ellipse cx="60" cy="44" rx="20" ry="26" fill="#e8c38f" opacity="0.65" />
          <rect x="41" y="34" width="38" height="22" rx="4" fill="#c8323f" />
          <text x="60" y="50" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff8e8">必勝</text>
        </g>
        <circle cx="25" cy="88" r="8" fill="#f3a8bd" />
        <circle cx="35" cy="96" r="5" fill="#f7c6d3" />
        <path d="M92 20 Q102 26 98 38" stroke="#7fae63" strokeWidth="4" strokeLinecap="round" />
      </>
    );
  } else if (key.includes('tamatsubaki') || key.includes('椿')) {
    // 姬路玉椿和菓子
    art = (
      <>
        <ellipse cx="60" cy="94" rx="42" ry="11" fill="#e2d3b8" />
        <ellipse cx="60" cy="91" rx="34" ry="8" fill="#f0e6d2" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="60" cy="34" rx="13" ry="20" fill="#f7c9d6" stroke="#e39aae" strokeWidth="2" transform={`rotate(${angle} 60 58)`} />
        ))}
        <circle cx="60" cy="58" r="14" fill="#f6d76b" stroke="#e2a93a" strokeWidth="2" />
        <circle cx="60" cy="58" r="6" fill="#e2a93a" />
        <path d="M24 80 Q34 70 46 80 Q36 92 24 80 Z" fill="#6f9a5c" />
        <path d="M96 82 Q86 72 74 82 Q84 94 96 82 Z" fill="#7fae63" />
      </>
    );
  } else if (key.includes('melon') || key.includes('メロン') || key.includes('哈密瓜') || key.includes('霜淇淋')) {
    // 富良野哈密瓜霜淇淋
    art = (
      <>
        <path d="M46 62 L60 114 L74 62 Z" fill="#d9a869" stroke="#b07a3f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M40 64 Q42 30 60 22 Q78 30 80 64 Z" fill="#9ed36a" stroke="#6fae4a" strokeWidth="3" />
        <path d="M47 64 Q49 36 60 30 Q71 36 73 64" fill="none" stroke="#6fae4a" strokeWidth="4" />
        <path d="M88 28 A17 17 0 0 0 88 64 Z" fill="#c8e88a" stroke="#6fae4a" strokeWidth="2" />
        <path d="M88 36 A10 10 0 0 0 88 56 Z" fill="#f6a04a" />
        <path d="M90 20 Q100 10 110 14" stroke="#8f7bb5" strokeWidth="3" strokeLinecap="round" />
        <circle cx="110" cy="14" r="3.5" fill="#a48ad6" />
        <circle cx="104" cy="8" r="2.5" fill="#b9a0e0" />
        <circle cx="112" cy="24" r="2.5" fill="#b9a0e0" />
      </>
    );
  } else if (key.includes('imo') || key.includes('いも') || key.includes('紫薯')) {
    // 川越紫薯銅鑼燒
    art = (
      <>
        <ellipse cx="60" cy="70" rx="45" ry="26" fill="#e8b45a" stroke="#c98b36" strokeWidth="3" />
        <ellipse cx="60" cy="64" rx="39" ry="19" fill="#f2cd8a" />
        <path d="M22 70 Q60 96 98 70 Q60 110 22 70" fill="#9b5fb0" stroke="#7a3f8f" strokeWidth="2" />
        <path d="M34 74 Q60 92 86 74" fill="none" stroke="#c48ad8" strokeWidth="3" />
        <path d="M44 40 Q40 30 46 24 M60 38 Q56 26 62 20 M76 40 Q72 30 78 24" stroke="#d8c7a8" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <ellipse cx="44" cy="58" rx="8" ry="4" fill="#d99a3a" opacity="0.6" />
      </>
    );
  } else if (key.includes('dome') || key.includes('水晶球') || key.includes('スノードーム')) {
    // 白川鄉合掌村雪景水晶球（加厚雪景與金環底座）
    art = (
      <>
        <circle cx="60" cy="54" r="38" fill="#dff2fb" stroke="#9ec8dd" strokeWidth="4" />
        <path d="M24 76 Q40 46 60 46 Q80 46 96 76 Z" fill="#fbfdff" />
        <path d="M42 80 L52 56 L62 80 Z" fill="#b8a582" stroke="#8a744f" strokeWidth="2" />
        <rect x="50" y="70" width="12" height="12" fill="#7a5c42" />
        <rect x="53" y="72" width="5" height="6" fill="#ffd77a" />
        <path d="M68 80 L74 64 L80 80 Z" fill="#c9b48c" stroke="#8a744f" strokeWidth="2" />
        <path d="M30 84 Q60 96 90 84" fill="none" stroke="#eaf6fc" strokeWidth="3" />
        <circle cx="34" cy="36" r="2.6" fill="#fff" />
        <circle cx="84" cy="28" r="3.2" fill="#fff" />
        <circle cx="78" cy="46" r="2.2" fill="#fff" />
        <circle cx="44" cy="22" r="2.2" fill="#fff" />
        <circle cx="60" cy="34" r="1.8" fill="#fff" />
        <path d="M22 34 l2 4 l4 1 l-4 2 l-1 4 l-2-4 l-4-2 l4-1 z" fill="#fff8d8" />
        <rect x="22" y="92" width="76" height="16" rx="8" fill="#8a6246" stroke="#6b4a35" strokeWidth="2" />
        <rect x="36" y="97" width="48" height="6" rx="3" fill="#c9a24d" />
      </>
    );
  } else if (key.includes('hachitama') || key.includes('球体') || key.includes('展望')) {
    // 台場球體展望台模型
    art = (
      <>
        <rect x="22" y="90" width="76" height="12" rx="6" fill="#8a97a0" />
        <path d="M34 90 L34 34 M86 90 L86 34 M34 52 L86 52 M34 70 L86 70" stroke="#b7c2c7" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="52" r="25" fill="#d8e0e1" stroke="#9faeb4" strokeWidth="3" />
        <circle cx="51" cy="43" r="8" fill="#ffffff" opacity="0.75" />
        <path d="M42 68 Q60 80 78 68" stroke="#9faeb4" strokeWidth="2" />
        <circle cx="60" cy="86" r="4" fill="#ff5748" />
        <circle cx="60" cy="22" r="5" fill="#7dd3fc" />
        <circle cx="92" cy="26" r="3" fill="#f6d76b" />
      </>
    );
  } else if (key.includes('raicho') || key.includes('ライチョウ') || key.includes('雷鳥')) {
    // 立山室堂雪白雷鳥（羽毛層次＋雪地）
    art = (
      <>
        <ellipse cx="58" cy="96" rx="40" ry="8" fill="#eaf4fb" />
        <ellipse cx="56" cy="72" rx="31" ry="24" fill="#fbfdfe" stroke="#d5e3ea" strokeWidth="3" />
        <path d="M40 62 Q54 50 68 64 Q56 82 40 62 Z" fill="#e8f1f5" stroke="#c5d8e2" strokeWidth="2" />
        <path d="M46 70 Q56 64 66 72" fill="none" stroke="#d5e3ea" strokeWidth="2" strokeLinecap="round" />
        <path d="M44 82 Q56 76 68 82" fill="none" stroke="#d5e3ea" strokeWidth="2" strokeLinecap="round" />
        <circle cx="78" cy="46" r="17" fill="#ffffff" stroke="#d5e3ea" strokeWidth="3" />
        <path d="M92 48 L104 53 L92 56 Z" fill="#f0a13e" stroke="#c97f2a" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="82" cy="42" r="3" fill="#2b1e1a" />
        <circle cx="83" cy="41" r="1" fill="#fff" />
        <path d="M72 38 Q76 32 82 34" fill="none" stroke="#e8c04c" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M52 94 L48 108 M64 94 L68 108" stroke="#f0a13e" strokeWidth="4" strokeLinecap="round" />
        <circle cx="24" cy="28" r="2.6" fill="#c9e6f5" />
        <circle cx="98" cy="84" r="2.6" fill="#c9e6f5" />
        <circle cx="34" cy="102" r="2" fill="#c9e6f5" />
        <circle cx="96" cy="18" r="2" fill="#c9e6f5" />
      </>
    );
  } else if (key.includes('pudding') || key.includes('プリン') || key.includes('布丁') || key.includes('地獄')) {
    // 別府地獄蒸布丁與大分團子汁
    art = (
      <>
        <rect x="36" y="30" width="48" height="72" rx="8" fill="#9bbf6a" stroke="#6f9a4e" strokeWidth="3" />
        <rect x="42" y="38" width="36" height="8" rx="4" fill="#7fa85a" />
        <rect x="42" y="88" width="36" height="8" rx="4" fill="#7fa85a" />
        <rect x="47" y="54" width="26" height="38" rx="6" fill="#5a2f3a" stroke="#3f1f28" strokeWidth="2" />
        <ellipse cx="60" cy="56" rx="13" ry="5" fill="#7a4050" />
        <path d="M30 30 Q22 18 30 8 Q36 20 30 30 Z" fill="#6f9a4e" />
        <path d="M84 28 Q94 16 106 20 Q96 30 84 28 Z" fill="#7fae63" />
        <circle cx="34" cy="72" r="2.5" fill="#dff2fb" />
        <circle cx="90" cy="70" r="2" fill="#dff2fb" />
      </>
    );
  } else if (key.includes('tamago') || key.includes('たまご') || key.includes('玉子') || key.includes('黑蛋')) {
    // 大涌谷長壽黑玉子
    art = (
      <>
        <ellipse cx="60" cy="88" rx="44" ry="14" fill="#8a7f6c" stroke="#6f6558" strokeWidth="2" />
        <ellipse cx="42" cy="72" rx="18" ry="23" fill="#22252a" />
        <ellipse cx="74" cy="76" rx="16" ry="21" fill="#2c3036" />
        <ellipse cx="58" cy="58" rx="15" ry="18" fill="#33383e" />
        <ellipse cx="36" cy="64" rx="5" ry="7" fill="#5a5f66" opacity="0.7" />
        <ellipse cx="68" cy="68" rx="4" ry="6" fill="#5a5f66" opacity="0.6" />
        <ellipse cx="54" cy="50" rx="4" ry="5" fill="#5a5f66" opacity="0.6" />
        <path d="M46 34 Q42 24 48 18 M60 30 Q56 18 62 12 M76 34 Q72 24 78 18" stroke="#f4f9fc" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <circle cx="90" cy="84" r="3" fill="#e2c74a" />
        <circle cx="26" cy="86" r="2.5" fill="#e2c74a" />
      </>
    );
  } else if (key.includes('gyokuro') || key.includes('棒茶') || key.includes('金箔')) {
    // 加賀棒茶與金箔和菓子
    art = (
      <>
        <rect x="34" y="32" width="52" height="68" rx="9" fill="#6b4a32" stroke="#4a3121" strokeWidth="3" />
        <rect x="34" y="48" width="52" height="22" fill="#f4e6c8" />
        <text x="60" y="63" textAnchor="middle" fontSize="11" fontWeight="900" fill="#6b4a32">加賀棒茶</text>
        <rect x="40" y="20" width="40" height="14" rx="4" fill="#d9b45a" stroke="#a07f32" strokeWidth="2" />
        <path d="M34 84 Q60 96 86 84" stroke="#4a3121" strokeWidth="3" />
        <circle cx="94" cy="86" r="16" fill="#f7efdc" stroke="#d9b45a" strokeWidth="2" />
        <ellipse cx="94" cy="82" rx="11" ry="4" fill="#e8c26a" />
        <path d="M86 74 Q90 66 98 68" stroke="#d9b45a" strokeWidth="2" />
        <rect x="88" y="78" width="12" height="8" rx="2" fill="#f4d16b" stroke="#c9a24d" strokeWidth="1.5" />
        <path d="M22 44 Q30 34 40 40 Q30 50 22 44 Z" fill="#c9a85c" />
        <path d="M22 58 Q32 50 40 58 Q30 66 22 58 Z" fill="#b8933f" />
      </>
    );
  } else if (key.includes('fuji') || key.includes('富士') || key.includes('羊羹')) {
    // 富士山雙色羊羹
    art = (
      <>
        <rect x="26" y="44" width="66" height="56" rx="6" fill="#4a6a94" stroke="#35506f" strokeWidth="3" />
        <rect x="26" y="44" width="66" height="24" rx="6" fill="#f6fbff" stroke="#d7e8f2" strokeWidth="2" />
        <path d="M38 82 L54 54 L62 64 L68 56 L84 82 Z" fill="#eaf4fb" opacity="0.95" />
        <path d="M48 64 L54 54 L60 62 L66 56 L72 66" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        <path d="M26 68 L92 68" stroke="#35506f" strokeWidth="2" opacity="0.5" />
        <path d="M98 30 L98 96" stroke="#c9ced4" strokeWidth="4" strokeLinecap="round" />
        <path d="M98 30 L110 24 L110 38 Z" fill="#e6ebef" stroke="#aeb9c2" strokeWidth="2" />
        <circle cx="36" cy="30" r="3" fill="#f3a8bd" />
        <circle cx="88" cy="22" r="2" fill="#f3a8bd" />
      </>
    );
  } else {
    // 通用和風伴手禮盒貼紙
    art = (
      <>
        <rect x="26" y="44" width="68" height="54" rx="8" fill="#f2e8d5" stroke="#c9b48c" strokeWidth="3" />
        <rect x="52" y="44" width="16" height="54" fill="#c8323f" opacity="0.85" />
        <path d="M26 44 L94 98 M94 44 L26 98" stroke="#c9b48c" strokeWidth="2" opacity="0.5" />
        <path d="M60 44 L60 98" stroke="#f8ecdf" strokeWidth="3" />
        <path d="M46 44 Q60 22 74 44 Q60 54 46 44 Z" fill="#c8323f" />
        <circle cx="60" cy="40" r="4" fill="#f6d76b" stroke="#c9a24d" strokeWidth="1.6" />
        <circle cx="28" cy="26" r="3" fill="#f3a8bd" />
        <circle cx="94" cy="30" r="2.4" fill="#f3a8bd" />
      </>
    );
  }

  return (
    <Svg className={className} viewBox="0 0 120 120">
      {art}
    </Svg>
  );
}
