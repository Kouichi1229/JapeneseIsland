# PRD：沖繩旅行島（Okinawa Travel Island）紀念品與手持裝備系統

## 1. 專案背景與目標

為日語教學網站《太陽島ポカポカ》新增「沖繩旅行島」獎勵系統。玩家通過 8 個旅遊日文跟讀關卡（海關、搭車、民宿、餐廳、購物、問路、觀光、返程）後，依序解鎖 4 項 3D 手持道具 與 4 項 2D SVG 紀念品，並整合至現有的角色換裝衣櫃與旅行手冊系統中。

## 2. 系統架構與檔案規範

請依照現有專案架構，新增或修改以下模組（保持純前端狀態管理，支援本地存檔與 JLI1- 存檔碼匯出）：
1. `src/data/okinawaSouvenirs.ts`：定義 8 項紀念品的靜態資料（ID、名稱、日文讀音、關卡來源、類型 `3d | svg`、描述）。
2. `src/components/3d/souvenirs/OkinawaHandProps.tsx`：負責渲染 4 款 Three.js 3D 手持道具。
3. `src/components/svg/OkinawaSouvenirCards.tsx`：負責渲染 4 款高精度 SVG 平面收藏品。
4. `src/components/ui/SouvenirUnlockModal.tsx`：通關獲得紀念品時的儀式感彈窗。
5. 現有系統整合：
   - 角色骨架新增 `rightHandAnchor` 節點，支援切換右手手持物。
   - 衣櫃介面（Wardrobe）新增「持ち物（手持配件）」分頁。
   - 旅行手冊（Travel Handbook）新增「沖繩紀念館」頁面，展示全部 8 項收集進度。

## 3. 嚴格開發限制（防破圖規則）

- **禁止外部 3D 模型**：所有 3D 道具必須使用 Three.js / React Three Fiber 內建基本幾何體（BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, TorusGeometry）拼裝，禁止載入外部 .glb / .gltf 檔案或編寫複雜的自定義頂點數據。
- **統一原點規範**：所有 3D 道具的組件群組（`<group>`）必須以 `position={[0, 0, 0]}` 作為「角色手掌握持中心點」，不得為個別道具單獨修改手部骨架偏移量。
- **無後端依賴**：解鎖狀態與當前裝備的道具 ID 必須寫入現有的 localStorage 存檔結構，並納入 JLI1- 匯出字串的序列化邏輯中。

## 4. 八樣紀念品規格明細

### A. 3D 手持道具（4 樣，可裝備於角色右手）

請在 `OkinawaHandProps.tsx` 中實作以下 4 個元件，統一使用 MeshStandardMaterial（roughness: 0.4）：

1. **sanshin（迷你三線琴）** — 第 3 關（民宿）獎勵
   - 幾何構成：黑色扁圓柱琴身（CylinderGeometry）＋ 白色圓環邊框（TorusGeometry）＋ 棕色長方體琴頸（BoxGeometry）＋ 頂端金色琴軸小圓柱。
   - 握持姿態：握持琴頸中段，琴身朝斜上方。
2. **blue_seal_icecream（沖繩雙球冰淇淋）** — 第 4 關（餐廳）獎勵
   - 幾何構成：倒立棕色圓錐甜筒（ConeGeometry）＋ 底部藍色球體（鹽味蘇打口味 SphereGeometry）＋ 頂部紫色球體（紅芋口味 SphereGeometry）。
   - 握持姿態：握持甜筒中段，垂直向上。
3. **yui_rail（ゆいレール單軌列車模型）** — 第 2 關（搭車）獎勵
   - 幾何構成：白色圓角感長方體車廂（BoxGeometry）＋ 車身側面紅色與橘色細長條紋（BoxGeometry 貼合）＋ 黑色車窗色塊 ＋ 底部深灰色軌道基座。
   - 握持姿態：雙手或單手托舉於胸前高度，車頭朝前。
4. **shisa_figurine（Q 版石獅子公仔）** — 第 6 關（問路）獎勵
   - 幾何構成：赤陶色（#C85A32）方圓身體與大頭（BoxGeometry + SphereGeometry）＋ 白色大眼珠與張開的大嘴（內含紅色舌頭方塊）＋ 頭頂兩個金色小圓球捲毛。
   - 握持姿態：托舉於手心上方。

### B. 2D SVG 平面收藏（4 樣，展示於旅行手冊）

請在 `OkinawaSouvenirCards.tsx` 中實作統一 `viewBox="0 0 240 160"` 的卡片組件（未解鎖時顯示灰階剪影與「？？？」）：

1. **customs_stamp（沖繩入境記念章）** — 第 1 關（海關）獎勵
   - 視覺設計：圓形朱紅色（#D3381C）日本車站／機場紀念章風格，內含波浪線條、棕櫚樹剪影與「沖縄到着・OKINAWA」字樣。
2. **bingata_bookmark（紅型染布書籤）** — 第 5 關（購物）獎勵
   - 視覺設計：直式書籤外框，採用傳統沖繩紅型配色（鮮黃底色 #F6C844、朱紅 #E04F33、群青藍 #2B5B84），繪製幾何化扶桑花與海浪紋樣，頂部附流蘇線條。
3. **star_sand_bottle（竹富島星砂玻璃瓶）** — 第 7 關（觀光）獎勵
   - 視覺設計：透明圓弧玻璃瓶身（帶軟木塞），下半部填滿淺藍色細沙，內部散落 6～8 顆金色五角星（`<polygon>`）。
4. **okinawa_postcard（美ら海限定明信片）** — 第 8 關（返程）獎勵
   - 視覺設計：橫式明信片，左半部為漸層藍海、白色沙灘與鯨鯊剪影插畫；右半部為郵票框與日文通關祝賀語「沖縄旅行コンプリート！」。

## 5. 互動流程與 UI 規格

1. **通關獲得儀式（SouvenirUnlockModal）**：
   - 當玩家首次完成某關卡語音跟讀挑戰時觸發。
   - 若為 3d 道具：顯示即時渲染的 3D 道具自動旋轉（useFrame 緩慢自轉），下方提供「立即拿在手上（装備する）」與「收進背包」兩個按鈕。
   - 若為 svg 道具：播放卡片蓋章／浮現動畫，點擊「收進旅行手冊」關閉。
2. **衣櫃整合**：
   - 在現有 360° 換裝介面新增「手持物」欄位，列出已解鎖的 3D 道具及「無（卸下）」選項。
   - 裝備 3D 道具時，自動觸發角色現有的「展示／拍照動作」。
3. **手機橫向與夜間護眼適配**：
   - 彈窗背景採用低眩光柔和和風米白（#F7F4EB）搭配深木色文字（#3A3226），避免純白刺眼，並確保在手機橫向（Landscape）模式下無需垂直捲動即可完整顯示。

## 6. 驗收標準（Acceptance Criteria）

- 通關 8 個關卡時，能正確對應解鎖 8 樣紀念品且不重複觸發。
- 4 款 3D 道具在角色右手位置準確，無穿模、無懸空過遠，且支援 360° 旋轉檢視與拍照動作。
- 重新整理網頁或使用 JLI1- 存檔碼匯出／匯入後，已解鎖的紀念品清單與當前手持裝備狀態完整保留。
- 手機橫向螢幕下，通關彈窗與旅行手冊卡片排版不重疊、不裁切。

## 7. 美術補充：handProps.js 開發任務規格

建立 `src/components/avatar/handProps.js`（比照現有 `src/components/avatar/hat.js` 原生 Three.js 模組寫法）。

- 匯出工廠函式 `createHandProp(propId)`，傳入 `'sanshin' | 'blue_seal_icecream' | 'yui_rail' | 'shisa_figurine'` 回傳 `THREE.Group`；null 或無效 ID 回傳 null。
- 回傳 Group 內部座標 (0,0,0) 即右手掌心握持點，掛到 rightHandAnchor 不需個別偏移。
- 所有 Mesh：castShadow = true、receiveShadow = true，MeshStandardMaterial（roughness 0.45, metalness 0.1）。

### sanshin（迷你三線琴）
握持 (0,0,0) 在琴頸中下段，外層 rotation.z = -0.35。
1. 琴身：CylinderGeometry(0.14,0.14,0.07,24)，rotation.x = PI/2，(0,0.18,0)，#1E1E1E
2. 琴面：CylinderGeometry(0.115,0.115,0.074,24)，rotation.x = PI/2，(0,0.18,0)，#E8DFC8
3. 金邊環：TorusGeometry(0.135,0.012,12,24)，(0,0.18,0.036)，#D4AF37 metalness 0.6
4. 琴頸：BoxGeometry(0.032,0.48,0.036)，(0,-0.02,0)，#4A2E1B
5. 弦軸 x3：CylinderGeometry(0.01,0.01,0.09,12)，rotation.z = PI/2，(0.02,-0.18,0)/(-0.02,-0.21,0)/(0.02,-0.24,0)，#D4AF37

### blue_seal_icecream（雙球冰淇淋）
握持甜筒中段，垂直向上。
1. 甜筒：ConeGeometry(0.11,0.28,20)，rotation.x = PI，(0,-0.02,0)，#D2995B
2. 下球鹽味蘇打：SphereGeometry(0.105,20,20)，(0,0.14,0)，#7CC6FE roughness 0.6
3. 上球紅芋：SphereGeometry(0.092,20,20)，(0,0.26,0)，#8E549E roughness 0.6
4. 餅乾片：BoxGeometry(0.06,0.09,0.012)，(0.05,0.33,0.02)，rotation.z = -0.4，#E5B87B

### yui_rail（ゆいレール模型）
握持軌道底座中心，車頭 +Z。
1. 底座：BoxGeometry(0.12,0.04,0.42)，(0,0.02,0)，#6E737B
2. 車廂：BoxGeometry(0.16,0.15,0.38)，(0,0.115,0)，#F8F9FA
3. 紅腰線：BoxGeometry(0.166,0.032,0.384)，(0,0.085,0)，#D93829
4. 車窗：BoxGeometry(0.164,0.05,0.32)，(0,0.14,0)，#263238 roughness 0.15
5. 擋風玻璃：BoxGeometry(0.12,0.06,0.01)，(0,0.14,0.191)，#263238

### shisa_figurine（Q 版石獅子）
握持底座，正面 +Z。
1. 身體：CylinderGeometry(0.11,0.13,0.14,16)，(0,0.07,0)，#C85A32 roughness 0.7
2. 大頭：BoxGeometry(0.22,0.18,0.19)，(0,0.21,0.01)，#C85A32
3. 嘴：BoxGeometry(0.16,0.06,0.04)，(0,0.16,0.095)，#3E1A11；舌：BoxGeometry(0.10,0.025,0.045)，(0,0.145,0.10)，#E63946
4. 眼 x2：SphereGeometry(0.032,12,12)，(±0.055,0.23,0.10)，#FFFFFF；瞳孔 SphereGeometry(0.016,10,10) z=0.124，#111111
5. 捲毛 x2：SphereGeometry(0.045,12,12)，(±0.085,0.30,0)，#E09F3E
