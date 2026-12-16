請在全站頂部導覽列右側（主題切換開關旁）新增一個精緻的 🔔 更新日誌（What's New） 通知按鈕與彈窗，適配「☀️ 奶茶米 / 🌙 夜海」雙主題：

1. 資料結構 (src/data/changelog.ts)

• 建立版本更新紀錄陣列 CHANGELOG_ENTRIES，包含：version（如 v1.5）、date（YYYY-MM-DD）、title（如 🎴 動詞鍛造島「和風歌牌道場」正式開張！）、highlights（2～3 點精簡條列說明），以及選填的 actionLink（一鍵前往體驗的頁面路徑，如 /island/verb-island）。
• 預先填入本專案從初期到現在的 4～5 筆重點里程碑紀錄（如：14 縣市特產商店開張、360° 換裝台與 Q 版角色升級、日系筆記本花丸錯題本、137 題 N5～N1 語感題庫全面重寫）。

2. 未讀紅點提示機制 (localStorage)

• 比對 CHANGELOG_ENTRIES.version 與瀏覽器 localStorage 中儲存的 jli-last-seen-version：
	• 若玩家尚未看過最新版本，右上角 🔔 按鈕右上角顯示一顆醒目的珊瑚紅未讀圓點。
	• 玩家點擊開啟更新日誌彈窗後，立即將 jli-last-seen-version 更新為最新版本號並消除紅點。
完成後請執行 npm run build 確認零錯誤通過，並建立 Pull Request。
