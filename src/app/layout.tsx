import './globals.css';
import Link from 'next/link';
import Image from 'next/image';
import { Noto_Sans_TC, Shippori_Mincho } from 'next/font/google';
import ThemeSwitcher from '../components/layout/ThemeSwitcher';
import SupportNav from '../components/layout/SupportNav';
import LandscapeGate from '../components/ui/LandscapeGate';
import { GameIcon } from '../components/ui/GameIcons';
import { BgmProvider } from '../components/audio/BgmManager';
import brandIcon from './icon.png';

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

export const metadata = {
  title: {
    default: '太陽島ポカポカ｜陪你日語旅行成長',
    template: '%s｜太陽島ポカポカ',
  },
  description:
    '打破檢定等級壁壘的 3D 日語學習群島！結合 N5～N1 語意光譜比較、日本縣市觀光打卡、和風歌牌道場與卡拉 OK，陪你輕鬆日語旅行成長。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" data-theme="milk-tea" className={`font-tc ${notoSansTC.variable} ${shipporiMincho.variable}`}>
      <body>
        <BgmProvider>
        <LandscapeGate />
        <nav className="site-nav">
          <Link href="/" className="site-nav-brand" aria-label="太陽島ポカポカ｜陪你日語旅行成長">
            <Image src={brandIcon} alt="太陽島ポカポカ品牌徽章" className="site-nav-badge" priority />
            <span className="site-nav-brand-copy">
              <strong lang="ja" className="font-jp">太陽島ポカポカ</strong>
              <small lang="ja" className="font-jp">ポカポカ太陽島</small>
              <small>陪你日語旅行成長</small>
            </span>
          </Link>
          <div className="site-nav-links">
            <Link href="/">群島地圖</Link>
            <Link href="/review">錯題複習本</Link>
            <Link href="/progress">學習進度</Link>
          </div>
          <div className="site-nav-tools">
            <SupportNav />
            <ThemeSwitcher />
          </div>
        </nav>
        {children}
        <footer className="site-footer">
          <div className="site-footer-inner">
            <div>
              <strong><span lang="ja" className="font-jp">太陽島ポカポカ · ポカポカ太陽島</span>｜陪你日語旅行成長</strong>
              <p>以語意主題群島串連 N5～N1 的日語學習平台。學習進度、金幣、名產收藏與穿搭解鎖皆儲存在你的瀏覽器（localStorage）與 JLI1- 存檔代碼中。</p>
            </div>
            <details className="license-box">
              <summary className="inline-flex items-center gap-1.5"><GameIcon name="scroll" size={15} />開源資料來源與授權宣告（Open Data Attribution）</summary>
              <ul>
                <li>
                  <a href="https://github.com/jkindrix/japanese-language-data" target="_blank" rel="noreferrer noopener">jkindrix/japanese-language-data</a>
                  {' '}— CC BY-SA 4.0：動詞與形容詞活用表，用於《動詞歌牌道場》題庫；卡啦 OK 歌詞詞條的高低位音（pitch accent）亦取自其 enrichment 資料。
                </li>
                <li>
                  <a href="https://github.com/mifunetoshiro/kanjium" target="_blank" rel="noreferrer noopener">Kanjium（mifunetoshiro）</a>
                  {' '}— CC BY-SA 4.0：日語高低音（pitch accent）原始資料集，經 jkindrix/japanese-language-data 整理後用於卡啦 OK 歌詞與跟讀高低音標示。
                </li>
                <li>
                  <a href="https://github.com/evanclan/OpenJLPT" target="_blank" rel="noreferrer noopener">evanclan/OpenJLPT</a>
                  {' '}— CC BY-SA 4.0：JLPT N5～N1 單字、漢字、文法點與例句資料集，用於全域試煉、每日漂流瓶與文法島 OpenJLPT 題庫。
                </li>
                <li>
                  <a href="https://github.com/AnchorI/jlpt-kanji-dictionary" target="_blank" rel="noreferrer noopener">AnchorI/jlpt-kanji-dictionary</a>
                  {' '}— MIT License：漢字音讀・訓讀字典，用於五十音字源卡與難讀漢字題。
                </li>
                <li>
                  <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer noopener">Natural Earth 10m Admin 1 – States, Provinces</a>
                  {' '}— Public Domain（公有領域）：日本 47 都道府縣輪廓向量，經簡化與獨立 viewBox 轉換後用於《日本地理觀光島》微縮地圖與輪廓剪影猜謎。此資料為學習用示意圖，不是精確行政界線。
                </li>
              </ul>
              <p>本平台僅將上述資料轉換為繁體中文學習用教材，並依原授權標示來源；OpenJLPT 與 pitch accent 之衍生內容同樣以 CC BY-SA 4.0 授權分享。</p>
            </details>
          </div>
        </footer>
        </BgmProvider>
      </body>
    </html>
  );
}
