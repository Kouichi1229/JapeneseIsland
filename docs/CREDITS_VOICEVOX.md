# 音声クレジット / Voice Credits (VOICEVOX)

本作品「太陽島（JapeneseIsland）— ときめき恋の島」的部分角色日文語音使用免費開源語音合成軟體 **VOICEVOX** 製作。依 VOICEVOX 官方利用規約與各聲源庫規範，標示如下：

## 標準 Credit 標記

- **Momo（モモ）**：VOICEVOX:雨晴はう
- **Ren（レン）**：VOICEVOX:玄野武宏
- **Kotoha（コトハ）**：VOICEVOX:冥鳴ひまり
- **Shion（シオン）**：VOICEVOX:剣崎雌雄
- **Reina（レイナ）**：VOICEVOX:東北きりたん
- **Haru（ハル）**：VOICEVOX:離途

以上標記同時顯示於戀愛心動島 HUD 的 `Voice Credit` 區塊、主人翁命名登記卡，以及對話框底部。

## 聲線配置與 Web Speech API 備援

| 角色 | VOICEVOX 聲源庫 | 聲線氣質 | 標準 Credit | Web Speech 備援 pitch / rate |
| --- | --- | --- | --- | --- |
| momo | 雨晴はう | 溫柔可愛的聲音 | VOICEVOX:雨晴はう | 1.25 / 1.05 |
| ren | 玄野武宏 | 清爽青年音 | VOICEVOX:玄野武宏 | 0.95 / 1.0 |
| kotoha | 冥鳴ひまり | 柔軟溫暖的聲音 | VOICEVOX:冥鳴ひまり | 1.1 / 0.92 |
| shion | 剣崎雌雄 | 令人安心的沉穩男聲 | VOICEVOX:剣崎雌雄 | 0.82 / 0.90 |
| reina | 東北きりたん | 清麗端莊的聲音 | VOICEVOX:東北きりたん | 1.15 / 0.98 |
| haru | 離途 | 溫柔氣息感的聲音 | VOICEVOX:離途 | 1.02 / 0.95 |

## 預錄音檔結構

預錄 MP3 依角色與台詞 ID 放置：

```text
public/audio/love/{characterId}/{lineId}.mp3
```

- `characterId`：`haru` / `momo` / `ren` / `kotoha` / `shion` / `reina`
- `lineId`：情境 ID（例如 `haru-cafe`）或選項 ID（例如 `haru-cafe-1`）

若對應 MP3 尚未生成（404 或播放失敗），`loveVoicePlayer.ts` 會自動無縫切換到 `window.speechSynthesis`（`lang = 'ja-JP'`），並套用上表的 pitch / rate。切換下一句或關閉對話框時會立即中斷上一句音訊。

## 利用規約遵守事項

- 上述語音素材均遵守 VOICEVOX 引擎及各角色聲源庫（雨晴はう、玄野武宏、冥鳴ひまり、剣崎雌雄、東北きりたん、離途）之官方利用規約使用。
- 未經聲源庫個別規範允許，不將語音素材用於誹謗、政治宣傳、宗教活動或其他違反規約之用途。
- 若後續替換為其他語音合成或真人錄音，將同步更新本文件與遊戲內 Credit 標示。

## 參考

- VOICEVOX 官方網站：<https://voicevox.hiroshiba.jp/>
- VOICEVOX 利用規約：<https://voicevox.hiroshiba.jp/term/>
- 各聲源庫之個別利用規約請以官方公告為準。
