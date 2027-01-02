
0. 語言與表現規範

• 日文（ja）：包含目標文法句型，主線關鍵句型依 N5 → N1 順序登場。
• 英文（en）：自然道地的英文翻譯，並精準傳達日文推測語氣的「確信度差異」（如 I heard... vs. It must be...）。
• 繁體中文（zh）：供教學對照與玩家母語提示使用。
• 玩家台詞（playerPrompt）：僅在 2D UI 對話框／調音台顯示純文字，不觸發語音播放。
• NPC 回應（bubbleEmoji）：對話推進或選錯時，更新 NPC 頭頂 2D 泡泡圖示。

1. 主線劇情台詞與調音台驗證表（共 16 個節點，涵蓋 14 個句型）


序章：閃過的光點（お台場海浜公園駅 → Decks 前）


ch0_s1｜站前高中生 (npc_station_student)

• 目標句型：〜そうだ（伝聞） [N5]｜調音刻度：1（純聽說）｜互動：TUNER_SLIDER
• NPC 開場白：
	• JA: 「ねえ、今の見た！？最近みんなで話してるんだけど、台場にデータモンスターがいるそうだよ。 ビルみたいに大きくて、スマホの電波を食べちゃうんだって！」
	• EN: "Hey, did you just see that?! Everyone's been talking about it lately—I heard there's a data monster in Odaiba. They say it's as big as a building and eats smartphone signals!"
	• ZH: 「欸，你剛才也看到了對吧！？最近大家都在傳，聽說台場有數據怪物喔！ 據說牠跟大樓一樣大，還會吃掉手機訊號！」
• 玩家調音正解：
	• JA: 「へえ、台場にデータモンスターがいるそうだね。」
	• EN: "Oh, so I hear there's a data monster in Odaiba."
	• ZH: 「這樣啊，聽說台場有數據怪物呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "✨"｜「そうそう！さっきの影、ビーチのほうへ走っていったよ！」（對對！剛才那個影子往沙灘那邊跑過去了喔！）
	• 選錯提示（刻度 > 1）：bubbleEmoji: "🤔"｜「まだ噂で聞いただけだから、断定はできないよ。『〜そうだ』を使ってみよう！」（目前還只是聽說的傳聞而已，不能太早下定論喔。試著用『〜そうだ』吧！）

第一章：被誇大的現代傳聞（おだいばビーチ → 自由女神像 → Marine House）


ch1_s1｜沙灘工作人員 (npc_beach_staff)

• 目標句型：〜らしい [N3]｜調音刻度：2（依跡象推測）｜互動：TUNER_SLIDER
• NPC 開場白：
	• JA: 「朝から砂浜に変な四角い跡が残っていて、観光客が落としたおにぎりも消えているんです。この様子だと、何か大きなものが通ったらしいです。」
	• EN: "Since this morning, there have been strange square tracks on the sand, and a tourist's dropped rice ball disappeared too. Judging by the signs, it seems something big passed through here."
	• ZH: 「一大早沙灘上就留著奇怪的方格痕跡，遊客掉的御飯糰也消失了。看這跡象，看來有什麼大傢伙經過了。」
• 玩家調音正解：
	• JA: 「この足跡を見ると、何か通ったらしいですね。」
	• EN: "Looking at these footprints, it seems something passed by."
	• ZH: 「看到這些腳印，看來有什麼東西經過了呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "👍"｜「ええ、管理人も心配していました。女神像のほうへも聞き込みに行ってみますか？」（是啊，管理員也很擔心。要去女神像那邊打聽看看嗎？）
	• 選錯提示：bubbleEmoji: "💦"｜「足跡という手がかりがあるから、単なる噂より少し確信がある『〜らしい』がぴったりですよ。」（因為有腳印這個線索，用比純傳聞稍微有根據的『〜らしい』最適合喔。）

ch1_s2｜女神像前遊客 (npc_statue_tourist)

• 目標句型：〜みたいだ [N3]｜調音刻度：2（口語直覺像）｜互動：TUNER_SLIDER
• NPC 開場白：
	• JA: 「さっき自由の女神を撮っていたら、写真の隅に黒い影が写り込んでたの！ほら、この丸っこいシルエット、あの影、子どもみたいだね。」
	• EN: "I was taking a photo of the Statue of Liberty earlier, and a black shadow photobombed the corner! Look at this round silhouette—that shadow looks just like a kid, doesn't it?"
	• ZH: 「我剛剛在拍自由女神像時，照片角落拍進了一個黑影！你看這個圓滾滾的輪廓，那個影子看起來像個小孩子呢。」
• 玩家調音正解：
	• JA: 「本当だ、小さくて子どもみたいだね。」
	• EN: "You're right, it's small and looks like a kid."
	• ZH: 「真的耶，小小的看起來像個小孩子呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "📸"｜「だよね！モンスターっていうより、迷子みたいでちょっと可愛いかも。」（對吧！與其說是怪物，看起來更像迷路的小孩，還有點可愛呢。）
	• 選錯提示：bubbleEmoji: "😅"｜「写真を見た直感だから、会話らしいカジュアルな『〜みたいだ』を選んでみて！」（這是看照片的直覺，試著選比較口語自然的『〜みたいだ』吧！）

ch1_s3｜女神像前遊客 (npc_statue_tourist) — 教學高潮：樣態對比傳聞

• 目標句型：〜そうだ（様態） [N5]｜調音刻度：3（眼看要發生）｜互動：STEM_ASSEMBLY（削去 ます ＋ そうだ）
• NPC 開場白：
	• JA: 「あれっ、急に海の上から真っ黒な雲が近づいてきたよ！風も冷たくなってきたし、雨が降りそうだね。」
	• EN: "Whoa, pitch-black clouds are suddenly rolling in from over the sea! The wind is getting chilly too—it looks like it's about to rain."
	• ZH: 「咦，海面上突然飄來一片烏雲！風也變冷了，眼看就要下雨了呢。」
• 玩家組裝正解：
	• JA: 「空が暗いから、本当に雨が降りそうだね。」（動詞組裝：降ります → 去 ます → 降り ＋ そうだ）
	• EN: "The sky is dark, so it really looks like it's going to rain."
	• ZH: 「天空好暗，真的眼看就要下雨了呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "☔"｜「わっ、急いでマリンハウスの屋根の下に避難しよう！」（哇，趕快躲到 Marine House 的屋簷下吧！）
	• 選錯提示：bubbleEmoji: "✂️"｜「『降ります』の『ます』を消してから『そうだ』をつなげよう！序章の『いるそうだ（伝聞）』と形が違うよ。」（要把『降ります』的『ます』削掉再接『そうだ』喔！跟序章的『いるそうだ（聽說）』接法不一樣！）

ch1_s4｜Marine House 管理員 (npc_marine_warden)

• 目標句型：〜ようだ [N3]｜調音刻度：3（依客觀證據判斷）｜互動：EVIDENCE_SLOT（放入【沙灘腳印】＋【海水波紋】）
• NPC 開場白：
	• JA: 「波打ち際で足跡が途切れ、水面に微弱なデジタル波紋が残っています。これらの記録を総合すると、足跡の向きから、海のほうへ行ったようです。」
	• EN: "The footprints stop right at the water's edge, leaving faint digital ripples on the surface. Putting these records together, judging by the direction of the tracks, it appears to have headed toward the sea."
	• ZH: 「腳印在浪花交界處中斷了，水面上還留有微弱的數位波紋。綜合這些紀錄，從腳印的方向看來，牠似乎往海邊去了。」
• 玩家調音正解：
	• JA: 「証拠を並べると、確かに海のほうへ行ったようですね。」
	• EN: "Looking at the evidence together, it certainly appears to have gone toward the sea."
	• ZH: 「把證據排在一起看，確實似乎往海邊去了呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "📋"｜「冷静な分析ですね。実は数年前にも、お台場で似たような異常現象が起きたんですよ。」（很冷靜的分析呢。其實幾年前，台場也曾發生過類似的異常現象喔。）
	• 選錯提示：bubbleEmoji: "🔍"｜「二つの証拠を突き合わせた客観的な判断だから、『〜ようだ』を使うとスマートですよ。」（這是比對兩項證據後的客觀判斷，用『〜ようだ』會更精準喔。）

第二章：幾年前的那一天・混亂（Aqua City → Hilton 前 → 台場駅前道路）


ch2_s1｜商場資深店員 (npc_mall_clerk)

• 目標句型：〜かのようだ [N2]｜調音刻度：3（宛如）｜互動：CAMERA_ALIGN（3D 視角重疊）
• NPC 開場白：
	• JA: 「数年前のあの日、突然ネットが全部落ちて、道路の真ん中に二体の巨大なモンスターが現れたんです。あまりにリアルで、まるで映画のワンシーンかのようでした。」
	• EN: "That day a few years ago, the internet suddenly went completely down, and two giant monsters appeared right in the middle of the road. It was so realistic, it was almost as if it were a scene straight out of a movie."
	• ZH: 「幾年前的那一天，網路突然全部斷線，路中央出現了兩隻巨大的怪物。畫面逼真得過頭，簡直宛如電影裡的一幕一般。」
• 玩家調音正解：
	• JA: 「話を聞くだけでも、まるで映画のワンシーンかのようですね。」
	• EN: "Just hearing about it makes it feel as if it were a scene from a movie."
	• ZH: 「光是聽描述，就感覺宛如電影裡的一幕呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "🎬"｜「ええ、最初はみんな『新しいホログラムのイベントだ』ってスマホを向けていたんです。」（是啊，一開始大家都以為是『新的全像投影活動』，紛紛舉起手機拍照呢。）
	• 選錯提示：bubbleEmoji: "💭"｜「現実ではない例え（比喩）を表すときは、『まるで〜かのようだ』がぴったりです。」（要表達『宛如不是現實般的比喻』時，用『まるで〜かのようだ』最貼切。）

ch2_s2｜附近老住戶 (npc_old_resident)

• 目標句型：〜んばかりだ [N1]｜調音刻度：4（幾乎要～的程度）｜互動：TUNER_SLIDER
• NPC 開場白：
	• JA: 「ところが次の瞬間、二体がぶつかり合って凄まじい地響きがしたんじゃ！目の前のビルが倒れんばかりに揺れました。」
	• EN: "Then the very next moment, the two clashed with a deafening roar! The buildings shook as if they were on the verge of collapsing!"
	• ZH: 「沒想到下一秒，兩隻怪物撞在一起發出驚天巨響！眼前的大樓搖晃得幾乎都要倒塌了！」
• 玩家調音正解：
	• JA: 「想像するだけで恐ろしいですね、ビルが倒れんばかりに揺れたとは……。」
	• EN: "It's terrifying just imagining it—shaking as if the buildings were about to collapse..."
	• ZH: 「光是想像就很可怕呢，大樓竟然搖晃得幾乎都要倒塌了……」
• 回饋設定：
	• 正解反應：bubbleEmoji: "😱"｜「そうじゃ、あれで誰もが『これはただの映像じゃない』と青ざめたんじゃよ。」（是啊，那一震讓所有人都臉色發白，發現『這不單純只是投影』。）
	• 選錯提示：bubbleEmoji: "⚡"｜「『今にも倒れそうだ』という極限の勢いを強調する N1 表現『〜んばかりだ』を選んでみよう。」（試著選能強調『眼看就要倒下』那種極限氣勢的 N1 句型『〜んばかりだ』吧。）

ch2_s3｜台場站資深站務員 (npc_station_attendant)

• 目標句型：〜かねない [N2]｜調音刻度：4（搞不好會發生壞事）｜互動：TIMED_TUNER（10 秒限時）
• NPC 開場白：
	• JA: 「駅前の信号機がすべて誤作動を起こし、車と電車が交差点で立ち往生しました。私は思わず叫びましたよ——『このままでは、事故が起きかねない！』」
	• EN: "Every traffic light in front of the station malfunctioned, stranding cars and trains at the intersection. I couldn't help shouting—'At this rate, a major accident could easily happen!'"
	• ZH: 「車站前的紅綠燈全部故障，汽車和電車全卡在路口。我忍不住大喊——『再這樣下去，搞不好會發生大事故！』」
• 玩家調音正解：
	• JA: 「信号が消えたら、本当に大きな事故が起きかねないですね！」
	• EN: "If the signals go out, a serious accident really could happen!"
	• ZH: 「紅綠燈熄滅的話，真的搞不好會發生大事故呢！」
• 回饋設定：
	• 正解反應：bubbleEmoji: "🚨"｜「その通り！一秒を争う緊迫した状況でした。」（沒錯！當時真是分秒必爭的緊迫狀況。）
	• 選錯提示：bubbleEmoji: "⏱️"｜「悪い事態が起こる危険性を伝えるときは『〜かねない』！急いで調音台を合わせよう！」（要傳達『可能會發生壞事的危險性』時要用『〜かねない』！快調整調音台！）

ch2_s4｜台場站資深站務員 (npc_station_attendant)

• 目標句型：〜まい [N2]｜調音刻度：4（大概不會／絕不）｜互動：TUNER_SLIDER
• NPC 開場白：
	• JA: 「その直後、衝撃で砕けた看板の破片が足元に落ちてきました。ずっしりとした重みを感じて確信しましたよ。あれは映像ではあるまい、とね。」
	• EN: "Right after that, a shattered piece of a signboard fell at my feet from the impact. Feeling its solid weight, I knew for certain: that could not possibly be a mere projection."
	• ZH: 「緊接著，被震碎的看板碎片掉在我腳邊。感受到那沉甸甸的重量時我就確信了——那絕不可能是什麼投影畫面。」
• 玩家調音正解：
	• JA: 「実際に物が壊れたのなら、あれは映像ではあるまいと思います。」
	• EN: "If things were actually destroyed, I doubt that could have been a projection."
	• ZH: 「如果東西真的被破壞了，我想那絕不可能是投影畫面。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "🫡"｜「ええ、そこへ海と空から『別のモンスターたち』が助けに現れたんです。船着場の船員が詳しく見ていますよ。」（是啊，就在那時，海裡和空中出現了『其他的怪物』前來幫忙。碼頭的船員看得很清楚喔。）
	• 選錯提示：bubbleEmoji: "🧐"｜「『〜ではないだろう』という強い否定の推量を表す『〜まい』を使ってみましょう。」（試著用表達『大概不是～吧』這種強烈否定推測的『〜まい』吧。）

第三章：天空的裂縫與守護者（海上バス船着場 → 台場公園）


ch3_s1｜水上巴士老船員 (npc_boat_sailor)

• 目標句型：〜とばかりに [N1]｜調音刻度：4（彷彿在說～似地）｜互動：TUNER_SLIDER
• NPC 開場白：
	• JA: 「暴れる二体の間に、海から大きなモンスターが飛び出して両手を広げたんだ！『もうやめなさい』とばかりに、大きな怪物が前に立ちました。」
	• EN: "Between the two rampaging monsters, a giant monster leaped from the sea and spread its arms wide! As if to say 'Stop it right now,' the great monster stepped in front of them."
	• ZH: 「就在大鬧的兩隻怪物之間，海裡跳出一隻大怪物張開雙臂擋在中間！彷彿在說『快住手吧』似地，大怪物站到了前方。」
• 玩家調音正解：
	• JA: 「言葉はなくても、『やめなさい』とばかりに体を張って止めたんですね。」
	• EN: "Even without words, it put itself on the line as if saying 'Stop it.'"
	• ZH: 「就算沒有說話，牠也彷彿在說『快住手』似地用身體擋下來了呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "🌊"｜「そうだ！海の仲間だけじゃない、空と陸からも仲間が駆けつけたんだ。」（沒錯！不只有海裡的夥伴，空中和陸地也趕來了夥伴。）
	• 選錯提示：bubbleEmoji: "⚓"｜「行動や態度から『まるでそう言っているようだ』と読み取るときは『〜とばかりに』だ！」（從動作與態度讀出『彷彿在這麼說』的時候，要用『〜とばかりに』！）

ch3_s2｜水上巴士老船員 (npc_boat_sailor)

• 目標句型：〜と言わんばかりに [N1]｜調音刻度：4（簡直像在說～）｜互動：TUNER_SLIDER
• NPC 開場白：
	• JA: 「すると空に光の裂け目が二つ開いてね、空のモンスターが振り返って優しく鳴いたんだよ。『帰るよ』と言わんばかりに、空の怪物が鳴きました。」
	• EN: "Then two rifts of light opened in the sky, and the sky monster looked back and let out a gentle cry. As if on the verge of saying 'Let's go home,' the sky monster cried out."
	• ZH: 「接著天空打開了兩道光之裂縫，空中的怪物回頭溫柔地叫了一聲。簡直像在說『要回家囉』似地，空中的怪物鳴叫了一聲。」
• 玩家調音正解：
	• JA: 「まるで『帰るよ』と言わんばかりに鳴いて、元の世界へ戻ったんですね。」
	• EN: "It cried out as if about to say 'Time to go home,' and returned to its own world."
	• ZH: 「簡直像在說『要回家囉』似地叫了一聲，然後回到原本的世界了呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "🌤️"｜「ああ、二体が穴へ消えると、お台場のネットも信号も元通りになったのさ。」（啊，當牠們消失在洞穴裡後，台場的網路和號誌就全部恢復原狀了。）
	• 選錯提示：bubbleEmoji: "🕊️"｜「『〜とばかりに』よりさらに文学的・強調的な N1 表現『〜と言わんばかりに』に合わせてみよう！」（試著調到比『〜とばかりに』更有文學強調感的 N1 表現『〜と言わんばかりに』吧！）

ch3_s3｜台場公園解說員 (npc_park_guide) — 玩家結論

• 目標句型：〜に違いない [N2]｜調音刻度：5（一定是～，強確信）｜互動：EVIDENCE_SLOT（三證據拼圖）
• NPC 開場白：
	• JA: 「船員さんから話を聞いたのですね。記録プレートとあなたの集めたデータ断片を照らし合わせると、あの日空に現れた光の正体が見えてきますね？」
	• EN: "So you heard the story from the sailor. Comparing the monument plaque with the data fragments you collected, the true nature of those lights in the sky becomes clear, doesn't it?"
	• ZH: 「你聽船員說了當年的事吧。把紀念碑跟收集到的數據碎片對照起來，就能看出那天出現在天空的光芒是什麼了吧？」
• 玩家調音正解：
	• JA: 「すべての証拠から考えて、あの光は、データの穴に違いない！」
	• EN: "Considering all the evidence, that light must definitely be a data rift!"
	• ZH: 「從所有證據看來，那道光芒一定是數據的洞穴！」
• 回饋設定：
	• 正解反應：bubbleEmoji: "💡"｜「お見事です！別のデジタル空間へつながるゲートだったのです。」（太精彩了！那就是連接另一個數位空間的傳送門。）
	• 選錯提示：bubbleEmoji: "🧩"｜「三つの証拠が完全に揃いました！自信を持って確信の『〜に違いない』を使いましょう。」（三個證據已經完全齊全了！拿出自信使用強確信的『〜に違いない』吧。）

ch3_s4｜台場公園解說員 (npc_park_guide)

• 目標句型：〜に難くない [N1]｜調音刻度：5（不難想像）｜互動：TUNER_SLIDER
• NPC 開場白：
	• JA: 「突然目の前で不思議なゲートが開き、巨大な影が消えていったのです。当時の人々の驚きは、想像に難くない。」
	• EN: "A mysterious gate suddenly opened before their eyes, and giant silhouettes vanished into it. It is not difficult to imagine the astonishment of the people at that time."
	• ZH: 「突然在眼前打開不可思議的傳送門，巨大的身影消失其中。當時人們的驚訝，是不難想像的。」
• 玩家調音正解：
	• JA: 「急にそんな光景を見たら、当時の人々の驚きは想像に難くないですね。」
	• EN: "Seeing such a spectacle so suddenly, the shock people felt back then is easy to imagine."
	• ZH: 「突然看到那種光景，當時人們的驚訝確實不難想像呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "📖"｜「ええ、公式記録にも当時の混乱が記されています。」（是啊，官方紀錄也記載了當時的混亂。）
	• 選錯提示：bubbleEmoji: "✍️"｜「解説員らしい硬めの書き言葉『想像に難くない』を選んでみましょう。」（試著選符合解說員身分的書面語氣『想像に難くない』吧。）

ch3_s5｜台場公園解說員 (npc_park_guide) — 點題金句

• 目標句型：〜きらいがある [N1]｜調音刻度：4（有～的負面傾向）｜互動：TUNER_SLIDER
• NPC 開場白：
	• JA: 「本当は助けに来てくれたモンスターもいたのに、噂だけが独り歩きしてしまいました。人は、見たことのないものを怖がるきらいがある。」
	• EN: "Even though some monsters actually came to help, only scary rumors took on a life of their own. People have a tendency to fear what they have never seen."
	• ZH: 「明明也有前來幫忙的怪物，卻只有可怕的謠言越傳越遠。人啊，總有害怕未曾見過之物的傾向。」
• 玩家調音正解：
	• JA: 「確かに、人は見たことのないものを怖がるきらいがありますね。」
	• EN: "Indeed, people do tend to fear things they've never seen."
	• ZH: 「確實，人總有害怕未曾見過之物的傾向呢。」
• 回饋設定：
	• 正解反應：bubbleEmoji: "🌿"｜「その通りです。……おや、さっき砲台跡の茂みで小さな影を見かけましたよ。」（沒錯。……哎呀，剛才我在砲台跡的草叢裡看到一個小影子喔。）
	• 選錯提示：bubbleEmoji: "⚖️"｜「よくない傾向を表す N1 表現『〜きらいがある』を使って、噂の本質を言い当てましょう。」（用表達負面傾向的 N1 表現『〜きらいがある』，點破謠言的本質吧。）

ch3_s6｜台場公園解說員 (npc_park_guide) — 最終比對

• 目標句型：〜に相違ない [N1]｜調音刻度：5（無疑是～，最正式確信）｜互動：EVIDENCE_SLOT（新舊腳印重疊）
• NPC 開場白：
	• JA: 「あの日、事件直後に砲台跡で撮影された古い記録写真と、あなたがビーチで撮った足跡の波形データが完全に一致しました！この足跡は、あの日の怪物に相違ない。」
	• EN: "The old record photo taken at the battery ruins right after the incident matches the waveform data of the footprints you photographed on the beach 100%! These footprints are beyond a shadow of a doubt from the monster of that day."
	• ZH: 「當年事件剛結束時在砲台跡拍到的舊紀錄照片，跟你今天在沙灘拍到的腳印波形數據完全一致！這個腳印，無疑就是當年那隻怪物留下的！」
• 玩家調音正解：
	• JA: 「波形データまで一致しているなら、あの日の怪物に相違ないですね！」
	• EN: "If even the waveform data matches, it is without a doubt the monster from that day!"
	• ZH: 「連波形數據都一致的話，無疑就是當年那隻怪物了呢！」
• 回饋設定：
	• 正解反應：bubbleEmoji: "🎯"｜「あの日、帰りのゲートにはぐれてしまった小さな迷子なのかもしれません。砲台跡の奥を探してみてください！」（牠或許就是當年沒趕上傳送門而走散的小迷路鬼。請去砲台跡深處找找看吧！）
	• 選錯提示：bubbleEmoji: "📜"｜「科学的・公式な最終確認には、最もフォーマルな強確信『〜に相違ない』を使います！」（科學與官方的最終確認，要用最正式的強確信『〜に相違ない』！）

終章：影子的主人（台場公園・砲台跡 → 公園入口電子看板）


ch4_end｜小數據怪物 (npc_tiny_data_monster) ＆ 電子看板改寫

• 目標句型：〜そうだ（伝聞・改寫結局） [N5]｜調音刻度：1（傳播新傳聞）｜互動：BOARD_REWRITE
• 小怪物現身台詞：
	• JA: 「ピピッ……！ボ、ボク……こわくないよ……。あの日の空のママとはぐれて、ずっと隠れてたの……。だって、みんな『怖い怪物がいる』って言うから……。」
	• EN: "Pipi...! I-I'm... not scary... I got separated from my sky-mama that day, so I've been hiding... Because everyone kept saying 'there's a scary monster'..."
	• ZH: 「嗶嗶……！我、我……不可怕喔……。那天跟天空的媽媽走散了，所以一直躲在這裡……。因為大家都說『有可怕的怪物』……」
• 電子看板改寫正解（廣播全島）：
	• JA: 「【お台場ニュース】データモンスターは、こわくないそうだよ！ 小さくて優しい迷子なんだって！」
	• EN: "[Odaiba News] I hear the data monster isn't scary at all! They say it's just a tiny, gentle lost little one!"
	• ZH: 「【台場快訊】聽說數據怪物一點也不可怕喔！ 據說只是一隻又小又溫柔的迷路寶寶！」
• 全島回饋設定：
	• 正解反應：小怪物頭頂天線亮起暖黃光，冒出 ❤️ 泡泡：「ピピッ！ありがとう……もう隠れなくていいんだね！」（嗶嗶！謝謝你……我再也不用躲起來了呢！）同時全島 NPC 頭頂同步冒出 ✨ 與 ❤️ 泡泡。

2. 支線「吹牛路人」吐槽對話表（可選探索）


NPC ID	吹牛台詞（故意用錯語氣）	玩家出示線索卡	吐槽台詞與 NPC 反應
npc_boast_tourist （墨鏡吹牛觀光客）	JA: 「おい見たかこの砂の跡！大きさからして、伝説の巨大怪獣に違いないぜ！」
EN: "Hey, see these sand tracks?! Judging by the size, it must definitely be a legendary giant kaiju!"
ZH: 「喂，看到沙灘這痕跡沒！從大小看來，一定是傳說中的巨大怪獸啦！」	【沙灘腳印照片】 (clue_beach_print)	玩家吐槽: 「よく見てください、子猫くらいの小さな足跡ですよ！」（請仔細看，這只是像小貓一樣的小腳印喔！）
NPC 反應: bubbleEmoji: "😅"｜「えっ、サングラス外したら本当だ……小さっ！」（咦，摘下墨鏡看是真的耶……好小！）
npc_boast_photographer （誇張街拍攝影師）	JA: 「今、空から宇宙船が降りてくるに相違ない！世紀のスクープだ！」
EN: "A spaceship is without a doubt landing from the sky right now! Scoop of the century!"
ZH: 「現在天空無疑有太空船要降落了！世紀大獨家啊！」	【烏雲天氣觀察】 (clue_dark_clouds)	玩家吐槽: 「それ、ただの雨雲ですよ。雨が降りそうです！」（那個只是烏雲而已喔，眼看就要下雨了！）
NPC 反應: bubbleEmoji: "🌧️"｜「うわっ、レンズが濡れる！撤収だー！」（哇啊，鏡頭要淋濕了！快撤退！）
