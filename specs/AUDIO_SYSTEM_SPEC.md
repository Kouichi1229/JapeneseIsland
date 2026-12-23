全域互動回饋音效（SFX）與分區 BGM 系統開發規格書

請為全站建立統一的聲音回饋與背景音樂管理系統，解決「點擊島嶼與介面缺乏聲音回饋」的問題，並採用「按需載入（單一 Audio 實例切換）」確保一般手機與筆電絕對零卡頓。

一、即時互動回饋音效（擴充 src/utils/soundEffects.ts，Web Audio API 零延遲合成）

為所有核心互動加上清脆溫潤的木琴／風鈴質感音效（受全域音效開關控制，無需下載外部音效檔）：
1. 點擊 3D 島嶼／開啟預覽卡：清脆木琴雙音（C5 → G5 柔和泛音），給予明確選取回饋。
2. 港口傳送／登島漫遊切換：輕快的風鈴上揚滑音，強化「瞬移出發」的儀式感。
3. 景點打卡／獲得金幣：相機快門清脆聲搭配金幣雙音叮噹響。
4. 按鈕點擊／分頁切換：極輕柔的木質按鍵聲（不刺耳）。

二、分區 BGM 播放器（src/components/audio/BgmManager.tsx，單軌按需載入不卡頓）

1. 單一 <audio> 實例管理（嚴禁同時預載多首音檔）：
	• 依玩家當前所在場景動態切換音樂來源（切換時帶有 0.8 秒音量淡出／淡入過場，並自動記住玩家設定的音量與靜音狀態於 localStorage）：
		• 一般群島總覽與學習島嶼：播放 /audio/bgm/island-country.mp3（吉卜力《心之谷》風溫暖鄉村木吉他民謠）。
		• 四季彩・網美運河島 (photogenic-canal-island)：切換播放 /audio/bgm/canal-breeze.mp3（抒情治癒溪水微風曲；若音檔尚未上傳則自動沿用 island-country.mp3）。
		• 演歌與 J-POP 歌姬／歌王島 (karaoke-island)：
			• 登島瀏覽／舞廳漫遊／選歌大廳時：自動切換播放專屬的 /audio/bgm/karaoke-lounge.mp3（現代動感 Nu-Disco / Funk 派對舞池純音樂；若尚未上傳則自動沿用 island-country.mp3）。
			• 按下「開始練唱」進行卡拉 OK 時：自動淡出背景 Disco BGM 讓位給歌曲伴奏；演唱結束或停止後自動恢復 karaoke-lounge.mp3。
		• 動詞歌牌道場進行中：自動淡出世界 BGM，交由道場專屬 /audio/bgm/dojo-bgm.mp3 接手，離開道場後自動恢復。
                • 《單字冒險島》(/vocab-rpg)：三首 Suno 專屬 BGM，僅在玩家進入本島後按需載入，全程共用同一個 <audio> 實例與 0.8 秒淡入／淡出切換，並完整受全站「BGM 開/關」與音量控制：
                        • 浮空島地圖、行前整備角色欄與道具屋／茶屋：/audio/vocab-rpg/island_shop.mp3。
                        • 一般單字妖怪戰鬥（第 1～10 關與第 12 關錯題淨化戰）：/audio/vocab-rpg/battle_normal.mp3。
                        • 守關首領 Boss 決戰（第 11 關）：/audio/vocab-rpg/battle_boss.mp3。
                        • 離開 /vocab-rpg 返回群島總覽時自動淡出並恢復 /audio/bgm/island-country.mp3；瀏覽器切到背景（visibilitychange）時暫停，回到前景再續播。
2. 瀏覽器自動播放政策處理與右上角控制膠囊：
	• 在首頁右上角工具列加入精巧的 [ 🎵 BGM 開/關 | 🔊 音效 開/關 ] 控制按鈕。
	• 玩家首次點擊網頁任意位置（如關閉新手導覽或點擊島嶼）且未設定靜音時，自動柔和淡入播放 BGM。
完成後請執行 npm run build 確認零錯誤通過，並建立 Pull Request。

三、《單字冒險島》戰鬥打擊音效（Web Audio API 即時合成，零延遲）

實作位於 src/features/audio/sfx/vocabBattle.ts，並由 src/utils/soundEffects.ts 相容匯出；合成原語（振盪器音符與白噪音）抽離在 src/features/audio/sfx/synth.ts，維持單檔 ≤ 400 行。全部音效受全站「音效 開/關」狀態控制，音量刻意壓低，連續作答也不刺耳：
1. playVocabCast()：答對施法時播放清脆風鈴高音＋能量升空滑音。
2. playVocabHit(isCrit)：光球命中妖怪的日式太鼓低沉重擊；暴擊（4 秒內會心一擊）時疊加清脆鈴響。
3. playVocabUltimate()：釋放「言靈・奧義」的和風大鼓滾奏＋和弦共鳴。
4. playVocabMiss()：答錯受傷的柔和低音木魚提示音。
5. playShopEquip()：道具屋購買／穿脫裝備的清脆木琴雙音＋金幣叮噹聲。

觸發點：BattleView 依作答結果呼叫施法／命中／受傷音效，奧義按鈕走 playVocabUltimate()；VocabRpgIslandPage 於購買成功與穿脫裝備時呼叫 playShopEquip()。所有音效沿用全站共用 AudioContext 單例，不新增任何 Audio 元素或外部音檔。
