import './globals.css';
import type { Viewport } from 'next';
import { Noto_Sans_TC, Shippori_Mincho } from 'next/font/google';
import SiteNav from '../components/layout/SiteNav';
import SiteFooter from '../components/layout/SiteFooter';
import LandscapeGate from '../components/ui/LandscapeGate';
import ChunkLoadReloadGuard from '../components/layout/ChunkLoadReloadGuard';
import VocabRpgPortalEntry from '../components/vocabRpg/VocabRpgPortalEntry';
import { BgmProvider } from '../components/audio/BgmManager';
import { LocaleProvider, LocaleHead, LegacyUiTranslator } from '../i18n';

// 日系圓體缺少「啟」等繁中特有字；以 Noto Sans TC 作為完整繁中備援。
const notoSansTC = Noto_Sans_TC({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  display: 'swap',
  variable: '--font-noto-tc',
});

// 御朱印的直書墨字需要日文明朝體：自帶 Shippori Mincho，Android／Linux 也不會掉字。
const shipporiMincho = Shippori_Mincho({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-goshuin',
});

// 明確宣告手機視口：滿寬、鎖定縮放，並讓 iOS 瀏海／Home 橫條以 safe-area 讓位。
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#FAF8D4',
};

export const metadata = {
  title: {
    default: '太陽島ポカポカ｜陪你日語旅行成長',
    template: '%s｜太陽島ポカポカ',
  },
  description:
    '打破檢定等級壁壘的 3D 日語學習群島！結合 N5～N1 語意光譜比較、日本縣市觀光打卡、和風歌牌道場與卡拉 OK，陪你輕鬆日語旅行成長。',
  alternates: {
    canonical: '/',
    languages: {
      'zh-Hant': '/',
      en: '/?lang=en',
      'x-default': '/',
    },
  },
  openGraph: {
    locale: 'zh_TW',
    alternateLocale: ['en_US'],
    title: '太陽島ポカポカ｜陪你日語旅行成長',
    description:
      '打破檢定等級壁壘的 3D 日語學習群島！結合 N5～N1 語意光譜比較、日本縣市觀光打卡、和風歌牌道場與卡拉 OK，陪你輕鬆日語旅行成長。',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" data-theme="milk-tea" className={`font-tc ${notoSansTC.variable} ${shipporiMincho.variable}`}>
      <body>
        {/* 新版部署後舊 JS chunk 失效時自動重整一次，避免玩家卡在白畫面。 */}
        <ChunkLoadReloadGuard />
        <LocaleProvider>
          <LocaleHead />
          <LegacyUiTranslator />
          <BgmProvider>
            <LandscapeGate />
            <SiteNav />
            {/* 站長專屬預覽鎖：未解鎖時此元件回傳 null，全站看不到單字冒險島。 */}
            <VocabRpgPortalEntry />
            {children}
            <SiteFooter />
          </BgmProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
