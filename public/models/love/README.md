# 戀愛心動島外部 3D 模型

六位角色一律載入原始高顏值 GLB，檔名必須等於 NPC id：

- `haru.glb`（咖啡車前，白天）
- `momo.glb`（觀光案內所前，白天）
- `kotoha.glb`（神社本殿前，白天）
- `ren.glb`（風鈴工坊攤前，夜海）
- `shion.glb`（櫻花樹下茶席，夜海）
- `reina.glb`（星光舞台中央，夜海）

GLB 內已包含精緻的五官與服裝貼圖，請勿再混用 Mixamo `.fbx` 重建網格
（UV 不同會造成迷彩錯位）。場景以 `GLTFLoader` 搭配 `/draco/` 解碼器載入，
檔案不存在（404）或解析失敗時會降級為色票名牌與浮動愛心氣泡，不會報錯。

律動由 `animation/useChibiAnimation.ts` 程序化產生：呼吸起伏、走路小碎步、
靠近轉向與揮手／鞠躬／歡喜彈跳。

模型建議：Y 軸向上、腳底在原點、身高約 1.7 單位；場景會自動依包圍盒縮放與對齊。

## 手機記憶體瘦身規格

原始 AI 模型每隻約 50 萬面、2048² PNG，六檔合計約 30MB，手機 GPU 解碼後會吃掉數百 MB。
現在統一經過 `npm run optimize:love-models`（`scripts/optimize-love-models.mjs`）處理：

- 貼圖縮到 512² JPEG（品質 85）。
- 網格簡化至原始面數約 30%，保留 Q 版圓潤外觀；`ren` 因側臉下巴容易過度減面，
  在 `scripts/optimize-love-models.mjs` 單獨保留 60% 面數（`SIMPLIFY_OVERRIDES`）。
- `dedup`／`weld`／`prune` 清掉重複與未引用資源，最後重新 Draco 壓縮。
- 六檔合計約 5MB；請勿直接覆蓋成未壓縮原始檔。
- 只重做單一模型：`node scripts/optimize-love-models.mjs ren.glb`。
