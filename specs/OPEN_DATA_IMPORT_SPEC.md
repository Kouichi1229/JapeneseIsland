開源日語資料庫整合與題庫擴充規格書

請從以下三個 GitHub 開源資料庫下載並篩選高品質日語資料，撰寫轉換腳本（存放於 scripts/import-open-data.mjs）將其轉換為本專案 src/data/ 的 TypeScript 資料結構，同時在網站頁尾（Footer）或說明彈窗中加入對應的開源授權宣告（MIT / CC BY-SA 4.0）。

一、資料來源與下載處理（暫存原始檔放進不開源的 materials/open-data/）

請先建立 materials/open-data/（已在 .gitignore 忽略範圍內），下載以下三個開源專案的核心資料檔：

1. jkindrix/japanese-language-data：下載 conjugations.json（動詞與形容詞活用表）。
2. evanclan/OpenJLPT：下載 JLPT N5～N1 單字與例句 JSON/CSV 資料集。
3. AnchorI/jlpt-kanji-dictionary：下載 N5～N1 漢字字典 JSON 資料集。

二、資料轉換與寫入專案規則 (src/data/)

1. 擴充《動詞歌牌道場》題庫 (src/data/verbKarutaData.ts)

• 從 conjugations.json 中精選 120 個高頻實用動詞（均衡涵蓋五段動詞各類音便、特殊五段 帰る/走る/切る、上下一段、カ變、サ變）。
• 自動提取其 dictionary（原形）、polite（ます形）、te（て形）、negative（ない形）、past（た形）、potential（可能形）、volitional（意向形）、causative（使役形）、passive（被動形），並搭配繁體中文語意與自然情境標籤（嚴禁全英文介面，需附繁體中文提示），擴充歌牌題庫至 120 組以上不重複題目。

2. 擴充《N1～N5 全域隨機試煉》與《每日漂流瓶》題庫 (src/data/quizzes/n1-challenge-island.ts)

• 從 OpenJLPT 中篩選具備自然日文例句的高頻 N5～N1 詞彙與文法表現（繁體中文化題幹提示與詳解，不可直接貼未翻譯的英文解釋）。
• 為 n1-challenge-island 新增 50 題涵蓋 N5 到 N1 的精選四選一辨析題（包含 N1 難讀漢字讀音題，結合 jlpt-kanji-dictionary 的音訓讀資料），大幅提升「隨機 15 題試煉挑戰」與「每日漂流瓶」的耐玩度。

3. 豐富《五十音初心島》漢字細節 (src/data/kanaChartData.ts)

• 參考 jlpt-kanji-dictionary，為五十音字源記憶卡中的原始漢字（如「安」、「阿」、「奴」、「仁」等）補上正確的**日文音讀（オンヨミ）與訓讀（クンヨミ）**參考，讓初學者順便認識該漢字在現代日文中的讀法。

三、開源授權標示合規（License Attribution）

• 由於 OpenJLPT 採用 CC BY-SA 4.0 授權，請在網站底部或「關於本平台 / 說明」視窗中，清楚列出資料來源致謝與連結：
• japanese-language-data (MIT License)
• OpenJLPT (CC BY-SA 4.0)
• jlpt-kanji-dictionary (MIT License)
完成後請執行 npm run build 確認資料型別與靜態打包零錯誤通過。
