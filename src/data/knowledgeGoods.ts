/**
 * 知識之島「日語教材與學習好物分潤書櫃」純資料。
 *
 * 站長之後直接把真實商品與分潤連結填進 `KNOWLEDGE_PRODUCTS` 即可；
 * 連結留空（空字串）時，彈窗不會顯示對應的通路按鈕。
 * 這裡刻意不預填任何書名或假連結，避免誤導玩家。
 */

/** 書櫃分類同時作為彈窗的程度篩選標籤。 */
export type KnowledgeCategory = 'N5-N4入門' | 'N3-N2進階' | 'N1衝刺' | '單字文法工具';

export type KnowledgeLevel = 'N5' | 'N4' | 'N5-N4' | 'N3' | 'N2' | 'N3-N2' | 'N1' | '單字' | '文法' | '工具';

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
export const KNOWLEDGE_PRODUCTS: KnowledgeProduct[] = [];

export const KNOWLEDGE_EMPTY_MESSAGE = '書櫃整理中，敬請期待';

export const KNOWLEDGE_DISCLOSURE_ZH =
  '聯盟行銷揭露：透過書櫃連結購買不會增加你的花費，並能支持太陽島ポカポカ持續營運。';

export const KNOWLEDGE_MODAL_TITLE = '知識之島・日語教材與學習好物分潤書櫃';
