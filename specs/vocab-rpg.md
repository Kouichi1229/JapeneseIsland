單字冒險島（Vocab Adventure Island）音訊與提示規則規格

本檔補充 `specs/PRD_VOCAB_RPG.md` 第 3.6、3.7 節，聚焦《單字冒險島》的音訊系統與提示膠囊規則；完整 PRD 與戰鬥數值仍以 `specs/PRD_VOCAB_RPG.md` 為準。

一、音訊系統（Suno BGM＋程式化戰鬥音效）

1. 單一 Audio 實例、按需載入：沿用全站 BgmProvider 與 0.8 秒淡入／淡出切換，只在進入 `/vocab-rpg` 後才載入本島音檔，並完整受全站「BGM 開/關」與音量滑桿控制。
2. 分區 BGM：
        • 浮空島地圖、行前整備角色欄、道具屋與茶屋：`/audio/vocab-rpg/island_shop.mp3`。
        • 一般單字妖怪戰鬥（第 1～10 關與第 12 關錯題淨化戰）：`/audio/vocab-rpg/battle_normal.mp3`。
        • 守關首領 Boss 決戰（第 11 關）：`/audio/vocab-rpg/battle_boss.mp3`。
        • 離開 `/vocab-rpg` 返回群島總覽時淡出並恢復 `/audio/bgm/island-country.mp3`；`visibilitychange` 切到背景時暫停，回到前景再續播。
3. 戰鬥 SFX（Web Audio API 即時合成，受全站「音效 開/關」控制；實作於 `src/features/audio/sfx/vocabBattle.ts`，由 `src/utils/soundEffects.ts` 匯出）：
        • `playVocabCast()`：答對施法，清脆風鈴高音＋能量升空滑音。
        • `playVocabHit(isCrit)`：光球命中妖怪的日式太鼓低沉重擊，暴擊時疊加清脆鈴響。
        • `playVocabUltimate()`：釋放言靈奧義的和風大鼓滾奏＋和弦共鳴。
        • `playVocabMiss()`：答錯受傷的柔和低音木魚提示音。
        • `playShopEquip()`：道具屋購買／穿脫裝備的清脆木琴雙音＋金幣叮噹。

二、提示膠囊與同形詞防破梗規則

1. 例句填空（example）：提示文字若與正解日文表記相同或包含該表記（例如中文模式「文化」→ 提示：文化、「時間」→ 提示：時間），出題器必須把 `clue` 設為 `undefined`，隱藏提示膠囊；非同形詞（如「今日」→ 提示：今天）維持顯示。
2. 假名選漢字（kanjiReverse）：題幹為平假名、選項為日文漢字時，必須在假名下方強制顯示語意提示膠囊（例如 `あう` → 提示：見面 / Clue: to meet），讓同音異義干擾項（如 `合う`）有明確辨識依據；題幹是假名，提示不會洩漏漢字寫法。
3. 同音異義雙胞胎：若兩個候選單字讀音相同且中英釋義有任一相同（例如 かわ → 河／川 英文都是 river），無法用提示區隔，`buildOptions` 必須排除該干擾項，確保每題僅有唯一正解。
4. 測試紅線：`src/tests/vocabRpg/exampleClue.vitest.ts` 必須驗證全題庫（N5＋N3）例句題的 `clue` 絕不與正解 `word` 相同或包含之、所有 `kanjiReverse` 題目必帶 `clue`，且同音選項的釋義與正解提示不同。
