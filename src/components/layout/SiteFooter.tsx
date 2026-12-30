'use client';

import { GameIcon } from '../ui/GameIcons';
import { useI18nOrDefault } from '../../i18n';
import { SITE_NOTICES } from '../../data/siteNotices';
import PokapokaSeal from '../ui/PokapokaSeal';

export default function SiteFooter() {
  const { t, locale } = useI18nOrDefault();
  const notices = SITE_NOTICES[locale === 'en' ? 'en' : 'zh'];

  return <footer className="site-footer">
    <div className="site-footer-inner">
      <div>
        <strong><span className="font-jp">{t('太陽島ポカポカ')} · {t('ポカポカ太陽島')}</span>｜{t('陪你日語旅行成長')}</strong>
        <p>{t('以語意主題群島串連 N5～N1 的日語學習平台。學習進度、金幣、名產收藏與穿搭解鎖皆儲存在你的瀏覽器（localStorage）與 JLI1- 存檔代碼中。')}</p>
        <div className="site-footer-creation">
          <div>
            <p className="site-footer-legal">{notices.copyright}</p>
            <p className="site-footer-legal site-footer-voices">{notices.voiceCredits}</p>
          </div>
          <figure className="site-footer-seal">
            <PokapokaSeal size={112} />
            {locale === 'en' && <figcaption>Original Creation</figcaption>}
          </figure>
        </div>
      </div>

      <details className="site-footer-notices">
        <summary className="inline-flex items-center gap-1.5">
          <GameIcon name="scroll" size={15} />
          {notices.noticesSummary}
        </summary>
        <div className="site-footer-notice-body">
          <p><span className="site-footer-notice-tag">AI</span>{notices.aiStatement}</p>
          <p><span className="site-footer-notice-tag">NOTICE</span>{notices.disclaimer}</p>
        </div>
      </details>

      <details className="license-box">
        <summary className="inline-flex items-center gap-1.5"><GameIcon name="scroll" size={15} />{t('開源資料來源與授權宣告（Open Data Attribution）')}</summary>
        <ul>
          <li>
            <a href="https://github.com/jkindrix/japanese-language-data" target="_blank" rel="noreferrer noopener">jkindrix/japanese-language-data</a>
            {' '}— CC BY-SA 4.0：{t('動詞與形容詞活用表，用於《動詞歌牌道場》題庫；卡啦 OK 歌詞詞條的高低位音（pitch accent）亦取自其 enrichment 資料。')}
          </li>
          <li>
            <a href="https://github.com/mifunetoshiro/kanjium" target="_blank" rel="noreferrer noopener">Kanjium（mifunetoshiro）</a>
            {' '}— CC BY-SA 4.0：{t('日語高低音（pitch accent）原始資料集，經 jkindrix/japanese-language-data 整理後用於卡啦 OK 歌詞與跟讀高低音標示。')}
          </li>
          <li>
            <a href="https://github.com/evanclan/OpenJLPT" target="_blank" rel="noreferrer noopener">evanclan/OpenJLPT</a>
            {' '}— CC BY-SA 4.0：{t('JLPT N5～N1 單字、漢字、文法點與例句資料集，用於全域試煉、每日漂流瓶與文法島 OpenJLPT 題庫。')}
          </li>
          <li>
            <a href="https://github.com/AnchorI/jlpt-kanji-dictionary" target="_blank" rel="noreferrer noopener">AnchorI/jlpt-kanji-dictionary</a>
            {' '}— MIT License：{t('漢字音讀・訓讀字典，用於五十音字源卡與難讀漢字題。')}
          </li>
          <li>
            <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer noopener">Natural Earth 10m Admin 1 – States, Provinces</a>
            {' '}— {t('Public Domain（公有領域）')}: {t('日本 47 都道府縣輪廓向量，經簡化與獨立 viewBox 轉換後用於《日本地理觀光島》微縮地圖與輪廓剪影猜謎。此資料為學習用示意圖，不是精確行政界線。')}
          </li>
        </ul>
        <p>{t('本平台僅將上述資料轉換為繁體中文學習用教材，並依原授權標示來源；OpenJLPT 與 pitch accent 之衍生內容同樣以 CC BY-SA 4.0 授權分享。')}</p>
      </details>
    </div>
  </footer>;
}
