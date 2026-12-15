import './globals.css';
import Link from 'next/link';
import ThemeSwitcher from '../components/layout/ThemeSwitcher';

export const metadata = {
  title: 'Japanese Learning Islands',
  description: '日語學習群島',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" data-theme="milk-tea">
      <body>
        <nav className="site-nav">
          <div className="site-nav-links">
            <Link href="/">群島地圖</Link>
            <Link href="/review">錯題複習本</Link>
            <Link href="/progress">學習進度</Link>
          </div>
          <ThemeSwitcher />
        </nav>
        {children}
      </body>
    </html>
  );
}
