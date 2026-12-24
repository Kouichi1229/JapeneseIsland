/**
 * レイナ（星光舞台歌姬）的 Lv.1～Lv.5 五場心動劇場（純資料）。
 *
 * Lv.1／Lv.2 為初識與背景初心；Lv.3 秘密心事、Lv.4 曖昧依賴、
 * Lv.5 浪漫告白並頒發專屬定情信物。型別與全島彙整見 `./index.ts`。
 */
import type { LoveHeartEvent } from './types';

export const REINA_HEART_EVENTS: LoveHeartEvent[] = [
  {
    id: 'reina-heart-lv1', npcId: 'reina', level: 1,
    titleZh: '獻給你的安可曲', titleEn: 'An encore for you',
    location: { x: 38, z: -27, label: '夜海星光舞台', labelZh: '夜海星光舞台', labelEn: 'Starlight seaside stage' },
    timeOfDay: 'night',
    lines: [
      { id: 'reina-heart-lv1-1', emotion: 'surprise', ja: '……あら、まだ残っていたの？　ステージはもう終わったわよ。', zh: '……哎呀，你還留著？舞台已經結束了喔。', en: '...Oh my, you are still here? The stage is over.' },
      { id: 'reina-heart-lv1-2', emotion: 'normal', ja: 'まあ、いいわ。夜景を見に来たのなら、少しだけ付き合ってあげる。', zh: '嘛，好吧。如果是來看夜景的，我就稍微陪你一下。', en: 'Well, fine. If you came for the night view, I will keep you company a little.' },
      { id: 'reina-heart-lv1-3', emotion: 'blush', ja: '今夜のセットリスト、最後の一曲だけ……あなたのために選んだの。', zh: '今晚的歌單，只有最後一首……是為你選的。', en: 'Tonight\'s set list — only the last song... I chose it for you.' },
      { id: 'reina-heart-lv1-4', emotion: 'surprise', ja: 'あ、勘違いしないでよ。別に、特別な意味とかじゃなくて……。', zh: '啊，別誤會。並不是有什麼特別的意思……', en: 'Ah, do not misunderstand. It does not have any special meaning...' },
      { id: 'reina-heart-lv1-5', emotion: 'normal', ja: '……でも、あなたが聴いていたから、いつもより少しだけ上手く歌えた。', zh: '……不過，因為你在聽，我唱得比平常好了一點。', en: '...But because you were listening, I sang a little better than usual.' },
      { id: 'reina-heart-lv1-6', emotion: 'blush', ja: 'ねえ、感想は？　……歌姫に、ちゃんと感想を聞かせなさいよ。', zh: '欸，感想呢？……要好好向歌姬報告感想喔。', en: 'Hey, your thoughts? ...Tell the diva properly how it was.' },
    ],
    options: [
      { id: 'reina-heart-lv1-opt-a', delta: 15, emotion: 'blush', labelJa: '鳥肌が立ちました。あの歌、私のためだけの宝物です。', labelZh: '我起了雞皮疙瘩。那首歌，是只屬於我的寶物。', labelEn: 'I got goosebumps. That song is a treasure just for me.', replyJa: '……そう。なら、今夜のステージは成功ね。', replyZh: '……這樣啊。那今晚的舞台就算成功了。', replyEn: '...I see. Then tonight\'s stage was a success.' },
      { id: 'reina-heart-lv1-opt-b', delta: 5, emotion: 'normal', labelJa: 'とても綺麗でした。また聴きたいです。', labelZh: '非常動聽。還想再聽。', labelEn: 'It was beautiful. I want to hear it again.', replyJa: 'ふふ、そう。じゃあ、また歌ってあげるわ。', replyZh: '呵呵，這樣啊。那再唱給你聽吧。', replyEn: 'Hehe, I see. Then I will sing for you again.' },
      { id: 'reina-heart-lv1-opt-c', delta: -10, emotion: 'sad', labelJa: '正直、途中で眠くなりました。', labelZh: '老實說，我中途有點想睡。', labelEn: 'Honestly, I got sleepy in the middle.', replyJa: '……そう。次は、もっと大きな音で歌うわね。', replyZh: '……這樣啊。下次我會唱得更大聲。', replyEn: '...I see. Next time I will sing louder.', tsukkomiZh: 'レイナはマイクを置き、夜景に背を向けた。', tsukkomiEn: 'Reina set down the microphone and turned her back to the night view.' },
    ],
    closing: { ja: '……おやすみ。次に来るときは、一番前で聴きなさいよ。', zh: '……晚安。下次來的時候，要在最前面聽喔。', en: '...Good night. Next time, listen from the front row.' },
  },
  {
    id: 'reina-heart-lv2', npcId: 'reina', level: 2,
    titleZh: '星空下的雙重唱', titleEn: 'A duet beneath the stars',
    location: { x: 38, z: -27, label: '夜海星光舞台', labelZh: '夜海星光舞台', labelEn: 'Starlight seaside stage' },
    timeOfDay: 'night',
    lines: [
      { id: 'reina-heart-lv2-1', emotion: 'normal', ja: '今夜は客席に、あなた一人だけ。……ちょっとプレッシャーね。', zh: '今晚觀眾席只有你一個人。……有點壓力呢。', en: 'Tonight there is only you in the audience. ...A little pressure.' },
      { id: 'reina-heart-lv2-2', emotion: 'blush', ja: 'この曲、あなたと歌えたらいいなって、ずっと思ってたの。', zh: '這首歌，我一直想著如果能和你一起唱就好了。', en: 'I have always thought I would love to sing this song with you.' },
      { id: 'reina-heart-lv2-3', emotion: 'surprise', ja: 'あ、断ってもいいのよ？　私、別に怒らないし……たぶん。', zh: '啊，拒絕也可以喔？我不會生氣……大概。', en: 'Ah, you can refuse. I will not be angry... probably.' },
      { id: 'reina-heart-lv2-4', emotion: 'normal', ja: 'ステージに立つとね、いつもひとりなんだ。光の中でも、すごく静かで。', zh: '站上舞台時，我總是一個人。就算在光裡，也非常安靜。', en: 'When I stand on stage, I am always alone. Even in the light, it is very quiet.' },
      { id: 'reina-heart-lv2-5', emotion: 'blush', ja: 'でも、あなたがここにいると、その静けさが少し温かく感じる。', zh: '不過，你在這裡時，那份安靜感覺有點溫暖。', en: 'But when you are here, that quiet feels a little warm.' },
      { id: 'reina-heart-lv2-6', emotion: 'blush', ja: '最後の一曲まで、隣で歌ってくれる？', zh: '直到最後一首歌，你願意在旁邊一起唱嗎？', en: 'Until the last song, will you sing beside me?' },
    ],
    options: [
      { id: 'reina-heart-lv2-opt-a', delta: 15, emotion: 'blush', labelJa: '歌います。最後の一曲まで、ずっと隣にいます。', labelZh: '我唱。直到最後一首歌，我都會一直在你身邊。', labelEn: 'I will sing. Until the last song, I will stay beside you.', replyJa: '……ありがとう。じゃあ、いくわよ。……せーの。', replyZh: '……謝謝。那開始囉。……預備。', replyEn: '...Thank you. Then here we go. ...Ready.' },
      { id: 'reina-heart-lv2-opt-b', delta: 5, emotion: 'normal', labelJa: '音痴ですけど、よければ。', labelZh: '我唱歌有點走音，不嫌棄的話。', labelEn: 'I am tone-deaf, but if you do not mind.', replyJa: 'ふふ、大丈夫よ。音痴な人は、心がこもってるの。', replyZh: '呵呵，沒關係。走音的人，歌聲裡是有心的。', replyEn: 'Hehe, it is fine. People who sing off-key sing with their hearts.' },
      { id: 'reina-heart-lv2-opt-c', delta: -10, emotion: 'sad', labelJa: '歌は、聴くだけにします。', labelZh: '唱歌我還是聽就好。', labelEn: 'I will just listen.', replyJa: '……そう。じゃあ、ひとりで歌うわね。', replyZh: '……這樣啊。那我就一個人唱吧。', replyEn: '...I see. Then I will sing alone.', tsukkomiZh: 'レイナはステージの端まで歩いてから、静かに歌い始めた。', tsukkomiEn: 'Reina walked to the edge of the stage, then quietly began to sing.' },
    ],
    closing: { ja: '今夜の歌声、星に届いたかしら。……またね、{playerName}。', zh: '今晚的歌聲，有傳達到星星那裡嗎。……再見，{playerName}。', en: 'I wonder if tonight\'s song reached the stars. ...See you, {playerName}.' },
  },
  {
    id: 'reina-heart-lv3', npcId: 'reina', level: 3,
    titleZh: '唱不出來的安可曲', titleEn: 'The encore she cannot sing',
    location: { x: 38, z: -27, label: '夜海星光舞台', labelZh: '夜海星光舞台', labelEn: 'Starlight seaside stage' },
    timeOfDay: 'night',
    lines: [
      { id: 'reina-heart-lv3-1', emotion: 'sad', ja: '……今夜は、声が出ないの。ステージに立つの、初めて怖いって思った。', zh: '……今晚發不出聲音。第一次覺得站上舞台很可怕。', en: '...Tonight my voice will not come out. For the first time, I am afraid to stand on stage.' },
      { id: 'reina-heart-lv3-2', emotion: 'normal', ja: 'みんな、わたしの一曲だけを待ってる。新しい歌は、誰も覚えてくれない。', zh: '大家只等著我那一首歌。新歌，沒有人記得。', en: 'Everyone waits for just that one song. No one remembers the new ones.' },
      { id: 'reina-heart-lv3-3', emotion: 'sad', ja: 'わたし、この島の「一曲の歌姫」で終わるのかな。', zh: '我是不是就會以這座島的「一首歌的歌姬」結束呢。', en: 'Will I end up as the one-song diva of this island?' },
      { id: 'reina-heart-lv3-4', emotion: 'normal', ja: 'マイクを持つと、手が震えるの。……笑わないでね。', zh: '一拿起麥克風，手就會抖。……別笑我喔。', en: 'When I hold the microphone, my hands shake. ...Do not laugh.' },
      { id: 'reina-heart-lv3-5', emotion: 'blush', ja: 'でも、{playerName}が客席にいると、少しだけ息ができるの。', zh: '不過，{playerName} 在觀眾席的時候，我就能稍微呼吸。', en: 'But when you are in the audience, {playerName}, I can breathe a little.' },
      { id: 'reina-heart-lv3-6', emotion: 'blush', ja: '……今夜は、あなたのためだけに、小さく歌ってもいい？', zh: '……今晚，可以只為你一個人，小聲地唱嗎？', en: '...Tonight, may I sing quietly, only for you?' },
    ],
    options: [
      { id: 'reina-heart-lv3-opt-a', delta: 15, emotion: 'blush', labelJa: 'ぜひ歌ってください。私は、レイナさんの新しい歌も全部覚えています。', labelZh: '請務必唱。Reina 的新歌，我全部都記得。', labelEn: 'Please sing. I remember all of your new songs too.', replyJa: '……全部、覚えててくれたの？　それなら、今夜は歌える気がする。', replyZh: '……你全部都記得嗎？那今晚我好像唱得出來。', replyEn: '...You remembered them all? Then I think I can sing tonight.' },
      { id: 'reina-heart-lv3-opt-b', delta: 5, emotion: 'normal', labelJa: '一曲でも、ずっと愛される歌はすごいことですよ。', labelZh: '就算只有一首，能被一直喜愛也很了不起。', labelEn: 'Even one song that is loved forever is amazing.', replyJa: '……そう言ってもらえると、少し楽になる。', replyZh: '……被這樣說，我會輕鬆一點。', replyEn: '...That makes me feel a little better.' },
      { id: 'reina-heart-lv3-opt-c', delta: -10, emotion: 'sad', labelJa: '新しい歌は、ちょっと覚えにくいですからね。', labelZh: '新歌確實有點難記呢。', labelEn: 'The new songs are a bit hard to remember.', replyJa: '……うん。わたしの歌、覚えにくいよね。', replyZh: '……嗯。我的歌，很難記吧。', replyEn: '...Yeah. My songs are hard to remember.', tsukkomiZh: 'レイナはマイクをスタンドに戻し、客席の灯りを見つめていた。', tsukkomiEn: 'Reina put the microphone back on the stand and stared at the house lights.' },
    ],
    closing: { ja: '今夜は、ひとりで歌ってみる。……あなたが聞いてくれたら、それで十分。', zh: '今晚我試著一個人唱。……只要你聽見，就夠了。', en: 'Tonight I will try singing alone. ...If you hear it, that is enough.' },
  },
  {
    id: 'reina-heart-lv4', npcId: 'reina', level: 4,
    titleZh: '只有你在場才唱得出來', titleEn: 'A song only your presence can unlock',
    location: { x: 38, z: -27, label: '夜海星光舞台', labelZh: '夜海星光舞台', labelEn: 'Starlight seaside stage' },
    timeOfDay: 'night',
    lines: [
      { id: 'reina-heart-lv4-1', emotion: 'normal', ja: '{playerName}、今夜は新曲を披露する前に、ひとつだけ話していい？', zh: '{playerName}，今晚發表新歌之前，可以跟你說一件事嗎？', en: '{playerName}, before I perform the new song tonight, may I tell you something?' },
      { id: 'reina-heart-lv4-2', emotion: 'blush', ja: 'この歌、わたし、あなたがいないと歌えないの。', zh: '這首歌，沒有你在，我唱不出來。', en: 'I cannot sing this song unless you are here.' },
      { id: 'reina-heart-lv4-3', emotion: 'normal', ja: 'ステージの端から、客席のあなたを探すの。見つけたら、息ができる。', zh: '我會從舞台邊尋找觀眾席的你。找到的話，就能呼吸。', en: 'From the edge of the stage, I look for you in the seats. When I find you, I can breathe.' },
      { id: 'reina-heart-lv4-4', emotion: 'surprise', ja: 'こんなの、歌姫としてどうなんだろう。……でも、本当なの。', zh: '這種事，作為歌姬好嗎。……但這是真的。', en: 'Is this acceptable for a diva? ...But it is true.' },
      { id: 'reina-heart-lv4-5', emotion: 'blush', ja: '他の誰にも言えない。……{playerName}にだけ、知っていてほしい。', zh: '這件事我無法對別人說。……只想讓你一個人知道。', en: 'I cannot tell anyone else. ...I want only you to know.' },
      { id: 'reina-heart-lv4-6', emotion: 'blush', ja: '今夜の一曲、あなたのためのアンコールにしてもいい？', zh: '今晚這一首，可以當成獻給你的安可嗎？', en: 'May tonight’s song be an encore for you?' },
    ],
    options: [
      { id: 'reina-heart-lv4-opt-a', delta: 15, emotion: 'blush', labelJa: 'もちろんです。私は、いつでも客席のいちばん前で聞いています。', labelZh: '當然。我會一直在觀眾席最前面聽著。', labelEn: 'Of course. I will always be listening from the front row.', replyJa: '……じゃあ、今夜はあなただけを見て歌うね。', replyZh: '……那今晚我只看著你唱。', replyEn: '...Then tonight I will sing looking only at you.' },
      { id: 'reina-heart-lv4-opt-b', delta: 5, emotion: 'normal', labelJa: '歌姫としても、人間としても、素敵だと思います。', labelZh: '不管是歌姬還是身為人，我都覺得很棒。', labelEn: 'As a diva and as a person, I think it is wonderful.', replyJa: 'ふふ、そう言ってくれるの、あなただけ。', replyZh: '呵呵，會這樣說的，只有你。', replyEn: 'Hehe, you are the only one who says that.' },
      { id: 'reina-heart-lv4-opt-c', delta: -10, emotion: 'sad', labelJa: '客席を探すのは、プロとしてどうかと思います。', labelZh: '尋找觀眾席，作為專業人士我覺得不太好。', labelEn: 'Looking for someone in the seats is not very professional.', replyJa: '……そうだよね。ごめん、プロ失格だね。', replyZh: '……也是。抱歉，我不夠專業。', replyEn: '...Right. Sorry, I am not professional.', tsukkomiZh: 'レイナはステージの袖に下がり、スポットライトをひとつ消した。', tsukkomiEn: 'Reina stepped back into the wings and turned off one spotlight.' },
    ],
    closing: { ja: '今夜の歌、あなたのためだけに。……また、聞きに来てね。', zh: '今晚的歌，只為你一個人。……再來聽喔。', en: 'Tonight’s song is only for you. ...Come listen again.' },
  },
  {
    id: 'reina-heart-lv5', npcId: 'reina', level: 5,
    titleZh: '夜海星光舞台的最後一首', titleEn: 'The last song on the starlight stage',
    location: { x: 38, z: -27, label: '夜海星光舞台', labelZh: '夜海星光舞台', labelEn: 'Starlight seaside stage' },
    timeOfDay: 'night',
    rewardKeepsake: 'reina',
    lines: [
      { id: 'reina-heart-lv5-1', emotion: 'surprise', ja: '{playerName}、今夜は客席を全部空けてもらったの。あなたのためだけのステージ。', zh: '{playerName}，今晚我請人把觀眾席全空下來了。這是只為你一個人的舞台。', en: '{playerName}, I had the whole house cleared tonight. A stage just for you.' },
      { id: 'reina-heart-lv5-2', emotion: 'normal', ja: '最後の一曲を歌ったら、わたし、歌姫を卒業しようと思う。', zh: '唱完最後一首，我想我就要從歌姬畢業了。', en: 'After this last song, I think I will graduate from being a diva.' },
      { id: 'reina-heart-lv5-3', emotion: 'blush', ja: 'だって、もう見つけたもの。客席のいちばん前に、ずっといてくれる人。', zh: '因為，我已經找到了。那個一直坐在觀眾席最前面的人。', en: 'Because I already found them — the person who is always in the front row.' },
      { id: 'reina-heart-lv5-4', emotion: 'blush', ja: 'このヘッドホン、夜海の星の光で作ったの。あなたの首にかけてあげる。', zh: '這個耳機，是用夜海星光的顏色做的。我幫你掛在脖子上。', en: 'These headphones are made in the light of the night sea stars. I will hang them around your neck.' },
      { id: 'reina-heart-lv5-5', emotion: 'blush', ja: 'この中の音は、わたしの歌だけ。……ずっと、あなたのそばで流れてる。', zh: '裡面的聲音只有我的歌。……會一直在你身邊播放。', en: 'The only sound inside is my song. ...It will play beside you always.' },
      { id: 'reina-heart-lv5-6', emotion: 'blush', ja: '好きよ、{playerName}。……最後の一曲、あなたに捧げます。', zh: '我喜歡你，{playerName}。……最後一首，獻給你。', en: 'I love you, {playerName}. ...I dedicate this last song to you.' },
    ],
    options: [
      { id: 'reina-heart-lv5-opt-a', delta: 15, emotion: 'blush', labelJa: '受け取ります。私もレイナが好きです。最後の一曲、隣で聞かせてください。', labelZh: '我收下。我也喜歡 Reina。最後一首，請讓我在你身旁聽。', labelEn: 'I accept. I love you too. Let me hear the last song beside you.', replyJa: '……うん。じゃあ、マイクをふたつ用意しないとね。', replyZh: '……嗯。那得準備兩支麥克風呢。', replyEn: '...Yes. Then I will need two microphones.' },
      { id: 'reina-heart-lv5-opt-b', delta: 5, emotion: 'normal', labelJa: 'ヘッドホン、ありがとう。大切にします。', labelZh: '耳機，謝謝你。我會珍惜。', labelEn: 'Thank you for the headphones. I will treasure them.', replyJa: '……うれしい。ゆっくりでいいからね。', replyZh: '……好開心。慢慢來就好。', replyEn: '...I am glad. Take your time.' },
      { id: 'reina-heart-lv5-opt-c', delta: -10, emotion: 'sad', labelJa: '歌姫を辞めるのは、もったいないですよ。', labelZh: '不當歌姬，太可惜了。', labelEn: 'Quitting being a diva is a waste.', replyJa: '……そうね。もう少し、歌ってみようかな。', replyZh: '……也是呢。那我再唱一陣子看看。', replyEn: '...I suppose. Maybe I will sing a while longer.', tsukkomiZh: 'レイナはヘッドホンをケースに戻し、ステージの灯りを落とした。', tsukkomiEn: 'Reina put the headphones back in their case and turned off the stage lights.' },
    ],
    closing: { ja: 'このヘッドホンは、あなたのもの。……わたしの歌、ずっとそばで。', zh: '這個耳機是你的。……我的歌，會一直在你身邊。', en: 'These headphones are yours. ...My song, always beside you.' },
  },
];
