"use client";

import { useEffect, useState } from "react";

interface CreditSource {
  name: string;
  url: string;
  license: string;
  usage: string;
}

const SOURCES: CreditSource[] = [
  {
    name: "geolonia/japanese-prefectures",
    url: "https://github.com/geolonia/japanese-prefectures",
    license: "GFDL（GNU Free Documentation License）",
    usage: "47 都道府縣輪廓向量與八大地方分色互動地圖底圖的參考來源。",
  },
  {
    name: "kijtra/prefectures.json",
    url: "https://github.com/kijtra/prefectures.json",
    license: "開源公開資料（Gist）",
    usage: "校對都道府縣標準代碼、日文漢字、平假名讀音、八大地方歸屬與相鄰縣市清單。",
  },
  {
    name: "ひなテックGames 都道府県クイズ",
    url: "https://hinata-ya.tech",
    license: "公開教學網頁原始碼參考",
    usage: "參考出題分類架構（位置、縣廳、特產、名勝、世界遺產），重新編撰為繁體中文＋日語學習資料。",
  },
  {
    name: "日本總務省統計局／國土地理院公開數據",
    url: "https://www.stat.go.jp/",
    license: "政府公開資料（CC BY 4.0 相容）",
    usage: "補齊都道府縣縣廳所在地、約略面積與人口概數。",
  },
  {
    name: "Natural Earth 10m Admin 1 – States, Provinces",
    url: "https://www.naturalearthdata.com/about/terms-of-use/",
    license: "Public Domain（公有領域）",
    usage: "本專案實際採用的縣市輪廓向量來源，經簡化與獨立 viewBox 轉換後使用。",
  },
];

/** 地理島「資料來源與授權說明」彈窗（規格 §14.1）。 */
export default function DataSourceCredits() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return <>
    <button type="button" className="geo-credits-button" onClick={() => setOpen(true)}>
      📚 資料來源與授權說明
    </button>
    {open && <div className="daily-modal-backdrop" role="presentation" onClick={() => setOpen(false)}>
      <section
        className="geo-credits-modal panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="geo-credits-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="geo-credits-close" onClick={() => setOpen(false)} aria-label="關閉資料來源說明">×</button>
        <h2 id="geo-credits-title">📚 資料來源與開源授權</h2>
        <p className="geo-credits-lead">地理觀光島的文化資料與題庫由以下開源資料集轉譯、校對而成，依原授權標示來源。</p>
        <ul className="geo-credits-list">
          {SOURCES.map((source) => <li key={source.name}>
            <a href={source.url} target="_blank" rel="noreferrer noopener">{source.name}</a>
            <strong>{source.license}</strong>
            <p>{source.usage}</p>
          </li>)}
        </ul>
        <p className="geo-credits-note">本平台僅將上述資料轉換為繁體中文學習用教材；地圖為學習用示意圖，不可作為行政界線或測量依據。</p>
      </section>
    </div>}
  </>;
}
