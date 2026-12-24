/**
 * 知識之島「日語教材與學習好物分潤書櫃」純資料。
 *
 * 站長之後直接把真實商品與分潤連結填進 `KNOWLEDGE_PRODUCTS` 即可；
 * 連結留空（空字串）時，彈窗不會顯示對應的通路按鈕。
 * 這裡刻意不預填任何書名或假連結，避免誤導玩家。
 */

/** 書櫃分類同時作為彈窗的程度篩選標籤。 */
export type KnowledgeCategory = 'N5-N4入門' | 'N3-N2進階' | 'N1衝刺' | '單字文法工具';

export type KnowledgeLevel = '初級入門' | '入門觀念' | 'N5' | 'N4' | 'N5-N4' | 'N3' | 'N2' | 'N3-N2' | 'N1' | '單字' | '文法' | '工具';

export interface KnowledgeProduct {
  id: string;
  title: string;
  level: KnowledgeLevel;
  category: KnowledgeCategory;
  /** 學問之神（島民）的推薦短評。 */
  godComment: string;
  /** 蝦皮分潤連結；空字串代表尚未上架。 */
  shopeeUrl: string;
  /** 酷澎分潤連結；空字串代表尚未上架。 */
  coupangUrl: string;
  imageUrl?: string;
}

export interface KnowledgeCategoryOption {
  id: KnowledgeCategory;
  label: string;
  description: string;
}

export const KNOWLEDGE_CATEGORIES: readonly KnowledgeCategoryOption[] = [
  { id: 'N5-N4入門', label: 'N5-N4 入門', description: '從五十音到基礎句型，打好旅行日語的底子。' },
  { id: 'N3-N2進階', label: 'N3-N2 進階', description: '把語感與長句連接詞練順，讀懂日常與新聞。' },
  { id: 'N1衝刺', label: 'N1 衝刺', description: '高階辨析、書面語與考試節奏的最後一哩。' },
  { id: '單字文法工具', label: '單字文法工具', description: '字典、單字卡與文法整理，讀書桌旁的好幫手。' },
] as const;

/** 商品清單先留空：站長填入真商品與真分潤連結後，書櫃才會開張。 */
export const KNOWLEDGE_PRODUCTS: KnowledgeProduct[] = [
  { id: 'wang-kele-beginner-3', imageUrl: 'https://thumbnail.coupangcdn.com/thumbnails/remote/640x640ex/image/retail/images/100764542282495-726aeaac-7896-4ebb-98b3-6df1909bf2e4.jpg', title: '王可樂日語 初級直達車3', level: '初級入門', category: 'N5-N4入門', godComment: '王可樂老師的初級文法書，詳盡文法加大量練習題，適合打基礎。', shopeeUrl: '', coupangUrl: 'https://coupa.ng/csbSCP' },
  { id: 'wang-kele-illustrated', imageUrl: 'https://thumbnail.coupangcdn.com/thumbnails/remote/640x640ex/image/sd_image/8784/8dca8388cd9b2263248b5a5221bf82ceabc273cc9ec7786ad3b2a838fe19.png', title: '王可樂的日文超圖解 學習館', level: '入門觀念', category: 'N5-N4入門', godComment: '用圖解整理 100 個核心觀念，單字、助詞、文法分類一次看懂。', shopeeUrl: '', coupangUrl: 'https://coupa.ng/csbSFR' },
  { id: 'jlpt-n4n5-vocab-2500', imageUrl: 'https://down-tw.img.susercontent.com/file/bfc95d3ab693f0bc81722565334b1e83', title: '新日檢JLPT N4 N5關鍵單字2,500（附主考官一定會考的單字隨身冊＋CD＋虛擬點讀筆APP）', level: 'N5-N4', category: 'N5-N4入門', godComment: '入門單字一次補齊，隨身冊帶著走，通勤也能複習。', shopeeUrl: 'https://s.shopee.tw/3Vmna2Y096', coupangUrl: '' },
  { id: 'jlpt-n4-540', imageUrl: 'https://down-tw.img.susercontent.com/file/b31310a365cd344891cc17fe93ea9635', title: '新日檢JLPT N4 關鍵540題：文字、語彙、文法、讀解、聽解一次到位（5回全真模擬試題+解析兩書+CD）', level: 'N4', category: 'N5-N4入門', godComment: '考前用 5 回模擬抓手感，解析本對照錯題最有效。', shopeeUrl: 'https://s.shopee.tw/7KzW91CIFI', coupangUrl: '' },
  { id: 'jlpt-n3-set', imageUrl: 'https://down-tw.img.susercontent.com/file/999493c24274de6fbec6d0b8c295ce83', title: '精選套書 新日檢JLPT N3關鍵540題+關鍵單字2,500（3書+2MP3）', level: 'N3', category: 'N3-N2進階', godComment: '單字加試題一組配好，N3 備考不用自己拼湊教材。', shopeeUrl: 'https://s.shopee.tw/60U8YgOANb', coupangUrl: '' },
  { id: 'jlpt-n3-1000', imageUrl: 'https://down-tw.img.susercontent.com/file/sg-11134201-22120-395b6883u4kv2e', title: '一定會考的JLPT日檢N3選擇題1,000（附「Youtor App」內含VRP虛擬點讀筆）', level: 'N3', category: 'N3-N2進階', godComment: '1,000 題刷題量，適合已經讀完文法、要練答題速度的人。', shopeeUrl: 'https://s.shopee.tw/9fNQvhhDEq', coupangUrl: '' },
  { id: 'jlpt-n1-1000', imageUrl: 'https://down-tw.img.susercontent.com/file/sg-11134201-22120-7lcraef7u4kve2', title: '一定會考的JLPT日檢N1選擇題1,000（附「Youtor App」內含VRP虛擬點讀筆）', level: 'N1', category: 'N1衝刺', godComment: '高級班的刷題本，題量夠，適合考前衝刺期。', shopeeUrl: 'https://s.shopee.tw/3qPdyl94hZ', coupangUrl: '' },
  { id: 'jlpt-grammar-all', imageUrl: 'https://down-tw.img.susercontent.com/file/6e0f8684390d7e46e0157773df4a2bf4', title: '合格快手！新日檢必考文法句型N1 N2 N3 N4 N5（附MP3）', level: '文法', category: '單字文法工具', godComment: '一本涵蓋五個級別的文法句型，查句型時不用換書。', shopeeUrl: 'https://s.shopee.tw/1CvPSL3aD', coupangUrl: '' },
];

export const KNOWLEDGE_EMPTY_MESSAGE = '書櫃整理中，敬請期待';

export const KNOWLEDGE_DISCLOSURE_ZH =
  '聯盟行銷揭露：透過書櫃連結購買不會增加你的花費，並能支持太陽島ポカポカ持續營運。';

export const KNOWLEDGE_MODAL_TITLE = '知識之島・日語教材與學習好物分潤書櫃';
