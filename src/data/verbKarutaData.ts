// 本檔由 scripts/import-open-data.mjs 自動產生，請勿手動編輯。
// 資料來源：jkindrix/japanese-language-data — data/grammar/conjugations.json（MIT License）
// 詞義、情境標籤與記憶口訣為本專案整理之繁體中文教材內容。
import type { JLPTLevel } from '../types';

export type VerbGroup = 'godan' | 'godan-special' | 'ichidan' | 'kuru' | 'suru';

export interface VerbKarutaForms {
  polite: string;
  te: string;
  ta: string;
  nai: string;
  potential: string;
  volitional: string;
  causative: string;
  passive: string;
}

export interface VerbKarutaEntry {
  id: string;
  dictionary: string;
  reading: string;
  group: VerbGroup;
  groupLabel: string;
  meaningZh: string;
  scenarioZh: string;
  forms: VerbKarutaForms;
  mnemonic: string;
  jlptLevel: JLPTLevel;
}

export const verbKarutaData: VerbKarutaEntry[] = [
  {
    "id": "verb-001",
    "dictionary": "書く",
    "reading": "かく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "寫、書寫",
    "scenarioZh": "在筆記本寫下今天學到的新句型",
    "forms": {
      "polite": "書きます",
      "te": "書いて",
      "ta": "書いた",
      "nai": "書かない",
      "potential": "書ける",
      "volitional": "書こう",
      "causative": "書かせる",
      "passive": "書かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「書いて」、た形「書いた」、ない形「書かない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-002",
    "dictionary": "聞く",
    "reading": "きく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "聽、詢問",
    "scenarioZh": "在車站向站務員詢問轉乘方式",
    "forms": {
      "polite": "聞きます",
      "te": "聞いて",
      "ta": "聞いた",
      "nai": "聞かない",
      "potential": "聞ける",
      "volitional": "聞こう",
      "causative": "聞かせる",
      "passive": "聞かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「聞いて」、た形「聞いた」、ない形「聞かない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-003",
    "dictionary": "歩く",
    "reading": "あるく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "走路",
    "scenarioZh": "沿著鴨川河岸慢慢散步",
    "forms": {
      "polite": "歩きます",
      "te": "歩いて",
      "ta": "歩いた",
      "nai": "歩かない",
      "potential": "歩ける",
      "volitional": "歩こう",
      "causative": "歩かせる",
      "passive": "歩かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「歩いて」、た形「歩いた」、ない形「歩かない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-004",
    "dictionary": "働く",
    "reading": "はたらく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "工作",
    "scenarioZh": "在東京的辦公室工作三年了",
    "forms": {
      "polite": "働きます",
      "te": "働いて",
      "ta": "働いた",
      "nai": "働かない",
      "potential": "働ける",
      "volitional": "働こう",
      "causative": "働かせる",
      "passive": "働かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「働いて」、た形「働いた」、ない形「働かない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-005",
    "dictionary": "描く",
    "reading": "えがく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "描繪、畫",
    "scenarioZh": "在素描本上畫下富士山的輪廓",
    "forms": {
      "polite": "描きます",
      "te": "描いて",
      "ta": "描いた",
      "nai": "描かない",
      "potential": "描ける",
      "volitional": "描こう",
      "causative": "描かせる",
      "passive": "描かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「描いて」、た形「描いた」、ない形「描かない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-006",
    "dictionary": "置く",
    "reading": "おく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "放置",
    "scenarioZh": "把傘放在玄關的傘架",
    "forms": {
      "polite": "置きます",
      "te": "置いて",
      "ta": "置いた",
      "nai": "置かない",
      "potential": "置ける",
      "volitional": "置こう",
      "causative": "置かせる",
      "passive": "置かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「置いて」、た形「置いた」、ない形「置かない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-007",
    "dictionary": "泳ぐ",
    "reading": "およぐ",
    "group": "godan",
    "groupLabel": "五段動詞（ガ行・イ音便濁音）",
    "meaningZh": "游泳",
    "scenarioZh": "夏天在沖繩的海邊游泳",
    "forms": {
      "polite": "泳ぎます",
      "te": "泳いで",
      "ta": "泳いだ",
      "nai": "泳がない",
      "potential": "泳げる",
      "volitional": "泳ごう",
      "causative": "泳がせる",
      "passive": "泳がれる"
    },
    "mnemonic": "語尾「ぐ」→ て形「いで」、た形「いだ」；て形「泳いで」、た形「泳いだ」、ない形「泳がない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-008",
    "dictionary": "急ぐ",
    "reading": "いそぐ",
    "group": "godan",
    "groupLabel": "五段動詞（ガ行・イ音便濁音）",
    "meaningZh": "趕路、著急",
    "scenarioZh": "怕遲到而加快腳步趕往車站",
    "forms": {
      "polite": "急ぎます",
      "te": "急いで",
      "ta": "急いだ",
      "nai": "急がない",
      "potential": "急げる",
      "volitional": "急ごう",
      "causative": "急がせる",
      "passive": "急がれる"
    },
    "mnemonic": "語尾「ぐ」→ て形「いで」、た形「いだ」；て形「急いで」、た形「急いだ」、ない形「急がない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-009",
    "dictionary": "脱ぐ",
    "reading": "ぬぐ",
    "group": "godan",
    "groupLabel": "五段動詞（ガ行・イ音便濁音）",
    "meaningZh": "脫下",
    "scenarioZh": "進和室前先脫下鞋子",
    "forms": {
      "polite": "脱ぎます",
      "te": "脱いで",
      "ta": "脱いだ",
      "nai": "脱がない",
      "potential": "脱げる",
      "volitional": "脱ごう",
      "causative": "脱がせる",
      "passive": "脱がれる"
    },
    "mnemonic": "語尾「ぐ」→ て形「いで」、た形「いだ」；て形「脱いで」、た形「脱いだ」、ない形「脱がない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-010",
    "dictionary": "話す",
    "reading": "はなす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "說話",
    "scenarioZh": "用日語和民宿老闆聊天",
    "forms": {
      "polite": "話します",
      "te": "話して",
      "ta": "話した",
      "nai": "話さない",
      "potential": "話せる",
      "volitional": "話そう",
      "causative": "話させる",
      "passive": "話される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「話して」、た形「話した」、ない形「話さない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-011",
    "dictionary": "探す",
    "reading": "さがす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "尋找",
    "scenarioZh": "在包包裡找遺失的鑰匙",
    "forms": {
      "polite": "探します",
      "te": "探して",
      "ta": "探した",
      "nai": "探さない",
      "potential": "探せる",
      "volitional": "探そう",
      "causative": "探させる",
      "passive": "探される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「探して」、た形「探した」、ない形「探さない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-012",
    "dictionary": "出す",
    "reading": "だす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "拿出、寄出",
    "scenarioZh": "把報告從包包拿出來",
    "forms": {
      "polite": "出します",
      "te": "出して",
      "ta": "出した",
      "nai": "出さない",
      "potential": "出せる",
      "volitional": "出そう",
      "causative": "出させる",
      "passive": "出される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「出して」、た形「出した」、ない形「出さない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-013",
    "dictionary": "貸す",
    "reading": "かす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "借出",
    "scenarioZh": "把腳踏車借給同學",
    "forms": {
      "polite": "貸します",
      "te": "貸して",
      "ta": "貸した",
      "nai": "貸さない",
      "potential": "貸せる",
      "volitional": "貸そう",
      "causative": "貸させる",
      "passive": "貸される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「貸して」、た形「貸した」、ない形「貸さない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-014",
    "dictionary": "返す",
    "reading": "かえす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "歸還",
    "scenarioZh": "明天把借的書還給圖書館",
    "forms": {
      "polite": "返します",
      "te": "返して",
      "ta": "返した",
      "nai": "返さない",
      "potential": "返せる",
      "volitional": "返そう",
      "causative": "返させる",
      "passive": "返される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「返して」、た形「返した」、ない形「返さない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-015",
    "dictionary": "消す",
    "reading": "けす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "關掉、消除",
    "scenarioZh": "離開房間時記得關燈",
    "forms": {
      "polite": "消します",
      "te": "消して",
      "ta": "消した",
      "nai": "消さない",
      "potential": "消せる",
      "volitional": "消そう",
      "causative": "消させる",
      "passive": "消される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「消して」、た形「消した」、ない形「消さない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-016",
    "dictionary": "待つ",
    "reading": "まつ",
    "group": "godan",
    "groupLabel": "五段動詞（タ行・促音便）",
    "meaningZh": "等待",
    "scenarioZh": "在澀谷十字路口等朋友",
    "forms": {
      "polite": "待ちます",
      "te": "待って",
      "ta": "待った",
      "nai": "待たない",
      "potential": "待てる",
      "volitional": "待とう",
      "causative": "待たせる",
      "passive": "待たれる"
    },
    "mnemonic": "語尾「つ」→ て形「って」、た形「った」；て形「待って」、た形「待った」、ない形「待たない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-017",
    "dictionary": "持つ",
    "reading": "もつ",
    "group": "godan",
    "groupLabel": "五段動詞（タ行・促音便）",
    "meaningZh": "拿、持有",
    "scenarioZh": "幫媽媽提著超市的袋子",
    "forms": {
      "polite": "持ちます",
      "te": "持って",
      "ta": "持った",
      "nai": "持たない",
      "potential": "持てる",
      "volitional": "持とう",
      "causative": "持たせる",
      "passive": "持たれる"
    },
    "mnemonic": "語尾「つ」→ て形「って」、た形「った」；て形「持って」、た形「持った」、ない形「持たない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-018",
    "dictionary": "立つ",
    "reading": "たつ",
    "group": "godan",
    "groupLabel": "五段動詞（タ行・促音便）",
    "meaningZh": "站立",
    "scenarioZh": "在月台排隊站著等電車",
    "forms": {
      "polite": "立ちます",
      "te": "立って",
      "ta": "立った",
      "nai": "立たない",
      "potential": "立てる",
      "volitional": "立とう",
      "causative": "立たせる",
      "passive": "立たれる"
    },
    "mnemonic": "語尾「つ」→ て形「って」、た形「った」；て形「立って」、た形「立った」、ない形「立たない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-019",
    "dictionary": "勝つ",
    "reading": "かつ",
    "group": "godan",
    "groupLabel": "五段動詞（タ行・促音便）",
    "meaningZh": "獲勝",
    "scenarioZh": "在學校的棒球比賽中獲勝",
    "forms": {
      "polite": "勝ちます",
      "te": "勝って",
      "ta": "勝った",
      "nai": "勝たない",
      "potential": "勝てる",
      "volitional": "勝とう",
      "causative": "勝たせる",
      "passive": "勝たれる"
    },
    "mnemonic": "語尾「つ」→ て形「って」、た形「った」；て形「勝って」、た形「勝った」、ない形「勝たない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-020",
    "dictionary": "買う",
    "reading": "かう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "購買",
    "scenarioZh": "在京都的錦市場買伴手禮",
    "forms": {
      "polite": "買います",
      "te": "買って",
      "ta": "買った",
      "nai": "買わない",
      "potential": "買える",
      "volitional": "買おう",
      "causative": "買わせる",
      "passive": "買われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「買って」、た形「買った」、ない形「買わない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-021",
    "dictionary": "言う",
    "reading": "いう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "說",
    "scenarioZh": "把心裡的想法好好說出來",
    "forms": {
      "polite": "言います",
      "te": "言って",
      "ta": "言った",
      "nai": "言わない",
      "potential": "言える",
      "volitional": "言おう",
      "causative": "言わせる",
      "passive": "言われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「言って」、た形「言った」、ない形「言わない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-022",
    "dictionary": "会う",
    "reading": "あう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "見面",
    "scenarioZh": "在車站前和久違的朋友見面",
    "forms": {
      "polite": "会います",
      "te": "会って",
      "ta": "会った",
      "nai": "会わない",
      "potential": "会える",
      "volitional": "会おう",
      "causative": "会わせる",
      "passive": "会われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「会って」、た形「会った」、ない形「会わない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-023",
    "dictionary": "洗う",
    "reading": "あらう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "清洗",
    "scenarioZh": "飯前先用肥皂洗手",
    "forms": {
      "polite": "洗います",
      "te": "洗って",
      "ta": "洗った",
      "nai": "洗わない",
      "potential": "洗える",
      "volitional": "洗おう",
      "causative": "洗わせる",
      "passive": "洗われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「洗って」、た形「洗った」、ない形「洗わない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-024",
    "dictionary": "使う",
    "reading": "つかう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "使用",
    "scenarioZh": "用交通 IC 卡搭乘地鐵",
    "forms": {
      "polite": "使います",
      "te": "使って",
      "ta": "使った",
      "nai": "使わない",
      "potential": "使える",
      "volitional": "使おう",
      "causative": "使わせる",
      "passive": "使われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「使って」、た形「使った」、ない形「使わない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-025",
    "dictionary": "歌う",
    "reading": "うたう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "唱歌",
    "scenarioZh": "在卡拉 OK 唱喜歡的日文歌",
    "forms": {
      "polite": "歌います",
      "te": "歌って",
      "ta": "歌った",
      "nai": "歌わない",
      "potential": "歌える",
      "volitional": "歌おう",
      "causative": "歌わせる",
      "passive": "歌われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「歌って」、た形「歌った」、ない形「歌わない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-026",
    "dictionary": "習う",
    "reading": "ならう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "學習（技藝）",
    "scenarioZh": "向老師學習茶道的禮儀",
    "forms": {
      "polite": "習います",
      "te": "習って",
      "ta": "習った",
      "nai": "習わない",
      "potential": "習える",
      "volitional": "習おう",
      "causative": "習わせる",
      "passive": "習われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「習って」、た形「習った」、ない形「習わない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-027",
    "dictionary": "笑う",
    "reading": "わらう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "笑",
    "scenarioZh": "聽了他的笑話忍不住笑出來",
    "forms": {
      "polite": "笑います",
      "te": "笑って",
      "ta": "笑った",
      "nai": "笑わない",
      "potential": "笑える",
      "volitional": "笑おう",
      "causative": "笑わせる",
      "passive": "笑われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「笑って」、た形「笑った」、ない形「笑わない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-028",
    "dictionary": "払う",
    "reading": "はらう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "付款",
    "scenarioZh": "在便利商店用現金付款",
    "forms": {
      "polite": "払います",
      "te": "払って",
      "ta": "払った",
      "nai": "払わない",
      "potential": "払える",
      "volitional": "払おう",
      "causative": "払わせる",
      "passive": "払われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「払って」、た形「払った」、ない形「払わない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-029",
    "dictionary": "手伝う",
    "reading": "てつだう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "幫忙",
    "scenarioZh": "幫奶奶把行李搬上樓",
    "forms": {
      "polite": "手伝います",
      "te": "手伝って",
      "ta": "手伝った",
      "nai": "手伝わない",
      "potential": "手伝える",
      "volitional": "手伝おう",
      "causative": "手伝わせる",
      "passive": "手伝われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「手伝って」、た形「手伝った」、ない形「手伝わない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-030",
    "dictionary": "遊ぶ",
    "reading": "あそぶ",
    "group": "godan",
    "groupLabel": "五段動詞（バ行・撥音便）",
    "meaningZh": "遊玩",
    "scenarioZh": "週末和孩子在公園玩",
    "forms": {
      "polite": "遊びます",
      "te": "遊んで",
      "ta": "遊んだ",
      "nai": "遊ばない",
      "potential": "遊べる",
      "volitional": "遊ぼう",
      "causative": "遊ばせる",
      "passive": "遊ばれる"
    },
    "mnemonic": "語尾「ぶ」→ て形「んで」、た形「んだ」；て形「遊んで」、た形「遊んだ」、ない形「遊ばない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-031",
    "dictionary": "呼ぶ",
    "reading": "よぶ",
    "group": "godan",
    "groupLabel": "五段動詞（バ行・撥音便）",
    "meaningZh": "呼叫、邀請",
    "scenarioZh": "打電話叫計程車",
    "forms": {
      "polite": "呼びます",
      "te": "呼んで",
      "ta": "呼んだ",
      "nai": "呼ばない",
      "potential": "呼べる",
      "volitional": "呼ぼう",
      "causative": "呼ばせる",
      "passive": "呼ばれる"
    },
    "mnemonic": "語尾「ぶ」→ て形「んで」、た形「んだ」；て形「呼んで」、た形「呼んだ」、ない形「呼ばない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-032",
    "dictionary": "選ぶ",
    "reading": "えらぶ",
    "group": "godan",
    "groupLabel": "五段動詞（バ行・撥音便）",
    "meaningZh": "選擇",
    "scenarioZh": "在菜單上選了當季限定的甜點",
    "forms": {
      "polite": "選びます",
      "te": "選んで",
      "ta": "選んだ",
      "nai": "選ばない",
      "potential": "選べる",
      "volitional": "選ぼう",
      "causative": "選ばせる",
      "passive": "選ばれる"
    },
    "mnemonic": "語尾「ぶ」→ て形「んで」、た形「んだ」；て形「選んで」、た形「選んだ」、ない形「選ばない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-033",
    "dictionary": "飛ぶ",
    "reading": "とぶ",
    "group": "godan",
    "groupLabel": "五段動詞（バ行・撥音便）",
    "meaningZh": "飛",
    "scenarioZh": "候鳥成群飛過北海道的天空",
    "forms": {
      "polite": "飛びます",
      "te": "飛んで",
      "ta": "飛んだ",
      "nai": "飛ばない",
      "potential": "飛べる",
      "volitional": "飛ぼう",
      "causative": "飛ばせる",
      "passive": "飛ばれる"
    },
    "mnemonic": "語尾「ぶ」→ て形「んで」、た形「んだ」；て形「飛んで」、た形「飛んだ」、ない形「飛ばない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-034",
    "dictionary": "運ぶ",
    "reading": "はこぶ",
    "group": "godan",
    "groupLabel": "五段動詞（バ行・撥音便）",
    "meaningZh": "搬運",
    "scenarioZh": "把紙箱搬到二樓的倉庫",
    "forms": {
      "polite": "運びます",
      "te": "運んで",
      "ta": "運んだ",
      "nai": "運ばない",
      "potential": "運べる",
      "volitional": "運ぼう",
      "causative": "運ばせる",
      "passive": "運ばれる"
    },
    "mnemonic": "語尾「ぶ」→ て形「んで」、た形「んだ」；て形「運んで」、た形「運んだ」、ない形「運ばない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-035",
    "dictionary": "死ぬ",
    "reading": "しぬ",
    "group": "godan",
    "groupLabel": "五段動詞（ナ行・撥音便）",
    "meaningZh": "死亡",
    "scenarioZh": "院子裡的盆栽枯死了",
    "forms": {
      "polite": "死にます",
      "te": "死んで",
      "ta": "死んだ",
      "nai": "死なない",
      "potential": "死ねる",
      "volitional": "死のう",
      "causative": "死なせる",
      "passive": "死なれる"
    },
    "mnemonic": "語尾「ぬ」→ て形「んで」、た形「んだ」；て形「死んで」、た形「死んだ」、ない形「死なない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-036",
    "dictionary": "読む",
    "reading": "よむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "閱讀",
    "scenarioZh": "睡前讀了十頁日文小說",
    "forms": {
      "polite": "読みます",
      "te": "読んで",
      "ta": "読んだ",
      "nai": "読まない",
      "potential": "読める",
      "volitional": "読もう",
      "causative": "読ませる",
      "passive": "読まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「読んで」、た形「読んだ」、ない形「読まない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-037",
    "dictionary": "飲む",
    "reading": "のむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "喝",
    "scenarioZh": "吃完拉麵後喝一杯冰水",
    "forms": {
      "polite": "飲みます",
      "te": "飲んで",
      "ta": "飲んだ",
      "nai": "飲まない",
      "potential": "飲める",
      "volitional": "飲もう",
      "causative": "飲ませる",
      "passive": "飲まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「飲んで」、た形「飲んだ」、ない形「飲まない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-038",
    "dictionary": "休む",
    "reading": "やすむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "休息",
    "scenarioZh": "工作累了就稍微休息一下",
    "forms": {
      "polite": "休みます",
      "te": "休んで",
      "ta": "休んだ",
      "nai": "休まない",
      "potential": "休める",
      "volitional": "休もう",
      "causative": "休ませる",
      "passive": "休まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「休んで」、た形「休んだ」、ない形「休まない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-039",
    "dictionary": "住む",
    "reading": "すむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "居住",
    "scenarioZh": "在京都的町家住了一個月",
    "forms": {
      "polite": "住みます",
      "te": "住んで",
      "ta": "住んだ",
      "nai": "住まない",
      "potential": "住める",
      "volitional": "住もう",
      "causative": "住ませる",
      "passive": "住まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「住んで」、た形「住んだ」、ない形「住まない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-040",
    "dictionary": "頼む",
    "reading": "たのむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "拜託、點餐",
    "scenarioZh": "在居酒屋向店員點了一杯啤酒",
    "forms": {
      "polite": "頼みます",
      "te": "頼んで",
      "ta": "頼んだ",
      "nai": "頼まない",
      "potential": "頼める",
      "volitional": "頼もう",
      "causative": "頼ませる",
      "passive": "頼まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「頼んで」、た形「頼んだ」、ない形「頼まない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-041",
    "dictionary": "進む",
    "reading": "すすむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "前進",
    "scenarioZh": "沿著參道往神社的方向前進",
    "forms": {
      "polite": "進みます",
      "te": "進んで",
      "ta": "進んだ",
      "nai": "進まない",
      "potential": "進める",
      "volitional": "進もう",
      "causative": "進ませる",
      "passive": "進まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「進んで」、た形「進んだ」、ない形「進まない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-042",
    "dictionary": "包む",
    "reading": "くるむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "包裝",
    "scenarioZh": "把禮物用和紙包起來",
    "forms": {
      "polite": "包みます",
      "te": "包んで",
      "ta": "包んだ",
      "nai": "包まない",
      "potential": "包める",
      "volitional": "包もう",
      "causative": "包ませる",
      "passive": "包まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「包んで」、た形「包んだ」、ない形「包まない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-043",
    "dictionary": "帰る",
    "reading": "かえる",
    "group": "godan",
    "groupLabel": "五段動詞（特殊五段：る結尾但屬五段）",
    "meaningZh": "回家",
    "scenarioZh": "末班電車前一定要回家",
    "forms": {
      "polite": "帰ります",
      "te": "帰って",
      "ta": "帰った",
      "nai": "帰らない",
      "potential": "帰れる",
      "volitional": "帰ろう",
      "causative": "帰らせる",
      "passive": "帰られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「帰って」、た形「帰った」、ない形「帰らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-044",
    "dictionary": "走る",
    "reading": "はしる",
    "group": "godan",
    "groupLabel": "五段動詞（特殊五段：る結尾但屬五段）",
    "meaningZh": "跑",
    "scenarioZh": "沿著河堤跑了五公里",
    "forms": {
      "polite": "走ります",
      "te": "走って",
      "ta": "走った",
      "nai": "走らない",
      "potential": "走れる",
      "volitional": "走ろう",
      "causative": "走らせる",
      "passive": "走られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「走って」、た形「走った」、ない形「走らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-045",
    "dictionary": "切る",
    "reading": "きる",
    "group": "godan",
    "groupLabel": "五段動詞（特殊五段：る結尾但屬五段）",
    "meaningZh": "切、剪",
    "scenarioZh": "用菜刀把蘿蔔切成小塊",
    "forms": {
      "polite": "切ります",
      "te": "切って",
      "ta": "切った",
      "nai": "切らない",
      "potential": "切れる",
      "volitional": "切ろう",
      "causative": "切らせる",
      "passive": "切られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「切って」、た形「切った」、ない形「切らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-046",
    "dictionary": "入る",
    "reading": "はいる",
    "group": "godan",
    "groupLabel": "五段動詞（特殊五段：る結尾但屬五段）",
    "meaningZh": "進入",
    "scenarioZh": "進澡堂前先洗淨身體",
    "forms": {
      "polite": "入ります",
      "te": "入って",
      "ta": "入った",
      "nai": "入らない",
      "potential": "入れる",
      "volitional": "入ろう",
      "causative": "入らせる",
      "passive": "入られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「入って」、た形「入った」、ない形「入らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-047",
    "dictionary": "知る",
    "reading": "しる",
    "group": "godan",
    "groupLabel": "五段動詞（特殊五段：る結尾但屬五段）",
    "meaningZh": "知道",
    "scenarioZh": "旅行後才知道當地的習慣",
    "forms": {
      "polite": "知ります",
      "te": "知って",
      "ta": "知った",
      "nai": "知らない",
      "potential": "知れる",
      "volitional": "知ろう",
      "causative": "知らせる",
      "passive": "知られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「知って」、た形「知った」、ない形「知らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-048",
    "dictionary": "座る",
    "reading": "すわる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "坐下",
    "scenarioZh": "在榻榻米上正坐聆聽說明",
    "forms": {
      "polite": "座ります",
      "te": "座って",
      "ta": "座った",
      "nai": "座らない",
      "potential": "座れる",
      "volitional": "座ろう",
      "causative": "座らせる",
      "passive": "座られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「座って」、た形「座った」、ない形「座らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-049",
    "dictionary": "取る",
    "reading": "とる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "拿取",
    "scenarioZh": "從架上取下最上層的罐頭",
    "forms": {
      "polite": "取ります",
      "te": "取って",
      "ta": "取った",
      "nai": "取らない",
      "potential": "取れる",
      "volitional": "取ろう",
      "causative": "取らせる",
      "passive": "取られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「取って」、た形「取った」、ない形「取らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-050",
    "dictionary": "売る",
    "reading": "うる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "販賣",
    "scenarioZh": "車站前的小店賣著現烤糰子",
    "forms": {
      "polite": "売ります",
      "te": "売って",
      "ta": "売った",
      "nai": "売らない",
      "potential": "売れる",
      "volitional": "売ろう",
      "causative": "売らせる",
      "passive": "売られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「売って」、た形「売った」、ない形「売らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-051",
    "dictionary": "作る",
    "reading": "つくる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "製作",
    "scenarioZh": "週末在家自己做味噌湯",
    "forms": {
      "polite": "作ります",
      "te": "作って",
      "ta": "作った",
      "nai": "作らない",
      "potential": "作れる",
      "volitional": "作ろう",
      "causative": "作らせる",
      "passive": "作られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「作って」、た形「作った」、ない形「作らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-052",
    "dictionary": "乗る",
    "reading": "のる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "搭乘",
    "scenarioZh": "在新幹線的指定席坐下",
    "forms": {
      "polite": "乗ります",
      "te": "乗って",
      "ta": "乗った",
      "nai": "乗らない",
      "potential": "乗れる",
      "volitional": "乗ろう",
      "causative": "乗らせる",
      "passive": "乗られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「乗って」、た形「乗った」、ない形「乗らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-053",
    "dictionary": "上る",
    "reading": "のぼる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "攀登、上升",
    "scenarioZh": "花了六小時登上富士山山頂",
    "forms": {
      "polite": "上ります",
      "te": "上って",
      "ta": "上った",
      "nai": "上らない",
      "potential": "上れる",
      "volitional": "上ろう",
      "causative": "上らせる",
      "passive": "上られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「上って」、た形「上った」、ない形「上らない」",
    "jlptLevel": "N2"
  },
  {
    "id": "verb-054",
    "dictionary": "降る",
    "reading": "ふる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "落下（雨雪）",
    "scenarioZh": "午後突然下起大雨",
    "forms": {
      "polite": "降ります",
      "te": "降って",
      "ta": "降った",
      "nai": "降らない",
      "potential": "降れる",
      "volitional": "降ろう",
      "causative": "降らせる",
      "passive": "降られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「降って」、た形「降った」、ない形「降らない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-055",
    "dictionary": "光る",
    "reading": "ひかる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "發光",
    "scenarioZh": "夜晚的港邊燈塔靜靜發光",
    "forms": {
      "polite": "光ります",
      "te": "光って",
      "ta": "光った",
      "nai": "光らない",
      "potential": "光れる",
      "volitional": "光ろう",
      "causative": "光らせる",
      "passive": "光られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「光って」、た形「光った」、ない形「光らない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-056",
    "dictionary": "頑張る",
    "reading": "がんばる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "努力",
    "scenarioZh": "為了考試每天努力讀書",
    "forms": {
      "polite": "頑張ります",
      "te": "頑張って",
      "ta": "頑張った",
      "nai": "頑張らない",
      "potential": "頑張れる",
      "volitional": "頑張ろう",
      "causative": "頑張らせる",
      "passive": "頑張られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「頑張って」、た形「頑張った」、ない形「頑張らない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-057",
    "dictionary": "分かる",
    "reading": "わかる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "明白",
    "scenarioZh": "聽完說明後終於明白了",
    "forms": {
      "polite": "分かります",
      "te": "分かって",
      "ta": "分かった",
      "nai": "分からない",
      "potential": "分かれる",
      "volitional": "分かろう",
      "causative": "分からせる",
      "passive": "分かられる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「分かって」、た形「分かった」、ない形「分からない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-058",
    "dictionary": "送る",
    "reading": "おくる",
    "group": "godan",
    "groupLabel": "五段動詞（ラ行・促音便）",
    "meaningZh": "寄送、送行",
    "scenarioZh": "把照片寄給北海道的朋友",
    "forms": {
      "polite": "送ります",
      "te": "送って",
      "ta": "送った",
      "nai": "送らない",
      "potential": "送れる",
      "volitional": "送ろう",
      "causative": "送らせる",
      "passive": "送られる"
    },
    "mnemonic": "語尾「る」→ て形「って」、た形「った」；て形「送って」、た形「送った」、ない形「送らない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-059",
    "dictionary": "磨く",
    "reading": "みがく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "刷、磨練",
    "scenarioZh": "每天早晚認真刷牙",
    "forms": {
      "polite": "磨きます",
      "te": "磨いて",
      "ta": "磨いた",
      "nai": "磨かない",
      "potential": "磨ける",
      "volitional": "磨こう",
      "causative": "磨かせる",
      "passive": "磨かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「磨いて」、た形「磨いた」、ない形「磨かない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-060",
    "dictionary": "着く",
    "reading": "つく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "抵達",
    "scenarioZh": "飛機比預定時間早到機場",
    "forms": {
      "polite": "着きます",
      "te": "着いて",
      "ta": "着いた",
      "nai": "着かない",
      "potential": "着ける",
      "volitional": "着こう",
      "causative": "着かせる",
      "passive": "着かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「着いて」、た形「着いた」、ない形「着かない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-061",
    "dictionary": "履く",
    "reading": "はく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "穿（鞋襪）",
    "scenarioZh": "在玄關穿上新的木屐",
    "forms": {
      "polite": "履きます",
      "te": "履いて",
      "ta": "履いた",
      "nai": "履かない",
      "potential": "履ける",
      "volitional": "履こう",
      "causative": "履かせる",
      "passive": "履かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「履いて」、た形「履いた」、ない形「履かない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-062",
    "dictionary": "泣く",
    "reading": "なく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "哭",
    "scenarioZh": "看電影看到最後忍不住哭了",
    "forms": {
      "polite": "泣きます",
      "te": "泣いて",
      "ta": "泣いた",
      "nai": "泣かない",
      "potential": "泣ける",
      "volitional": "泣こう",
      "causative": "泣かせる",
      "passive": "泣かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「泣いて」、た形「泣いた」、ない形「泣かない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-063",
    "dictionary": "咲く",
    "reading": "さく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "開花",
    "scenarioZh": "公園的櫻花在四月盛開",
    "forms": {
      "polite": "咲きます",
      "te": "咲いて",
      "ta": "咲いた",
      "nai": "咲かない",
      "potential": "咲ける",
      "volitional": "咲こう",
      "causative": "咲かせる",
      "passive": "咲かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「咲いて」、た形「咲いた」、ない形「咲かない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-064",
    "dictionary": "焼く",
    "reading": "やく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "烤、燒",
    "scenarioZh": "在鐵板上烤大阪燒",
    "forms": {
      "polite": "焼きます",
      "te": "焼いて",
      "ta": "焼いた",
      "nai": "焼かない",
      "potential": "焼ける",
      "volitional": "焼こう",
      "causative": "焼かせる",
      "passive": "焼かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「焼いて」、た形「焼いた」、ない形「焼かない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-065",
    "dictionary": "続く",
    "reading": "つづく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "持續",
    "scenarioZh": "梅雨季節還會持續一週",
    "forms": {
      "polite": "続きます",
      "te": "続いて",
      "ta": "続いた",
      "nai": "続かない",
      "potential": "続ける",
      "volitional": "続こう",
      "causative": "続かせる",
      "passive": "続かれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「続いて」、た形「続いた」、ない形「続かない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-066",
    "dictionary": "気づく",
    "reading": "きづく",
    "group": "godan",
    "groupLabel": "五段動詞（カ行・イ音便）",
    "meaningZh": "察覺",
    "scenarioZh": "回頭才發現錢包忘在店裡",
    "forms": {
      "polite": "気づきます",
      "te": "気づいて",
      "ta": "気づいた",
      "nai": "気づかない",
      "potential": "気づける",
      "volitional": "気づこう",
      "causative": "気づかせる",
      "passive": "気づかれる"
    },
    "mnemonic": "語尾「く」→ て形「いて」、た形「いた」；て形「気づいて」、た形「気づいた」、ない形「気づかない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-067",
    "dictionary": "違う",
    "reading": "ちがう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "不同、不對",
    "scenarioZh": "這個答案和課本寫的不一樣",
    "forms": {
      "polite": "違います",
      "te": "違って",
      "ta": "違った",
      "nai": "違わない",
      "potential": "違える",
      "volitional": "違おう",
      "causative": "違わせる",
      "passive": "違われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「違って」、た形「違った」、ない形「違わない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-068",
    "dictionary": "間に合う",
    "reading": "まにあう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "趕上",
    "scenarioZh": "跑過去剛好趕上末班車",
    "forms": {
      "polite": "間に合います",
      "te": "間に合って",
      "ta": "間に合った",
      "nai": "間に合わない",
      "potential": "間に合える",
      "volitional": "間に合おう",
      "causative": "間に合わせる",
      "passive": "間に合われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「間に合って」、た形「間に合った」、ない形「間に合わない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-069",
    "dictionary": "思う",
    "reading": "おもう",
    "group": "godan",
    "groupLabel": "五段動詞（ワ行・促音便）",
    "meaningZh": "認為、思念",
    "scenarioZh": "我覺得這個想法很好",
    "forms": {
      "polite": "思います",
      "te": "思って",
      "ta": "思った",
      "nai": "思わない",
      "potential": "思える",
      "volitional": "思おう",
      "causative": "思わせる",
      "passive": "思われる"
    },
    "mnemonic": "語尾「う」→ て形「って」、た形「った」；て形「思って」、た形「思った」、ない形「思わない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-070",
    "dictionary": "噛む",
    "reading": "かむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "咀嚼",
    "scenarioZh": "吃年糕時要小心咀嚼",
    "forms": {
      "polite": "噛みます",
      "te": "噛んで",
      "ta": "噛んだ",
      "nai": "噛まない",
      "potential": "噛める",
      "volitional": "噛もう",
      "causative": "噛ませる",
      "passive": "噛まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「噛んで」、た形「噛んだ」、ない形「噛まない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-071",
    "dictionary": "盗む",
    "reading": "ぬすむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "偷竊",
    "scenarioZh": "腳踏車的坐墊被偷走了",
    "forms": {
      "polite": "盗みます",
      "te": "盗んで",
      "ta": "盗んだ",
      "nai": "盗まない",
      "potential": "盗める",
      "volitional": "盗もう",
      "causative": "盗ませる",
      "passive": "盗まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「盗んで」、た形「盗んだ」、ない形「盗まない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-072",
    "dictionary": "踏む",
    "reading": "ふむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "踩踏",
    "scenarioZh": "不小心踩到朋友的腳",
    "forms": {
      "polite": "踏みます",
      "te": "踏んで",
      "ta": "踏んだ",
      "nai": "踏まない",
      "potential": "踏める",
      "volitional": "踏もう",
      "causative": "踏ませる",
      "passive": "踏まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「踏んで」、た形「踏んだ」、ない形「踏まない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-073",
    "dictionary": "悩む",
    "reading": "なやむ",
    "group": "godan",
    "groupLabel": "五段動詞（マ行・撥音便）",
    "meaningZh": "煩惱",
    "scenarioZh": "為了升學還是就職而煩惱",
    "forms": {
      "polite": "悩みます",
      "te": "悩んで",
      "ta": "悩んだ",
      "nai": "悩まない",
      "potential": "悩める",
      "volitional": "悩もう",
      "causative": "悩ませる",
      "passive": "悩まれる"
    },
    "mnemonic": "語尾「む」→ て形「んで」、た形「んだ」；て形「悩んで」、た形「悩んだ」、ない形「悩まない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-074",
    "dictionary": "転ぶ",
    "reading": "ころぶ",
    "group": "godan",
    "groupLabel": "五段動詞（バ行・撥音便）",
    "meaningZh": "跌倒",
    "scenarioZh": "在雪地上滑倒跌了一跤",
    "forms": {
      "polite": "転びます",
      "te": "転んで",
      "ta": "転んだ",
      "nai": "転ばない",
      "potential": "転べる",
      "volitional": "転ぼう",
      "causative": "転ばせる",
      "passive": "転ばれる"
    },
    "mnemonic": "語尾「ぶ」→ て形「んで」、た形「んだ」；て形「転んで」、た形「転んだ」、ない形「転ばない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-075",
    "dictionary": "渡す",
    "reading": "わたす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "交給",
    "scenarioZh": "把申請書交給櫃檯人員",
    "forms": {
      "polite": "渡します",
      "te": "渡して",
      "ta": "渡した",
      "nai": "渡さない",
      "potential": "渡せる",
      "volitional": "渡そう",
      "causative": "渡させる",
      "passive": "渡される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「渡して」、た形「渡した」、ない形「渡さない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-076",
    "dictionary": "指す",
    "reading": "さす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "指",
    "scenarioZh": "老師指著地圖說明路線",
    "forms": {
      "polite": "指します",
      "te": "指して",
      "ta": "指した",
      "nai": "指さない",
      "potential": "指せる",
      "volitional": "指そう",
      "causative": "指させる",
      "passive": "指される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「指して」、た形「指した」、ない形「指さない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-077",
    "dictionary": "押す",
    "reading": "おす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "推、按",
    "scenarioZh": "進電梯前按下樓層按鈕",
    "forms": {
      "polite": "押します",
      "te": "押して",
      "ta": "押した",
      "nai": "押さない",
      "potential": "押せる",
      "volitional": "押そう",
      "causative": "押させる",
      "passive": "押される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「押して」、た形「押した」、ない形「押さない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-078",
    "dictionary": "離す",
    "reading": "はなす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "放開、隔開",
    "scenarioZh": "把手從熱鍋上放開",
    "forms": {
      "polite": "離します",
      "te": "離して",
      "ta": "離した",
      "nai": "離さない",
      "potential": "離せる",
      "volitional": "離そう",
      "causative": "離させる",
      "passive": "離される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「離して」、た形「離した」、ない形「離さない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-079",
    "dictionary": "許す",
    "reading": "ゆるす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "原諒",
    "scenarioZh": "最後還是原諒了他的遲到",
    "forms": {
      "polite": "許します",
      "te": "許して",
      "ta": "許した",
      "nai": "許さない",
      "potential": "許せる",
      "volitional": "許そう",
      "causative": "許させる",
      "passive": "許される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「許して」、た形「許した」、ない形「許さない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-080",
    "dictionary": "通す",
    "reading": "とおす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "通過、讓…通過",
    "scenarioZh": "請讓救護車先通過",
    "forms": {
      "polite": "通します",
      "te": "通して",
      "ta": "通した",
      "nai": "通さない",
      "potential": "通せる",
      "volitional": "通そう",
      "causative": "通させる",
      "passive": "通される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「通して」、た形「通した」、ない形「通さない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-081",
    "dictionary": "写す",
    "reading": "うつす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "抄寫、拍攝",
    "scenarioZh": "把黑板上的句子抄進筆記",
    "forms": {
      "polite": "写します",
      "te": "写して",
      "ta": "写した",
      "nai": "写さない",
      "potential": "写せる",
      "volitional": "写そう",
      "causative": "写させる",
      "passive": "写される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「写して」、た形「写した」、ない形「写さない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-082",
    "dictionary": "移す",
    "reading": "うつす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "移動",
    "scenarioZh": "把桌子移到窗邊",
    "forms": {
      "polite": "移します",
      "te": "移して",
      "ta": "移した",
      "nai": "移さない",
      "potential": "移せる",
      "volitional": "移そう",
      "causative": "移させる",
      "passive": "移される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「移して」、た形「移した」、ない形「移さない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-083",
    "dictionary": "起こす",
    "reading": "おこす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "叫醒、引起",
    "scenarioZh": "早上七點叫醒孩子",
    "forms": {
      "polite": "起こします",
      "te": "起こして",
      "ta": "起こした",
      "nai": "起こさない",
      "potential": "起こせる",
      "volitional": "起こそう",
      "causative": "起こさせる",
      "passive": "起こされる"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「起こして」、た形「起こした」、ない形「起こさない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-084",
    "dictionary": "直す",
    "reading": "なおす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "修正、修理",
    "scenarioZh": "把寫錯的漢字訂正過來",
    "forms": {
      "polite": "直します",
      "te": "直して",
      "ta": "直した",
      "nai": "直さない",
      "potential": "直せる",
      "volitional": "直そう",
      "causative": "直させる",
      "passive": "直される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「直して」、た形「直した」、ない形「直さない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-085",
    "dictionary": "残す",
    "reading": "のこす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "留下",
    "scenarioZh": "把好吃的部分留給家人",
    "forms": {
      "polite": "残します",
      "te": "残して",
      "ta": "残した",
      "nai": "残さない",
      "potential": "残せる",
      "volitional": "残そう",
      "causative": "残させる",
      "passive": "残される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「残して」、た形「残した」、ない形「残さない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-086",
    "dictionary": "試す",
    "reading": "ためす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "嘗試",
    "scenarioZh": "在店裡試穿了幾件和服",
    "forms": {
      "polite": "試します",
      "te": "試して",
      "ta": "試した",
      "nai": "試さない",
      "potential": "試せる",
      "volitional": "試そう",
      "causative": "試させる",
      "passive": "試される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「試して」、た形「試した」、ない形「試さない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-087",
    "dictionary": "表す",
    "reading": "あらわす",
    "group": "godan",
    "groupLabel": "五段動詞（サ行）",
    "meaningZh": "表達、表示",
    "scenarioZh": "用一句話表達感謝的心情",
    "forms": {
      "polite": "表します",
      "te": "表して",
      "ta": "表した",
      "nai": "表さない",
      "potential": "表せる",
      "volitional": "表そう",
      "causative": "表させる",
      "passive": "表される"
    },
    "mnemonic": "語尾「す」→ て形「して」、た形「した」；て形「表して」、た形「表した」、ない形「表さない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-088",
    "dictionary": "食べる",
    "reading": "たべる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "吃",
    "scenarioZh": "在築地市場吃了新鮮的海鮮丼",
    "forms": {
      "polite": "食べます",
      "te": "食べて",
      "ta": "食べた",
      "nai": "食べない",
      "potential": "食べられる",
      "volitional": "食べよう",
      "causative": "食べさせる",
      "passive": "食べられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「食べて」、た形「食べた」、ない形「食べない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-089",
    "dictionary": "見る",
    "reading": "みる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "看",
    "scenarioZh": "在電影院看了一部日本電影",
    "forms": {
      "polite": "見ます",
      "te": "見て",
      "ta": "見た",
      "nai": "見ない",
      "potential": "見られる",
      "volitional": "見よう",
      "causative": "見させる",
      "passive": "見られる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「見て」、た形「見た」、ない形「見ない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-090",
    "dictionary": "起きる",
    "reading": "おきる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "起床、發生",
    "scenarioZh": "每天六點起床準備早餐",
    "forms": {
      "polite": "起きます",
      "te": "起きて",
      "ta": "起きた",
      "nai": "起きない",
      "potential": "起きられる",
      "volitional": "起きよう",
      "causative": "起きさせる",
      "passive": "起きられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「起きて」、た形「起きた」、ない形「起きない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-091",
    "dictionary": "寝る",
    "reading": "ねる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "睡覺",
    "scenarioZh": "晚上十一點前上床睡覺",
    "forms": {
      "polite": "寝ます",
      "te": "寝て",
      "ta": "寝た",
      "nai": "寝ない",
      "potential": "寝られる",
      "volitional": "寝よう",
      "causative": "寝させる",
      "passive": "寝られる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「寝て」、た形「寝た」、ない形「寝ない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-092",
    "dictionary": "教える",
    "reading": "おしえる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "教導",
    "scenarioZh": "教外國朋友寫自己的名字",
    "forms": {
      "polite": "教えます",
      "te": "教えて",
      "ta": "教えた",
      "nai": "教えない",
      "potential": "教えられる",
      "volitional": "教えよう",
      "causative": "教えさせる",
      "passive": "教えられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「教えて」、た形「教えた」、ない形「教えない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-093",
    "dictionary": "覚える",
    "reading": "おぼえる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "記住",
    "scenarioZh": "把五十音全部記起來了",
    "forms": {
      "polite": "覚えます",
      "te": "覚えて",
      "ta": "覚えた",
      "nai": "覚えない",
      "potential": "覚えられる",
      "volitional": "覚えよう",
      "causative": "覚えさせる",
      "passive": "覚えられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「覚えて」、た形「覚えた」、ない形「覚えない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-094",
    "dictionary": "借りる",
    "reading": "かりる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "借入",
    "scenarioZh": "向圖書館借了三本日語書",
    "forms": {
      "polite": "借ります",
      "te": "借りて",
      "ta": "借りた",
      "nai": "借りない",
      "potential": "借りられる",
      "volitional": "借りよう",
      "causative": "借りさせる",
      "passive": "借りられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「借りて」、た形「借りた」、ない形「借りない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-095",
    "dictionary": "降りる",
    "reading": "おりる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "下車、下來",
    "scenarioZh": "在下一站下車轉乘公車",
    "forms": {
      "polite": "降ります",
      "te": "降りて",
      "ta": "降りた",
      "nai": "降りない",
      "potential": "降りられる",
      "volitional": "降りよう",
      "causative": "降りさせる",
      "passive": "降りられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「降りて」、た形「降りた」、ない形「降りない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-096",
    "dictionary": "着る",
    "reading": "きる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "穿（衣服）",
    "scenarioZh": "在夏日祭典穿上浴衣",
    "forms": {
      "polite": "着ます",
      "te": "着て",
      "ta": "着た",
      "nai": "着ない",
      "potential": "着られる",
      "volitional": "着よう",
      "causative": "着させる",
      "passive": "着られる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「着て」、た形「着た」、ない形「着ない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-097",
    "dictionary": "閉じる",
    "reading": "とじる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "關閉",
    "scenarioZh": "輕輕把書本闔上",
    "forms": {
      "polite": "閉じます",
      "te": "閉じて",
      "ta": "閉じた",
      "nai": "閉じない",
      "potential": "閉じられる",
      "volitional": "閉じよう",
      "causative": "閉じさせる",
      "passive": "閉じられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「閉じて」、た形「閉じた」、ない形「閉じない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-098",
    "dictionary": "開ける",
    "reading": "ひらける",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "打開",
    "scenarioZh": "把窗戶打開讓空氣流通",
    "forms": {
      "polite": "開けます",
      "te": "開けて",
      "ta": "開けた",
      "nai": "開けない",
      "potential": "開けられる",
      "volitional": "開けよう",
      "causative": "開けさせる",
      "passive": "開けられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「開けて」、た形「開けた」、ない形「開けない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-099",
    "dictionary": "閉める",
    "reading": "しめる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "關上",
    "scenarioZh": "離開前把門關好",
    "forms": {
      "polite": "閉めます",
      "te": "閉めて",
      "ta": "閉めた",
      "nai": "閉めない",
      "potential": "閉められる",
      "volitional": "閉めよう",
      "causative": "閉めさせる",
      "passive": "閉められる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「閉めて」、た形「閉めた」、ない形「閉めない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-100",
    "dictionary": "止める",
    "reading": "やめる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "停止",
    "scenarioZh": "在月台上停下腳步",
    "forms": {
      "polite": "止めます",
      "te": "止めて",
      "ta": "止めた",
      "nai": "止めない",
      "potential": "止められる",
      "volitional": "止めよう",
      "causative": "止めさせる",
      "passive": "止められる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「止めて」、た形「止めた」、ない形「止めない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-101",
    "dictionary": "変える",
    "reading": "かえる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "改變",
    "scenarioZh": "把預約的時間改成下午",
    "forms": {
      "polite": "変えます",
      "te": "変えて",
      "ta": "変えた",
      "nai": "変えない",
      "potential": "変えられる",
      "volitional": "変えよう",
      "causative": "変えさせる",
      "passive": "変えられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「変えて」、た形「変えた」、ない形「変えない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-102",
    "dictionary": "集める",
    "reading": "あつめる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "收集",
    "scenarioZh": "收集各地車站的紀念章",
    "forms": {
      "polite": "集めます",
      "te": "集めて",
      "ta": "集めた",
      "nai": "集めない",
      "potential": "集められる",
      "volitional": "集めよう",
      "causative": "集めさせる",
      "passive": "集められる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「集めて」、た形「集めた」、ない形「集めない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-103",
    "dictionary": "忘れる",
    "reading": "わすれる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "忘記",
    "scenarioZh": "把傘忘在電車上了",
    "forms": {
      "polite": "忘れます",
      "te": "忘れて",
      "ta": "忘れた",
      "nai": "忘れない",
      "potential": "忘れられる",
      "volitional": "忘れよう",
      "causative": "忘れさせる",
      "passive": "忘れられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「忘れて」、た形「忘れた」、ない形「忘れない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-104",
    "dictionary": "考える",
    "reading": "かんがえる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "思考",
    "scenarioZh": "花了一整晚思考未來的方向",
    "forms": {
      "polite": "考えます",
      "te": "考えて",
      "ta": "考えた",
      "nai": "考えない",
      "potential": "考えられる",
      "volitional": "考えよう",
      "causative": "考えさせる",
      "passive": "考えられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「考えて」、た形「考えた」、ない形「考えない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-105",
    "dictionary": "調べる",
    "reading": "しらべる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "調查",
    "scenarioZh": "上網查了店家的營業時間",
    "forms": {
      "polite": "調べます",
      "te": "調べて",
      "ta": "調べた",
      "nai": "調べない",
      "potential": "調べられる",
      "volitional": "調べよう",
      "causative": "調べさせる",
      "passive": "調べられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「調べて」、た形「調べた」、ない形「調べない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-106",
    "dictionary": "決める",
    "reading": "きめる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "決定",
    "scenarioZh": "決定暑假要去北海道旅行",
    "forms": {
      "polite": "決めます",
      "te": "決めて",
      "ta": "決めた",
      "nai": "決めない",
      "potential": "決められる",
      "volitional": "決めよう",
      "causative": "決めさせる",
      "passive": "決められる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「決めて」、た形「決めた」、ない形「決めない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-107",
    "dictionary": "続ける",
    "reading": "つづける",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "繼續",
    "scenarioZh": "每天持續練習日語會話",
    "forms": {
      "polite": "続けます",
      "te": "続けて",
      "ta": "続けた",
      "nai": "続けない",
      "potential": "続けられる",
      "volitional": "続けよう",
      "causative": "続けさせる",
      "passive": "続けられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「続けて」、た形「続けた」、ない形「続けない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-108",
    "dictionary": "始める",
    "reading": "はじめる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "開始",
    "scenarioZh": "從這個月開始學書法",
    "forms": {
      "polite": "始めます",
      "te": "始めて",
      "ta": "始めた",
      "nai": "始めない",
      "potential": "始められる",
      "volitional": "始めよう",
      "causative": "始めさせる",
      "passive": "始められる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「始めて」、た形「始めた」、ない形「始めない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-109",
    "dictionary": "見せる",
    "reading": "みせる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "展示",
    "scenarioZh": "把旅行的照片給朋友看",
    "forms": {
      "polite": "見せます",
      "te": "見せて",
      "ta": "見せた",
      "nai": "見せない",
      "potential": "見せられる",
      "volitional": "見せよう",
      "causative": "見せさせる",
      "passive": "見せられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「見せて」、た形「見せた」、ない形「見せない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-110",
    "dictionary": "着替える",
    "reading": "きがえる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "換衣服",
    "scenarioZh": "回家後先換上家居服",
    "forms": {
      "polite": "着替えます",
      "te": "着替えて",
      "ta": "着替えた",
      "nai": "着替えない",
      "potential": "着替えられる",
      "volitional": "着替えよう",
      "causative": "着替えさせる",
      "passive": "着替えられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「着替えて」、た形「着替えた」、ない形「着替えない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-111",
    "dictionary": "迎える",
    "reading": "むかえる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "迎接",
    "scenarioZh": "到機場迎接遠道而來的客人",
    "forms": {
      "polite": "迎えます",
      "te": "迎えて",
      "ta": "迎えた",
      "nai": "迎えない",
      "potential": "迎えられる",
      "volitional": "迎えよう",
      "causative": "迎えさせる",
      "passive": "迎えられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「迎えて」、た形「迎えた」、ない形「迎えない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-112",
    "dictionary": "育てる",
    "reading": "そだてる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "培育",
    "scenarioZh": "在陽台培育小番茄",
    "forms": {
      "polite": "育てます",
      "te": "育てて",
      "ta": "育てた",
      "nai": "育てない",
      "potential": "育てられる",
      "volitional": "育てよう",
      "causative": "育てさせる",
      "passive": "育てられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「育てて」、た形「育てた」、ない形「育てない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-113",
    "dictionary": "捨てる",
    "reading": "すてる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "丟棄",
    "scenarioZh": "把垃圾分類後再丟掉",
    "forms": {
      "polite": "捨てます",
      "te": "捨てて",
      "ta": "捨てた",
      "nai": "捨てない",
      "potential": "捨てられる",
      "volitional": "捨てよう",
      "causative": "捨てさせる",
      "passive": "捨てられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「捨てて」、た形「捨てた」、ない形「捨てない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-114",
    "dictionary": "建てる",
    "reading": "たてる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "建造",
    "scenarioZh": "老家附近正在蓋新的公寓",
    "forms": {
      "polite": "建てます",
      "te": "建てて",
      "ta": "建てた",
      "nai": "建てない",
      "potential": "建てられる",
      "volitional": "建てよう",
      "causative": "建てさせる",
      "passive": "建てられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「建てて」、た形「建てた」、ない形「建てない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-115",
    "dictionary": "並べる",
    "reading": "ならべる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "排列",
    "scenarioZh": "把伴手禮整齊排在桌上",
    "forms": {
      "polite": "並べます",
      "te": "並べて",
      "ta": "並べた",
      "nai": "並べない",
      "potential": "並べられる",
      "volitional": "並べよう",
      "causative": "並べさせる",
      "passive": "並べられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「並べて」、た形「並べた」、ない形「並べない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-116",
    "dictionary": "出かける",
    "reading": "でかける",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "外出",
    "scenarioZh": "週末和朋友出門逛街",
    "forms": {
      "polite": "出かけます",
      "te": "出かけて",
      "ta": "出かけた",
      "nai": "出かけない",
      "potential": "出かけられる",
      "volitional": "出かけよう",
      "causative": "出かけさせる",
      "passive": "出かけられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「出かけて」、た形「出かけた」、ない形「出かけない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-117",
    "dictionary": "疲れる",
    "reading": "つかれる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "疲倦",
    "scenarioZh": "走了一整天腳很痠很累",
    "forms": {
      "polite": "疲れます",
      "te": "疲れて",
      "ta": "疲れた",
      "nai": "疲れない",
      "potential": "疲れられる",
      "volitional": "疲れよう",
      "causative": "疲れさせる",
      "passive": "疲れられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「疲れて」、た形「疲れた」、ない形「疲れない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-118",
    "dictionary": "生まれる",
    "reading": "うまれる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "出生",
    "scenarioZh": "妹妹在春天出生了",
    "forms": {
      "polite": "生まれます",
      "te": "生まれて",
      "ta": "生まれた",
      "nai": "生まれない",
      "potential": "生まれられる",
      "volitional": "生まれよう",
      "causative": "生まれさせる",
      "passive": "生まれられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「生まれて」、た形「生まれた」、ない形「生まれない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-119",
    "dictionary": "見つける",
    "reading": "みつける",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "找到",
    "scenarioZh": "在書店找到想很久的繪本",
    "forms": {
      "polite": "見つけます",
      "te": "見つけて",
      "ta": "見つけた",
      "nai": "見つけない",
      "potential": "見つけられる",
      "volitional": "見つけよう",
      "causative": "見つけさせる",
      "passive": "見つけられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「見つけて」、た形「見つけた」、ない形「見つけない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-120",
    "dictionary": "届ける",
    "reading": "とどける",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "送達",
    "scenarioZh": "把包裹送到客人的手上",
    "forms": {
      "polite": "届けます",
      "te": "届けて",
      "ta": "届けた",
      "nai": "届けない",
      "potential": "届けられる",
      "volitional": "届けよう",
      "causative": "届けさせる",
      "passive": "届けられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「届けて」、た形「届けた」、ない形「届けない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-121",
    "dictionary": "片付ける",
    "reading": "かたづける",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "整理",
    "scenarioZh": "睡前把房間收拾乾淨",
    "forms": {
      "polite": "片付けます",
      "te": "片付けて",
      "ta": "片付けた",
      "nai": "片付けない",
      "potential": "片付けられる",
      "volitional": "片付けよう",
      "causative": "片付けさせる",
      "passive": "片付けられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「片付けて」、た形「片付けた」、ない形「片付けない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-122",
    "dictionary": "褒める",
    "reading": "ほめる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "稱讚",
    "scenarioZh": "老師稱讚了認真的學生",
    "forms": {
      "polite": "褒めます",
      "te": "褒めて",
      "ta": "褒めた",
      "nai": "褒めない",
      "potential": "褒められる",
      "volitional": "褒めよう",
      "causative": "褒めさせる",
      "passive": "褒められる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「褒めて」、た形「褒めた」、ない形「褒めない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-123",
    "dictionary": "認める",
    "reading": "みとめる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "承認",
    "scenarioZh": "終於承認自己的錯誤",
    "forms": {
      "polite": "認めます",
      "te": "認めて",
      "ta": "認めた",
      "nai": "認めない",
      "potential": "認められる",
      "volitional": "認めよう",
      "causative": "認めさせる",
      "passive": "認められる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「認めて」、た形「認めた」、ない形「認めない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-124",
    "dictionary": "求める",
    "reading": "もとめる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "要求、尋求",
    "scenarioZh": "客人要求更詳細的說明",
    "forms": {
      "polite": "求めます",
      "te": "求めて",
      "ta": "求めた",
      "nai": "求めない",
      "potential": "求められる",
      "volitional": "求めよう",
      "causative": "求めさせる",
      "passive": "求められる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「求めて」、た形「求めた」、ない形「求めない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-125",
    "dictionary": "確かめる",
    "reading": "たしかめる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "確認",
    "scenarioZh": "出發前再確認一次時刻表",
    "forms": {
      "polite": "確かめます",
      "te": "確かめて",
      "ta": "確かめた",
      "nai": "確かめない",
      "potential": "確かめられる",
      "volitional": "確かめよう",
      "causative": "確かめさせる",
      "passive": "確かめられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「確かめて」、た形「確かめた」、ない形「確かめない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-126",
    "dictionary": "温める",
    "reading": "あたためる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "加熱",
    "scenarioZh": "把便當放進微波爐加熱",
    "forms": {
      "polite": "温めます",
      "te": "温めて",
      "ta": "温めた",
      "nai": "温めない",
      "potential": "温められる",
      "volitional": "温めよう",
      "causative": "温めさせる",
      "passive": "温められる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「温めて」、た形「温めた」、ない形「温めない」",
    "jlptLevel": "N2"
  },
  {
    "id": "verb-127",
    "dictionary": "数える",
    "reading": "かぞえる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "數",
    "scenarioZh": "用日語從一數到十",
    "forms": {
      "polite": "数えます",
      "te": "数えて",
      "ta": "数えた",
      "nai": "数えない",
      "potential": "数えられる",
      "volitional": "数えよう",
      "causative": "数えさせる",
      "passive": "数えられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「数えて」、た形「数えた」、ない形「数えない」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-128",
    "dictionary": "答える",
    "reading": "こたえる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "回答",
    "scenarioZh": "舉手回答老師的問題",
    "forms": {
      "polite": "答えます",
      "te": "答えて",
      "ta": "答えた",
      "nai": "答えない",
      "potential": "答えられる",
      "volitional": "答えよう",
      "causative": "答えさせる",
      "passive": "答えられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「答えて」、た形「答えた」、ない形「答えない」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-129",
    "dictionary": "慣れる",
    "reading": "なれる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "習慣",
    "scenarioZh": "漸漸習慣了東京的生活",
    "forms": {
      "polite": "慣れます",
      "te": "慣れて",
      "ta": "慣れた",
      "nai": "慣れない",
      "potential": "慣れられる",
      "volitional": "慣れよう",
      "causative": "慣れさせる",
      "passive": "慣れられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「慣れて」、た形「慣れた」、ない形「慣れない」",
    "jlptLevel": "N4"
  },
  {
    "id": "verb-130",
    "dictionary": "慌てる",
    "reading": "あわてる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "慌張",
    "scenarioZh": "發現忘記帶車票而慌了手腳",
    "forms": {
      "polite": "慌てます",
      "te": "慌てて",
      "ta": "慌てた",
      "nai": "慌てない",
      "potential": "慌てられる",
      "volitional": "慌てよう",
      "causative": "慌てさせる",
      "passive": "慌てられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「慌てて」、た形「慌てた」、ない形「慌てない」",
    "jlptLevel": "N2"
  },
  {
    "id": "verb-131",
    "dictionary": "訪れる",
    "reading": "おとずれる",
    "group": "ichidan",
    "groupLabel": "一段動詞",
    "meaningZh": "造訪",
    "scenarioZh": "秋天造訪了嚮往已久的京都",
    "forms": {
      "polite": "訪れます",
      "te": "訪れて",
      "ta": "訪れた",
      "nai": "訪れない",
      "potential": "訪れられる",
      "volitional": "訪れよう",
      "causative": "訪れさせる",
      "passive": "訪れられる"
    },
    "mnemonic": "去掉語尾「る」＋ます／て／た／ない；て形「訪れて」、た形「訪れた」、ない形「訪れない」",
    "jlptLevel": "N1"
  },
  {
    "id": "verb-132",
    "dictionary": "来る",
    "reading": "くる",
    "group": "kuru",
    "groupLabel": "カ變動詞（来る）",
    "meaningZh": "來",
    "scenarioZh": "朋友從台灣來日本玩",
    "forms": {
      "polite": "来ます",
      "te": "来て",
      "ta": "来た",
      "nai": "来ない",
      "potential": "来られる",
      "volitional": "来よう",
      "causative": "来させる",
      "passive": "来られる"
    },
    "mnemonic": "カ變：来る 的讀音隨形變化（きます・きて・きた・こない・こよう）",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-133",
    "dictionary": "する",
    "reading": "する",
    "group": "suru",
    "groupLabel": "サ變動詞（する）",
    "meaningZh": "做",
    "scenarioZh": "週末決定在家做什麼好呢",
    "forms": {
      "polite": "します",
      "te": "して",
      "ta": "した",
      "nai": "しない",
      "potential": "できる",
      "volitional": "しよう",
      "causative": "させる",
      "passive": "される"
    },
    "mnemonic": "サ變：する → します／して／した／しない；可能形是特例「できる」",
    "jlptLevel": "N5"
  },
  {
    "id": "verb-134",
    "dictionary": "勉強する",
    "reading": "勉強する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "讀書學習",
    "scenarioZh": "每天晚上在圖書館讀書",
    "forms": {
      "polite": "勉強します",
      "te": "勉強して",
      "ta": "勉強した",
      "nai": "勉強しない",
      "potential": "勉強できる",
      "volitional": "勉強しよう",
      "causative": "勉強させる",
      "passive": "勉強される"
    },
    "mnemonic": "サ變複合動詞：名詞「勉強」＋する；て形「勉強して」、可能形「勉強できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-135",
    "dictionary": "運動する",
    "reading": "運動する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "運動",
    "scenarioZh": "為了健康每天運動三十分鐘",
    "forms": {
      "polite": "運動します",
      "te": "運動して",
      "ta": "運動した",
      "nai": "運動しない",
      "potential": "運動できる",
      "volitional": "運動しよう",
      "causative": "運動させる",
      "passive": "運動される"
    },
    "mnemonic": "サ變複合動詞：名詞「運動」＋する；て形「運動して」、可能形「運動できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-136",
    "dictionary": "料理する",
    "reading": "料理する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "烹飪",
    "scenarioZh": "週末自己做飯招待朋友",
    "forms": {
      "polite": "料理します",
      "te": "料理して",
      "ta": "料理した",
      "nai": "料理しない",
      "potential": "料理できる",
      "volitional": "料理しよう",
      "causative": "料理させる",
      "passive": "料理される"
    },
    "mnemonic": "サ變複合動詞：名詞「料理」＋する；て形「料理して」、可能形「料理できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-137",
    "dictionary": "掃除する",
    "reading": "掃除する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "打掃",
    "scenarioZh": "過年前把家裡徹底打掃一遍",
    "forms": {
      "polite": "掃除します",
      "te": "掃除して",
      "ta": "掃除した",
      "nai": "掃除しない",
      "potential": "掃除できる",
      "volitional": "掃除しよう",
      "causative": "掃除させる",
      "passive": "掃除される"
    },
    "mnemonic": "サ變複合動詞：名詞「掃除」＋する；て形「掃除して」、可能形「掃除できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-138",
    "dictionary": "洗濯する",
    "reading": "洗濯する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "洗衣服",
    "scenarioZh": "天氣好時把棉被和衣服洗一洗",
    "forms": {
      "polite": "洗濯します",
      "te": "洗濯して",
      "ta": "洗濯した",
      "nai": "洗濯しない",
      "potential": "洗濯できる",
      "volitional": "洗濯しよう",
      "causative": "洗濯させる",
      "passive": "洗濯される"
    },
    "mnemonic": "サ變複合動詞：名詞「洗濯」＋する；て形「洗濯して」、可能形「洗濯できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-139",
    "dictionary": "電話する",
    "reading": "電話する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "打電話",
    "scenarioZh": "到達後打電話向家人報平安",
    "forms": {
      "polite": "電話します",
      "te": "電話して",
      "ta": "電話した",
      "nai": "電話しない",
      "potential": "電話できる",
      "volitional": "電話しよう",
      "causative": "電話させる",
      "passive": "電話される"
    },
    "mnemonic": "サ變複合動詞：名詞「電話」＋する；て形「電話して」、可能形「電話できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-140",
    "dictionary": "説明する",
    "reading": "説明する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "說明",
    "scenarioZh": "向客人說明退稅的流程",
    "forms": {
      "polite": "説明します",
      "te": "説明して",
      "ta": "説明した",
      "nai": "説明しない",
      "potential": "説明できる",
      "volitional": "説明しよう",
      "causative": "説明させる",
      "passive": "説明される"
    },
    "mnemonic": "サ變複合動詞：名詞「説明」＋する；て形「説明して」、可能形「説明できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-141",
    "dictionary": "練習する",
    "reading": "練習する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "練習",
    "scenarioZh": "每天練習日文發音",
    "forms": {
      "polite": "練習します",
      "te": "練習して",
      "ta": "練習した",
      "nai": "練習しない",
      "potential": "練習できる",
      "volitional": "練習しよう",
      "causative": "練習させる",
      "passive": "練習される"
    },
    "mnemonic": "サ變複合動詞：名詞「練習」＋する；て形「練習して」、可能形「練習できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-142",
    "dictionary": "出張する",
    "reading": "出張する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "出差",
    "scenarioZh": "下週要到大阪出差三天",
    "forms": {
      "polite": "出張します",
      "te": "出張して",
      "ta": "出張した",
      "nai": "出張しない",
      "potential": "出張できる",
      "volitional": "出張しよう",
      "causative": "出張させる",
      "passive": "出張される"
    },
    "mnemonic": "サ變複合動詞：名詞「出張」＋する；て形「出張して」、可能形「出張できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-143",
    "dictionary": "準備する",
    "reading": "準備する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "準備",
    "scenarioZh": "提前準備好旅行需要的東西",
    "forms": {
      "polite": "準備します",
      "te": "準備して",
      "ta": "準備した",
      "nai": "準備しない",
      "potential": "準備できる",
      "volitional": "準備しよう",
      "causative": "準備させる",
      "passive": "準備される"
    },
    "mnemonic": "サ變複合動詞：名詞「準備」＋する；て形「準備して」、可能形「準備できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-144",
    "dictionary": "心配する",
    "reading": "心配する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "擔心",
    "scenarioZh": "媽媽總是擔心我一個人生活",
    "forms": {
      "polite": "心配します",
      "te": "心配して",
      "ta": "心配した",
      "nai": "心配しない",
      "potential": "心配できる",
      "volitional": "心配しよう",
      "causative": "心配させる",
      "passive": "心配される"
    },
    "mnemonic": "サ變複合動詞：名詞「心配」＋する；て形「心配して」、可能形「心配できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-145",
    "dictionary": "連絡する",
    "reading": "連絡する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "聯絡",
    "scenarioZh": "抵達飯店後再跟你聯絡",
    "forms": {
      "polite": "連絡します",
      "te": "連絡して",
      "ta": "連絡した",
      "nai": "連絡しない",
      "potential": "連絡できる",
      "volitional": "連絡しよう",
      "causative": "連絡させる",
      "passive": "連絡される"
    },
    "mnemonic": "サ變複合動詞：名詞「連絡」＋する；て形「連絡して」、可能形「連絡できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-146",
    "dictionary": "約束する",
    "reading": "約束する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "約定",
    "scenarioZh": "和朋友約好下次一起看煙火",
    "forms": {
      "polite": "約束します",
      "te": "約束して",
      "ta": "約束した",
      "nai": "約束しない",
      "potential": "約束できる",
      "volitional": "約束しよう",
      "causative": "約束させる",
      "passive": "約束される"
    },
    "mnemonic": "サ變複合動詞：名詞「約束」＋する；て形「約束して」、可能形「約束できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-147",
    "dictionary": "研究する",
    "reading": "研究する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "研究",
    "scenarioZh": "在大學研究日本的古典文學",
    "forms": {
      "polite": "研究します",
      "te": "研究して",
      "ta": "研究した",
      "nai": "研究しない",
      "potential": "研究できる",
      "volitional": "研究しよう",
      "causative": "研究させる",
      "passive": "研究される"
    },
    "mnemonic": "サ變複合動詞：名詞「研究」＋する；て形「研究して」、可能形「研究できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-148",
    "dictionary": "案内する",
    "reading": "案内する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "導覽",
    "scenarioZh": "帶外國朋友參觀淺草寺",
    "forms": {
      "polite": "案内します",
      "te": "案内して",
      "ta": "案内した",
      "nai": "案内しない",
      "potential": "案内できる",
      "volitional": "案内しよう",
      "causative": "案内させる",
      "passive": "案内される"
    },
    "mnemonic": "サ變複合動詞：名詞「案内」＋する；て形「案内して」、可能形「案内できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-149",
    "dictionary": "招待する",
    "reading": "招待する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "招待",
    "scenarioZh": "邀請朋友來家裡吃火鍋",
    "forms": {
      "polite": "招待します",
      "te": "招待して",
      "ta": "招待した",
      "nai": "招待しない",
      "potential": "招待できる",
      "volitional": "招待しよう",
      "causative": "招待させる",
      "passive": "招待される"
    },
    "mnemonic": "サ變複合動詞：名詞「招待」＋する；て形「招待して」、可能形「招待できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-150",
    "dictionary": "注意する",
    "reading": "注意する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "注意、提醒",
    "scenarioZh": "過馬路時要特別注意車輛",
    "forms": {
      "polite": "注意します",
      "te": "注意して",
      "ta": "注意した",
      "nai": "注意しない",
      "potential": "注意できる",
      "volitional": "注意しよう",
      "causative": "注意させる",
      "passive": "注意される"
    },
    "mnemonic": "サ變複合動詞：名詞「注意」＋する；て形「注意して」、可能形「注意できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-151",
    "dictionary": "感謝する",
    "reading": "感謝する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "感謝",
    "scenarioZh": "對幫助自己的人表達感謝",
    "forms": {
      "polite": "感謝します",
      "te": "感謝して",
      "ta": "感謝した",
      "nai": "感謝しない",
      "potential": "感謝できる",
      "volitional": "感謝しよう",
      "causative": "感謝させる",
      "passive": "感謝される"
    },
    "mnemonic": "サ變複合動詞：名詞「感謝」＋する；て形「感謝して」、可能形「感謝できる」",
    "jlptLevel": "N3"
  },
  {
    "id": "verb-152",
    "dictionary": "感動する",
    "reading": "感動する",
    "group": "suru",
    "groupLabel": "サ變動詞（する複合動詞）",
    "meaningZh": "感動",
    "scenarioZh": "被京都的紅葉美景深深感動",
    "forms": {
      "polite": "感動します",
      "te": "感動して",
      "ta": "感動した",
      "nai": "感動しない",
      "potential": "感動できる",
      "volitional": "感動しよう",
      "causative": "感動させる",
      "passive": "感動される"
    },
    "mnemonic": "サ變複合動詞：名詞「感動」＋する；て形「感動して」、可能形「感動できる」",
    "jlptLevel": "N3"
  }
];

export const verbKarutaGroupCounts = verbKarutaData.reduce<Record<string, number>>((counts, entry) => {
  counts[entry.groupLabel] = (counts[entry.groupLabel] ?? 0) + 1;
  return counts;
}, {});

export default verbKarutaData;
