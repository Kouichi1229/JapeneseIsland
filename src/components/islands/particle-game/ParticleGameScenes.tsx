/**
 * ParticleGameScenes.tsx — Japanese Island 助詞小遊戲場景美術模組（2026-12-22 定案）
 *
 * 用法（OpenHands 只需 import 呼叫，不要重畫）：
 *   import { ParticleScene } from "./ParticleGameScenes";
 *   <ParticleScene id="q4-ng" />            // 鯨魚擱淺
 *   <ParticleScene id="q1-ok" className="w-full h-auto" />
 *
 * sceneId 對照（12 題 × 3 景 = 36 景，viewBox 統一 0 0 400 240）：
 *   每題另有 qN-idle 待選圖：還沒選助詞前顯示（同場景同主角待機＋「？」泡泡，不劇透答案），選後切換 qN-ok/qN-ng（q11 切 q11-he/q11-ni）。
 *   q1-ok/q1-ng  私は学生です（は 平平自我介紹／が 演成舞台劇主角）
 *   q2-ok/q2-ng  主役が来ました（が 主角登場／は 站著沒人介紹）
 *   q3-ok/q3-ng  象は鼻が長い（は／が 聚光燈比鼻子）
 *   q4-ok/q4-ng  クジラは海で泳いでいる（で 游泳／に 擱淺）★必出題
 *   q5-ok/q5-ng  猫は屋根の上で遊んでいる（で 玩／に 被釘住）
 *   q6-ok/q6-ng  本は机の上にあります（に 靜置／で 書跳舞）
 *   q7-ok/q7-ng  駅で友達に会いました（で 見面／に 朋友被釘柱子）
 *   q8-ok/q8-ng  音が聞こえます（が 自然聽見／を 耳朵伸長抓聲音）
 *   q9-ok/q9-ng  山が見えます（が 看得見／を 伸手抓山）
 *   q10-ok/q10-ng ご飯を食べました（を 自己吃／が 飯自己跳過來）
 *   q11-he/q11-ni 学校へ／に行きます（へ 還在路上／に 已抵達，兩者都對）
 *   q12-ok/q12-ng 電車は駅に着きました（に 抵達／へ 飛過去還沒停）
 *
 * 美術規格：Q 版精緻插畫風、全部純色填色＋手疊陰影層、無 SVG gradient
 * （漸層在部分預覽環境會消失，實測過）、無外部依賴、無外部圖片。
 * 動畫已內建（2026-12-22）：場景內群組帶 pg-* class，元件自動注入
 * PARTICLE_SCENE_CSS（CSS keyframes）；尊重 prefers-reduced-motion。
 * 角色造型已經過站長審美定案，不要改造型。
 * 每景另有「為什麼動畫是這樣」文案：PARTICLE_SCENE_EXPLANATIONS（見下方）。
 */
import React from "react";

export type ParticleSceneId =
  | "q1-idle"
  | "q1-ok"
  | "q1-ng"
  | "q2-idle"
  | "q2-ok"
  | "q2-ng"
  | "q3-idle"
  | "q3-ok"
  | "q3-ng"
  | "q4-idle"
  | "q4-ok"
  | "q4-ng"
  | "q5-idle"
  | "q5-ok"
  | "q5-ng"
  | "q6-idle"
  | "q6-ok"
  | "q6-ng"
  | "q7-idle"
  | "q7-ok"
  | "q7-ng"
  | "q8-idle"
  | "q8-ok"
  | "q8-ng"
  | "q9-idle"
  | "q9-ok"
  | "q9-ng"
  | "q10-idle"
  | "q10-ok"
  | "q10-ng"
  | "q11-idle"
  | "q11-he"
  | "q11-ni"
  | "q12-idle"
  | "q12-ok"
  | "q12-ng";

export const PARTICLE_SCENE_LABELS: Record<ParticleSceneId, string> = {
  "q1-idle": "Q1 待選：女孩在教室等介紹",
  "q1-ok": "Q1 私は学生です（答對・は）平平自我介紹",
  "q1-ng": "Q1 選が：演成舞台劇主角",
  "q2-idle": "Q2 待選：幕半拉、主角在幕邊探頭",
  "q2-ok": "Q2 主役が来ました（答對・が）主角隆重登場",
  "q2-ng": "Q2 選は：主角站著沒人介紹",
  "q3-idle": "Q3 待選：大象站著鼻子垂著",
  "q3-ok": "Q3 象は鼻が長い（答對・は）",
  "q3-ng": "Q3 選が：聚光燈下比鼻子",
  "q4-idle": "Q4 待選：鯨魚探出平靜海面",
  "q4-ok": "Q4 クジラは海で泳いでいる（答對・で）",
  "q4-ng": "Q4 選に：鯨魚擱淺",
  "q5-idle": "Q5 待選：貓坐屋頂看毛線球",
  "q5-ok": "Q5 猫は屋根の上で遊んでいる（答對・で）",
  "q5-ng": "Q5 選に：貓被釘住",
  "q6-idle": "Q6 待選：書在桌上、檯燈未亮",
  "q6-ok": "Q6 本は机の上にあります（答對・に）",
  "q6-ng": "Q6 選で：書自己跳舞",
  "q7-idle": "Q7 待選：月台上朋友還在遠處",
  "q7-ok": "Q7 駅で友達に会いました（答對・で）",
  "q7-ng": "Q7 選に：朋友被釘在柱子上",
  "q8-idle": "Q8 待選：女孩側耳、音符還沒飄近",
  "q8-ok": "Q8 音が聞こえます（答對・が）",
  "q8-ng": "Q8 選を：耳朵伸長去抓聲音",
  "q9-idle": "Q9 待選：山在遠方、女孩還沒看",
  "q9-ok": "Q9 山が見えます（答對・が）",
  "q9-ng": "Q9 選を：伸手去抓山",
  "q10-idle": "Q10 待選：飯碗冒熱氣、還沒拿筷子",
  "q10-ok": "Q10 ご飯を食べました（答對・を）",
  "q10-ng": "Q10 選が：飯自己跳過來",
  "q11-idle": "Q11 待選：女孩站在路口看學校",
  "q11-he": "Q11 学校へ行きます（へ・方向，還在路上）",
  "q11-ni": "Q11 学校に行きます（に・已抵達校門口）",
  "q12-idle": "Q12 待選：電車在遠處、還沒進站",
  "q12-ok": "Q12 電車は駅に着きました（答對・に）",
  "q12-ng": "Q12 選へ：電車飛過去還沒停",
};

/**
 * 每景的「為什麼動畫是這樣」文案（2026-12-22 站長要求加入）：
 * 遊戲演完動畫後顯示對應文案，講「選了這個助詞 → 畫面為什麼變這樣」。
 *   import { ParticleScene, PARTICLE_SCENE_EXPLANATIONS } from "./ParticleGameScenes";
 *   <ParticleScene id={sceneId} />
 *   <p>{PARTICLE_SCENE_EXPLANATIONS[sceneId]}</p>
 * 待選圖（qN-idle）無文案，EXPLANATIONS 中為 undefined，顯示前請判空。
 */
export const PARTICLE_SCENE_EXPLANATIONS: Partial<Record<ParticleSceneId, string>> = {
  "q1-ok": "選は，廣角光平平打開：「我呢，是學生喔。」只是介紹自己，不用全場起立鼓掌。",
  "q1-ng": "選が，聚光燈立刻打下來！が最愛把人推上台，自我介紹硬是演成主角登場，全場轉頭。",
  "q2-ok": "問「誰來了？」就要用が把答案推出來——幕拉開、聚光燈打好，主角隆重登場！",
  "q2-ng": "選は像把主角晾在台上不介紹，廣角光平平照著，觀眾等到打哈欠：到底誰來了？",
  "q3-ok": "は先把大象請上台當主題，再慢慢講牠的鼻子多長，像介紹一位老朋友。",
  "q3-ng": "選が，聚光燈把大象推出來跟兔子比鼻子！が一出場就愛分高下，這裡只是講特徵啦。",
  "q4-ok": "で是動作的舞台，海一變舞台，鯨魚立刻游起來，噴水都開心到冒泡。",
  "q4-ng": "に是把東西釘在一個點上，鯨魚一選就被釘在岸邊，游不動，只能擱淺掙扎。",
  "q5-ok": "で把屋頂變成遊樂場，貓一上台就追著毛線球玩，尾巴搖到停不下來。",
  "q5-ng": "に的釘子一釘下去，貓瞬間僵在屋頂，只剩眼睛眨啊眨：我只是想玩啊……",
  "q6-ok": "に是存在的落點，書乖乖待在桌上那個點，安安靜靜，這才叫「あります」。",
  "q6-ng": "選で等於把桌子變舞台，書立刻長手長腳跳起舞——可是書不會自己動啊！",
  "q7-ok": "で是事情發生的舞台，車站一開場，兩個人就開心見面，愛心都冒出來了。",
  "q7-ng": "に一釘，朋友直接被釘在車站柱子上等你，見面變標本，誰還抱得到？",
  "q8-ok": "が像聲音自己飄進耳朵，不用抓、不用追，閉上眼睛就聽見了。",
  "q8-ng": "を是伸手去抓東西，耳朵只好伸得老長去撈聲音，聲音嚇得一直躲。",
  "q9-ok": "が讓山自己出現在眼前，像風景主動跳出來跟你打招呼，看得見就是這麼自然。",
  "q9-ng": "選を，手就得伸出去抓山！山那麼大一座，你抓得住嗎？它只好往後躲。",
  "q10-ok": "を是自己動手抓住對象，筷子夾起飯送進嘴裡，這口飯是你親手吃的。",
  "q10-ng": "選が，飯以為自己是主角，整碗跳起來往你嘴裡衝——吃飯不用這麼主動啦！",
  "q11-he": "へ是箭頭，只負責指方向：「往學校那邊去！」人還在路上，慢慢走。",
  "q11-ni": "に是落點，人已經站在校門口那個點上，打勾完成：我到學校了！",
  "q12-ok": "に是抵達的落點，電車滑進站、穩穩停在那個點上，這才叫「着きました」。",
  "q12-ng": "へ只有方向沒有煞車，電車朝車站飛過去還停不下來，過站啦！",
};

/** 每景的 SVG 內部標記（不含外層 <svg>），需要自行組裝時可用。 */
export const PARTICLE_SCENES: Record<ParticleSceneId, string> = {
  "q1-idle": `<rect width="400" height="240" fill="#fff3d6" /><rect y="188" width="400" height="52" fill="#f2d492" /><rect x="36" y="36" width="110" height="78" rx="8" fill="#ffffff" /><rect x="46" y="46" width="90" height="58" fill="#aee3f7" /><circle cx="112" cy="62" r="13" fill="#ffd95e" /><path d="M46 104 L76 76 L96 94 L112 80 L136 104Z" fill="#6fb83a" /><rect x="268" y="44" width="88" height="60" rx="6" fill="#3f7d4e" /><path d="M282 64 h60 M282 80 h44" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".85" /><g class="pg-breathe"><g transform="translate(190 88) scale(0.92)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><g class="pg-float"><g transform="translate(272 150)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q1-ok": `<rect width="400" height="240" fill="#fff3d6" /><rect y="188" width="400" height="52" fill="#f2d492" />
<rect x="36" y="36" width="110" height="78" rx="8" fill="#ffffff" /><rect x="46" y="46" width="90" height="58" fill="#aee3f7" /><g class="pg-pulse"><circle cx="112" cy="62" r="13" fill="#ffd95e" /></g><path d="M46 104 L76 76 L96 94 L112 80 L136 104Z" fill="#6fb83a" />
<rect x="268" y="44" width="88" height="60" rx="6" fill="#3f7d4e" /><path d="M282 64 h60 M282 80 h44" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".85" />
<g class="pg-breathe"><g transform="translate(200 86) scale(0.92 0.92)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q50 10 56 -22" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="57" cy="-26" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g>
</g><g transform="translate(258 150)"><rect x="-30" y="-20" width="60" height="42" rx="5" fill="#4a90c9" /><rect x="-22" y="-12" width="44" height="7" rx="3" fill="#ffffff" /><rect x="-22" y="0" width="32" height="7" rx="3" fill="#cdeefb" /></g>`,
  "q1-ng": `<rect width="400" height="240" fill="#2b2350" />
<path d="M0 0 H74 Q58 120 76 240 H0Z M400 0 H326 Q342 120 324 240 H400Z" fill="#c93b4a" />
<path d="M22 0 Q14 120 26 240 M378 0 Q386 120 374 240" stroke="#9c2735" stroke-width="7" fill="none" />
<g class="pg-spot"><polygon points="200,14 116,224 284,224" fill="#ffe89a" opacity=".5" />
</g><ellipse cx="200" cy="224" rx="92" ry="14" fill="#ffe89a" />
<g class="pg-twinkle"><path d="M104 52 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4Z M298 40 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3Z" fill="#ffd95e" /></g><g class="pg-bounce"><g transform="translate(200 92) scale(0.95 0.95)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-52 6 -58 -26 M20 26 Q52 2 60 -30" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-59" cy="-30" r="8" fill="#ffdcbd" /><circle cx="61" cy="-34" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g></g><g class="pg-sway"><g fill="#26303d"><circle cx="96" cy="222" r="20" /><circle cx="150" cy="230" r="22" /><circle cx="256" cy="230" r="22" /><circle cx="310" cy="222" r="20" /></g>
</g><g fill="#ffe3c4"><circle cx="104" cy="214" r="5" /><circle cx="302" cy="214" r="5" /></g>`,
  "q2-idle": `<rect width="400" height="240" fill="#3a3260" /><ellipse cx="200" cy="224" rx="92" ry="14" fill="#5a5185" /><g class="pg-breathe"><g transform="translate(292 96) scale(0.82)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><path d="M0 0 H150 Q132 120 152 240 H0Z M400 0 H318 Q330 120 316 240 H400Z" fill="#a83240" /><path d="M36 0 Q26 120 40 240 M96 0 Q86 120 100 240 M364 0 Q372 120 362 240" stroke="#7e2230" stroke-width="7" fill="none" /><g class="pg-float"><g transform="translate(200 104)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q2-ok": `<rect width="400" height="240" fill="#2b2350" />
<path d="M0 0 H74 Q58 120 76 240 H0Z M400 0 H326 Q342 120 324 240 H400Z" fill="#c93b4a" />
<path d="M22 0 Q14 120 26 240 M378 0 Q386 120 374 240" stroke="#9c2735" stroke-width="7" fill="none" />
<g class="pg-spot"><polygon points="200,14 116,224 284,224" fill="#ffe89a" opacity=".5" />
</g><ellipse cx="200" cy="224" rx="92" ry="14" fill="#ffe89a" />
<g class="pg-twinkle"><path d="M104 52 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4Z M298 40 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3Z" fill="#ffd95e" /></g><g class="pg-bounce"><g transform="translate(200 92) scale(0.95 0.95)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-52 6 -58 -26 M20 26 Q52 2 60 -30" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-59" cy="-30" r="8" fill="#ffdcbd" /><circle cx="61" cy="-34" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g></g>`,
  "q2-ng": `<rect width="400" height="240" fill="#453d6e" />
<path d="M0 0 H74 Q58 120 76 240 H0Z M400 0 H326 Q342 120 324 240 H400Z" fill="#a83240" />
<rect x="76" y="0" width="248" height="240" fill="#fff3c4" opacity=".25" />
<ellipse cx="200" cy="224" rx="92" ry="14" fill="#8d84b8" /><g transform="translate(200 92) scale(0.95 0.95)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g><g class="pg-tick"><g transform="translate(292 66)"><circle r="24" fill="#ffffff" /><circle r="24" fill="none" stroke="#8a97a8" stroke-width="5" /><path d="M0 0 v-14 M0 0 h10" stroke="#333a44" stroke-width="4" stroke-linecap="round" /></g>
</g><g class="pg-fade"><text x="104" y="86" font-size="34" fill="#ffffff" font-family="sans-serif">…</text></g>`,
  "q3-idle": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><rect y="176" width="400" height="64" fill="#8fce6a" /><path d="M0 190 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#6fb83a" stroke-width="7" fill="none" /><g fill="#5da83a"><path d="M36 240 l10 -34 10 34Z" /><path d="M338 240 l10 -34 10 34Z" /></g><g class="pg-breathe"><g transform="translate(190 104) scale(1.0)">
<ellipse cx="0" cy="96" rx="86" ry="10" fill="#000000" opacity=".13" />
<path d="M-78 10 Q-104 34 -92 62" stroke="#8fa3bd" stroke-width="10" fill="none" stroke-linecap="round" />
<ellipse cx="-8" cy="18" rx="82" ry="62" fill="#9db2cc" />
<ellipse cx="-34" cy="2" rx="46" ry="42" fill="#aebfd6" />
<rect x="-58" y="58" width="30" height="38" rx="12" fill="#8fa3bd" /><rect x="18" y="58" width="30" height="38" rx="12" fill="#8fa3bd" />
<path d="M-58 88 h30 M18 88 h30" stroke="#7488a3" stroke-width="5" stroke-linecap="round" />
<circle cx="48" cy="-24" r="46" fill="#a9bcd4" />
<path d="M14 -58 Q-28 -52 -30 -8 Q-28 34 12 38 Q34 10 30 -24 Q28 -52 14 -58Z" fill="#8fa3bd" />
<path d="M8 -46 Q-16 -40 -17 -8 Q-16 22 8 26 Q22 2 19 -22 Q17 -42 8 -46Z" fill="#f2b8c6" />
<g class="pg-trunk"><path d="M58 -14 Q102 2 96 52 Q92 84 66 88" stroke="#8fa3bd" stroke-width="24" fill="none" stroke-linecap="round" /><path d="M58 -14 Q102 2 96 52" stroke="#a9bcd4" stroke-width="10" fill="none" stroke-linecap="round" />
</g><path d="M62 8 Q84 18 92 34 Q74 36 60 24Z" fill="#ffffff" />
<ellipse cx="52" cy="-30" rx="8" ry="10" fill="#26303d" /><circle cx="49" cy="-34" r="3" fill="#ffffff" />
<path d="M40 -46 q10 -6 20 -2" stroke="#7488a3" stroke-width="4" fill="none" stroke-linecap="round" />
<ellipse cx="34" cy="-8" rx="11" ry="7" fill="#f6a08f" opacity=".65" /></g></g><g class="pg-float"><g transform="translate(316 64)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q3-ok": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><rect y="176" width="400" height="64" fill="#8fce6a" /><path d="M0 190 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#6fb83a" stroke-width="7" fill="none" />
<g fill="#5da83a"><path d="M36 240 l10 -34 10 34Z" /><path d="M338 240 l10 -34 10 34Z" /></g><g class="pg-breathe"><g transform="translate(188 104) scale(1.02)">
<ellipse cx="0" cy="96" rx="86" ry="10" fill="#000000" opacity=".13" />
<path d="M-78 10 Q-104 34 -92 62" stroke="#8fa3bd" stroke-width="10" fill="none" stroke-linecap="round" />
<ellipse cx="-8" cy="18" rx="82" ry="62" fill="#9db2cc" />
<ellipse cx="-34" cy="2" rx="46" ry="42" fill="#aebfd6" />
<rect x="-58" y="58" width="30" height="38" rx="12" fill="#8fa3bd" /><rect x="18" y="58" width="30" height="38" rx="12" fill="#8fa3bd" />
<path d="M-58 88 h30 M18 88 h30" stroke="#7488a3" stroke-width="5" stroke-linecap="round" />
<circle cx="48" cy="-24" r="46" fill="#a9bcd4" />
<path d="M14 -58 Q-28 -52 -30 -8 Q-28 34 12 38 Q34 10 30 -24 Q28 -52 14 -58Z" fill="#8fa3bd" />
<path d="M8 -46 Q-16 -40 -17 -8 Q-16 22 8 26 Q22 2 19 -22 Q17 -42 8 -46Z" fill="#f2b8c6" />
<g class="pg-trunk"><path d="M58 -14 Q102 2 96 52 Q92 84 66 88" stroke="#8fa3bd" stroke-width="24" fill="none" stroke-linecap="round" /><path d="M58 -14 Q102 2 96 52" stroke="#a9bcd4" stroke-width="10" fill="none" stroke-linecap="round" />
</g><path d="M62 8 Q84 18 92 34 Q74 36 60 24Z" fill="#ffffff" />
<ellipse cx="52" cy="-30" rx="8" ry="10" fill="#26303d" /><circle cx="49" cy="-34" r="3" fill="#ffffff" />
<path d="M40 -46 q10 -6 20 -2" stroke="#7488a3" stroke-width="4" fill="none" stroke-linecap="round" />
<ellipse cx="34" cy="-8" rx="11" ry="7" fill="#f6a08f" opacity=".65" /></g></g>`,
  "q3-ng": `<rect width="400" height="240" fill="#2b2350" />
<path d="M0 0 H74 Q58 120 76 240 H0Z M400 0 H326 Q342 120 324 240 H400Z" fill="#c93b4a" />
<path d="M22 0 Q14 120 26 240 M378 0 Q386 120 374 240" stroke="#9c2735" stroke-width="7" fill="none" />
<g class="pg-spot"><polygon points="200,14 116,224 284,224" fill="#ffe89a" opacity=".5" />
</g><ellipse cx="200" cy="224" rx="92" ry="14" fill="#ffe89a" />
<g class="pg-twinkle"><path d="M104 52 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4Z M298 40 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3Z" fill="#ffd95e" /></g><g class="pg-sway"><g transform="translate(178 108) scale(0.94)">
<ellipse cx="0" cy="96" rx="86" ry="10" fill="#000000" opacity=".13" />
<path d="M-78 10 Q-104 34 -92 62" stroke="#8fa3bd" stroke-width="10" fill="none" stroke-linecap="round" />
<ellipse cx="-8" cy="18" rx="82" ry="62" fill="#9db2cc" />
<ellipse cx="-34" cy="2" rx="46" ry="42" fill="#aebfd6" />
<rect x="-58" y="58" width="30" height="38" rx="12" fill="#8fa3bd" /><rect x="18" y="58" width="30" height="38" rx="12" fill="#8fa3bd" />
<path d="M-58 88 h30 M18 88 h30" stroke="#7488a3" stroke-width="5" stroke-linecap="round" />
<circle cx="48" cy="-24" r="46" fill="#a9bcd4" />
<path d="M14 -58 Q-28 -52 -30 -8 Q-28 34 12 38 Q34 10 30 -24 Q28 -52 14 -58Z" fill="#8fa3bd" />
<path d="M8 -46 Q-16 -40 -17 -8 Q-16 22 8 26 Q22 2 19 -22 Q17 -42 8 -46Z" fill="#f2b8c6" />
<g class="pg-trunk"><path d="M58 -18 Q104 -30 112 -78" stroke="#8fa3bd" stroke-width="24" fill="none" stroke-linecap="round" /><path d="M58 -18 Q104 -30 112 -78" stroke="#a9bcd4" stroke-width="10" fill="none" stroke-linecap="round" />
</g><path d="M62 8 Q84 18 92 34 Q74 36 60 24Z" fill="#ffffff" />
<ellipse cx="52" cy="-30" rx="8" ry="10" fill="#26303d" /><circle cx="49" cy="-34" r="3" fill="#ffffff" />
<path d="M40 -46 q10 -6 20 -2" stroke="#7488a3" stroke-width="4" fill="none" stroke-linecap="round" />
<ellipse cx="34" cy="-8" rx="11" ry="7" fill="#f6a08f" opacity=".65" /></g></g><g class="pg-bounce pg-d1"><g transform="translate(322 150)"><ellipse cx="0" cy="34" rx="30" ry="34" fill="#f2f2f2" /><circle cx="0" cy="-16" r="26" fill="#ffffff" />
<path d="M-14 -38 q-8 -34 6 -44 q10 18 4 42 M12 -38 q2 -36 16 -42 q6 20 -6 42" fill="#ffffff" /><path d="M-11 -40 q-4 -24 3 -32 M13 -40 q2 -24 10 -30" stroke="#f2b8c6" stroke-width="6" fill="none" stroke-linecap="round" />
<circle cx="-9" cy="-18" r="4" fill="#33241c" /><circle cx="10" cy="-18" r="4" fill="#33241c" /><ellipse cx="0" cy="-6" rx="5" ry="4" fill="#f28b98" />
<ellipse cx="-18" cy="-4" rx="7" ry="4.5" fill="#ffb59d" /><ellipse cx="19" cy="-4" rx="7" ry="4.5" fill="#ffb59d" /></g>
</g><g class="pg-wiggle"><g transform="translate(282 58) rotate(24)"><rect x="-8" y="-46" width="16" height="92" rx="4" fill="#ffd95e" /><path d="M-8 -30 h9 M-8 -10 h9 M-8 10 h9 M-8 30 h9" stroke="#b8860b" stroke-width="3" /></g></g>`,
  "q4-idle": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="352" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="352" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><path d="M0 168 Q50 154 100 168 T200 168 T300 168 T400 168 V240 H0Z" fill="#2f9ec9" /><g class="pg-bob-sm"><g transform="translate(196 166) scale(0.94)"><path d="M92 -22 Q116 -52 112 -88 Q136 -66 140 -40 Q162 -58 182 -56 Q176 -20 142 -4 Q112 8 92 -2Z" fill="#1d4e6e" />
<path d="M-134 22 Q-140 -48 -50 -70 Q54 -88 104 -32 Q134 0 108 34 Q74 76 -18 78 Q-106 78 -134 22Z" fill="#245b80" />
<path d="M-114 42 Q-42 80 68 52 Q98 42 108 30 Q96 68 28 76 Q-68 84 -114 42Z" fill="#ffffff" />
<path d="M-96 52 Q-20 82 76 46 M-74 62 Q-6 84 58 56 M-44 70 Q8 82 44 64" stroke="#245b80" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".75" />
<g fill="#9fc6dd"><circle cx="-118" cy="-28" r="3" /><circle cx="-106" cy="-40" r="2.5" /><circle cx="-124" cy="-12" r="2.5" /><circle cx="88" cy="-8" r="3" /><circle cx="98" cy="6" r="2.5" /><circle cx="78" cy="4" r="2.2" /></g>
<path d="M14 50 Q38 84 72 78 Q56 108 20 92 Q2 74 14 50Z" fill="#1d4e6e" />
<ellipse cx="-82" cy="-14" rx="9" ry="11" fill="#10293d" /><circle cx="-85" cy="-19" r="3.6" fill="#ffffff" /><path d="M-114 18 Q-94 36 -66 26" stroke="#10293d" stroke-width="6" fill="none" stroke-linecap="round" /><ellipse cx="-44" cy="12" rx="13" ry="8.5" fill="#f6a08f" opacity=".8" /></g></g><path d="M0 196 Q50 184 100 196 T200 196 T300 196 T400 196 V240 H0Z" fill="#2f9ec9" opacity=".92" /><path d="M24 214 Q70 204 116 214 M252 222 Q300 212 348 222" stroke="#bde9f8" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8" /><g class="pg-float"><g transform="translate(96 74)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q4-ok": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="352" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="352" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><path d="M0 156 Q50 138 100 156 T200 156 T300 156 T400 156 V240 H0Z" fill="#2f9ec9" /><g class="pg-bob"><g transform="translate(200 148) scale(0.96) rotate(0)"><g class="pg-spout"><ellipse cx="-46" cy="-118" rx="3.2" ry="8" fill="#1d4e6e" transform="rotate(-32.199999999999996 -46 -118)" /><ellipse cx="-30" cy="-132" rx="3.2" ry="6" fill="#1d4e6e" transform="rotate(-21.0 -30 -132)" /><ellipse cx="-12" cy="-140" rx="3.2" ry="8" fill="#1d4e6e" transform="rotate(-8.399999999999999 -12 -140)" /><ellipse cx="6" cy="-142" rx="3.2" ry="6" fill="#1d4e6e" transform="rotate(4.199999999999999 6 -142)" /><ellipse cx="24" cy="-134" rx="3.2" ry="8" fill="#1d4e6e" transform="rotate(16.799999999999997 24 -134)" /><ellipse cx="40" cy="-120" rx="3.2" ry="6" fill="#1d4e6e" transform="rotate(28.0 40 -120)" /><ellipse cx="-38" cy="-100" rx="3.2" ry="8" fill="#1d4e6e" transform="rotate(-26.599999999999998 -38 -100)" /><ellipse cx="-20" cy="-112" rx="3.2" ry="6" fill="#1d4e6e" transform="rotate(-14.0 -20 -112)" /><ellipse cx="0" cy="-116" rx="3.2" ry="8" fill="#1d4e6e" transform="rotate(0.0 0 -116)" /><ellipse cx="18" cy="-112" rx="3.2" ry="6" fill="#1d4e6e" transform="rotate(12.6 18 -112)" /><ellipse cx="34" cy="-100" rx="3.2" ry="8" fill="#1d4e6e" transform="rotate(23.799999999999997 34 -100)" /><ellipse cx="-26" cy="-86" rx="3.2" ry="6" fill="#1d4e6e" transform="rotate(-18.2 -26 -86)" /><ellipse cx="-8" cy="-94" rx="3.2" ry="8" fill="#1d4e6e" transform="rotate(-5.6 -8 -94)" /><ellipse cx="10" cy="-94" rx="3.2" ry="6" fill="#1d4e6e" transform="rotate(7.0 10 -94)" /><ellipse cx="26" cy="-84" rx="3.2" ry="8" fill="#1d4e6e" transform="rotate(18.2 26 -84)" />
</g><path d="M92 -22 Q116 -52 112 -88 Q136 -66 140 -40 Q162 -58 182 -56 Q176 -20 142 -4 Q112 8 92 -2Z" fill="#1d4e6e" />
<path d="M-134 22 Q-140 -48 -50 -70 Q54 -88 104 -32 Q134 0 108 34 Q74 76 -18 78 Q-106 78 -134 22Z" fill="#245b80" />
<path d="M-114 42 Q-42 80 68 52 Q98 42 108 30 Q96 68 28 76 Q-68 84 -114 42Z" fill="#ffffff" />
<path d="M-96 52 Q-20 82 76 46 M-74 62 Q-6 84 58 56 M-44 70 Q8 82 44 64" stroke="#245b80" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".75" />
<g fill="#9fc6dd"><circle cx="-118" cy="-28" r="3" /><circle cx="-106" cy="-40" r="2.5" /><circle cx="-124" cy="-12" r="2.5" /><circle cx="88" cy="-8" r="3" /><circle cx="98" cy="6" r="2.5" /><circle cx="78" cy="4" r="2.2" /></g>
<path d="M14 50 Q38 84 72 78 Q56 108 20 92 Q2 74 14 50Z" fill="#1d4e6e" />
<ellipse cx="-82" cy="-14" rx="9" ry="11" fill="#10293d" /><circle cx="-85" cy="-19" r="3.6" fill="#ffffff" /><path d="M-114 18 Q-94 36 -66 26" stroke="#10293d" stroke-width="6" fill="none" stroke-linecap="round" /><ellipse cx="-44" cy="12" rx="13" ry="8.5" fill="#f6a08f" opacity=".8" /></g></g><g class="pg-drift"><path d="M0 206 Q50 192 100 206 T200 206 T300 206 T400 206 M0 228 Q50 217 100 228 T200 228 T300 228 T400 228" stroke="#bde9f8" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85" /></g>`,
  "q4-ng": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="352" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="352" cy="38" r="21" fill="#ffd95e" /><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /><path d="M0 172 Q140 150 400 172 V240 H0Z" fill="#f2d492" /><path d="M0 174 Q70 162 140 172" stroke="#4db8dd" stroke-width="9" fill="none" stroke-linecap="round" /><g class="pg-struggle"><g transform="translate(200 148) scale(0.96) rotate(-12)">
<path d="M92 -22 Q116 -52 112 -88 Q136 -66 140 -40 Q162 -58 182 -56 Q176 -20 142 -4 Q112 8 92 -2Z" fill="#1d4e6e" />
<path d="M-134 22 Q-140 -48 -50 -70 Q54 -88 104 -32 Q134 0 108 34 Q74 76 -18 78 Q-106 78 -134 22Z" fill="#245b80" />
<path d="M-114 42 Q-42 80 68 52 Q98 42 108 30 Q96 68 28 76 Q-68 84 -114 42Z" fill="#ffffff" />
<path d="M-96 52 Q-20 82 76 46 M-74 62 Q-6 84 58 56 M-44 70 Q8 82 44 64" stroke="#245b80" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".75" />
<g fill="#9fc6dd"><circle cx="-118" cy="-28" r="3" /><circle cx="-106" cy="-40" r="2.5" /><circle cx="-124" cy="-12" r="2.5" /><circle cx="88" cy="-8" r="3" /><circle cx="98" cy="6" r="2.5" /><circle cx="78" cy="4" r="2.2" /></g>
<path d="M14 50 Q38 84 72 78 Q56 108 20 92 Q2 74 14 50Z" fill="#1d4e6e" />
<path d="M-94 -24 l20 18 M-74 -24 l-20 18" stroke="#10293d" stroke-width="7" stroke-linecap="round" /><path d="M-110 24 q16 -12 32 0" stroke="#10293d" stroke-width="6" fill="none" stroke-linecap="round" /><ellipse cx="-44" cy="12" rx="13" ry="8.5" fill="#f6a08f" opacity=".8" /></g></g><ellipse cx="104" cy="224" rx="28" ry="6" fill="#dfbd78" /><ellipse cx="312" cy="230" rx="36" ry="7" fill="#dfbd78" />`,
  "q5-idle": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><path d="M24 240 L200 118 L376 240Z" fill="#c96f4a" /><path d="M78 208 L322 208 M116 172 L284 172" stroke="#a85535" stroke-width="6" stroke-linecap="round" /><g class="pg-breathe"><g transform="translate(182 104) scale(0.9)">
<ellipse cx="0" cy="102" rx="58" ry="8" fill="#000000" opacity=".14" />
<g class="pg-wag"><path d="M-58 58 Q-96 52 -92 6 Q-90 -22 -70 -30" stroke="#33343b" stroke-width="17" fill="none" stroke-linecap="round" />
</g><ellipse cx="0" cy="42" rx="56" ry="58" fill="#3d3e46" />
<ellipse cx="-22" cy="30" rx="26" ry="42" fill="#33343b" />
<ellipse cx="20" cy="52" rx="24" ry="38" fill="#f3e3cf" />
<path d="M-40 88 q14 10 30 4 M22 94 q16 6 30 -4" stroke="#22232a" stroke-width="4" fill="none" stroke-linecap="round" />
<circle cx="2" cy="-34" r="50" fill="#45464f" />
<path d="M-42 -62 L-52 -108 Q-24 -100 -10 -76Z M44 -64 L58 -108 Q28 -102 14 -78Z" fill="#3a3b43" />
<path d="M-40 -70 L-46 -98 Q-28 -92 -18 -76Z M42 -72 L50 -98 Q32 -94 22 -78Z" fill="#f49aa4" />
<path d="M-16 -82 v14 M2 -86 v16 M20 -82 v14" stroke="#22232a" stroke-width="5" stroke-linecap="round" />
<ellipse cx="-19" cy="-34" rx="13" ry="15" fill="#d9c53a" /><ellipse cx="24" cy="-34" rx="13" ry="15" fill="#d9c53a" />
<ellipse cx="-19" cy="-34" rx="5.5" ry="11" fill="#1c1c1c" /><ellipse cx="24" cy="-34" rx="5.5" ry="11" fill="#1c1c1c" />
<circle cx="-23" cy="-42" r="4" fill="#ffffff" /><circle cx="20" cy="-42" r="4" fill="#ffffff" />
<circle cx="-14" cy="-27" r="2" fill="#ffffff" /><circle cx="29" cy="-27" r="2" fill="#ffffff" />
<path d="M-2 -14 h9 l-4.5 6Z" fill="#f28b98" /><path d="M2 -8 q-2 7 -10 5 M2 -8 q3 7 11 5" stroke="#191a1f" stroke-width="3" fill="none" stroke-linecap="round" />
<path d="M-48 -16 l-24 -4 M-47 -6 l-23 4 M52 -16 l24 -4 M51 -6 l23 4" stroke="#9a9ba3" stroke-width="2.5" stroke-linecap="round" />
<ellipse cx="-34" cy="-10" rx="8" ry="5" fill="#f6a08f" opacity=".45" /><ellipse cx="40" cy="-10" rx="8" ry="5" fill="#f6a08f" opacity=".45" /></g></g><circle cx="296" cy="196" r="19" fill="#e2546a" /><path d="M280 184 Q296 198 312 184 M282 208 Q296 196 310 208" stroke="#ffffff" stroke-width="4" fill="none" /><g class="pg-float"><g transform="translate(300 86)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q5-ok": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="50" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="50" cy="38" r="21" fill="#ffd95e" /><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /><path d="M24 240 L200 118 L376 240Z" fill="#c96f4a" /><path d="M78 208 L322 208 M116 172 L284 172" stroke="#a85535" stroke-width="6" stroke-linecap="round" /><g class="pg-breathe"><g transform="translate(182 104) scale(0.9)">
<ellipse cx="0" cy="102" rx="58" ry="8" fill="#000000" opacity=".14" />
<g class="pg-wag"><path d="M-58 58 Q-96 52 -92 6 Q-90 -22 -70 -30" stroke="#33343b" stroke-width="17" fill="none" stroke-linecap="round" />
</g><ellipse cx="0" cy="42" rx="56" ry="58" fill="#3d3e46" />
<ellipse cx="-22" cy="30" rx="26" ry="42" fill="#33343b" />
<ellipse cx="20" cy="52" rx="24" ry="38" fill="#f3e3cf" />
<path d="M-40 88 q14 10 30 4 M22 94 q16 6 30 -4" stroke="#22232a" stroke-width="4" fill="none" stroke-linecap="round" />
<circle cx="2" cy="-34" r="50" fill="#45464f" />
<path d="M-42 -62 L-52 -108 Q-24 -100 -10 -76Z M44 -64 L58 -108 Q28 -102 14 -78Z" fill="#3a3b43" />
<path d="M-40 -70 L-46 -98 Q-28 -92 -18 -76Z M42 -72 L50 -98 Q32 -94 22 -78Z" fill="#f49aa4" />
<path d="M-16 -82 v14 M2 -86 v16 M20 -82 v14" stroke="#22232a" stroke-width="5" stroke-linecap="round" />
<ellipse cx="-19" cy="-34" rx="13" ry="15" fill="#d9c53a" /><ellipse cx="24" cy="-34" rx="13" ry="15" fill="#d9c53a" />
<ellipse cx="-19" cy="-34" rx="5.5" ry="11" fill="#1c1c1c" /><ellipse cx="24" cy="-34" rx="5.5" ry="11" fill="#1c1c1c" />
<circle cx="-23" cy="-42" r="4" fill="#ffffff" /><circle cx="20" cy="-42" r="4" fill="#ffffff" />
<circle cx="-14" cy="-27" r="2" fill="#ffffff" /><circle cx="29" cy="-27" r="2" fill="#ffffff" />
<path d="M-2 -14 h9 l-4.5 6Z" fill="#f28b98" /><path d="M2 -8 q-2 7 -10 5 M2 -8 q3 7 11 5" stroke="#191a1f" stroke-width="3" fill="none" stroke-linecap="round" />
<path d="M-48 -16 l-24 -4 M-47 -6 l-23 4 M52 -16 l24 -4 M51 -6 l23 4" stroke="#9a9ba3" stroke-width="2.5" stroke-linecap="round" />
<ellipse cx="-34" cy="-10" rx="8" ry="5" fill="#f6a08f" opacity=".45" /><ellipse cx="40" cy="-10" rx="8" ry="5" fill="#f6a08f" opacity=".45" /></g></g><g class="pg-roll"><circle cx="296" cy="194" r="19" fill="#e2546a" /><path d="M280 182 Q296 196 312 182 M282 206 Q296 194 310 206" stroke="#ffffff" stroke-width="4" fill="none" /></g>`,
  "q5-ng": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="50" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="50" cy="38" r="21" fill="#ffd95e" /><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /><path d="M24 240 L200 118 L376 240Z" fill="#c96f4a" /><path d="M78 208 L322 208 M116 172 L284 172" stroke="#a85535" stroke-width="6" stroke-linecap="round" /><g transform="translate(200 108) scale(0.9)">
<ellipse cx="0" cy="102" rx="58" ry="8" fill="#000000" opacity=".14" />
<path d="M-58 58 Q-96 52 -92 6 Q-90 -22 -70 -30" stroke="#33343b" stroke-width="17" fill="none" stroke-linecap="round" />
<ellipse cx="0" cy="42" rx="56" ry="58" fill="#3d3e46" />
<ellipse cx="-22" cy="30" rx="26" ry="42" fill="#33343b" />
<ellipse cx="20" cy="52" rx="24" ry="38" fill="#f3e3cf" />
<path d="M-40 88 q14 10 30 4 M22 94 q16 6 30 -4" stroke="#22232a" stroke-width="4" fill="none" stroke-linecap="round" />
<circle cx="2" cy="-34" r="50" fill="#45464f" />
<path d="M-42 -62 L-52 -108 Q-24 -100 -10 -76Z M44 -64 L58 -108 Q28 -102 14 -78Z" fill="#3a3b43" />
<path d="M-40 -70 L-46 -98 Q-28 -92 -18 -76Z M42 -72 L50 -98 Q32 -94 22 -78Z" fill="#f49aa4" />
<path d="M-16 -82 v14 M2 -86 v16 M20 -82 v14" stroke="#22232a" stroke-width="5" stroke-linecap="round" />
<ellipse cx="-19" cy="-34" rx="13" ry="15" fill="#d9c53a" class="pg-blink" /><ellipse cx="24" cy="-34" rx="13" ry="15" fill="#d9c53a" class="pg-blink" />
<ellipse cx="-19" cy="-34" rx="5.5" ry="11" fill="#1c1c1c" /><ellipse cx="24" cy="-34" rx="5.5" ry="11" fill="#1c1c1c" />
<circle cx="-23" cy="-42" r="4" fill="#ffffff" /><circle cx="20" cy="-42" r="4" fill="#ffffff" />
<circle cx="-14" cy="-27" r="2" fill="#ffffff" /><circle cx="29" cy="-27" r="2" fill="#ffffff" />
<path d="M-2 -14 h9 l-4.5 6Z" fill="#f28b98" /><ellipse cx="2" cy="0" rx="6" ry="7" fill="#7a3b44" />
<path d="M-48 -16 l-24 -4 M-47 -6 l-23 4 M52 -16 l24 -4 M51 -6 l23 4" stroke="#9a9ba3" stroke-width="2.5" stroke-linecap="round" />
<ellipse cx="-34" cy="-10" rx="8" ry="5" fill="#f6a08f" opacity=".45" /><ellipse cx="40" cy="-10" rx="8" ry="5" fill="#f6a08f" opacity=".45" /></g><g class="pg-wiggle"><g><circle cx="202" cy="16" r="14" fill="#e2546a" /><circle cx="197" cy="11" r="4.5" fill="#ffb3bf" /><path d="M202 28 L202 64" stroke="#8a8d96" stroke-width="6" stroke-linecap="round" /></g></g>`,
  "q6-idle": `<rect width="400" height="240" fill="#f7e3c2" /><rect y="176" width="400" height="64" fill="#d9a066" /><rect x="52" y="150" width="296" height="18" rx="6" fill="#a96f3d" /><rect x="72" y="168" width="16" height="58" fill="#8a5a30" /><rect x="312" y="168" width="16" height="58" fill="#8a5a30" /><path d="M330 150 v-42" stroke="#6e7d90" stroke-width="7" stroke-linecap="round" /><path d="M302 108 L316 66 h28 l14 42Z" fill="#8a97a8" /><rect x="312" y="148" width="36" height="8" rx="4" fill="#6e7d90" /><rect x="44" y="44" width="76" height="56" rx="6" fill="#ffffff" /><rect x="52" y="52" width="60" height="40" fill="#aee3f7" /><path d="M52 92 L78 66 L94 82 L104 72 L112 92Z" fill="#6fb83a" /><g class="pg-bob-sm"><g transform="translate(196 98) scale(0.92)">
<path d="M0 -44 Q-28 -58 -54 -48 V48 Q-28 38 0 52 Q28 38 54 48 V-48 Q28 -58 0 -44Z" fill="#c93b4a" />
<path d="M0 -38 Q-24 -50 -46 -42 V40 Q-24 32 0 44 Q24 32 46 40 V-42 Q24 -50 0 -38Z" fill="#fff8e8" />
<path d="M0 -38 V44" stroke="#e0cfa8" stroke-width="4" />
<path d="M-36 -26 q14 -5 26 0 M-36 -12 q14 -5 26 0 M-36 2 q14 -5 26 0 M10 -26 q14 -5 26 0 M10 -12 q14 -5 26 0" stroke="#b8c4d4" stroke-width="4" fill="none" stroke-linecap="round" />
</g></g><ellipse cx="196" cy="154" rx="58" ry="7" fill="#000000" opacity=".12" /><g class="pg-float"><g transform="translate(282 70)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q6-ok": `<rect width="400" height="240" fill="#f7e3c2" /><rect y="176" width="400" height="64" fill="#d9a066" />
<rect x="52" y="150" width="296" height="18" rx="6" fill="#a96f3d" /><rect x="72" y="168" width="16" height="58" fill="#8a5a30" /><rect x="312" y="168" width="16" height="58" fill="#8a5a30" />
<circle cx="330" cy="88" r="36" fill="#ffd95e" opacity=".3" /><path d="M330 150 v-42" stroke="#6e7d90" stroke-width="7" stroke-linecap="round" /><path d="M302 108 L316 66 h28 l14 42Z" fill="#4a90c9" /><g class="pg-glow"><ellipse cx="330" cy="110" rx="17" ry="6" fill="#ffe89a" /></g><rect x="312" y="148" width="36" height="8" rx="4" fill="#6e7d90" />
<rect x="44" y="44" width="76" height="56" rx="6" fill="#ffffff" /><rect x="52" y="52" width="60" height="40" fill="#aee3f7" /><path d="M52 92 L78 66 L94 82 L104 72 L112 92Z" fill="#6fb83a" /><g transform="translate(196 96) scale(0.92)">
<path d="M0 -44 Q-28 -58 -54 -48 V48 Q-28 38 0 52 Q28 38 54 48 V-48 Q28 -58 0 -44Z" fill="#c93b4a" />
<path d="M0 -38 Q-24 -50 -46 -42 V40 Q-24 32 0 44 Q24 32 46 40 V-42 Q24 -50 0 -38Z" fill="#fff8e8" />
<path d="M0 -38 V44" stroke="#e0cfa8" stroke-width="4" />
<path d="M-36 -26 q14 -5 26 0 M-36 -12 q14 -5 26 0 M-36 2 q14 -5 26 0 M10 -26 q14 -5 26 0 M10 -12 q14 -5 26 0" stroke="#b8c4d4" stroke-width="4" fill="none" stroke-linecap="round" />
</g><ellipse cx="196" cy="152" rx="58" ry="7" fill="#000000" opacity=".12" />`,
  "q6-ng": `<rect width="400" height="240" fill="#f7e3c2" /><rect y="176" width="400" height="64" fill="#d9a066" />
<rect x="52" y="150" width="296" height="18" rx="6" fill="#a96f3d" /><rect x="72" y="168" width="16" height="58" fill="#8a5a30" /><rect x="312" y="168" width="16" height="58" fill="#8a5a30" />
<circle cx="330" cy="88" r="36" fill="#ffd95e" opacity=".3" /><path d="M330 150 v-42" stroke="#6e7d90" stroke-width="7" stroke-linecap="round" /><path d="M302 108 L316 66 h28 l14 42Z" fill="#4a90c9" /><g class="pg-glow"><ellipse cx="330" cy="110" rx="17" ry="6" fill="#ffe89a" /></g><rect x="312" y="148" width="36" height="8" rx="4" fill="#6e7d90" />
<rect x="44" y="44" width="76" height="56" rx="6" fill="#ffffff" /><rect x="52" y="52" width="60" height="40" fill="#aee3f7" /><path d="M52 92 L78 66 L94 82 L104 72 L112 92Z" fill="#6fb83a" /><g class="pg-dance"><g transform="translate(196 78) scale(0.92)"><path d="M-24 52 l-12 22 M24 52 l14 20" stroke="#5a3a2a" stroke-width="8" stroke-linecap="round" /><ellipse cx="-40" cy="78" rx="13" ry="6" fill="#333333" /><ellipse cx="42" cy="76" rx="13" ry="6" fill="#333333" /><path d="M-46 6 Q-74 -14 -70 -38 M46 6 Q74 -18 84 -34" stroke="#5a3a2a" stroke-width="8" fill="none" stroke-linecap="round" />
<path d="M0 -44 Q-28 -58 -54 -48 V48 Q-28 38 0 52 Q28 38 54 48 V-48 Q28 -58 0 -44Z" fill="#c93b4a" />
<path d="M0 -38 Q-24 -50 -46 -42 V40 Q-24 32 0 44 Q24 32 46 40 V-42 Q24 -50 0 -38Z" fill="#fff8e8" />
<path d="M0 -38 V44" stroke="#e0cfa8" stroke-width="4" />
<path d="M-36 -26 q14 -5 26 0 M-36 -12 q14 -5 26 0 M-36 2 q14 -5 26 0 M10 -26 q14 -5 26 0 M10 -12 q14 -5 26 0" stroke="#b8c4d4" stroke-width="4" fill="none" stroke-linecap="round" />
<circle cx="-15" cy="8" r="4.5" fill="#33241c" /><circle cx="15" cy="8" r="4.5" fill="#33241c" /><path d="M-8 22 Q0 30 8 22" stroke="#33241c" stroke-width="3.5" fill="none" stroke-linecap="round" /><ellipse cx="-26" cy="18" rx="7" ry="4.5" fill="#ffb59d" /><ellipse cx="26" cy="18" rx="7" ry="4.5" fill="#ffb59d" /></g></g><g class="pg-float"><g transform="translate(96 84) rotate(-10)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#e2546a" /><rect x="6" y="-30" width="4" height="30" fill="#e2546a" /><path d="M10 -30 q16 4 12 18 q-2 -10 -12 -12Z" fill="#e2546a" /></g></g><g class="pg-float pg-d1"><g transform="translate(300 70) rotate(10)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#e2546a" /><rect x="6" y="-30" width="4" height="30" fill="#e2546a" /><path d="M10 -30 q16 4 12 18 q-2 -10 -12 -12Z" fill="#e2546a" /></g></g><g class="pg-float pg-d2"><g transform="translate(332 128) rotate(-6)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#e2546a" /><rect x="6" y="-30" width="4" height="30" fill="#e2546a" /><path d="M10 -30 q16 4 12 18 q-2 -10 -12 -12Z" fill="#e2546a" /></g></g>`,
  "q7-idle": `<rect width="400" height="240" fill="#dcecf5" /><rect y="188" width="400" height="52" fill="#b8c4d4" /><rect x="0" y="30" width="400" height="26" fill="#3f5f8a" /><rect x="146" y="34" width="108" height="18" rx="4" fill="#ffffff" /><circle cx="166" cy="43" r="6" fill="#c93b4a" /><rect x="180" y="39" width="58" height="8" rx="4" fill="#3f5f8a" /><rect x="330" y="56" width="44" height="140" fill="#8a97a8" /><rect x="324" y="56" width="56" height="14" fill="#6e7d90" /><path d="M0 206 h400" stroke="#ffffff" stroke-width="6" stroke-dasharray="26 18" /><g class="pg-breathe"><g transform="translate(118 88) scale(0.85)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><g class="pg-breathe pg-d1"><g transform="translate(272 98) scale(0.72)">
<ellipse cx="0" cy="126" rx="42" ry="8" fill="#000000" opacity=".12" />
<path d="M-26 62 h20 v58 h-18Z M8 62 h20 l4 58 H12Z" fill="#3f5f8a" />
<path d="M-34 118 h24 v10 h-28Z M8 118 h26 l4 10 H8Z" fill="#5a3a2a" />
<path d="M-36 16 Q0 2 36 16 L30 68 Q0 78 -30 68Z" fill="#4a90c9" />
<path d="M-36 16 Q-20 8 -8 6 L-12 72 Q-22 70 -30 68Z" fill="#3a78ad" />
<path d="M-14 12 Q0 22 14 12 L10 26 Q0 32 -10 26Z" fill="#ffffff" />
<path d="M-20 26 Q-40 48 -36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" />
<path d="M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="0" cy="-28" r="36" fill="#ffe3c4" />
<path d="M-36 -32 Q-34 -68 2 -68 Q36 -66 35 -30 Q26 -50 8 -48 Q-16 -52 -36 -32Z" fill="#4a3226" />
<path d="M-20 -58 q14 -8 30 -4" stroke="#6b4a36" stroke-width="4" fill="none" stroke-linecap="round" />
<circle cx="-13" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" />
<circle cx="-14.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-23" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".8" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".8" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g></g><g class="pg-float"><g transform="translate(198 96)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q7-ok": `<rect width="400" height="240" fill="#dcecf5" /><rect y="188" width="400" height="52" fill="#b8c4d4" />
<rect x="0" y="30" width="400" height="26" fill="#3f5f8a" /><rect x="146" y="34" width="108" height="18" rx="4" fill="#ffffff" />
<circle cx="166" cy="43" r="6" fill="#c93b4a" /><rect x="180" y="39" width="58" height="8" rx="4" fill="#3f5f8a" />
<rect x="304" y="56" width="56" height="140" fill="#8a97a8" /><rect x="298" y="56" width="68" height="14" fill="#6e7d90" /><rect x="316" y="70" width="10" height="126" fill="#a7b4c4" />
<rect x="36" y="76" width="92" height="62" rx="6" fill="#ffffff" /><rect x="44" y="84" width="76" height="34" fill="#aee3f7" /><path d="M44 118 L70 96 L88 110 L102 98 L120 118Z" fill="#6fb83a" />
<path d="M0 206 h400" stroke="#ffffff" stroke-width="6" stroke-dasharray="26 18" /><g class="pg-bounce"><g transform="translate(150 84) scale(0.88 0.88)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q50 10 56 -22" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="57" cy="-26" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g></g><g class="pg-bounce pg-d1"><g transform="translate(252 84) scale(0.88)">
<ellipse cx="0" cy="126" rx="42" ry="8" fill="#000000" opacity=".12" />
<path d="M-26 62 h20 v58 h-18Z M8 62 h20 l4 58 H12Z" fill="#3f5f8a" />
<path d="M-34 118 h24 v10 h-28Z M8 118 h26 l4 10 H8Z" fill="#5a3a2a" />
<path d="M-36 16 Q0 2 36 16 L30 68 Q0 78 -30 68Z" fill="#4a90c9" />
<path d="M-36 16 Q-20 8 -8 6 L-12 72 Q-22 70 -30 68Z" fill="#3a78ad" />
<path d="M-14 12 Q0 22 14 12 L10 26 Q0 32 -10 26Z" fill="#ffffff" />
<path d="M-20 26 Q-40 48 -36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" />
<path d="M20 26 Q50 10 56 -22" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="57" cy="-26" r="8" fill="#ffdcbd" />
<circle cx="0" cy="-28" r="36" fill="#ffe3c4" />
<path d="M-36 -32 Q-34 -68 2 -68 Q36 -66 35 -30 Q26 -50 8 -48 Q-16 -52 -36 -32Z" fill="#4a3226" />
<path d="M-20 -58 q14 -8 30 -4" stroke="#6b4a36" stroke-width="4" fill="none" stroke-linecap="round" />
<circle cx="-13" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" />
<circle cx="-14.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-23" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".8" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".8" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g></g><g class="pg-fade"><path d="M196 62 q10 -12 22 0" stroke="#e2546a" stroke-width="5" fill="none" stroke-linecap="round" /></g><g class="pg-pulse"><path d="M207 44 c-8 -12 -28 -4 -22 8 c3 7 14 12 22 18 c8 -6 19 -11 22 -18 c6 -12 -14 -20 -22 -8Z" fill="#f28b98" /></g>`,
  "q7-ng": `<rect width="400" height="240" fill="#dcecf5" /><rect y="188" width="400" height="52" fill="#b8c4d4" />
<rect x="0" y="30" width="400" height="26" fill="#3f5f8a" /><rect x="146" y="34" width="108" height="18" rx="4" fill="#ffffff" />
<circle cx="166" cy="43" r="6" fill="#c93b4a" /><rect x="180" y="39" width="58" height="8" rx="4" fill="#3f5f8a" />
<rect x="304" y="56" width="56" height="140" fill="#8a97a8" /><rect x="298" y="56" width="68" height="14" fill="#6e7d90" /><rect x="316" y="70" width="10" height="126" fill="#a7b4c4" />
<rect x="36" y="76" width="92" height="62" rx="6" fill="#ffffff" /><rect x="44" y="84" width="76" height="34" fill="#aee3f7" /><path d="M44 118 L70 96 L88 110 L102 98 L120 118Z" fill="#6fb83a" />
<path d="M0 206 h400" stroke="#ffffff" stroke-width="6" stroke-dasharray="26 18" /><g class="pg-sway"><g transform="translate(132 84) scale(0.88 0.88)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 30 Q70 22 108 6" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="112" cy="5" r="9" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<ellipse cx="0" cy="-10" rx="5" ry="6" fill="#b5503c" /></g></g><g transform="translate(331 84) scale(0.82)">
<ellipse cx="0" cy="126" rx="42" ry="8" fill="#000000" opacity=".12" />
<path d="M-26 62 h20 v58 h-18Z M8 62 h20 l4 58 H12Z" fill="#3f5f8a" />
<path d="M-34 118 h24 v10 h-28Z M8 118 h26 l4 10 H8Z" fill="#5a3a2a" />
<path d="M-36 16 Q0 2 36 16 L30 68 Q0 78 -30 68Z" fill="#4a90c9" />
<path d="M-36 16 Q-20 8 -8 6 L-12 72 Q-22 70 -30 68Z" fill="#3a78ad" />
<path d="M-14 12 Q0 22 14 12 L10 26 Q0 32 -10 26Z" fill="#ffffff" />
<path d="M-20 26 Q-40 48 -36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" />
<path d="M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="0" cy="-28" r="36" fill="#ffe3c4" />
<path d="M-36 -32 Q-34 -68 2 -68 Q36 -66 35 -30 Q26 -50 8 -48 Q-16 -52 -36 -32Z" fill="#4a3226" />
<path d="M-20 -58 q14 -8 30 -4" stroke="#6b4a36" stroke-width="4" fill="none" stroke-linecap="round" />
<circle cx="-13" cy="-26" r="4.6" fill="#33241c" class="pg-blink" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" class="pg-blink" />
<circle cx="-14.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-23" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".8" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".8" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g><g class="pg-wiggle"><g><circle cx="331" cy="18" r="14" fill="#e2546a" /><circle cx="326" cy="13" r="4.5" fill="#ffb3bf" /><path d="M331 30 L331 66" stroke="#8a8d96" stroke-width="6" stroke-linecap="round" /></g></g>`,
  "q8-idle": `<rect width="400" height="240" fill="#f3e8ff" /><circle cx="176" cy="118" r="96" fill="#e3d2ff" /><circle cx="176" cy="118" r="72" fill="#efe4ff" /><g class="pg-sway"><g transform="translate(176 88) scale(0.95)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><g class="pg-fade"><g transform="translate(330 92) rotate(-8)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#7b4fa6" /><rect x="6" y="-30" width="4" height="30" fill="#7b4fa6" /><path d="M10 -30 q16 4 12 18 q-2 -10 -12 -12Z" fill="#7b4fa6" /></g></g><g class="pg-float"><g transform="translate(292 160)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q8-ok": `<rect width="400" height="240" fill="#f3e8ff" /><circle cx="200" cy="118" r="96" fill="#e3d2ff" /><circle cx="200" cy="118" r="72" fill="#efe4ff" /><g class="pg-sway"><g transform="translate(176 88) scale(0.95 0.95)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-42 34 -40 58 M20 26 Q42 20 40 -4" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-40" cy="61" r="8" fill="#ffdcbd" /><circle cx="40" cy="-7" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<path d="M-19 -26 q5 -5 10 0 M9 -26 q5 -5 10 0" stroke="#33241c" stroke-width="3.5" fill="none" stroke-linecap="round" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><g class="pg-float"><g transform="translate(272 78) rotate(-8)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#7b4fa6" /><rect x="6" y="-30" width="4" height="30" fill="#7b4fa6" /><path d="M10 -30 q16 4 12 18 q-2 -10 -12 -12Z" fill="#7b4fa6" /></g></g><g class="pg-float pg-d1"><g transform="translate(318 124) rotate(8)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#7b4fa6" /><rect x="6" y="-30" width="4" height="30" fill="#7b4fa6" /><path d="M10 -30 q16 4 12 18 q-2 -10 -12 -12Z" fill="#7b4fa6" /></g></g><g class="pg-float pg-d2"><g transform="translate(258 168) rotate(-4)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#7b4fa6" /><rect x="6" y="-30" width="4" height="30" fill="#7b4fa6" /><path d="M10 -30 q16 4 12 18 q-2 -10 -12 -12Z" fill="#7b4fa6" /></g></g>`,
  "q8-ng": `<rect width="400" height="240" fill="#f3e8ff" /><circle cx="150" cy="118" r="92" fill="#e3d2ff" /><g class="pg-breathe"><g transform="translate(132 88) scale(0.95 0.95)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><g class="pg-ear"><path d="M166 66 Q226 44 272 52 Q318 34 336 66 Q348 96 322 118 Q296 138 268 118 Q214 96 170 94Z" fill="#ffdcbd" />
<path d="M282 62 Q310 50 322 72 Q330 94 312 108 Q294 120 282 104 Q272 88 282 72Z" fill="#f2b8a0" />
<path d="M296 72 Q312 78 306 94 Q300 106 288 100" stroke="#d98a6a" stroke-width="6" fill="none" stroke-linecap="round" />
</g><path d="M196 72 Q232 58 262 64" stroke="#f2c4a4" stroke-width="7" fill="none" stroke-linecap="round" /><g class="pg-dodge"><g transform="translate(364 52) rotate(12)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#e2546a" /><rect x="6" y="-30" width="4" height="30" fill="#e2546a" /><path d="M10 -30 q16 4 12 18 q-2 -10 -12 -12Z" fill="#e2546a" /></g></g><g class="pg-dodge pg-d1"><g transform="translate(366 150) rotate(-10)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#e2546a" /><rect x="6" y="-30" width="4" height="30" fill="#e2546a" /><path d="M10 -30 q16 4 12 18 q-2 -10 -12 -12Z" fill="#e2546a" /></g></g><g class="pg-fade"><path d="M322 140 q20 2 32 12" stroke="#b8a6d9" stroke-width="5" fill="none" stroke-linecap="round" /></g>`,
  "q9-idle": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><rect y="196" width="400" height="44" fill="#8fce6a" /><g transform="translate(282 132) scale(0.78)">
<path d="M-120 80 L-30 -84 Q0 -108 34 -80 L122 80Z" fill="#5b7fa6" />
<path d="M-30 -84 Q0 -108 34 -80 L52 -48 Q30 -62 12 -48 Q-6 -64 -24 -48 Q-40 -60 -52 -44Z" fill="#ffffff" />
<path d="M-120 80 L-30 -84 L-6 80Z" fill="#4a6d92" opacity=".65" />
<g fill="#3f7d4e"><path d="M-88 80 l16 -42 16 42Z" /><path d="M62 80 l15 -38 15 38Z" /><path d="M-48 80 l13 -32 13 32Z" /></g></g><g class="pg-breathe"><g transform="translate(116 92) scale(0.88)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><g class="pg-float"><g transform="translate(196 72)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q9-ok": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><g class="pg-pulse"><circle cx="52" cy="38" r="21" fill="#ffd95e" /></g><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><rect y="196" width="400" height="44" fill="#8fce6a" /><g transform="translate(252 118) scale(1.05)">
<path d="M-120 80 L-30 -84 Q0 -108 34 -80 L122 80Z" fill="#5b7fa6" />
<path d="M-30 -84 Q0 -108 34 -80 L52 -48 Q30 -62 12 -48 Q-6 -64 -24 -48 Q-40 -60 -52 -44Z" fill="#ffffff" />
<path d="M-120 80 L-30 -84 L-6 80Z" fill="#4a6d92" opacity=".65" />
<g fill="#3f7d4e"><path d="M-88 80 l16 -42 16 42Z" /><path d="M62 80 l15 -38 15 38Z" /><path d="M-48 80 l13 -32 13 32Z" /></g></g><g class="pg-breathe"><g transform="translate(96 92) scale(0.86 0.86)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g>`,
  "q9-ng": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /><rect y="196" width="400" height="44" fill="#8fce6a" /><g class="pg-dodge"><g transform="translate(322 128) scale(0.72)">
<path d="M-120 80 L-30 -84 Q0 -108 34 -80 L122 80Z" fill="#5b7fa6" />
<path d="M-30 -84 Q0 -108 34 -80 L52 -48 Q30 -62 12 -48 Q-6 -64 -24 -48 Q-40 -60 -52 -44Z" fill="#ffffff" />
<path d="M-120 80 L-30 -84 L-6 80Z" fill="#4a6d92" opacity=".65" />
<g fill="#3f7d4e"><path d="M-88 80 l16 -42 16 42Z" /><path d="M62 80 l15 -38 15 38Z" /><path d="M-48 80 l13 -32 13 32Z" /></g></g></g><g class="pg-reach"><g transform="translate(104 92) scale(0.9 0.9)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 30 Q70 22 108 6" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="112" cy="5" r="9" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<ellipse cx="0" cy="-10" rx="5" ry="6" fill="#b5503c" /></g></g><g class="pg-fade"><path d="M238 92 q18 -8 34 -2" stroke="#b8c4d4" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 10" /></g>`,
  "q10-idle": `<rect width="400" height="240" fill="#fff3d6" /><rect y="182" width="400" height="58" fill="#d9a066" /><rect x="56" y="166" width="288" height="16" rx="6" fill="#a96f3d" /><g class="pg-breathe"><g transform="translate(152 74) scale(0.9)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><g transform="translate(272 140) scale(0.95)">
<path d="M-46 0 h92 q-6 40 -46 40 q-40 0 -46 -40Z" fill="#3f5f8a" /><path d="M-46 8 h92" stroke="#ffffff" stroke-width="5" />
<ellipse cx="0" cy="-2" rx="46" ry="14" fill="#ffffff" /><ellipse cx="-18" cy="-12" rx="20" ry="12" fill="#ffffff" /><ellipse cx="16" cy="-14" rx="22" ry="13" fill="#ffffff" /><ellipse cx="0" cy="-20" rx="18" ry="11" fill="#ffffff" />
<circle cx="-14" cy="-16" r="3" fill="#2e2e2e" /><circle cx="12" cy="-18" r="3" fill="#2e2e2e" /><circle cx="24" cy="-8" r="2.5" fill="#2e2e2e" />
<rect x="-18" y="40" width="36" height="9" rx="3" fill="#2c4566" /></g><g class="pg-float"><g transform="translate(330 72)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q10-ok": `<rect width="400" height="240" fill="#fff3d6" /><rect y="182" width="400" height="58" fill="#d9a066" /><rect x="56" y="166" width="288" height="16" rx="6" fill="#a96f3d" /><g class="pg-bob-sm"><g transform="translate(168 72) scale(0.92 0.92)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-34 52 -18 64 M20 26 Q38 44 30 58" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-17" cy="66" r="8" fill="#ffdcbd" /><circle cx="30" cy="60" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g></g><g transform="translate(258 142) scale(0.95)">
<path d="M-46 0 h92 q-6 40 -46 40 q-40 0 -46 -40Z" fill="#3f5f8a" /><path d="M-46 8 h92" stroke="#ffffff" stroke-width="5" />
<ellipse cx="0" cy="-2" rx="46" ry="14" fill="#ffffff" /><ellipse cx="-18" cy="-12" rx="20" ry="12" fill="#ffffff" /><ellipse cx="16" cy="-14" rx="22" ry="13" fill="#ffffff" /><ellipse cx="0" cy="-20" rx="18" ry="11" fill="#ffffff" />
<circle cx="-14" cy="-16" r="3" fill="#2e2e2e" /><circle cx="12" cy="-18" r="3" fill="#2e2e2e" /><circle cx="24" cy="-8" r="2.5" fill="#2e2e2e" />
<rect x="-18" y="40" width="36" height="9" rx="3" fill="#2c4566" /></g><g class="pg-chop"><path d="M206 118 L252 104 M210 128 L254 116" stroke="#8a5a30" stroke-width="5" stroke-linecap="round" />
</g><g class="pg-steam"><path d="M300 96 q8 -16 0 -30 M326 100 q8 -16 0 -30" stroke="#d9c8a8" stroke-width="5" fill="none" stroke-linecap="round" /></g>`,
  "q10-ng": `<rect width="400" height="240" fill="#fff3d6" /><rect y="182" width="400" height="58" fill="#d9a066" /><rect x="56" y="166" width="288" height="16" rx="6" fill="#a96f3d" /><g class="pg-sway"><g transform="translate(140 72) scale(0.92 0.92)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><g class="pg-hop"><g transform="translate(268 92) scale(1.0)">
<path d="M-46 0 h92 q-6 40 -46 40 q-40 0 -46 -40Z" fill="#3f5f8a" /><path d="M-46 8 h92" stroke="#ffffff" stroke-width="5" />
<ellipse cx="0" cy="-2" rx="46" ry="14" fill="#ffffff" /><ellipse cx="-18" cy="-12" rx="20" ry="12" fill="#ffffff" /><ellipse cx="16" cy="-14" rx="22" ry="13" fill="#ffffff" /><ellipse cx="0" cy="-20" rx="18" ry="11" fill="#ffffff" />
<circle cx="-14" cy="-16" r="3" fill="#2e2e2e" /><circle cx="12" cy="-18" r="3" fill="#2e2e2e" /><circle cx="24" cy="-8" r="2.5" fill="#2e2e2e" />
<rect x="-18" y="40" width="36" height="9" rx="3" fill="#2c4566" /></g></g><path d="M196 128 Q226 104 232 84 M186 152 Q220 140 236 118" stroke="#d9c8a8" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="1 12" />
<g class="pg-twinkle"><path d="M316 52 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4Z" fill="#ffd95e" /></g>`,
  "q11-idle": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><rect y="168" width="400" height="72" fill="#8fce6a" /><path d="M0 240 L150 186 L400 200 L400 240Z" fill="#e8dcc0" /><g transform="translate(316 118) scale(0.68)">
<rect x="-72" y="-58" width="144" height="104" fill="#f7e3c2" /><rect x="-72" y="-58" width="144" height="104" fill="none" stroke="#d9b98a" stroke-width="4" />
<path d="M-84 -58 L0 -104 L84 -58Z" fill="#c96f4a" /><rect x="-8" y="-126" width="16" height="30" fill="#a85535" /><circle cx="0" cy="-108" r="13" fill="#ffffff" /><path d="M0 -108 v-8 M0 -108 h7" stroke="#333333" stroke-width="3" stroke-linecap="round" />
<g fill="#aee3f7"><rect x="-56" y="-38" width="26" height="30" /><rect x="30" y="-38" width="26" height="30" /><rect x="-56" y="2" width="26" height="26" /><rect x="30" y="2" width="26" height="26" /></g>
<rect x="-17" y="-6" width="34" height="52" rx="4" fill="#8a5a30" /><circle cx="10" cy="20" r="3.5" fill="#ffd95e" />
<rect x="-44" y="46" width="88" height="10" fill="#b8c4d4" /></g><g transform="translate(90 146) scale(0.78)"><rect x="-24" y="-34" width="48" height="62" rx="14" fill="#e2546a" /><rect x="-14" y="-22" width="28" height="24" rx="7" fill="#f28b98" /></g><g class="pg-breathe"><g transform="translate(132 96) scale(0.84)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q40 48 36 70" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="36" cy="73" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-5 -11 Q0 -7 5 -11" stroke="#b5503c" stroke-width="3" fill="none" stroke-linecap="round" /></g></g><g transform="translate(222 150)"><rect x="-4" y="-34" width="8" height="66" fill="#8a6a48" /><path d="M-30 -34 h52 l12 10 -12 10 h-52Z" fill="#c96f4a" /><path d="M30 -8 h-44 l-12 10 12 10 h44Z" fill="#4a90c9" /></g><g class="pg-float"><g transform="translate(222 72)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q11-he": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><rect y="168" width="400" height="72" fill="#8fce6a" /><path d="M0 240 L150 178 L400 196 L400 240Z" fill="#e8dcc0" /><path d="M20 228 L150 192 L380 208" stroke="#ffffff" stroke-width="6" stroke-dasharray="24 18" fill="none" /><g transform="translate(308 112) scale(0.82)">
<rect x="-72" y="-58" width="144" height="104" fill="#f7e3c2" /><rect x="-72" y="-58" width="144" height="104" fill="none" stroke="#d9b98a" stroke-width="4" />
<path d="M-84 -58 L0 -104 L84 -58Z" fill="#c96f4a" /><rect x="-8" y="-126" width="16" height="30" fill="#a85535" /><circle cx="0" cy="-108" r="13" fill="#ffffff" /><path d="M0 -108 v-8 M0 -108 h7" stroke="#333333" stroke-width="3" stroke-linecap="round" />
<g fill="#aee3f7"><rect x="-56" y="-38" width="26" height="30" /><rect x="30" y="-38" width="26" height="30" /><rect x="-56" y="2" width="26" height="26" /><rect x="30" y="2" width="26" height="26" /></g>
<rect x="-17" y="-6" width="34" height="52" rx="4" fill="#8a5a30" /><circle cx="10" cy="20" r="3.5" fill="#ffd95e" />
<rect x="-44" y="46" width="88" height="10" fill="#b8c4d4" /></g><g transform="translate(94 134)"><rect x="-24" y="-34" width="48" height="62" rx="14" fill="#e2546a" /><rect x="-14" y="-22" width="28" height="24" rx="7" fill="#f28b98" /></g><g class="pg-walk"><g transform="translate(132 96) scale(0.82 0.82)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-40 48 -36 70 M20 26 Q50 10 56 -22" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-36" cy="73" r="8" fill="#ffdcbd" /><circle cx="57" cy="-26" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g>
</g><g class="pg-arrow"><path d="M196 96 Q240 76 268 88" stroke="#e2546a" stroke-width="8" fill="none" stroke-linecap="round" /><path d="M262 72 l24 14 -26 10Z" fill="#e2546a" /></g>`,
  "q11-ni": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><rect y="168" width="400" height="72" fill="#8fce6a" /><path d="M120 240 L196 182 L400 196 L400 240Z" fill="#e8dcc0" /><g transform="translate(262 108) scale(0.95)">
<rect x="-72" y="-58" width="144" height="104" fill="#f7e3c2" /><rect x="-72" y="-58" width="144" height="104" fill="none" stroke="#d9b98a" stroke-width="4" />
<path d="M-84 -58 L0 -104 L84 -58Z" fill="#c96f4a" /><rect x="-8" y="-126" width="16" height="30" fill="#a85535" /><circle cx="0" cy="-108" r="13" fill="#ffffff" /><path d="M0 -108 v-8 M0 -108 h7" stroke="#333333" stroke-width="3" stroke-linecap="round" />
<g fill="#aee3f7"><rect x="-56" y="-38" width="26" height="30" /><rect x="30" y="-38" width="26" height="30" /><rect x="-56" y="2" width="26" height="26" /><rect x="30" y="2" width="26" height="26" /></g>
<rect x="-17" y="-6" width="34" height="52" rx="4" fill="#8a5a30" /><circle cx="10" cy="20" r="3.5" fill="#ffd95e" />
<rect x="-44" y="46" width="88" height="10" fill="#b8c4d4" /></g><g transform="translate(116 136)"><rect x="-24" y="-34" width="48" height="62" rx="14" fill="#e2546a" /><rect x="-14" y="-22" width="28" height="24" rx="7" fill="#f28b98" /></g><g class="pg-bounce"><g transform="translate(154 96) scale(0.86 0.86)">
<ellipse cx="0" cy="126" rx="46" ry="8" fill="#000000" opacity=".12" />
<path d="M-52 118 Q-46 34 -18 16 L18 16 Q46 34 52 118 Q0 132 -52 118Z" fill="#6fb83a" />
<path d="M-52 118 Q-46 34 -18 16 L-6 16 Q-26 60 -30 124 Q-42 122 -52 118Z" fill="#5da32f" />
<path d="M-30 118 Q-24 52 -8 22 M30 118 Q24 52 8 22 M0 124 V34" stroke="#3f7d1e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round" />
<path d="M-24 18 Q0 34 24 18 L20 2 Q0 12 -20 2Z" fill="#a5dd6d" />
<path d="M-20 26 Q-52 6 -58 -26 M20 26 Q52 2 60 -30" stroke="#ffdcbd" stroke-width="13" fill="none" stroke-linecap="round" /><circle cx="-59" cy="-30" r="8" fill="#ffdcbd" /><circle cx="61" cy="-34" r="8" fill="#ffdcbd" />
<circle cx="-34" cy="-52" r="21" fill="#ee7434" /><circle cx="34" cy="-52" r="21" fill="#ee7434" />
<path d="M-48 -58 q10 -8 20 -2 M22 -60 q12 -6 22 2" stroke="#b94a18" stroke-width="3" fill="none" stroke-linecap="round" />
<circle cx="0" cy="-28" r="37" fill="#ffe3c4" />
<path d="M-37 -30 Q-38 -68 0 -68 Q38 -68 37 -30 Q30 -52 16 -50 Q20 -40 12 -44 Q0 -56 -14 -46 Q-28 -54 -37 -30Z" fill="#ee7434" />
<g fill="#5da83a"><path d="M-38 -36 l-10 -7 3 11 -9 3 11 5 2 9 5 -9 10 1 -8 -7 4 -9Z" /><path d="M38 -36 l10 -7 -3 11 9 3 -11 5 -2 9 -5 -9 -10 1 8 -7 -4 -9Z" /></g>
<circle cx="-14" cy="-26" r="4.6" fill="#33241c" /><circle cx="14" cy="-26" r="4.6" fill="#33241c" /><circle cx="-15.5" cy="-28" r="1.6" fill="#ffffff" /><circle cx="12.5" cy="-28" r="1.6" fill="#ffffff" />
<ellipse cx="-24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" /><ellipse cx="24" cy="-14" rx="7" ry="4.5" fill="#ffb59d" opacity=".85" />
<path d="M-7 -12 Q0 -4 7 -12 Q0 -8 -7 -12Z" fill="#b5503c" /></g>
</g><g class="pg-pulse"><g transform="translate(330 52)"><circle r="24" fill="#6fb83a" /><path d="M-11 0 l8 9 l15 -17" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" /></g></g>`,
  "q12-idle": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><rect y="178" width="400" height="62" fill="#b8c4d4" /><rect x="262" y="62" width="108" height="116" fill="#f7e3c2" /><path d="M250 64 L316 24 L382 64Z" fill="#c96f4a" /><rect x="288" y="76" width="56" height="22" rx="4" fill="#ffffff" /><circle cx="303" cy="87" r="6.5" fill="#c93b4a" /><rect x="316" y="83" width="20" height="8" rx="4" fill="#3f5f8a" /><path d="M0 206 h400 M0 224 h400" stroke="#6e7d90" stroke-width="6" /><path d="M20 198 v34 M80 198 v34 M140 198 v34 M200 198 v34 M260 198 v34 M320 198 v34 M380 198 v34" stroke="#8a6a48" stroke-width="8" /><g class="pg-bob-sm"><g transform="translate(118 162) scale(0.52)">
<rect x="-118" y="-58" width="212" height="92" rx="26" fill="#4a90c9" />
<path d="M-118 -20 h212 v22 h-212Z" fill="#ffffff" /><path d="M-118 12 h212 v10 h-212Z" fill="#e2546a" />
<path d="M58 -58 h36 q26 8 30 34 l2 58 h-68Z" fill="#3a78ad" />
<rect x="66" y="-46" width="42" height="34" rx="8" fill="#cdeefb" />
<g fill="#cdeefb"><rect x="-102" y="-44" width="34" height="30" rx="6" /><rect x="-56" y="-44" width="34" height="30" rx="6" /><rect x="-10" y="-44" width="34" height="30" rx="6" /></g>
<circle cx="104" cy="18" r="9" fill="#ffe89a" /><circle cx="-96" cy="18" r="7" fill="#ffe89a" />
<circle cx="-72" cy="44" r="17" fill="#333a44" /><circle cx="-72" cy="44" r="7" fill="#b8c4d4" />
<circle cx="58" cy="44" r="17" fill="#333a44" /><circle cx="58" cy="44" r="7" fill="#b8c4d4" />
<ellipse cx="-30" cy="-16" rx="12" ry="7" fill="#ffb59d" opacity=".7" /></g></g><g class="pg-float"><g transform="translate(210 86)"><path d="M-6 22 L-16 38 L8 26Z" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="#ffffff" /><rect x="-27" y="-27" width="54" height="52" rx="24" fill="none" stroke="#f2b8c6" stroke-width="4" /><text x="0" y="13" text-anchor="middle" font-size="36" font-weight="bold" fill="#e2546a" font-family="sans-serif">?</text></g></g>`,
  "q12-ok": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><g class="pg-drift"><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /></g><g class="pg-drift pg-d1"><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /></g><rect y="178" width="400" height="62" fill="#b8c4d4" /><rect x="252" y="52" width="118" height="126" fill="#f7e3c2" /><path d="M240 54 L311 14 L382 54Z" fill="#c96f4a" /><rect x="282" y="66" width="58" height="24" rx="4" fill="#ffffff" /><circle cx="298" cy="78" r="7" fill="#c93b4a" /><rect x="312" y="74" width="20" height="8" rx="4" fill="#3f5f8a" />
<path d="M0 206 h400 M0 224 h400" stroke="#6e7d90" stroke-width="6" /><path d="M20 198 v34 M80 198 v34 M140 198 v34 M200 198 v34 M260 198 v34 M320 198 v34 M380 198 v34" stroke="#8a6a48" stroke-width="8" /><g class="pg-train-in"><g transform="translate(138 146) scale(0.92) rotate(0)">
<rect x="-118" y="-58" width="212" height="92" rx="26" fill="#4a90c9" />
<path d="M-118 -20 h212 v22 h-212Z" fill="#ffffff" /><path d="M-118 12 h212 v10 h-212Z" fill="#e2546a" />
<path d="M58 -58 h36 q26 8 30 34 l2 58 h-68Z" fill="#3a78ad" />
<rect x="66" y="-46" width="42" height="34" rx="8" fill="#cdeefb" />
<g fill="#cdeefb"><rect x="-102" y="-44" width="34" height="30" rx="6" /><rect x="-56" y="-44" width="34" height="30" rx="6" /><rect x="-10" y="-44" width="34" height="30" rx="6" /></g>
<circle cx="104" cy="18" r="9" fill="#ffe89a" /><circle cx="-96" cy="18" r="7" fill="#ffe89a" />
<circle cx="-72" cy="44" r="17" fill="#333a44" /><circle cx="-72" cy="44" r="7" fill="#b8c4d4" />
<circle cx="58" cy="44" r="17" fill="#333a44" /><circle cx="58" cy="44" r="7" fill="#b8c4d4" />
<ellipse cx="-30" cy="-16" rx="12" ry="7" fill="#ffb59d" opacity=".7" /></g></g>`,
  "q12-ng": `<rect width="400" height="240" fill="#aee3f7" /><circle cx="52" cy="38" r="29" fill="#ffd95e" opacity=".35" /><circle cx="52" cy="38" r="21" fill="#ffd95e" /><ellipse cx="86" cy="42" rx="34" ry="14" fill="#ffffff" opacity=".9" /><ellipse cx="112" cy="34" rx="24" ry="12" fill="#ffffff" opacity=".9" /><rect y="178" width="400" height="62" fill="#b8c4d4" /><rect x="272" y="72" width="104" height="106" fill="#f7e3c2" /><path d="M262 74 L324 38 L386 74Z" fill="#c96f4a" /><rect x="298" y="86" width="52" height="22" rx="4" fill="#ffffff" /><circle cx="312" cy="97" r="6" fill="#c93b4a" /><rect x="324" y="93" width="18" height="8" rx="4" fill="#3f5f8a" />
<path d="M0 206 h400 M0 224 h400" stroke="#6e7d90" stroke-width="6" /><g class="pg-train-fly"><g transform="translate(150 108) scale(0.9) rotate(-13)">
<rect x="-118" y="-58" width="212" height="92" rx="26" fill="#4a90c9" />
<path d="M-118 -20 h212 v22 h-212Z" fill="#ffffff" /><path d="M-118 12 h212 v10 h-212Z" fill="#e2546a" />
<path d="M58 -58 h36 q26 8 30 34 l2 58 h-68Z" fill="#3a78ad" />
<rect x="66" y="-46" width="42" height="34" rx="8" fill="#cdeefb" />
<g fill="#cdeefb"><rect x="-102" y="-44" width="34" height="30" rx="6" /><rect x="-56" y="-44" width="34" height="30" rx="6" /><rect x="-10" y="-44" width="34" height="30" rx="6" /></g>
<circle cx="104" cy="18" r="9" fill="#ffe89a" /><circle cx="-96" cy="18" r="7" fill="#ffe89a" />
<circle cx="-72" cy="44" r="17" fill="#333a44" /><circle cx="-72" cy="44" r="7" fill="#b8c4d4" />
<circle cx="58" cy="44" r="17" fill="#333a44" /><circle cx="58" cy="44" r="7" fill="#b8c4d4" />
<ellipse cx="-30" cy="-16" rx="12" ry="7" fill="#ffb59d" opacity=".7" /></g></g><g class="pg-speed"><path d="M18 84 h64 M8 112 h76 M24 140 h54" stroke="#8fcbe8" stroke-width="7" stroke-linecap="round" />
</g><g class="pg-arrow"><path d="M252 62 Q282 48 306 58" stroke="#e2546a" stroke-width="8" fill="none" stroke-linecap="round" /><path d="M300 42 l24 14 -26 10Z" fill="#e2546a" /></g>`,
};

/** 場景動畫 CSS（元件會自動注入；自行組裝 PARTICLE_SCENES 時請一併加入）。 */
export const PARTICLE_SCENE_CSS = `/* 助詞小遊戲場景動畫（CSS keyframes，純色場景專用） */
.pg-breathe,.pg-bob,.pg-bob-sm,.pg-bounce,.pg-sway,.pg-wiggle,.pg-dance,.pg-hop,.pg-walk,.pg-reach,.pg-struggle,.pg-spot,.pg-twinkle,.pg-pulse,.pg-glow,.pg-fade,.pg-float,.pg-drift,.pg-roll,.pg-wag,.pg-trunk,.pg-spout,.pg-ear,.pg-dodge,.pg-arrow,.pg-speed,.pg-steam,.pg-chop,.pg-tick,.pg-blink,.pg-train-in,.pg-train-fly{transform-box:fill-box;transform-origin:50% 50%}
.pg-spot{transform-origin:50% 0%;animation:pgSpot 3.6s ease-in-out infinite alternate}
.pg-trunk{transform-origin:0% 0%;animation:pgTrunk 2.8s ease-in-out infinite alternate}
.pg-wag{transform-origin:100% 100%;animation:pgWag 1.6s ease-in-out infinite alternate}
.pg-ear{transform-origin:0% 50%;animation:pgEar 2.2s ease-in-out infinite alternate}
.pg-chop{transform-origin:100% 50%;animation:pgChop 1.4s ease-in-out infinite alternate}
.pg-breathe{animation:pgBreathe 3s ease-in-out infinite alternate}
.pg-bob{animation:pgBob 2.6s ease-in-out infinite alternate}
.pg-bob-sm{animation:pgBobSm 2.2s ease-in-out infinite alternate}
.pg-bounce{animation:pgBounce 1.5s ease-in-out infinite alternate}
.pg-sway{animation:pgSway 2.6s ease-in-out infinite alternate}
.pg-wiggle{animation:pgWiggle 1.8s ease-in-out infinite alternate}
.pg-dance{animation:pgDance 1.2s ease-in-out infinite alternate}
.pg-hop{animation:pgHop 1.1s ease-in-out infinite alternate}
.pg-walk{animation:pgWalk .9s ease-in-out infinite alternate}
.pg-reach{animation:pgReach 2s ease-in-out infinite alternate}
.pg-struggle{animation:pgStruggle 1.7s ease-in-out infinite alternate}
.pg-twinkle{animation:pgTwinkle 1.6s ease-in-out infinite alternate}
.pg-pulse{animation:pgPulse 1.8s ease-in-out infinite alternate}
.pg-glow{animation:pgGlow 2.8s ease-in-out infinite alternate}
.pg-fade{animation:pgFade 2.4s ease-in-out infinite alternate}
.pg-float{animation:pgFloat 2.6s ease-in-out infinite alternate}
.pg-drift{animation:pgDrift 5s ease-in-out infinite alternate}
.pg-roll{animation:pgRoll 2s ease-in-out infinite alternate}
.pg-spout{animation:pgSpout 2.2s ease-in-out infinite}
.pg-dodge{animation:pgDodge 2s ease-in-out infinite alternate}
.pg-arrow{animation:pgArrow 1.6s ease-in-out infinite alternate}
.pg-speed{animation:pgSpeed .9s ease-in-out infinite alternate}
.pg-steam{animation:pgSteam 2.4s ease-in-out infinite alternate}
.pg-tick{animation:pgTick 2s ease-in-out infinite alternate}
.pg-blink{animation:pgBlink 3.4s ease-in-out infinite}
.pg-train-in{animation:pgTrainIn 4.5s ease-in-out infinite}
.pg-train-fly{animation:pgTrainFly 2.6s ease-in-out infinite}
.pg-d1{animation-delay:.45s}.pg-d2{animation-delay:.9s}
@keyframes pgBreathe{from{transform:translateY(0)}to{transform:translateY(-3px)}}
@keyframes pgBob{from{transform:translateY(3px) rotate(-1.2deg)}to{transform:translateY(-5px) rotate(1.2deg)}}
@keyframes pgBobSm{from{transform:translateY(1px)}to{transform:translateY(-3px)}}
@keyframes pgBounce{from{transform:translateY(0) scale(1,1)}to{transform:translateY(-9px) scale(.99,1.01)}}
@keyframes pgSway{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@keyframes pgWiggle{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes pgDance{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-10px) rotate(6deg)}}
@keyframes pgHop{from{transform:translateY(0) rotate(-4deg)}to{transform:translateY(-16px) rotate(5deg)}}
@keyframes pgWalk{from{transform:translateY(0) rotate(-1.5deg)}to{transform:translateY(-6px) rotate(1.5deg)}}
@keyframes pgReach{from{transform:translateX(0) rotate(0deg)}to{transform:translateX(7px) rotate(2.5deg)}}
@keyframes pgStruggle{from{transform:rotate(-2deg) translateY(0)}to{transform:rotate(2deg) translateY(-3px)}}
@keyframes pgSpot{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes pgTwinkle{from{opacity:.45;transform:scale(.9)}to{opacity:1;transform:scale(1.08)}}
@keyframes pgPulse{from{transform:scale(1)}to{transform:scale(1.12)}}
@keyframes pgGlow{from{opacity:.35}to{opacity:.85}}
@keyframes pgFade{from{opacity:.25}to{opacity:.95}}
@keyframes pgFloat{from{transform:translateY(3px) rotate(-4deg)}to{transform:translateY(-8px) rotate(5deg)}}
@keyframes pgDrift{from{transform:translateX(-5px)}to{transform:translateX(7px)}}
@keyframes pgRoll{from{transform:translateX(-9px) rotate(-14deg)}to{transform:translateX(9px) rotate(14deg)}}
@keyframes pgWag{from{transform:rotate(-6deg)}to{transform:rotate(9deg)}}
@keyframes pgTrunk{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}
@keyframes pgSpout{0%{transform:translateY(5px);opacity:.35}55%{opacity:1}100%{transform:translateY(-9px);opacity:.25}}
@keyframes pgEar{from{transform:rotate(-2deg) scale(1,1)}to{transform:rotate(2deg) scale(1.04,1)}}
@keyframes pgDodge{from{transform:translate(0,0)}to{transform:translate(8px,-7px)}}
@keyframes pgArrow{from{transform:translate(0,0);opacity:.65}to{transform:translate(11px,-4px);opacity:1}}
@keyframes pgSpeed{from{transform:translateX(6px);opacity:.45}to{transform:translateX(-8px);opacity:1}}
@keyframes pgSteam{from{transform:translateY(2px);opacity:.45}to{transform:translateY(-6px);opacity:1}}
@keyframes pgChop{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}
@keyframes pgTick{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
@keyframes pgBlink{0%,88%,100%{transform:scaleY(1)}93%{transform:scaleY(.12)}}
@keyframes pgTrainIn{0%{transform:translateX(-30px)}45%,82%{transform:translateX(0)}92%{transform:translateX(2px)}100%{transform:translateX(-30px)}}
@keyframes pgTrainFly{0%{transform:translate(-34px,8px)}70%{transform:translate(30px,-8px)}100%{transform:translate(38px,-10px)}}
@media (prefers-reduced-motion:reduce){.pg-breathe,.pg-bob,.pg-bob-sm,.pg-bounce,.pg-sway,.pg-wiggle,.pg-dance,.pg-hop,.pg-walk,.pg-reach,.pg-struggle,.pg-spot,.pg-twinkle,.pg-pulse,.pg-glow,.pg-fade,.pg-float,.pg-drift,.pg-roll,.pg-wag,.pg-trunk,.pg-spout,.pg-ear,.pg-dodge,.pg-arrow,.pg-speed,.pg-steam,.pg-chop,.pg-tick,.pg-blink,.pg-train-in,.pg-train-fly{animation:none!important}}`;

export function ParticleScene({
  id,
  className,
  title,
}: {
  id: ParticleSceneId;
  className?: string;
  title?: string;
}) {
  return (
    <>
      <style>{PARTICLE_SCENE_CSS}</style>
      <svg
        viewBox="0 0 400 240"
        className={className}
        role="img"
        aria-label={title ?? PARTICLE_SCENE_LABELS[id]}
        dangerouslySetInnerHTML={{ __html: PARTICLE_SCENES[id] }}
      />
    </>
  );
}

export default ParticleScene;
