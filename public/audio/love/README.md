# 戀愛心動島音訊目錄

## BGM

- `bgm/love_island_theme.mp3`：戀愛島日常探索循環 BGM（可替換為 Suno 成品）。檔案缺席時，
  `loveAudioManager.ts` 會自動改用 Web Audio API 合成 Fmaj7 → Em7 → Dm7 → G13 八音盒循環。
- `bgm/love_event_theme.mp3`：心動小劇場專屬浪漫鋼琴 BGM。進入劇場時自動淡出日常曲並淡入這首；
  結束後淡出並接回日常曲。檔案缺席時改用 Cmaj7 → Am7 → Fmaj7 → G7 的合成鋼琴備援。

## SE

`se/{name}.mp3` 可放置以下音效；沒有檔案時自動使用 Web Audio 合成音：

- `dialogue_open.mp3`
- `dialogue_next.mp3`
- `heart_up.mp3`
- `heart_down.mp3`
- `namecard_stamp.mp3`
- `wave_greet.mp3`
- `choice_select.mp3`

## 角色語音（786 句預錄 MP3）

`{characterId}/{lineId}.mp3`，例如 `haru/haru-cafe.mp3`。角色 ID：`haru`、`momo`、
`ren`、`kotoha`、`shion`、`reina`。每位角色 131 個檔案，涵蓋：

- `greeting`：初次搭話招呼語
- 情境 ID 與選項 ID：例如 `haru-cafe`、`haru-cafe-1`（情境旁白＋三個選項回覆）
- 氣泡問候與閒聊：`bubble-*`、`quote-*`
- 送禮感謝：`gift-preferred`、`gift-plain`
- 心動劇場：`<eventId>`、`<eventId>-opt-*`、`<eventId>-close`

送入 TTS 前會先經過 `voiceLines.ts` 的 `ttsText()` 正規化：對玩家的第二人稱「君」
一律唸成平假名「きみ」，接在名字後面的稱謂「〜君（くん）」保持原樣；`MOMO` 唸成「モモ」。
修改台詞或讀音後，請用 `npm run audio:love -- --force --only=<npcId>/<lineId>` 只重錄受影響的句子。

檔案缺席或播放失敗時才退回 Web Speech API（`ja-JP`）。台詞清單由
`src/data/love/voiceLines.ts` 的 `buildLoveVoiceManifest()` 定義，與播放器共用同一組鍵。

### 重新生成

```bash
npm run audio:love            # 只補缺少的檔案
npm run audio:love -- --force # 全部重錄
npm run audio:love -- --force --only=momo/first-meeting-1,momo/first-meeting-4 # 只重錄指定台詞
```

- 有 VOICEVOX ENGINE（預設 `http://127.0.0.1:50021`）時依 `docs/CREDITS_VOICEVOX.md`
  的聲源庫生成。
- 沒有引擎時自動退回 `edge-tts` 的日文神經人聲（`ja-JP-NanamiNeural` 女聲、
  `ja-JP-KeitaNeural` 男聲，依角色調整 rate / pitch）。目前隨附的檔案即為此模式生成，
  遊戲內 Voice Credit 區塊會同步標示實際引擎。

詳細 Credit 與聲線設定請見 `docs/CREDITS_VOICEVOX.md`。
