# 本地 PDF 教材擷取流程

把參考書 PDF 放進 `materials/`（原檔會被 Git 忽略），在本機安裝 Poppler 後執行：

```sh
mkdir -p /tmp/jli-materials
for pdf in materials/*.pdf; do [ -f "$pdf" ] || continue; name=$(basename "$pdf" .pdf); pdftotext -layout "$pdf" "/tmp/jli-materials/$name.txt"; done
```

掃描檔先用本機日文 OCR 轉為可搜尋 PDF。接著請 Codex：

> 閱讀 `/tmp/jli-materials/` 文字稿，挑選 N3～N1 句型，按語意歸入群島；為每筆補上級別、接續、語氣標籤、比較說明、自然例句與中文翻譯，並新增選擇題及「中文句意＋日文克漏字」填空題。核對 OCR 和關聯 ID，改寫成精簡自有教材，不要整段照錄；最後執行 `npm run build`。

原始 PDF 和擷取中間檔皆留在本機或 `/tmp`，不進入 `public/`。
