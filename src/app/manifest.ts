import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '太陽島ポカポカ｜陪你日語旅行成長',
    short_name: '太陽島ポカポカ',
    description:
      '打破檢定等級壁壘的 3D 日語學習群島！結合 N5～N1 語意光譜比較、日本縣市觀光打卡、和風歌牌道場與卡拉 OK，陪你輕鬆日語旅行成長。',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF8D4',
    theme_color: '#91818A',
    lang: 'zh-Hant',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-maskable-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
