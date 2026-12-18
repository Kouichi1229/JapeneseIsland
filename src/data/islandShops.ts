import type { CharacterHeadwear, CharacterOutfit } from '../types';

export type ShopBoothStyle = 'shrine' | 'snow' | 'modern';

export interface ShopCosmetic {
  id: string;
  kind: 'headwear' | 'outfit';
  value: CharacterHeadwear | CharacterOutfit;
  label: string;
  icon: string;
  price: number;
  description: string;
}

export interface ShopSouvenir {
  id: string;
  name: string;
  kana: string;
  romaji: string;
  chineseName: string;
  emoji: string;
  price: number;
  description: string;
  exampleJa: string;
  exampleZh: string;
}

export interface IslandShop {
  islandId: string;
  shopName: string;
  prefecture: string;
  tagline: string;
  boothStyle: ShopBoothStyle;
  cosmetic: ShopCosmetic;
  souvenir: ShopSouvenir;
}

export const islandShops: IslandShop[] = [
  {
    islandId: 'kana-island',
    shopName: '伏見稻荷・千本茶屋',
    prefecture: '京都府・伏見',
    tagline: '朱紅鳥居下的第一間小舖，白狐面具與狐狸煎餅最受歡迎。',
    boothStyle: 'shrine',
    cosmetic: {
      id: 'headwear:fushimi-fox-mask',
      kind: 'headwear',
      value: 'fushimi-fox-mask',
      label: '伏見白狐面具',
      icon: '🦊',
      price: 120,
      description: '白底紅紋的稻荷白狐面具，斜戴在頭側，是伏見參道的經典扮相。',
    },
    souvenir: {
      id: 'souvenir:kitsune-senbei',
      name: 'きつね煎餅',
      kana: 'きつねせんべい',
      romaji: 'kitsune senbei',
      chineseName: '稻荷狐狸煎餅',
      emoji: '🍘',
      price: 60,
      description: '印上白狐臉龐的醬油煎餅，香脆微鹹，是伏見稻荷最常見的參拜伴手禮。',
      exampleJa: '参道で狐狸煎餅を買って、鳥居の前で食べました。',
      exampleZh: '我在參道買了狐狸煎餅，並在鳥居前吃了起來。',
    },
  },
  {
    islandId: 'particle-island',
    shopName: '宮島表參道・紅葉堂',
    prefecture: '廣島縣・宮島',
    tagline: '海上大鳥居旁的老鋪，楓葉饅頭與必勝大飯勺一次買齊。',
    boothStyle: 'shrine',
    cosmetic: {
      id: 'headwear:momiji-hairpin',
      kind: 'headwear',
      value: 'momiji-hairpin',
      label: '紅葉饅頭髮飾',
      icon: '🍁',
      price: 150,
      description: '橘紅色楓葉造型髮飾，襯著宮島秋天的紅葉谷，走路時會輕輕搖晃。',
    },
    souvenir: {
      id: 'souvenir:shamoji',
      name: '大しゃもじ',
      kana: 'おおしゃもじ',
      romaji: 'ō shamoji',
      chineseName: '宮島必勝大飯勺',
      emoji: '🥄',
      price: 80,
      description: '宮島名物木製飯勺，寫上「必勝」二字便成了考試與比賽的幸運護身符。',
      exampleJa: '受験の前に、宮島で必勝しゃもじを買いました。',
      exampleZh: '考試前，我在宮島買了必勝飯勺。',
    },
  },
  {
    islandId: 'verb-island',
    shopName: '姬路城下・白鷺土產所',
    prefecture: '兵庫縣・姬路',
    tagline: '白鷺天守下的武家小舖，純白兜與玉椿和菓子並列成排。',
    boothStyle: 'shrine',
    cosmetic: {
      id: 'headwear:shirasagi-kabuto',
      kind: 'headwear',
      value: 'shirasagi-kabuto',
      label: '白鷺城武士兜',
      icon: '🪖',
      price: 250,
      description: '純白盔身搭配金色月牙前立的武士頭盔，呼應姬路城白鷺展翅的天守輪廓。',
    },
    souvenir: {
      id: 'souvenir:tamatsubaki',
      name: '玉椿',
      kana: 'たまつばき',
      romaji: 'tama-tsubaki',
      chineseName: '姬路玉椿和菓子',
      emoji: '🌸',
      price: 80,
      description: '姬路百年和菓子，以山茶花為造型的薄皮最中，內餡是細緻白豆沙。',
      exampleJa: '姫路城を見たあと、玉椿をお土産に買って帰りました。',
      exampleZh: '看完姬路城後，我買了玉椿當伴手禮帶回家。',
    },
  },
  {
    islandId: 'adjective-island',
    shopName: '富良野花田・薰衣草小舖',
    prefecture: '北海道・富良野',
    tagline: '彩虹花田旁的木造小鋪，紫色花環與哈密瓜霜淇淋的甜香。',
    boothStyle: 'modern',
    cosmetic: {
      id: 'headwear:lavender-wreath',
      kind: 'headwear',
      value: 'lavender-wreath',
      label: '薰衣草花環',
      icon: '💐',
      price: 150,
      description: '淡紫色小花編成的頭環，戴上便像走進富良野七月的薰衣草丘陵。',
    },
    souvenir: {
      id: 'souvenir:melon-soft',
      name: 'メロンソフト',
      kana: 'めろんそふと',
      romaji: 'meron sofuto',
      chineseName: '富良野哈密瓜霜淇淋',
      emoji: '🍦',
      price: 70,
      description: '用富良野產哈密瓜製成的霜淇淋，果香濃郁，是花田散步時的消暑定番。',
      exampleJa: '花畑を歩いたあと、メロンソフトを食べながら風車を見ました。',
      exampleZh: '走完花田後，我一邊吃哈密瓜霜淇淋一邊看風車。',
    },
  },
  {
    islandId: 'reason-island',
    shopName: '恐龍博士・越前物產館',
    prefecture: '福井縣・勝山',
    tagline: '銀色巨蛋旁的化石探險小舖，暴龍頭套與越前蟹名產一次帶走。',
    boothStyle: 'shrine',
    cosmetic: {
      id: 'outfit:gold-haori',
      kind: 'outfit',
      value: 'gold-haori',
      label: '迷你暴龍頭套',
      icon: '🦖',
      price: 300,
      description: '戴上圓滾滾的迷你暴龍頭套，跟著博士的腳步挖掘化石，追問每個現象背後的「原因與理由」。',
    },
    souvenir: {
      id: 'souvenir:gold-matcha',
      name: '越前蟹とソースカツ丼',
      kana: 'えちぜんがに・そーすかつどん',
      romaji: 'echizen gani · sōsu katsudon',
      chineseName: '越前蟹與醬汁豬排丼',
      emoji: '🦀',
      price: 100,
      description: '福井冬季限定的越前蟹，搭配淋上濃郁醬汁的酥脆豬排丼，海味與肉香一次滿足。',
      exampleJa: '越前蟹は高かったですから、今日はソースカツ丼にしました。',
      exampleZh: '因為越前蟹太貴了，所以今天改吃醬汁豬排丼。',
    },
  },
  {
    islandId: 'contrast-island',
    shopName: '奈良公園・鹿の子屋',
    prefecture: '奈良縣・奈良市',
    tagline: '五重塔與小鹿之間，鹿角頭箍與鹿仙貝的療癒組合。',
    boothStyle: 'shrine',
    cosmetic: {
      id: 'headwear:deer-antler',
      kind: 'headwear',
      value: 'deer-antler',
      label: '奈良小鹿角頭箍',
      icon: '🦌',
      price: 180,
      description: '棕色分岔小鹿角與絨毛鹿耳，戴上後連奈良公園的鹿都會多看你一眼。',
    },
    souvenir: {
      id: 'souvenir:shika-senbei',
      name: '鹿せんべい',
      kana: 'しかせんべい',
      romaji: 'shika senbei',
      chineseName: '奈良鹿仙貝',
      emoji: '🍪',
      price: 60,
      description: '不含糖的米製仙貝，專門給奈良公園的梅花鹿，買了記得先鞠躬再餵。',
      exampleJa: '鹿せんべいを買ったら、鹿がお辞儀をして近づいてきました。',
      exampleZh: '我一買鹿仙貝，鹿就鞠躬靠了過來。',
    },
  },
  {
    islandId: 'time-island',
    shopName: '小江戶川越・藏造商店',
    prefecture: '埼玉縣・川越',
    tagline: '時之鐘下的黑瓦老街，手拭巾頭帶與紫薯銅鑼燒。',
    boothStyle: 'modern',
    cosmetic: {
      id: 'headwear:edo-tenugui',
      kind: 'headwear',
      value: 'edo-tenugui',
      label: '小江戶町人頭巾',
      icon: '🎏',
      price: 160,
      description: '江戶風藍白條紋手拭巾頭帶，重現川越藏造老街職人的日常打扮。',
    },
    souvenir: {
      id: 'souvenir:imo-koi',
      name: 'いも恋',
      kana: 'いもこい',
      romaji: 'imo koi',
      chineseName: '川越紫薯銅鑼燒',
      emoji: '🍠',
      price: 70,
      description: '蒸熟的紫薯與紅豆餡夾在鬆軟外皮中，是川越芋菓子文化的代表。',
      exampleJa: '時計台の近くで、蒸したていも恋を一つ買いました。',
      exampleZh: '我在鐘樓附近買了一個現蒸的紫薯銅鑼燒。',
    },
  },
  {
    islandId: 'condition-island',
    shopName: '白川鄉・合掌雪見屋',
    prefecture: '岐阜縣・白川鄉',
    tagline: '茅草屋頂覆雪的聚落裡，蓑衣斗篷與雪景水晶球。',
    boothStyle: 'snow',
    cosmetic: {
      id: 'outfit:shirakawa-cloak',
      kind: 'outfit',
      value: 'shirakawa-cloak',
      label: '雪國茅草蓑衣斗篷',
      icon: '🧥',
      price: 220,
      description: '厚實溫暖的圓錐形編織斗篷，覆蓋肩膀至腰際，領口有白色毛絨滾邊。',
    },
    souvenir: {
      id: 'souvenir:snow-dome',
      name: 'スノードーム',
      kana: 'すのーどーむ',
      romaji: 'sunō dōmu',
      chineseName: '合掌村雪景水晶球',
      emoji: '🔮',
      price: 90,
      description: '搖一搖便落下白雪的合掌村水晶球，裡頭是三間茅草屋與一盞暖燈。',
      exampleJa: 'スノードームを振ると、合掌造りの家に雪が降りました。',
      exampleZh: '搖了搖水晶球，雪便落在合掌造屋舍上。',
    },
  },
  {
    islandId: 'conjecture-island',
    shopName: '台場・球體展望商店',
    prefecture: '東京都・台場',
    tagline: '彩虹大橋邊的未來感小舖，銀色護目鏡映著球體展望室。',
    boothStyle: 'modern',
    cosmetic: {
      id: 'headwear:silver-goggles',
      kind: 'headwear',
      value: 'silver-goggles',
      label: '未來感銀色護目鏡',
      icon: '🥽',
      price: 240,
      description: '呼應台場富士電視台球體展望台的銀色科技風護目鏡，反光鏡片充滿未來感。',
    },
    souvenir: {
      id: 'souvenir:hachitama-model',
      name: '球体展望室',
      kana: 'きゅうたいてんぼうしつ',
      romaji: 'kyūtai tenbōshitsu',
      chineseName: '台場球體展望台模型',
      emoji: '🔭',
      price: 90,
      description: '懸在銀色鋼架中央的球體展望室縮小模型，是台場天際線的象徵。',
      exampleJa: '球体展望室の模型を机の上に飾っています。',
      exampleZh: '我把球體展望室的模型擺在桌上。',
    },
  },
  {
    islandId: 'extent-island',
    shopName: '立山室堂・雪之大谷賣店',
    prefecture: '富山縣・立山黑部',
    tagline: '雪壁夾道的山頂賣店，毛帽護目鏡與白雷鳥玩偶。',
    boothStyle: 'snow',
    cosmetic: {
      id: 'headwear:snow-beanie',
      kind: 'headwear',
      value: 'snow-beanie',
      label: '雪山探險護目鏡毛帽',
      icon: '🧢',
      price: 220,
      description: '毛線帽搭配雪地防風鏡，站在十幾公尺高的雪之大谷前也毫無懼色。',
    },
    souvenir: {
      id: 'souvenir:raicho',
      name: 'ライチョウ',
      kana: 'らいちょう',
      romaji: 'raichō',
      chineseName: '立山白雷鳥玩偶',
      emoji: '🐦',
      price: 90,
      description: '立山特有的「雷鳥」，冬季換上純白羽衣，被視為高山守護神。',
      exampleJa: '室堂でライチョウの親子を見かけた人は、とても幸運だそうです。',
      exampleZh: '據說在室堂看到雷鳥親子的人非常幸運。',
    },
  },
  {
    islandId: 'voice-island',
    shopName: '湯布院・地獄蒸氣茶屋',
    prefecture: '大分縣・別府',
    tagline: '白煙裊裊的地獄蒸茶屋，溫泉小桶頭飾與地獄蒸布丁的療癒組合。',
    boothStyle: 'modern',
    cosmetic: {
      id: 'headwear:bamboo-hat',
      kind: 'headwear',
      value: 'bamboo-hat',
      label: '溫泉小桶頭飾',
      icon: '🪣',
      price: 200,
      description: '把湯布院的小木桶斜戴在頭上，泡湯前記得先向同行的人說一聲「お先に」，授受與款待的禮儀就從這裡開始。',
    },
    souvenir: {
      id: 'souvenir:take-yokan',
      name: '地獄蒸しプリンとだんご汁',
      kana: 'じごくむしぷりん・だんごじる',
      romaji: 'jigokumushi purin · dango jiru',
      chineseName: '別府地獄蒸布丁與大分團子汁',
      emoji: '🍮',
      price: 80,
      description: '利用地獄溫泉蒸氣蒸熟的滑順布丁，搭配大分鄉土料理團子汁，是別府最療癒的甜鹹組合。',
      exampleJa: '友だちに地獄蒸しプリンを買ってあげました。',
      exampleZh: '我買了地獄蒸布丁給朋友。',
    },
  },
  {
    islandId: 'onomatopoeia-island',
    shopName: '箱根湯本・溫泉小賣部',
    prefecture: '神奈川縣・箱根',
    tagline: '露天溫泉旁的小賣部，浴衣毛巾與大涌谷黑玉子。',
    boothStyle: 'modern',
    cosmetic: {
      id: 'outfit:hakone-yukata',
      kind: 'outfit',
      value: 'hakone-yukata',
      label: '溫泉浴衣＋頭頂白毛巾',
      icon: '♨️',
      price: 260,
      description: '藍白條紋和風浴衣搭配頭頂折疊小毛巾，腰間繫深藍兵兒帶，背後插著團扇。',
    },
    souvenir: {
      id: 'souvenir:kuro-tamago',
      name: '黒たまご',
      kana: 'くろたまご',
      romaji: 'kuro tamago',
      chineseName: '大涌谷長壽黑玉子',
      emoji: '🥚',
      price: 70,
      description: '用溫泉蒸氣煮成的黑色溫泉蛋，相傳吃一顆能延壽七年。',
      exampleJa: '大涌谷で黒たまごを一つ食べると、七年長生きできると言われています。',
      exampleZh: '據說在大涌谷吃一顆黑玉子就能多活七年。',
    },
  },
  {
    islandId: 'keigo-island',
    shopName: '兼六園畔・金箔茶屋',
    prefecture: '石川縣・金澤',
    tagline: '兼六園雪吊松樹前，金箔和菓子與加賀棒茶的雅緻組合。',
    boothStyle: 'snow',
    cosmetic: {
      id: 'headwear:eboshi',
      kind: 'headwear',
      value: 'eboshi',
      label: '加賀金箔折烏帽子',
      icon: '🎩',
      price: 280,
      description: '點綴金澤傳統工藝金箔的雅緻頭飾，戴上後連敬語都會不自覺變得彬彬有禮。',
    },
    souvenir: {
      id: 'souvenir:uji-gyokuro',
      name: '加賀棒茶と金箔和菓子',
      kana: 'かがぼうちゃ・きんぱくわがし',
      romaji: 'kaga bōcha · kinpaku wagashi',
      chineseName: '加賀棒茶與金箔和菓子',
      emoji: '🍵',
      price: 100,
      description: '以烘焙茶莖製成的香氣濃郁加賀棒茶，搭配華麗的金澤金箔和菓子，是武家茶道文化的代表美味。',
      exampleJa: '兼六園で加賀棒茶をいただきながら、雪吊りを眺めました。',
      exampleZh: '我在兼六園一邊喝加賀棒茶，一邊眺望雪吊美景。',
    },
  },
  {
    islandId: 'n1-challenge-island',
    shopName: '富士山頂・御來光本舖',
    prefecture: '靜岡縣・富士山',
    tagline: '雲端神社旁的最高賣店，御來光皇冠與雙色羊羹。',
    boothStyle: 'snow',
    cosmetic: {
      id: 'headwear:fuji-goraiko-crown',
      kind: 'headwear',
      value: 'fuji-goraiko-crown',
      label: '富士山御來光皇冠',
      icon: '👑',
      price: 400,
      description: '白雪藍山造型搭配金色日出光環的頂級頭冠，象徵登頂富士山迎接御來光。',
    },
    souvenir: {
      id: 'souvenir:fuji-yokan',
      name: '富士山羊羹',
      kana: 'ふじさんようかん',
      romaji: 'fujisan yōkan',
      chineseName: '富士山雙色羊羹',
      emoji: '🗻',
      price: 120,
      description: '上層白雪、下層藍山的雙色羊羹，切開後斷面就是一座富士山。',
      exampleJa: '富士山羊羹を切ると、断面がきれいな富士山の形になりました。',
      exampleZh: '切開富士山羊羹後，斷面成了漂亮的富士山形狀。',
    },
  },
];

export const shopByIslandId: Record<string, IslandShop> = Object.fromEntries(
  islandShops.map((shop) => [shop.islandId, shop]),
);

export const SHOP_COSMETIC_IDS = islandShops.map((shop) => shop.cosmetic.id);
export const SOUVENIR_IDS = islandShops.map((shop) => shop.souvenir.id);

export function findIslandShop(islandId: string): IslandShop | undefined {
  return shopByIslandId[islandId];
}

export function findSouvenir(id: string): { shop: IslandShop; souvenir: ShopSouvenir } | undefined {
  for (const shop of islandShops) {
    if (shop.souvenir.id === id) return { shop, souvenir: shop.souvenir };
  }
  return undefined;
}
