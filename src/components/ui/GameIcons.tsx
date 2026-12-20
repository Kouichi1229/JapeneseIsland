import type { CSSProperties, ReactNode } from 'react';

/**
 * 全站共用和風圖示：深色圓潤描邊＋粉彩填色，避免各裝置的原生 Emoji 長相不一。
 * 圖示以 em 為預設尺寸，可直接跟著文字大小縮放；需要固定尺寸時傳入 size。
 */
const INK = '#4a3525';
const GOLD = '#f5cf76';
const SAKURA = '#f7c6d2';
const MINT = '#c9e6cb';
const SKY = '#c9e6f5';
const APRICOT = '#f7d5b0';
const LACQUER = '#d96a5c';
const CREAM = '#fff8ec';

export type GameIconName =
  | 'flame' | 'coin' | 'torii' | 'bottle' | 'shirt' | 'bolt' | 'book' | 'bulb'
  | 'question' | 'camera' | 'sun' | 'sunset' | 'moon' | 'compass' | 'list' | 'bell'
  | 'check' | 'checkbox' | 'hiker' | 'shop' | 'shrine' | 'flower' | 'sprout' | 'leaf'
  | 'maple' | 'snow' | 'island' | 'castle' | 'bag' | 'chart' | 'gear' | 'close'
  | 'arrowRight' | 'arrowLeft' | 'arrowUp' | 'arrowDown' | 'chevronDown' | 'chevronLeft' | 'chevronRight'
  | 'music' | 'sound' | 'mute' | 'mic' | 'sparkle' | 'gift' | 'lock' | 'pin'
  | 'walk' | 'paw' | 'scissors' | 'face' | 'hat' | 'food' | 'scroll' | 'chest'
  | 'flag' | 'key' | 'star' | 'heart' | 'coffee' | 'mail' | 'phone' | 'rotate'
  | 'firework' | 'dango' | 'map' | 'eye' | 'crown' | 'sword' | 'clock' | 'save'
  | 'download' | 'upload' | 'warning' | 'copy' | 'folder' | 'globe' | 'pencil'
  | 'target' | 'gamepad' | 'footprints' | 'lantern' | 'ticket' | 'palette' | 'dice'
  | 'yukata' | 'cameraFlash' | 'bookmark' | 'graduation' | 'medal' | 'drop' | 'video' | 'play';

type GameIconProps = {
  name: GameIconName;
  className?: string;
  size?: number | string;
  label?: string;
  style?: CSSProperties;
};

function iconBody(name: GameIconName): ReactNode {
  switch (name) {
    case 'flame':
      return <>
        <path d="M12.2 3.2c.7 3-1.4 4.2-2.5 5.6-1 1.2-1.4 2.3-1.4 3.3 0 1.7 1.4 3.1 3.2 3.1 1.9 0 3.3-1.4 3.3-3.3 0-2.4-1.7-4.1-2.6-5.2" fill="#f6a85f" />
        <path d="M12 20.4c-3.7 0-6.3-2.5-6.3-5.8 0-2.6 1.5-4.9 3.4-6.7.2 1.4.8 2.4 1.7 3.1.4-2.4 1.6-4.4 3.3-5.9 1.9 2.6 3.9 5.4 3.9 9.1 0 3.5-2.4 6.2-6 6.2Z" fill="#f7b267" />
        <path d="M12 17.9c-1.4 0-2.5-1-2.5-2.4 0-1.2.8-2.2 1.7-3.1.6 1 1.2 1.6 1.8 2.1.5-.5.9-1.1 1.1-1.8.6.8 1 1.8 1 2.8 0 1.4-1.2 2.4-3.1 2.4Z" fill="#ffe2a8" />
      </>;
    case 'coin':
      return <>
        <circle cx="12" cy="12" r="8.4" fill={GOLD} />
        <circle cx="12" cy="12" r="6.2" fill="#ffe8a9" />
        <path d="M9.4 8.6h5.2M9.4 11.1h5.2M12 8.6v6.8M10.2 15.4h3.6" />
        <path d="M7.1 5.7c1.2-.9 2.7-1.4 4.2-1.5" stroke="#fff7dc" strokeWidth="1.2" />
      </>;
    case 'torii':
      return <>
        <path d="M4.2 6.2c2.4-1.1 5.1-1.6 7.8-1.6s5.4.5 7.8 1.6" fill={LACQUER} />
        <path d="M5.3 9.1h13.4M7.2 9.4v9.9M16.8 9.4v9.9M9.1 12.6h5.8" />
        <path d="M4.2 6.2c2.4-1.1 5.1-1.6 7.8-1.6s5.4.5 7.8 1.6" />
        <path d="M3.5 5.2h17" />
      </>;
    case 'bottle':
      return <>
        <path d="M10 4.6h4v2.1c0 .7.3 1.2.8 1.6.8.6 1.2 1.5 1.2 2.5v8.1c0 1.2-1 2.2-2.2 2.2h-3.6c-1.2 0-2.2-1-2.2-2.2v-8.1c0-1 .4-1.9 1.2-2.5.5-.4.8-.9.8-1.6V4.6Z" fill={SKY} />
        <path d="M9.5 4.1h5M8.6 9.6h6.8" />
        <path d="M10.1 12.1h3.8v3.6h-3.8z" fill={CREAM} />
        <path d="M11.1 13.1h1.8" />
      </>;
    case 'shirt':
    case 'yukata':
      return <>
        <path d="M8.2 5.2 5 6.8l-1.5 4 2.6 1.1v7.4h11.8v-7.4L20.5 10 19 6.8l-3.2-1.6-1.8 2h-4l-1.8-2Z" fill={SAKURA} />
        <path d="M10 5.2c.4 1.2 1.1 1.8 2 1.8s1.6-.6 2-1.8M12 7v12.3M8.6 11.6h6.8" />
        <path d="M6.1 10.8v2.4" />
      </>;
    case 'bolt':
      return <>
        <path d="M13.4 2.8 5.6 13h5.1l-1.1 8.2 8.8-11.1h-5.4l.4-7.3Z" fill="#f8d36b" />
        <path d="M13.4 2.8 5.6 13h5.1l-1.1 8.2 8.8-11.1h-5.4l.4-7.3Z" />
      </>;
    case 'book':
      return <>
        <path d="M4.2 5.1c2.6-1 5.3-1 7.8.4 2.5-1.4 5.2-1.4 7.8-.4v13.7c-2.6-1-5.3-1-7.8.4-2.5-1.4-5.2-1.4-7.8-.4V5.1Z" fill={CREAM} />
        <path d="M12 5.5v13.7M6.5 8.4c1.2-.2 2.4 0 3.5.5M6.5 11.3c1.2-.2 2.4 0 3.5.5M14 8.9c1.1-.5 2.3-.7 3.5-.5M14 11.8c1.1-.5 2.3-.7 3.5-.5" />
        <path d="M4.2 5.1c2.6-1 5.3-1 7.8.4 2.5-1.4 5.2-1.4 7.8-.4v13.7c-2.6-1-5.3-1-7.8.4-2.5-1.4-5.2-1.4-7.8-.4V5.1Z" />
      </>;
    case 'bulb':
      return <>
        <path d="M12 3.3c-3.5 0-6 2.5-6 5.8 0 2.1 1.1 3.6 2.3 4.9.7.8 1.1 1.5 1.2 2.5h5c.1-1 .5-1.7 1.2-2.5 1.2-1.3 2.3-2.8 2.3-4.9 0-3.3-2.5-5.8-6-5.8Z" fill="#f9dc7c" />
        <path d="M9.6 19.4h4.8M10.3 21.2h3.4M9.6 5.4c-.9.6-1.5 1.6-1.7 2.7" />
      </>;
    case 'question':
      return <>
        <circle cx="12" cy="12" r="8.4" fill={SKY} />
        <path d="M9.6 9.4c.2-1.4 1.2-2.2 2.6-2.2 1.5 0 2.5.9 2.5 2.2 0 1-.5 1.6-1.5 2.2-.8.5-1.2 1-1.2 1.9v.5" />
        <circle cx="12" cy="17.1" r=".9" fill={INK} stroke="none" />
      </>;
    case 'camera':
    case 'cameraFlash':
      return <>
        <path d="M4.1 8.6h3.1l1.3-2.1h7l1.3 2.1h3.1c.8 0 1.4.6 1.4 1.4v7.4c0 .8-.6 1.4-1.4 1.4H4.1c-.8 0-1.4-.6-1.4-1.4V10c0-.8.6-1.4 1.4-1.4Z" fill={MINT} />
        <circle cx="12" cy="13.8" r="3.2" fill={SKY} />
        <circle cx="12" cy="13.8" r="1.5" fill={CREAM} />
        <path d="M17.6 10.4h1.2" />
        {name === 'cameraFlash' && <path d="m17.8 3.4.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.3.7.3-1.5-1.1-1 1.5-.2.6-1.4Z" fill={GOLD} />}
      </>;
    case 'sun':
      return <>
        <circle cx="12" cy="12" r="4.2" fill="#f9dc7c" />
        <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" />
      </>;
    case 'sunset':
      return <>
        <path d="M4.1 16.8h15.8M6.3 16.8a5.7 5.7 0 0 1 11.4 0" fill={APRICOT} />
        <path d="M12 4.4v2M5.5 8.2 6.9 9.6M18.5 8.2 17.1 9.6M3.5 13.2h1.6M18.9 13.2h1.6" />
        <path d="M3.2 20h17.6" />
      </>;
    case 'moon':
      return <>
        <path d="M19.2 14.6A7.8 7.8 0 0 1 9.4 4.8a7.9 7.9 0 1 0 9.8 9.8Z" fill="#d9d4f2" />
        <path d="M16.4 4.2 17 5.6l1.5.2-1.1 1 .3 1.5-1.3-.7-1.3.7.3-1.5-1.1-1 1.5-.2.6-1.4Z" fill={GOLD} />
      </>;
    case 'compass':
      return <>
        <circle cx="12" cy="12" r="8.4" fill={CREAM} />
        <path d="m14.8 9.2-1.5 4.1-4.1 1.5 1.5-4.1 4.1-1.5Z" fill={LACQUER} />
        <circle cx="12" cy="12" r="1.1" fill={INK} stroke="none" />
      </>;
    case 'list':
      return <>
        <rect x="3.8" y="4.4" width="16.4" height="15.2" rx="3" fill={CREAM} />
        <path d="M7.2 8.4h.1M7.2 12h.1M7.2 15.6h.1M9.8 8.4h7M9.8 12h7M9.8 15.6h7" />
      </>;
    case 'bell':
      return <>
        <path d="M12 3.4c-3.2 0-5.2 2.4-5.2 5.4 0 2.8-.9 4.4-1.8 5.5h14c-.9-1.1-1.8-2.7-1.8-5.5 0-3-2-5.4-5.2-5.4Z" fill={GOLD} />
        <path d="M9.8 17.4c.3 1.3 1.1 2 2.2 2s1.9-.7 2.2-2M12 2.8v1" />
      </>;
    case 'check':
      return <>
        <circle cx="12" cy="12" r="8.5" fill={MINT} />
        <path d="m7.8 12.2 2.7 2.7 5.7-5.8" stroke="#2f7a52" strokeWidth="2" />
      </>;
    case 'checkbox':
      return <rect x="4.2" y="4.2" width="15.6" height="15.6" rx="3.4" fill={CREAM} />;
    case 'hiker':
      return <>
        <circle cx="13.3" cy="5.3" r="2.2" fill={APRICOT} />
        <path d="M10.5 9.4 8.2 12l1.4 2.1-1.6 4.3M12.1 9.2l2.3 2.2 2.2-.5M12.2 13.7l2.6 4.8M8 8.5l-1.9 3.2M18.3 4.6v14.9" />
        <path d="M6.1 12.1 4.4 10.4" />
      </>;
    case 'shop':
      return <>
        <path d="M4.3 9.2h15.4l-1 10.1c-.1.7-.7 1.2-1.4 1.2H6.7c-.7 0-1.3-.5-1.4-1.2l-1-10.1Z" fill={APRICOT} />
        <path d="M3.5 9.2 5 4.3h14l1.5 4.9M3.5 9.2c0 1.1.9 2 2 2s2-.9 2-2c0 1.1.9 2 2 2s2-.9 2-2c0 1.1.9 2 2 2s2-.9 2-2c0 1.1.9 2 2 2s2-.9 2-2M9.1 20.5v-5.3h5.8v5.3" />
      </>;
    case 'shrine':
      return <>
        <path d="M5.4 20.4V9.1h13.2v11.3M3.7 9.1h16.6M6.6 6.1h10.8l1.3 3H5.3l1.3-3Z" fill={SAKURA} />
        <path d="M9.4 13.1h5.2v7.3H9.4zM12 3.1v3M4 20.5h16" />
      </>;
    case 'flower':
      return <>
        <g fill={SAKURA}>
          <ellipse cx="12" cy="6.5" rx="2.5" ry="3.1" />
          <ellipse cx="17.2" cy="10.3" rx="2.5" ry="3.1" transform="rotate(72 17.2 10.3)" />
          <ellipse cx="15.2" cy="16.5" rx="2.5" ry="3.1" transform="rotate(144 15.2 16.5)" />
          <ellipse cx="8.8" cy="16.5" rx="2.5" ry="3.1" transform="rotate(216 8.8 16.5)" />
          <ellipse cx="6.8" cy="10.3" rx="2.5" ry="3.1" transform="rotate(288 6.8 10.3)" />
        </g>
        <circle cx="12" cy="11.9" r="2.1" fill={GOLD} />
      </>;
    case 'sprout':
      return <>
        <path d="M12 20.6v-7.3" />
        <path d="M11.8 13.6C8.2 13.8 5.5 11.4 5.3 7.5c3.7-.3 6.4 2 6.5 6.1Z" fill={MINT} />
        <path d="M12.2 11.7c.2-3.7 2.9-5.9 6.5-5.6-.2 3.8-2.9 6-6.5 5.6Z" fill="#a9d7b4" />
        <path d="M8.6 20.6h6.8" />
      </>;
    case 'leaf':
      return <>
        <path d="M5.1 18.9C5.4 11 9.2 5.5 19.1 4.2c.9 9.1-4.3 13.6-11.9 14.5" fill={MINT} />
        <path d="M5.1 18.9c2.9-3.9 6.3-6.8 10.4-8.7" />
      </>;
    case 'maple':
      return <>
        <path d="m12 3.2 1.5 3.4 2.8-1.4-.8 3.3 3.3-.2-2.2 2.6 2.7 1.6-3.2 1 .7 3.1-2.9-1.1L12 20.8l-1.9-5.3-2.9 1.1.7-3.1-3.2-1 2.7-1.6-2.2-2.6 3.3.2-.8-3.3 2.8 1.4L12 3.2Z" fill="#f3b17d" />
        <path d="M12 8.6v9.7" />
      </>;
    case 'snow':
      return <>
        <path d="M12 3.2v17.6M4.4 7.6l15.2 8.8M19.6 7.6 4.4 16.4M9.2 4.6 12 7.4l2.8-2.8M9.2 19.4 12 16.6l2.8 2.8M4.9 11.2l3.9.7-.7 3.9M19.1 12.8l-3.9-.7.7-3.9" stroke={SKY} strokeWidth="2.1" />
        <path d="M12 3.2v17.6M4.4 7.6l15.2 8.8M19.6 7.6 4.4 16.4" />
      </>;
    case 'island':
      return <>
        <path d="M3.1 18.6c2.1-1.1 4.5-1.6 8.9-1.6s6.8.5 8.9 1.6c-2.1 1.1-4.5 1.6-8.9 1.6s-6.8-.5-8.9-1.6Z" fill="#f5e0a8" />
        <path d="M7.2 18.1c.7-2.2 2.5-3.7 4.8-3.7s4.1 1.5 4.8 3.7" fill={MINT} />
        <path d="M12 14.7V8.2M12 10.1c-1.6 0-2.8-1-3-2.7 1.8-.3 3 .5 3 2.7ZM12 8.9c1.4 0 2.5-.9 2.7-2.5-1.6-.2-2.7.5-2.7 2.5Z" fill="#a9d7b4" />
      </>;
    case 'castle':
      return <>
        <path d="M4.5 20.5V10l2.7 1.7V7.5l2.4 1.6V5.4h4.8v3.7l2.4-1.6v4.2l2.7-1.7v10.5H4.5Z" fill={SKY} />
        <path d="M9.6 20.5v-4.2h4.8v4.2M3.5 20.5h17" />
      </>;
    case 'bag':
      return <>
        <path d="M5.2 8.2h13.6l-1.1 11c-.1.7-.7 1.2-1.4 1.2H7.7c-.7 0-1.3-.5-1.4-1.2l-1.1-11Z" fill={APRICOT} />
        <path d="M8.8 8.2V6.6a3.2 3.2 0 0 1 6.4 0v1.6" />
      </>;
    case 'chart':
      return <>
        <rect x="3.8" y="3.8" width="16.4" height="16.4" rx="3" fill={CREAM} />
        <path d="M7.4 16.4v-3.1M12 16.4V8.2M16.6 16.4v-5.4M6.6 19.2h10.8" />
      </>;
    case 'gear':
      return <>
        <path d="m10.2 3.8 3.6 0 .4 2.1c.5.2 1 .5 1.4.8l2-.8 1.8 3.1-1.5 1.5c.1.5.1 1 0 1.5l1.5 1.5-1.8 3.1-2-.8c-.4.3-.9.6-1.4.8l-.4 2.1h-3.6l-.4-2.1c-.5-.2-1-.5-1.4-.8l-2 .8-1.8-3.1 1.5-1.5c-.1-.5-.1-1 0-1.5L5.1 9 6.9 5.9l2 .8c.4-.3.9-.6 1.4-.8l-.1-2.1Z" fill={SKY} />
        <circle cx="12" cy="12" r="2.7" fill={CREAM} />
      </>;
    case 'close':
      return <path d="m6.2 6.2 11.6 11.6M17.8 6.2 6.2 17.8" strokeWidth="2" />;
    case 'arrowRight':
      return <path d="M4.2 12h15.1M13.4 6.1l6 5.9-6 5.9" />;
    case 'arrowLeft':
      return <path d="M19.8 12H4.7M10.6 6.1l-6 5.9 6 5.9" />;
    case 'arrowUp':
      return <path d="M12 19.8V4.7M6.1 10.6l5.9-6 5.9 6" />;
    case 'arrowDown':
      return <path d="M12 4.2v15.1M6.1 13.4l5.9 6 5.9-6" />;
    case 'chevronDown':
      return <path d="m5.8 9 6.2 6.2L18.2 9" />;
    case 'chevronLeft':
      return <path d="M15 5.8 8.8 12l6.2 6.2" />;
    case 'chevronRight':
      return <path d="m9 5.8 6.2 6.2L9 18.2" />;
    case 'music':
      return <>
        <path d="M9.4 17.1V5.9l9-2v11" />
        <ellipse cx="6.6" cy="17.7" rx="3" ry="2.4" fill={SAKURA} />
        <ellipse cx="15.6" cy="15.4" rx="3" ry="2.4" fill={SAKURA} />
      </>;
    case 'sound':
      return <>
        <path d="M4.1 9.4h3.2L12 5.7v12.6L7.3 14.6H4.1V9.4Z" fill={SKY} />
        <path d="M15.2 9.1c1.6 1.5 1.6 4.3 0 5.8M17.7 6.8c2.8 2.8 2.8 7.6 0 10.4" />
      </>;
    case 'mute':
      return <>
        <path d="M4.1 9.4h3.2L12 5.7v12.6L7.3 14.6H4.1V9.4Z" fill={SKY} />
        <path d="m15.4 9.6 4.4 4.8M19.8 9.6l-4.4 4.8" />
      </>;
    case 'mic':
      return <>
        <rect x="9" y="3.2" width="6" height="10.4" rx="3" fill={SAKURA} />
        <path d="M5.8 11.2a6.2 6.2 0 0 0 12.4 0M12 17.4v3.2M8.8 20.6h6.4" />
      </>;
    case 'sparkle':
      return <>
        <path d="m12 3.1 1.6 4.3 4.3 1.6-4.3 1.6L12 15l-1.6-4.4L6.1 9l4.3-1.6L12 3.1Z" fill={GOLD} />
        <path d="m6.2 14.3.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1ZM18.2 14.8l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6Z" fill={SAKURA} />
      </>;
    case 'gift':
      return <>
        <rect x="4" y="9.1" width="16" height="11.4" rx="2.2" fill={SAKURA} />
        <path d="M3.2 9.1h17.6M12 9.1v11.4M12 9.1c-1.7-3.1-4.8-4.4-5.6-2.5-.7 1.7 1.9 2.9 5.6 2.5ZM12 9.1c1.7-3.1 4.8-4.4 5.6-2.5.7 1.7-1.9 2.9-5.6 2.5Z" />
      </>;
    case 'lock':
      return <>
        <rect x="5.3" y="10.2" width="13.4" height="10.2" rx="2.6" fill={GOLD} />
        <path d="M8.4 10.2V7.8a3.6 3.6 0 0 1 7.2 0v2.4M12 14.1v2.5" />
      </>;
    case 'pin':
      return <>
        <path d="M12 21c4.1-4.4 6.2-7.7 6.2-10.4a6.2 6.2 0 1 0-12.4 0C5.8 13.3 7.9 16.6 12 21Z" fill={SAKURA} />
        <circle cx="12" cy="10.4" r="2.2" fill={CREAM} />
      </>;
    case 'walk':
    case 'footprints':
      return <>
        <circle cx="13.2" cy="5.1" r="2.1" fill={APRICOT} />
        <path d="M10.8 9.2 8.5 11.7l1.5 2.4-1.5 5.1M12.2 9.1l2.2 2.5 2.2-.4M12.6 14.2l2.5 5M7.8 8.5 6.1 11.5M18.1 4.9v14.8" />
      </>;
    case 'paw':
      return <>
        <ellipse cx="7.3" cy="9.4" rx="2.2" ry="2.8" fill={APRICOT} />
        <ellipse cx="12" cy="6.8" rx="2.2" ry="2.9" fill={APRICOT} />
        <ellipse cx="16.7" cy="9.4" rx="2.2" ry="2.8" fill={APRICOT} />
        <path d="M12 12.2c2.7 0 4.6 2 4.6 4 0 2.1-1.8 3.2-4.6 3.2s-4.6-1.1-4.6-3.2c0-2 1.9-4 4.6-4Z" fill={APRICOT} />
      </>;
    case 'scissors':
      return <>
        <circle cx="6.4" cy="17.4" r="2.2" fill={SKY} />
        <circle cx="17.6" cy="17.4" r="2.2" fill={SKY} />
        <path d="M8 15.8 18.2 4.2M16 15.8 5.8 4.2M12 10.2l2.1 2.3" />
      </>;
    case 'face':
      return <>
        <circle cx="12" cy="12" r="8.5" fill={APRICOT} />
        <circle cx="9.2" cy="10.2" r=".9" fill={INK} stroke="none" />
        <circle cx="14.8" cy="10.2" r=".9" fill={INK} stroke="none" />
        <path d="M8.8 14.1c.8 1.5 1.9 2.2 3.2 2.2s2.4-.7 3.2-2.2" />
      </>;
    case 'hat':
      return <>
        <path d="M6.1 15.1c.2-3.6 2.6-6.1 5.9-6.1s5.7 2.5 5.9 6.1H6.1Z" fill={SAKURA} />
        <path d="M3.8 15.4c2.5-1 5.2-1.5 8.2-1.5s5.7.5 8.2 1.5" />
        <path d="M9.1 10.1c1.2-1.9 3-2.8 5.8-2.8" />
      </>;
    case 'food':
    case 'dango':
      return <>
        <path d="M8.2 21.2 11.1 6.1M15.8 21.2 12.9 6.1" />
        <circle cx="10.4" cy="6.4" r="2.5" fill={SAKURA} />
        <circle cx="13.6" cy="6.4" r="2.5" fill={CREAM} />
        <circle cx="12" cy="10.1" r="2.5" fill={MINT} />
      </>;
    case 'scroll':
      return <>
        <path d="M6.1 4.4h12.8v15.2H6.1z" fill={CREAM} />
        <path d="M8.7 8.3h7.6M8.7 11.5h7.6M8.7 14.7h5" />
        <path d="M4.2 4.4h3.5v15.2H4.2c-.9 0-1.6-.7-1.6-1.6V6c0-.9.7-1.6 1.6-1.6ZM19.8 19.6h-3.5V4.4h3.5c.9 0 1.6.7 1.6 1.6v12c0 .9-.7 1.6-1.6 1.6Z" fill={APRICOT} />
      </>;
    case 'chest':
      return <>
        <path d="M3.8 10.1h16.4v9.5H3.8z" fill="#d9a15e" />
        <path d="M3.8 10.1c0-3.1 1.9-4.8 8.2-4.8s8.2 1.7 8.2 4.8" fill="#e6b979" />
        <path d="M3.8 13.4h16.4M11 10.1h2v5.2h-2z" fill={GOLD} />
      </>;
    case 'flag':
      return <>
        <path d="M6.1 21V3.7" />
        <path d="M6.5 4.3c3.3-1.3 6.6 1.3 10.4 0v7.9c-3.8 1.3-7.1-1.3-10.4 0V4.3Z" fill={SAKURA} />
      </>;
    case 'key':
      return <>
        <circle cx="8.2" cy="12" r="3.5" fill={GOLD} />
        <path d="M11.7 12h8.5M17.3 12v2.7M19.8 12v1.9" />
      </>;
    case 'star':
      return <path d="m12 3.2 2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.9-5.4 2.9 1-6-4.3-4.2 6-.9L12 3.2Z" fill={GOLD} />;
    case 'heart':
      return <path d="M12 20.2c-4.4-2.7-7.1-5.5-7.1-8.8 0-2.3 1.6-4 3.8-4 1.4 0 2.6.7 3.3 1.9.7-1.2 1.9-1.9 3.3-1.9 2.2 0 3.8 1.7 3.8 4 0 3.3-2.7 6.1-7.1 8.8Z" fill={SAKURA} />;
    case 'coffee':
      return <>
        <path d="M4.5 8.2h11.2v7.3c0 2.2-1.8 3.9-3.9 3.9H8.4c-2.2 0-3.9-1.7-3.9-3.9V8.2Z" fill={APRICOT} />
        <path d="M15.7 9.5h1.8a2.5 2.5 0 0 1 0 5h-1.8M7.2 4.8c-.6.7-.6 1.5 0 2.2M10.1 4.8c-.6.7-.6 1.5 0 2.2" />
      </>;
    case 'mail':
      return <>
        <rect x="3.8" y="6.1" width="16.4" height="11.8" rx="2.2" fill={SAKURA} />
        <path d="m4.8 7.2 7.2 5.4 7.2-5.4M4.8 16.8l4.9-5M19.2 16.8l-4.9-5" />
      </>;
    case 'phone':
      return <>
        <rect x="7.1" y="3.1" width="9.8" height="17.8" rx="2.4" fill={SKY} />
        <path d="M10.1 5.3h3.8M11.1 18.5h1.8" />
      </>;
    case 'rotate':
      return <>
        <path d="M19.2 12a7.2 7.2 0 1 1-2.1-5.1" />
        <path d="M19.7 3.8v4.1h-4.1" />
      </>;
    case 'firework':
      return <>
        <path d="M12 12 5.1 5.1M12 12l6.9-6.9M12 12v-8.4M12 12l-7.2 7.2M12 12l7.2 7.2M12 12H3.6M12 12h8.4" stroke={LACQUER} />
        <circle cx="12" cy="12" r="2.3" fill={GOLD} />
        <circle cx="5.1" cy="5.1" r="1.3" fill={SAKURA} stroke="none" />
        <circle cx="18.9" cy="5.1" r="1.3" fill={SKY} stroke="none" />
        <circle cx="5.1" cy="18.9" r="1.3" fill={MINT} stroke="none" />
        <circle cx="18.9" cy="18.9" r="1.3" fill={GOLD} stroke="none" />
      </>;
    case 'map':
      return <>
        <path d="m3.7 6.2 5.2-2.1 6.2 2.1 5.2-2.1v13.7l-5.2 2.1-6.2-2.1-5.2 2.1V6.2Z" fill={CREAM} />
        <path d="M8.9 4.1v13.7M15.1 6.2v13.7" />
      </>;
    case 'eye':
      return <>
        <path d="M2.9 12s3.4-6.1 9.1-6.1S21.1 12 21.1 12s-3.4 6.1-9.1 6.1S2.9 12 2.9 12Z" fill={CREAM} />
        <circle cx="12" cy="12" r="2.8" fill={SKY} />
        <circle cx="12" cy="12" r="1.2" fill={INK} stroke="none" />
      </>;
    case 'crown':
      return <path d="m3.8 8.2 3.5 3 4.7-6 4.7 6 3.5-3-1.7 10.6H5.5L3.8 8.2Z" fill={GOLD} />;
    case 'sword':
      return <>
        <path d="M19.7 4.3 9.3 14.7M7.3 12.7l4 4M4.1 19.9l3.2-3.2M5.1 15.1l3.8 3.8" />
        <path d="m14.9 4.3 4.8 4.8-2.5 2.5-4.8-4.8 2.5-2.5Z" fill={SKY} />
      </>;
    case 'clock':
      return <>
        <circle cx="12" cy="12" r="8.4" fill={CREAM} />
        <path d="M12 7.1V12l3.2 2" />
      </>;
    case 'save':
    case 'download':
      return <>
        <path d="M12 3.8v10.1M8.1 10.1l3.9 3.9 3.9-3.9M4.2 17.2v1.6c0 .8.6 1.4 1.4 1.4h12.8c.8 0 1.4-.6 1.4-1.4v-1.6" />
      </>;
    case 'upload':
      return <>
        <path d="M12 14.2V4.1M8.1 8l3.9-3.9L15.9 8M4.2 17.2v1.6c0 .8.6 1.4 1.4 1.4h12.8c.8 0 1.4-.6 1.4-1.4v-1.6" />
      </>;
    case 'warning':
      return <>
        <path d="M12 3.4 21 19.7H3L12 3.4Z" fill="#f7d5b0" />
        <path d="M12 9.1v4.6" />
        <circle cx="12" cy="16.7" r=".9" fill={INK} stroke="none" />
      </>;
    case 'copy':
      return <>
        <rect x="8.1" y="8.1" width="11.8" height="11.8" rx="2.2" fill={CREAM} />
        <path d="M15.9 8.1V5.9c0-.9-.7-1.6-1.6-1.6H5.9c-.9 0-1.6.7-1.6 1.6v8.4c0 .9.7 1.6 1.6 1.6h2.2" />
      </>;
    case 'folder':
      return <path d="M3.7 7.1c0-1 .8-1.8 1.8-1.8h4.1l1.9 2.3h7c1 0 1.8.8 1.8 1.8v7.8c0 1-.8 1.8-1.8 1.8H5.5c-1 0-1.8-.8-1.8-1.8V7.1Z" fill={APRICOT} />;
    case 'globe':
      return <>
        <circle cx="12" cy="12" r="8.5" fill={SKY} />
        <path d="M3.8 12h16.4M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5Z" />
      </>;
    case 'pencil':
      return <>
        <path d="m5.1 16.2-1 3.7 3.7-1L18.4 8.3l-2.7-2.7L5.1 16.2Z" fill={APRICOT} />
        <path d="m14.8 6.4 2.7 2.7M5.1 16.2l2.7 2.7" />
      </>;
    case 'target':
      return <>
        <circle cx="12" cy="12" r="8.4" fill={CREAM} />
        <circle cx="12" cy="12" r="5.4" fill={SAKURA} />
        <circle cx="12" cy="12" r="2.3" fill={LACQUER} />
      </>;
    case 'gamepad':
      return <>
        <path d="M7.1 8.1h9.8c2.5 0 4.2 2.1 3.7 4.5l-.9 4.1c-.4 1.9-2.8 2.4-4 1l-1.4-1.7H9.7l-1.4 1.7c-1.2 1.4-3.6.9-4-1l-.9-4.1C2.9 10.2 4.6 8.1 7.1 8.1Z" fill={SKY} />
        <path d="M7.1 11.3v3.2M5.5 12.9h3.2" />
        <circle cx="16.2" cy="11.7" r=".8" fill={INK} stroke="none" />
        <circle cx="18.1" cy="13.6" r=".8" fill={INK} stroke="none" />
      </>;
    case 'lantern':
      return <>
        <path d="M8.2 5.4h7.6v12.4H8.2z" fill={LACQUER} />
        <path d="M6.6 5.4h10.8M7.4 17.8h9.2M12 2.8v2.6M10.1 8.2h3.8M10.1 15h3.8" />
        <path d="M8.9 8.2h6.2v6.8H8.9z" fill="#ffe2a8" />
      </>;
    case 'ticket':
      return <>
        <path d="M3.8 8.1h16.4v3.1a2.3 2.3 0 0 0 0 4.5v3.1H3.8v-3.1a2.3 2.3 0 0 0 0-4.5V8.1Z" fill={SAKURA} />
        <path d="M12 8.1v2.2M12 13.7v2.2" />
      </>;
    case 'palette':
      return <>
        <path d="M12 3.6c-4.7 0-8.5 3.5-8.5 7.9 0 4.3 3.3 6.7 6.4 6.7 1.3 0 1.8-.7 1.8-1.5 0-1.1-1-1.6-1-2.7 0-1 .8-1.8 1.8-1.8h2.3c3.1 0 5.7-2.3 5.7-5.2 0-2.4-3.3-3.4-8.5-3.4Z" fill={CREAM} />
        <circle cx="8" cy="9" r="1.2" fill={SAKURA} stroke="none" />
        <circle cx="12.1" cy="7" r="1.2" fill={SKY} stroke="none" />
        <circle cx="16.1" cy="9" r="1.2" fill={MINT} stroke="none" />
      </>;
    case 'dice':
      return <>
        <rect x="4.2" y="4.2" width="15.6" height="15.6" rx="3.2" fill={CREAM} />
        <circle cx="8.8" cy="8.8" r="1.1" fill={INK} stroke="none" />
        <circle cx="15.2" cy="8.8" r="1.1" fill={INK} stroke="none" />
        <circle cx="12" cy="12" r="1.1" fill={INK} stroke="none" />
        <circle cx="8.8" cy="15.2" r="1.1" fill={INK} stroke="none" />
        <circle cx="15.2" cy="15.2" r="1.1" fill={INK} stroke="none" />
      </>;
    case 'bookmark':
      return <path d="M6.2 3.8h11.6v16.8L12 16.9l-5.8 3.7V3.8Z" fill={SAKURA} />;
    case 'graduation':
      return <>
        <path d="m2.9 9.1 9.1-4.6 9.1 4.6-9.1 4.6-9.1-4.6Z" fill={SKY} />
        <path d="M6.2 11.2v4.2c2.1 2.1 9.5 2.1 11.6 0v-4.2M21.1 9.1v5.3" />
      </>;
    case 'medal':
      return <>
        <path d="m8.1 3.8 3.9 6M15.9 3.8l-3.9 6" />
        <circle cx="12" cy="15" r="5" fill={GOLD} />
        <path d="m12 12.2.9 1.9 2.1.3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.4 2.1-.3.9-1.9Z" fill={CREAM} />
      </>;
    case 'drop':
      return <path d="M12 3.1c3.1 4.1 5.4 7.1 5.4 9.8a5.4 5.4 0 0 1-10.8 0c0-2.7 2.3-5.7 5.4-9.8Z" fill={SKY} />;
    case 'video':
      return <>
        <rect x="3.2" y="6.2" width="12.4" height="11.6" rx="2.4" fill={SKY} />
        <path d="m15.6 10.4 4.2-2.3c.5-.3 1.1.1 1.1.7v6.4c0 .6-.6 1-1.1.7l-4.2-2.3" fill={APRICOT} />
        <path d="M3.2 9.6h12.4M3.2 14.4h12.4" stroke="#fff8ec" strokeWidth="1.2" />
      </>;
    case 'play':
      return <>
        <circle cx="12" cy="12" r="8.4" fill={SAKURA} />
        <path d="m10 8.2 6 3.8-6 3.8V8.2Z" fill={CREAM} />
      </>;
    default:
      return <circle cx="12" cy="12" r="8" fill={CREAM} />;
  }
}

export function GameIcon({ name, className = '', size, label, style }: GameIconProps) {
  const dimension = size ?? '1.15em';
  return <svg
    viewBox="0 0 24 24"
    className={`game-icon ${className}`.trim()}
    width={dimension}
    height={dimension}
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    focusable="false"
    style={{ display: 'inline-block', verticalAlign: '-0.16em', flex: 'none', ...style }}
    fill="none"
    stroke={INK}
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {label ? <title>{label}</title> : null}
    {iconBody(name)}
  </svg>;
}

/** 舊資料仍以 Emoji 當圖示欄位時，透過這張對照表轉成統一 SVG。 */
export const EMOJI_ICON_MAP: Record<string, GameIconName> = {
  '🔥': 'flame', '🪙': 'coin', '💰': 'coin', '⛩': 'torii', '⛩️': 'torii', '🧴': 'bottle',
  '🍶': 'bottle', '👕': 'shirt', '👘': 'yukata', '👗': 'yukata', '⚡': 'bolt', '📖': 'book',
  '📕': 'book', '📚': 'book', '📓': 'book', '📜': 'scroll', '💡': 'bulb', '❓': 'question',
  '❔': 'question', '📸': 'camera', '🎥': 'camera', '☀️': 'sun', '☀': 'sun', '🌅': 'sunset',
  '🌙': 'moon', '🧭': 'compass', '📋': 'list', '🔔': 'bell', '✅': 'check', '✓': 'check',
  '⬜': 'checkbox', '⬜️': 'checkbox', '🚶': 'hiker', '🏪': 'shop', '🏯': 'castle', '🌸': 'flower',
  '🌱': 'sprout', '🌿': 'leaf', '🍁': 'maple', '❄️': 'snow', '❄': 'snow', '🏝': 'island',
  '🏝️': 'island', '🛍': 'bag', '🛍️': 'bag', '📊': 'chart', '⚙️': 'gear', '⚙': 'gear',
  '✕': 'close', '×': 'close', '➡️': 'arrowRight', '➡': 'arrowRight', '➜': 'arrowRight', '←': 'arrowLeft',
  '⬅️': 'arrowLeft', '⬆️': 'arrowUp', '⬇️': 'arrowDown', '⬇': 'arrowDown', '🔽': 'chevronDown', '🎵': 'music',
  '🎶': 'music', '🔊': 'sound', '🔇': 'mute', '🎤': 'mic', '✨': 'sparkle', '🎁': 'gift',
  '🔒': 'lock', '📍': 'pin', '🐾': 'paw', '✂️': 'scissors', '💇': 'scissors', '💇‍♂️': 'scissors',
  '😊': 'face', '🙂': 'face', '😺': 'face', '😄': 'face', '😎': 'face', '👒': 'hat',
  '🍡': 'dango', '🍎': 'food', '🍵': 'coffee', '🍜': 'food', '🎒': 'bag', '🧺': 'bag',
  '🏆': 'medal', '🏅': 'medal', '🎯': 'target', '🎮': 'gamepad', '🎴': 'ticket', '🎌': 'flag',
  '🔑': 'key', '⭐': 'star', '💛': 'heart', '🤍': 'heart', '☕': 'coffee', '💌': 'mail',
  '📱': 'phone', '🔄': 'rotate', '🎆': 'firework', '🗺️': 'map', '🗺': 'map', '👁️': 'eye',
  '👁': 'eye', '👑': 'crown', '⚔️': 'sword', '🗡️': 'sword', '🗡': 'sword', '🕒': 'clock',
  '⏰': 'clock', '⏱': 'clock', '💾': 'save', '📥': 'download', '⚠️': 'warning', '⚠': 'warning',
  '📝': 'pencil', '✍️': 'pencil', '✍': 'pencil', '🗂️': 'folder', '🗂': 'folder', '🌏': 'globe',
  '🎲': 'dice', '📑': 'bookmark', '🖋️': 'pencil', '🖋': 'pencil', '🎨': 'palette', '🧿': 'star',
  '🪧': 'flag', '🦊': 'paw', '🐕': 'paw', '🐈': 'paw', '🐇': 'paw', '🕊': 'heart',
  '💧': 'drop', '🎋': 'sprout', '🌾': 'sprout', '🪶': 'leaf', '🪐': 'globe', '♨️': 'drop',
  '👋': 'face', '🙏': 'heart', '🙇': 'hiker', '👏': 'sparkle', '🙌': 'sparkle', '🎙': 'mic',
  '🎧': 'music', '🥁': 'music', '🎹': 'music', '🪩': 'sparkle', '⏸': 'clock', '⏹': 'close',
  '⏩': 'arrowRight', '⏪': 'arrowLeft', '⏭': 'chevronRight', '🔁': 'rotate', '↺': 'rotate', '↻': 'rotate',
  '🔤': 'book', '🧠': 'bulb', '🧪': 'bottle', '🧘': 'hiker', '💥': 'sparkle', '🗣': 'face',
  '🗣️': 'face', '👆': 'arrowUp', '⌨️': 'list', '⌨': 'list', '🖱️': 'target', '🖱': 'target',
  '📲': 'phone', '➕': 'arrowRight', '➖': 'close', '➖️': 'close', '🔴': 'target', '🖌': 'pencil',
  '🖌️': 'pencil', '🧽': 'drop', '🧵': 'leaf', '🧍': 'hiker', '🏛': 'shrine', '🗾': 'map',
  '🧳': 'bag', '🍱': 'food', '🎎': 'flower', '🍘': 'food', '🍠': 'food', '🍦': 'food',
  '🍪': 'food', '🍮': 'food', '🎏': 'flag', '🎩': 'hat', '🐦': 'heart', '💐': 'flower',
  '🔭': 'eye', '🔮': 'star', '🗻': 'island', '🥄': 'food', '🥚': 'food', '🥽': 'eye',
  '🦀': 'paw', '🦌': 'paw', '🦖': 'paw', '🧢': 'hat', '🧥': 'shirt', '🪖': 'hat',
  '🪣': 'bottle', '💇‍♀️': 'scissors', '🎀': 'gift', '🦔': 'paw', '🔵': 'drop', '🟠': 'sun',
  '🟤': 'coffee', '🥷': 'hiker', '🕵': 'eye', '🐯': 'paw', '🐱': 'paw', '🍞': 'food',
  '🐙': 'paw', '🎭': 'face', '🃏': 'ticket', '🧩': 'gamepad', '🪜': 'list', '☰': 'list',
  '🎚': 'chart', '🎙️': 'mic',
};

export function EmojiIcon({ emoji, className, size, label }: { emoji: string; className?: string; size?: number | string; label?: string }) {
  const name = EMOJI_ICON_MAP[emoji.trim()] ?? EMOJI_ICON_MAP[emoji] ?? 'sparkle';
  return <GameIcon name={name} className={className} size={size} label={label} />;
}
