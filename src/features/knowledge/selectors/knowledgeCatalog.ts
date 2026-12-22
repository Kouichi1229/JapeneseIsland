/**
 * 知識之島書櫃的純篩選與連結檢查邏輯（不依賴 React 或瀏覽器 API）。
 */
import {
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_PRODUCTS,
  type KnowledgeCategory,
  type KnowledgeProduct,
} from '../../../data/knowledgeGoods';

export type KnowledgeFilter = 'all' | KnowledgeCategory;

/** 只接受 http(s) 連結，避免空字串或非預期協定被渲染成可點擊按鈕。 */
export function affiliateUrl(raw: string | null | undefined): string | null {
  const trimmed = (raw ?? '').trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}

export function hasShopeeLink(product: KnowledgeProduct): boolean {
  return affiliateUrl(product.shopeeUrl) !== null;
}

export function hasCoupangLink(product: KnowledgeProduct): boolean {
  return affiliateUrl(product.coupangUrl) !== null;
}

export function hasAnyAffiliateLink(product: KnowledgeProduct): boolean {
  return hasShopeeLink(product) || hasCoupangLink(product);
}

export function filterKnowledgeProducts(
  products: readonly KnowledgeProduct[] = KNOWLEDGE_PRODUCTS,
  filter: KnowledgeFilter = 'all',
): KnowledgeProduct[] {
  if (filter === 'all') return [...products];
  return products.filter((product) => product.category === filter);
}

export function knowledgeCategoryLabel(category: KnowledgeCategory): string {
  return KNOWLEDGE_CATEGORIES.find((option) => option.id === category)?.label ?? category;
}

export function isKnowledgeShelfEmpty(products: readonly KnowledgeProduct[] = KNOWLEDGE_PRODUCTS): boolean {
  return products.length === 0;
}

/** 篩選標籤：全部 + 四個分類。 */
export const KNOWLEDGE_FILTERS: readonly { id: KnowledgeFilter; label: string }[] = [
  { id: 'all', label: '全部' },
  ...KNOWLEDGE_CATEGORIES.map((option) => ({ id: option.id as KnowledgeFilter, label: option.label })),
];
