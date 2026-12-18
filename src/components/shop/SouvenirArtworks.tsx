'use client';

const SVG_PROPS = { viewBox: '0 0 120 120', role: 'img' as const, 'aria-hidden': true };

export default function SouvenirArtwork({ id }: { id: string }) {
  switch (id) {
    case 'souvenir:kitsune-senbei':
      return <svg {...SVG_PROPS}>
        <circle cx="60" cy="64" r="40" fill="#e8b45a" stroke="#c98b36" strokeWidth="3" />
        <path d="M30 40 L42 18 L54 38 Z" fill="#e8b45a" stroke="#c98b36" strokeWidth="3" strokeLinejoin="round" />
        <path d="M90 40 L78 18 L66 38 Z" fill="#e8b45a" stroke="#c98b36" strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="48" cy="58" rx="5" ry="7" fill="#3a2b22" />
        <ellipse cx="72" cy="58" rx="5" ry="7" fill="#3a2b22" />
        <circle cx="46" cy="55" r="1.8" fill="#fff" />
        <circle cx="70" cy="55" r="1.8" fill="#fff" />
        <path d="M55 70 Q60 76 65 70" stroke="#3a2b22" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="74" r="5" fill="#3a2b22" />
        <path d="M36 82 Q60 98 84 82 L80 98 Q60 108 40 98 Z" fill="#c8323f" />
        <rect x="34" y="88" width="52" height="6" rx="3" fill="#20262a" opacity="0.85" />
        <circle cx="24" cy="30" r="4" fill="#f3a8bd" />
        <circle cx="98" cy="86" r="5" fill="#f3a8bd" />
      </svg>;
    case 'souvenir:shamoji':
      return <svg {...SVG_PROPS}>
        <g transform="rotate(-16 60 60)">
          <rect x="54" y="58" width="12" height="48" rx="6" fill="#c48a4f" stroke="#a8703c" strokeWidth="2" />
          <ellipse cx="60" cy="44" rx="28" ry="35" fill="#d9a869" stroke="#a8703c" strokeWidth="3" />
          <ellipse cx="60" cy="44" rx="20" ry="26" fill="#e8c38f" opacity="0.65" />
          <rect x="41" y="34" width="38" height="22" rx="4" fill="#c8323f" />
          <text x="60" y="50" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff8e8">必勝</text>
        </g>
        <circle cx="25" cy="88" r="8" fill="#f3a8bd" />
        <circle cx="35" cy="96" r="5" fill="#f7c6d3" />
        <path d="M92 20 Q102 26 98 38" stroke="#7fae63" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>;
    case 'souvenir:tamatsubaki':
      return <svg {...SVG_PROPS}>
        <ellipse cx="60" cy="94" rx="42" ry="11" fill="#e2d3b8" />
        <ellipse cx="60" cy="91" rx="34" ry="8" fill="#f0e6d2" />
        {[0, 72, 144, 216, 288].map((angle) => <ellipse key={angle} cx="60" cy="34" rx="13" ry="20" fill="#f7c9d6" stroke="#e39aae" strokeWidth="2" transform={`rotate(${angle} 60 58)`} />)}
        <circle cx="60" cy="58" r="14" fill="#f6d76b" stroke="#e2a93a" strokeWidth="2" />
        <circle cx="60" cy="58" r="6" fill="#e2a93a" />
        <path d="M24 80 Q34 70 46 80 Q36 92 24 80 Z" fill="#6f9a5c" />
        <path d="M96 82 Q86 72 74 82 Q84 94 96 82 Z" fill="#7fae63" />
      </svg>;
    case 'souvenir:melon-soft':
      return <svg {...SVG_PROPS}>
        <path d="M46 62 L60 114 L74 62 Z" fill="#d9a869" stroke="#b07a3f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M40 64 Q42 30 60 22 Q78 30 80 64 Z" fill="#9ed36a" stroke="#6fae4a" strokeWidth="3" />
        <path d="M47 64 Q49 36 60 30 Q71 36 73 64" fill="none" stroke="#6fae4a" strokeWidth="4" />
        <path d="M88 28 A17 17 0 0 0 88 64 Z" fill="#c8e88a" stroke="#6fae4a" strokeWidth="2" />
        <path d="M88 36 A10 10 0 0 0 88 56 Z" fill="#f6a04a" />
        <path d="M90 20 Q100 10 110 14" stroke="#8f7bb5" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="110" cy="14" r="3.5" fill="#a48ad6" />
        <circle cx="104" cy="8" r="2.5" fill="#b9a0e0" />
        <circle cx="112" cy="24" r="2.5" fill="#b9a0e0" />
      </svg>;
    case 'souvenir:gold-matcha':
      return <svg {...SVG_PROPS}>
        <rect x="16" y="78" width="88" height="24" rx="7" fill="#d9c7a2" stroke="#b9a67e" strokeWidth="2" />
        <path d="M26 52 Q60 108 94 52 Z" fill="#4b7a4a" stroke="#2f5a33" strokeWidth="4" strokeLinejoin="round" />
        <ellipse cx="60" cy="52" rx="34" ry="9" fill="#7fae63" />
        <ellipse cx="60" cy="50" rx="26" ry="6" fill="#a8cf7a" />
        {[[50, 47], [62, 44], [72, 48], [56, 50], [66, 51]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l5 -3 l3 4 l-5 2 z`} fill="#f6d76b" stroke="#e0b23c" strokeWidth="1" />)}
        <g stroke="#c9a24d" strokeWidth="2" strokeLinecap="round">
          <path d="M58 40 L50 12" /><path d="M61 40 L58 9" /><path d="M64 40 L67 10" /><path d="M66 40 L76 14" />
        </g>
        <circle cx="60" cy="38" r="4" fill="#e0b23c" />
      </svg>;
    case 'souvenir:shika-senbei':
      return <svg {...SVG_PROPS}>
        <circle cx="60" cy="62" r="41" fill="#e6d3a8" stroke="#c9ae7c" strokeWidth="3" />
        <circle cx="60" cy="62" r="32" fill="#f0e2bd" opacity="0.7" />
        <path d="M46 74 Q46 52 58 50 Q68 50 70 60 L76 60 L82 54 L80 64 L74 68 L70 68 Q68 80 56 82 Q48 82 46 74 Z" fill="#8a5f3c" />
        <path d="M54 52 L48 34 M52 50 L44 42 M62 50 L68 32 M64 52 L72 42" stroke="#8a5f3c" strokeWidth="3" strokeLinecap="round" />
        <circle cx="63" cy="59" r="2.2" fill="#2b1e1a" />
        <path d="M72 62 Q78 63 80 60" stroke="#6b4529" strokeWidth="2" fill="none" strokeLinecap="round" />
        <rect x="28" y="88" width="64" height="12" rx="3" fill="#f6efe0" stroke="#c9ae7c" strokeWidth="1.5" transform="rotate(-6 60 94)" />
      </svg>;
    case 'souvenir:imo-koi':
      return <svg {...SVG_PROPS}>
        <ellipse cx="60" cy="70" rx="45" ry="26" fill="#e8b45a" stroke="#c98b36" strokeWidth="3" />
        <ellipse cx="60" cy="64" rx="39" ry="19" fill="#f2cd8a" />
        <path d="M22 70 Q60 96 98 70 Q60 110 22 70" fill="#9b5fb0" stroke="#7a3f8f" strokeWidth="2" />
        <path d="M34 74 Q60 92 86 74" fill="none" stroke="#c48ad8" strokeWidth="3" />
        <path d="M44 40 Q40 30 46 24 M60 38 Q56 26 62 20 M76 40 Q72 30 78 24" stroke="#d8c7a8" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
        <ellipse cx="44" cy="58" rx="8" ry="4" fill="#d99a3a" opacity="0.6" />
      </svg>;
    case 'souvenir:snow-dome':
      return <svg {...SVG_PROPS}>
        <circle cx="60" cy="56" r="38" fill="#dff2fb" stroke="#9ec8dd" strokeWidth="4" />
        <path d="M24 76 Q40 48 60 48 Q80 48 96 76 Z" fill="#fbfdff" />
        <path d="M44 78 L54 56 L64 78 Z" fill="#b8a582" stroke="#8a744f" strokeWidth="2" />
        <rect x="52" y="70" width="12" height="12" fill="#7a5c42" />
        <rect x="55" y="72" width="5" height="6" fill="#ffd77a" />
        <path d="M70 78 L76 64 L82 78 Z" fill="#c9b48c" stroke="#8a744f" strokeWidth="2" />
        <circle cx="34" cy="36" r="2.5" fill="#fff" />
        <circle cx="84" cy="30" r="3" fill="#fff" />
        <circle cx="76" cy="46" r="2" fill="#fff" />
        <circle cx="44" cy="24" r="2" fill="#fff" />
        <rect x="24" y="92" width="72" height="16" rx="8" fill="#8a6246" stroke="#6b4a35" strokeWidth="2" />
        <rect x="38" y="97" width="44" height="6" rx="3" fill="#c9a24d" />
      </svg>;
    case 'souvenir:hachitama-model':
      return <svg {...SVG_PROPS}>
        <rect x="22" y="90" width="76" height="12" rx="6" fill="#8a97a0" />
        <path d="M34 90 L34 34 M86 90 L86 34 M34 52 L86 52 M34 70 L86 70" stroke="#b7c2c7" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="52" r="25" fill="#d8e0e1" stroke="#9faeb4" strokeWidth="3" />
        <circle cx="51" cy="43" r="8" fill="#ffffff" opacity="0.75" />
        <path d="M42 68 Q60 80 78 68" stroke="#9faeb4" strokeWidth="2" fill="none" />
        <circle cx="60" cy="86" r="4" fill="#ff5748" />
        <circle cx="60" cy="22" r="5" fill="#7dd3fc" />
        <circle cx="92" cy="26" r="3" fill="#f6d76b" />
      </svg>;
    case 'souvenir:raicho':
      return <svg {...SVG_PROPS}>
        <ellipse cx="56" cy="72" rx="31" ry="24" fill="#fbfdfe" stroke="#d5e3ea" strokeWidth="3" />
        <circle cx="78" cy="48" r="17" fill="#ffffff" stroke="#d5e3ea" strokeWidth="3" />
        <path d="M92 50 L104 55 L92 58 Z" fill="#f0a13e" stroke="#c97f2a" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="82" cy="44" r="3" fill="#2b1e1a" />
        <circle cx="83" cy="43" r="1" fill="#fff" />
        <path d="M40 62 Q54 52 68 64 Q56 80 40 62 Z" fill="#e8f1f5" stroke="#c5d8e2" strokeWidth="2" />
        <path d="M52 94 L48 108 M64 94 L68 108" stroke="#f0a13e" strokeWidth="4" strokeLinecap="round" />
        <circle cx="24" cy="30" r="2.5" fill="#c9e6f5" />
        <circle cx="98" cy="82" r="2.5" fill="#c9e6f5" />
        <circle cx="34" cy="100" r="2" fill="#c9e6f5" />
      </svg>;
    case 'souvenir:take-yokan':
      return <svg {...SVG_PROPS}>
        <rect x="36" y="30" width="48" height="72" rx="8" fill="#9bbf6a" stroke="#6f9a4e" strokeWidth="3" />
        <rect x="42" y="38" width="36" height="8" rx="4" fill="#7fa85a" />
        <rect x="42" y="88" width="36" height="8" rx="4" fill="#7fa85a" />
        <rect x="47" y="54" width="26" height="38" rx="6" fill="#5a2f3a" stroke="#3f1f28" strokeWidth="2" />
        <ellipse cx="60" cy="56" rx="13" ry="5" fill="#7a4050" />
        <path d="M30 30 Q22 18 30 8 Q36 20 30 30 Z" fill="#6f9a4e" />
        <path d="M84 28 Q94 16 106 20 Q96 30 84 28 Z" fill="#7fae63" />
        <circle cx="34" cy="72" r="2.5" fill="#dff2fb" />
        <circle cx="90" cy="70" r="2" fill="#dff2fb" />
      </svg>;
    case 'souvenir:kuro-tamago':
      return <svg {...SVG_PROPS}>
        <ellipse cx="60" cy="88" rx="44" ry="14" fill="#8a7f6c" stroke="#6f6558" strokeWidth="2" />
        <ellipse cx="42" cy="72" rx="18" ry="23" fill="#22252a" />
        <ellipse cx="74" cy="76" rx="16" ry="21" fill="#2c3036" />
        <ellipse cx="58" cy="58" rx="15" ry="18" fill="#33383e" />
        <ellipse cx="36" cy="64" rx="5" ry="7" fill="#5a5f66" opacity="0.7" />
        <ellipse cx="68" cy="68" rx="4" ry="6" fill="#5a5f66" opacity="0.6" />
        <ellipse cx="54" cy="50" rx="4" ry="5" fill="#5a5f66" opacity="0.6" />
        <path d="M46 34 Q42 24 48 18 M60 30 Q56 18 62 12 M76 34 Q72 24 78 18" stroke="#f4f9fc" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
        <circle cx="90" cy="84" r="3" fill="#e2c74a" />
        <circle cx="26" cy="86" r="2.5" fill="#e2c74a" />
      </svg>;
    case 'souvenir:uji-gyokuro':
      return <svg {...SVG_PROPS}>
        <rect x="34" y="32" width="52" height="68" rx="9" fill="#6b4a32" stroke="#4a3121" strokeWidth="3" />
        <rect x="34" y="48" width="52" height="22" fill="#f4e6c8" />
        <text x="60" y="63" textAnchor="middle" fontSize="11" fontWeight="900" fill="#6b4a32">加賀棒茶</text>
        <rect x="40" y="20" width="40" height="14" rx="4" fill="#d9b45a" stroke="#a07f32" strokeWidth="2" />
        <path d="M34 84 Q60 96 86 84" stroke="#4a3121" strokeWidth="3" fill="none" />
        <circle cx="94" cy="86" r="16" fill="#f7efdc" stroke="#d9b45a" strokeWidth="2" />
        <ellipse cx="94" cy="82" rx="11" ry="4" fill="#e8c26a" />
        <path d="M86 74 Q90 66 98 68" stroke="#d9b45a" strokeWidth="2" fill="none" />
        <rect x="88" y="78" width="12" height="8" rx="2" fill="#f4d16b" stroke="#c9a24d" strokeWidth="1.5" />
        <path d="M22 44 Q30 34 40 40 Q30 50 22 44 Z" fill="#c9a85c" />
        <path d="M22 58 Q32 50 40 58 Q30 66 22 58 Z" fill="#b8933f" />
      </svg>;
    case 'souvenir:fuji-yokan':
      return <svg {...SVG_PROPS}>
        <rect x="26" y="44" width="66" height="56" rx="6" fill="#4a6a94" stroke="#35506f" strokeWidth="3" />
        <rect x="26" y="44" width="66" height="24" rx="6" fill="#f6fbff" stroke="#d7e8f2" strokeWidth="2" />
        <path d="M38 82 L54 54 L62 64 L68 56 L84 82 Z" fill="#eaf4fb" opacity="0.95" />
        <path d="M48 64 L54 54 L60 62 L66 56 L72 66" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        <path d="M26 68 L92 68" stroke="#35506f" strokeWidth="2" opacity="0.5" />
        <path d="M98 30 L98 96" stroke="#c9ced4" strokeWidth="4" strokeLinecap="round" />
        <path d="M98 30 L110 24 L110 38 Z" fill="#e6ebef" stroke="#aeb9c2" strokeWidth="2" />
        <circle cx="36" cy="30" r="3" fill="#f3a8bd" />
        <circle cx="88" cy="22" r="2" fill="#f3a8bd" />
      </svg>;
    default:
      return <svg {...SVG_PROPS}>
        <circle cx="60" cy="60" r="38" fill="#f2e8d5" stroke="#c9b48c" strokeWidth="3" />
        <path d="M40 62 Q60 82 80 62" stroke="#b9a67e" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>;
  }
}
