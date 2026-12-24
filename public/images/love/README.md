# 戀愛心動島 NPC 立繪

六位角色 × 四種表情（`normal`、`blush`、`surprise`、`sad`）共 24 張透明 PNG：

- `{id}_{emotion}.png`，例如 `momo_normal.png`、`ren_sad.png`

背景已由 `npm run portraits:love-bg`（`scripts/remove-love-portrait-bg.mjs`）處理：
從四角 Flood-Fill 去背、輪廓外緣 1px alpha 柔化，只清除人物外部的白色背景，
保留內部白色衣服、眼白與高光。所有立繪都直接疊在 3D 場景上，不再有白底卡片框。

缺少檔案時，對話框會平滑降級為色票立繪預留框，不會顯示破圖。
