/**
 * 原創聲明：本檔為「太陽島ポカポカ（JapeneseIsland）」原創作品的一部分，
 * 由站長 Kouichi 自行設計與撰寫，未經授權請勿轉載或再散布。
 * 建立日期：2026/12/13
 */
import './globals.css';
import type { Viewport } from 'next';
import { Inter, Noto_Sans_JP, Noto_Sans_TC, Noto_Serif_TC, Shippori_Mincho } from 'next/font/google';
import SiteNav from '../components/layout/SiteNav';
import SiteFooter from '../components/layout/SiteFooter';
import LandscapeGate from '../components/ui/LandscapeGate';
import ChunkLoadReloadGuard from '../components/layout/ChunkLoadReloadGuard';
import VocabRpgPortalEntry from '../components/vocabRpg/VocabRpgPortalEntry';
import { BgmProvider } from '../components/audio/BgmManager';
import { LocaleProvider, LocaleHead, LegacyUiTranslator } from '../i18n';

// 繁中正文：Noto Sans TC 只載入需要的字重與 unicode-range 子集，手機不會整包下載。
const notoSansTC = Noto_Sans_TC({
  subsets: ['latin'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-noto-tc',
});

// 繁中標題：Noto Serif TC 帶出紙張與印刷的說明質感。
const notoSerifTC = Noto_Serif_TC({
  subsets: ['latin'],
  weight: ['700', '900'],
  display: 'swap',
  variable: '--font-noto-serif-tc',
});

// 日文題目／例句：Noto Sans JP 與繁中字型分工，避免新字體缺字退回明朝體。
const notoSansJP = Noto_Sans_JP({
  subsets: ['latin'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-noto-jp',
});

// 英文版說明文字：Inter 變數字型，單一檔案涵蓋所有字重。
const inter = Inter({
  subsets: ['latin'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-inter',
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
  authors: [{ name: 'Kouichi', url: '/' }],
  creator: 'Kouichi',
  publisher: '太陽島ポカポカ',
  other: {
    copyright: '© 2026 太陽島ポカポカ（JapeneseIsland）. All rights reserved.',
    author: 'Kouichi',
  },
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
    <html lang="zh-Hant" data-theme="milk-tea" className={`font-tc ${notoSansTC.variable} ${notoSerifTC.variable} ${notoSansJP.variable} ${inter.variable} ${shipporiMincho.variable}`}>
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
