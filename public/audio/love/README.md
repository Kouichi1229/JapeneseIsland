# 戀愛心動島音訊目錄

## BGM

- `bgm/love_island_theme.mp3`：戀愛島專屬循環 BGM（可替換為 Suno 成品）。檔案缺席時，
  `loveAudioManager.ts` 會自動改用 Web Audio API 合成 Fmaj7 → Em7 → Dm7 → G13 八音盒循環。

## SE

`se/{name}.mp3` 可放置以下音效；沒有檔案時自動使用 Web Audio 合成音：

- `dialogue_open.mp3`
- `dialogue_next.mp3`
- `heart_up.mp3`
- `namecard_stamp.mp3`
- `wave_greet.mp3`
- `choice_select.mp3`

## 角色語音（VOICEVOX）

`{characterId}/{lineId}.mp3`，例如 `haru/haru-cafe.mp3`。檔案缺席時自動改用
Web Speech API（`ja-JP`）朗讀。角色 ID：`haru`、`momo`、`ren`、`kotoha`、`shion`、`reina`。
詳細 Credit 與聲線設定請見 `docs/CREDITS_VOICEVOX.md`。
