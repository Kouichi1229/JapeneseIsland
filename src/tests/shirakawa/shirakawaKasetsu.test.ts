import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  SHIRAKAWA_CHIEF_LESSON,
  SHIRAKAWA_QUESTION_TOTAL,
  SHIRAKAWA_STATION_LESSONS,
} from '@/data/shirakawa/kasetsu';
import { SHIRAKAWA_NPCS, SHIRAKAWA_CHIEF_NPC_ID, shirakawaNpc } from '@/data/shirakawa/npcs';
import { SHIRAKAWA_STAMPS, SHIRAKAWA_STAMP_TOTAL } from '@/data/shirakawa/stamps';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;
/** 只把「沒有假名陪伴的漢字」當成中文殘留；英文句型公式裡的日文接續是刻意的。 */
const hasChinese = (value: string) => HAN.test(value) && !KANA.test(value);

/** 《specs/shirakawa-kasetsu-script.md》主線六站的 NPC 台詞（逐字）。 */
const SPEC_NPC_LINES = [
  'こんばんは、{playerName}さん。今夜は年に一度のライトアップですよ。村に着いたら、まず展望台へどうぞ。',
  'ここから見れば、村が全部見えるんじゃ。合掌造りの屋根は、雪に強い形なんじゃよ。',
  'いらっしゃいませ。中に入ると、囲炉裏の匂いがしますでしょう。温かいお茶をどうぞ。',
  '写真なら、ここが一番だよ。三つの合掌造りが並ぶ景色は、ここだけさ。',
  '願い事さえすれば、神様が聞いてくださいますよ。絵馬に書いてみませんか。',
  '見て、{playerName}！ライトアップが始まったよ。もう一度来れるものなら、来年も一緒に来たいね。',
];

/** 主線六站的三個選項：正確／近似錯誤／白目搞笑。 */
const SPEC_OPTIONS: Array<[string, string, string]> = [
  [
    '展望台に着いたら、写真を撮ります。',
    '展望台に着けば、写真を撮ります。',
    'バスに乗ったら、寝ます。おやすみなさい。',
  ],
  [
    '雪が降れば、村はもっと白くなりますね。',
    '雪が降ったら、村はいつも白いです。',
    '屋根に登れば、滑って楽しいです。',
  ],
  [
    '火を見ると、心が落ち着きます。',
    'お茶を飲むと、写真を撮りたいです。',
    '囲炉裏に入ると、焼き芋になります。',
  ],
  [
    '夜景なら、どの設定がいいですか。',
    '私は撮るなら、もう撮りました。',
    '雪だるまなら、私が一番です。',
  ],
  [
    '健康でさえあれば、それで十分です。',
    'さえ健康であれば、それで十分です。',
    'お金さえあれば、村を買います。',
  ],
  [
    '時間が戻せるものなら、この夜をもう一度味わいたい。',
    'コンビニに行けるものなら、パンを買いたい。',
    '雪が食べられるものなら、村中食べ尽くしたい。',
  ],
];

/** 村長進階挑戰 9 題：村長台詞與三個選項。 */
const SPEC_CHIEF: Array<[string, string, string, string]> = [
  [
    '雪が止まないことには、ライトアップは延期だね。',
    '準備ができないことには、始められません。',
    '準備ができないことには、始めます。',
    '寝ないことには、夢が見られません。',
  ],
  [
    '祭りとあれば、村中総出だよ。',
    '客人のためとあれば、夜中でも起きます。',
    '雨とあれば、傘を持ちます。',
    'ご飯とあれば、三杯食べます。',
  ],
  [
    '誰であれ、村の客人は家族同然だ。',
    'どんな困難であれ、諦めません。',
    '雨であれ、晴れであれ、寝ます。',
    '猫であれ、犬であれ、かわいいです。',
  ],
  [
    '毎日とは言わないまでも、週に一度は顔を出しておくれ。',
    '完璧でないまでも、努力は続けます。',
    '行かないまでも、行きます。',
    '食べないまでも、匂いだけ嗅ぎます。',
  ],
  [
    '天候いかんで、明日の予定が変わるよ。',
    '結果いかんで、進路を決めます。',
    '天気いかんで、昨日雨でした。',
    '気分いかんで、村長をやめます。',
  ],
  [
    'この雪道で転ぼうものなら、骨折ものだよ。',
    '秘密を漏らそうものなら、大変なことになります。',
    'ご飯を食べようものなら、お腹いっぱいです。',
    'くしゃみをしようものなら、雪崩が起きます。',
  ],
  [
    '雪が降ろうが降るまいが、祭りは行うよ。',
    '反対されようがされまいが、決心は変わりません。',
    '行こうが行きまいが、行きます。',
    '寝ようが寝まいが、夢を見ます。',
  ],
  [
    '村長といえども、雪には勝てんよ。',
    '子供といえども、約束は守るべきです。',
    '雨といえども、晴れです。',
    '猫といえども、魚は好きです。',
  ],
  [
    '昔ならいざ知らず、今はバスで来られるよ。',
    '一度ならいざ知らず、何度も失敗は許されません。',
    '明日ならいざ知らず、今日行きます。',
    '雪だるまならいざ知らず、私は寒いです。',
  ],
];

describe('白川鄉冬夜劇本・六站主線題庫', () => {
  it('六站依腳本順序排列，站號、NPC 與印章一一對應', () => {
    assert.equal(SHIRAKAWA_STATION_LESSONS.length, 6);
    assert.equal(SHIRAKAWA_STAMP_TOTAL, 6);
    SHIRAKAWA_STATION_LESSONS.forEach((lesson, index) => {
      const station = index + 1;
      assert.equal(lesson.station, station, `第 ${station} 站站號`);
      const npc = shirakawaNpc(lesson.npcId);
      assert.ok(npc, `第 ${station} 站的 NPC 必須存在`);
      assert.equal(npc.station, station, `${npc.id} 站號必須與劇本一致`);
      assert.equal(SHIRAKAWA_STAMPS[index].station, station);
    });
  });

  it('六站標題沿用劇本幕名', () => {
    assert.deepEqual(SHIRAKAWA_STATION_LESSONS.map((lesson) => lesson.titleZh), [
      '巴士站下車・〜たら',
      '荻町城跡展望台・〜ば',
      '和田家・圍爐・〜と',
      '三小屋拍照點・〜なら',
      '白川八幡神社・〜さえ〜ば',
      '相逢橋・點燈結尾・〜ものなら',
    ]);
  });

  it('第 1～6 站的 NPC 角色對應與腳本完全一致', () => {
    assert.equal(shirakawaNpc('a-bus-attendant')?.station, 1);
    assert.equal(shirakawaNpc('a-observatory-elder')?.station, 2);
    assert.equal(shirakawaNpc('b-wada-hostess')?.station, 3);
    assert.equal(shirakawaNpc('c-photographer')?.station, 4);
    assert.equal(shirakawaNpc('c-shrine-miko')?.station, 5);
    assert.equal(shirakawaNpc('d-bridge-friend')?.station, 6);
    // 村長不是主線站點，只負責分區 B 進階挑戰。
    const chief = shirakawaNpc(SHIRAKAWA_CHIEF_NPC_ID);
    assert.equal(chief?.station, null);
    assert.equal(chief?.challenge, true);
  });

  it('六站的日文台詞與三選項逐字符合腳本', () => {
    SHIRAKAWA_STATION_LESSONS.forEach((lesson, index) => {
      const question = lesson.questions[0];
      assert.equal(question.npcLineJa, SPEC_NPC_LINES[index], `第 ${index + 1} 站 NPC 台詞`);
      const kinds = question.options.map((option) => option.kind);
      assert.deepEqual(kinds, ['correct', 'nearMiss', 'joke']);
      assert.deepEqual(
        question.options.map((option) => option.labelJa),
        SPEC_OPTIONS[index],
        `第 ${index + 1} 站三個選項`,
      );
    });
  });

  it('語音代號綁定 public/audio/shirakawa 的實際檔名，缺檔不再無聲上線', () => {
    SHIRAKAWA_STATION_LESSONS.forEach((lesson, index) => {
      const station = index + 1;
      const question = lesson.questions[0];
      assert.equal(question.npcVoice, `shirakawa-npc-${station}-1`);
      const hint = question.options.find((option) => option.kind === 'nearMiss');
      assert.equal(hint?.reactionVoice, `shirakawa-npc-${station}-2`);
      for (const voice of [question.npcVoice, hint?.reactionVoice]) {
        assert.ok(voice);
        assert.equal(existsSync(join(ROOT, `public/audio/shirakawa/${voice}.mp3`)), true, `缺音檔 ${voice}.mp3`);
      }
    });
    // 老爺爺答對與白目反應才綁 7-correct／7-wrong，台詞逐字對應音檔內容。
    const elder = SHIRAKAWA_STATION_LESSONS[1].questions[0];
    assert.equal(elder.successJa, 'その通りじゃ。');
    assert.equal(elder.successVoice, 'shirakawa-npc-7-correct');
    const elderJoke = elder.options.find((option) => option.kind === 'joke');
    assert.equal(elderJoke?.reactionJa, '屋根は登るもんじゃない！');
    assert.equal(elderJoke?.reactionVoice, 'shirakawa-npc-7-wrong');
    for (const voice of [elder.successVoice, elderJoke?.reactionVoice]) {
      assert.ok(voice);
      assert.equal(existsSync(join(ROOT, `public/audio/shirakawa/${voice}.mp3`)), true, `缺音檔 ${voice}.mp3`);
    }
  });

  it('村長進階挑戰 9 題與腳本逐字一致，語音對應 7-1～7-10', () => {
    assert.equal(SHIRAKAWA_CHIEF_LESSON.questions.length, 9);
    assert.equal(SHIRAKAWA_CHIEF_LESSON.station, null);
    assert.equal(SHIRAKAWA_CHIEF_LESSON.opening?.voice, 'shirakawa-npc-7-1');
    SHIRAKAWA_CHIEF_LESSON.questions.forEach((question, index) => {
      const [line, correct, nearMiss, joke] = SPEC_CHIEF[index];
      assert.equal(question.npcLineJa, line, `挑戰 ${index + 1} 村長台詞`);
      assert.equal(question.npcVoice, `shirakawa-npc-7-${index + 2}`);
      // 7-correct／7-wrong 是展望台老爺爺的台詞（その通りじゃ。／屋根は登るもんじゃない！），
      // 不得綁在村長題目上，否則村長答對答錯都會播老爺爺的句子。
      assert.equal(question.successVoice, undefined);
      assert.equal(question.options[0].labelJa, correct);
      assert.equal(question.options[1].labelJa, nearMiss);
      assert.equal(question.options[2].labelJa, joke);
      assert.equal(question.options[1].reactionVoice, undefined);
      assert.equal(question.options[2].reactionVoice, undefined);
      for (const voice of [question.npcVoice]) {
        assert.ok(voice);
        assert.equal(existsSync(join(ROOT, `public/audio/shirakawa/${voice}.mp3`)), true, `缺音檔 ${voice}.mp3`);
      }
    });
    assert.equal(SHIRAKAWA_QUESTION_TOTAL, 15);
  });
});

describe('選項純淨、反應與學習輔助完整', () => {
  const allQuestions = [...SHIRAKAWA_STATION_LESSONS, SHIRAKAWA_CHIEF_LESSON]
    .flatMap((lesson) => lesson.questions);

  it('選項文字不得夾帶括號文法分析或劇透', () => {
    for (const question of allQuestions) {
      for (const option of question.options) {
        for (const label of [option.labelJa, option.labelZh, option.labelEn]) {
          assert.equal(/[（(]/.test(label), false, `${question.id} 選項含括號劇透：${label}`);
        }
      }
    }
  });

  it('錯誤選項都有 Emoji 氣泡、微動作與中英日反應提示', () => {
    const allowedEmoji = new Set(['🤔', '😅', '😳', '😂']);
    for (const question of allQuestions) {
      for (const option of question.options.filter((entry) => entry.kind !== 'correct')) {
        assert.ok(allowedEmoji.has(option.emoji), `${option.id} Emoji 不在規格清單`);
        assert.ok(option.motion === 'tiltHead' || option.motion === 'stepBack', `${option.id} 缺微動作`);
        assert.ok(option.reactionJa && option.reactionZh && option.reactionEn, `${option.id} 缺反應提示`);
        assert.equal(hasChinese(option.reactionEn), false, `${option.id} 英文反應含中文`);
      }
      const correct = question.options.find((option) => option.kind === 'correct');
      assert.equal(correct?.emoji, '🙂‍↕️');
    }
  });

  it('每題都有對象與立場標籤、接續高亮與白話積木公式', () => {
    for (const question of allQuestions) {
      const { context, formula } = question;
      assert.ok(context.partnerZh && context.partnerEn && context.goalZh && context.goalEn, `${question.id} 情境標籤`);
      assert.ok(formula.exampleJa.includes('【'), `${question.id} 公式缺接續高亮`);
      assert.ok(formula.patternZh.includes('＝'), `${question.id} 公式缺白話接續`);
      assert.equal(hasChinese(formula.patternEn), false, `${question.id} 英文公式含中文`);
      assert.ok(question.knowledgeZh && question.knowledgeEn, `${question.id} 缺知識點`);
      assert.equal(hasChinese(question.knowledgeEn), false, `${question.id} 英文知識點含中文`);
      assert.ok(question.successJa && question.successZh && question.successEn);
      assert.equal(hasChinese(question.successEn), false, `${question.id} 英文選對回應含中文`);
    }
  });

  it('英文選項與台詞沒有中文殘留', () => {
    for (const question of allQuestions) {
      assert.equal(hasChinese(question.npcLineEn), false, `${question.id} 英文台詞含中文`);
      assert.equal(hasChinese(question.promptEn), false, `${question.id} 英文提問含中文`);
      for (const option of question.options) {
        assert.equal(hasChinese(option.labelEn), false, `${option.id} 英文選項含中文`);
      }
    }
    for (const lesson of [...SHIRAKAWA_STATION_LESSONS, SHIRAKAWA_CHIEF_LESSON]) {
      assert.equal(hasChinese(lesson.titleEn), false, `${lesson.id} 英文標題含中文`);
    }
  });

  it('七位 NPC 全數保留，村長以外每一位都在主線或挑戰中登場', () => {
    assert.equal(SHIRAKAWA_NPCS.length, 7);
    const used = new Set([
      ...SHIRAKAWA_STATION_LESSONS.map((lesson) => lesson.npcId),
      SHIRAKAWA_CHIEF_LESSON.npcId,
    ]);
    assert.equal(used.size, 7);
  });
});
