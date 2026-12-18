const FALSE_ICHIDAN = ['帰る', '切る', '知る', '走る', '入る', '要る', '喋る'];

const GODAN_ROWS = [
  { row: 'あ段', kana: 'あ・か・さ・た・な・は・ま・や・ら・わ', use: '+ない（う→わ）' },
  { row: 'い段', kana: 'い・き・し・ち・に・ひ・み・り', use: '+ます' },
  { row: 'う段', kana: 'う・く・す・つ・ぬ・ぶ・む・る', use: '原形（辞書形）' },
  { row: 'え段', kana: 'え・け・せ・て・ね・へ・め・れ', use: '可能形／命令形' },
  { row: 'お段', kana: 'お・こ・そ・と・の・ほ・も・よ・ろ', use: '+う 意向形' },
];

const TE_MNEMONIC = [
  { ending: 'う・つ・る', change: '→ って' },
  { ending: 'む・ぶ・ぬ', change: '→ んで' },
  { ending: 'く', change: '→ いて' },
  { ending: 'ぐ', change: '→ いで' },
  { ending: '行く', change: '→ 行って（例外）' },
  { ending: 'す', change: '→ して' },
];

export default function VerbWarmupGuide() {
  return <section className="verb-warmup-section" aria-label="新手變形記憶秘笈">
    <details className="verb-warmup-accordion">
      <summary className="verb-warmup-summary">
        <span className="verb-warmup-seal" aria-hidden="true">型</span>
        <span className="verb-warmup-summary-copy">
          <strong>新手變形記憶秘笈</strong>
          <small>3 秒分類排除法 · 偽一段例外 · 五段變化地圖與て形口訣</small>
        </span>
        <span className="verb-warmup-toggle" aria-hidden="true" />
      </summary>

      <div className="verb-warmup-body">
        <article className="verb-warmup-card">
          <header className="verb-warmup-card-head">
            <span className="verb-warmup-step">01</span>
            <h3>3 秒分類排除法</h3>
          </header>
          <p className="verb-warmup-lead">先排除例外，再用語尾音判斷，三步就能鎖定動詞種類。</p>
          <ol className="verb-classify-list">
            <li>
              <span className="verb-classify-index">①</span>
              <div>
                <strong>不規則</strong>
                <p><b lang="ja" className="font-jp">する、来る</b> 直接背誦，不套用五段／一段規則。</p>
              </div>
            </li>
            <li>
              <span className="verb-classify-index">②</span>
              <div>
                <strong>一段動詞</strong>
                <p>語尾前的音是 <b>い段或え段＋る</b>（例：<span lang="ja" className="font-jp">見る、食べる</span>）。</p>
              </div>
            </li>
            <li>
              <span className="verb-classify-index">③</span>
              <div>
                <strong>五段動詞</strong>
                <p><b>其餘全部</b>；包含 う、く、ぐ、す、つ、ぬ、ぶ、む、る 結尾。</p>
              </div>
            </li>
          </ol>
        </article>

        <article className="verb-warmup-card">
          <header className="verb-warmup-card-head">
            <span className="verb-warmup-step">02</span>
            <h3>「偽一段」高頻例外</h3>
          </header>
          <p className="verb-warmup-lead">長得像一段動詞，其實是五段動詞。看到這幾個字尾請先打星號。</p>
          <div className="verb-false-ichidan-badges">
            {FALSE_ICHIDAN.map((verb) => <span key={verb}>{verb}</span>)}
          </div>
          <p className="verb-warmup-note">記憶鉤：<b lang="ja" className="font-jp">帰・切・知・走・入・要・喋</b> ── 都是「い段音＋る」卻要照五段變化。</p>
        </article>

        <article className="verb-warmup-card">
          <header className="verb-warmup-card-head">
            <span className="verb-warmup-step">03</span>
            <h3>五段變化地圖與て形口訣</h3>
          </header>
          <div className="verb-godan-map" role="table" aria-label="五段動詞變化地圖">
            {GODAN_ROWS.map(({ row, kana, use }) => <div className="verb-godan-row" role="row" key={row}>
              <b role="cell">{row}</b>
              <span role="cell" className="verb-godan-kana font-jp" lang="ja">{kana}</span>
              <em role="cell">{use}</em>
            </div>)}
          </div>
          <div className="verb-te-mnemonic" aria-label="て形音便口訣">
            {TE_MNEMONIC.map(({ ending, change }) => <span className="verb-te-chip" key={ending}>
              <b lang="ja" className="font-jp">{ending}</b>{change}
            </span>)}
          </div>
        </article>
      </div>
    </details>
  </section>;
}
