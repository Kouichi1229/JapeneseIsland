'use client';

import { useEffect, useMemo, useState } from 'react';
import { GameIcon } from '../ui/GameIcons';
import { useI18n } from '../../i18n';
import {
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_DISCLOSURE_ZH,
  KNOWLEDGE_EMPTY_MESSAGE,
  KNOWLEDGE_MODAL_TITLE,
  KNOWLEDGE_PRODUCTS,
} from '../../data/knowledgeGoods';
import {
  KNOWLEDGE_FILTERS,
  affiliateUrl,
  filterKnowledgeProducts,
  hasCoupangLink,
  hasShopeeLink,
  knowledgeCategoryLabel,
  type KnowledgeFilter,
} from '../../features/knowledge/selectors/knowledgeCatalog';

export interface KnowledgeShopModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * 知識之島的「日語教材與學習好物分潤書櫃」。
 *
 * 商品清單來自 `src/data/knowledgeGoods.ts`；尚未填入商品時只顯示
 * 「書櫃整理中，敬請期待」，不會捏造書名或假連結。分潤連結一律以
 * 新視窗開啟並加上 sponsored rel，符合聯盟行銷揭露規範。
 */
export default function KnowledgeShopModal({ open, onClose }: KnowledgeShopModalProps) {
  const { t, isEnglish } = useI18n();
  const [filter, setFilter] = useState<KnowledgeFilter>('all');
  const [eyeCare, setEyeCare] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  useEffect(() => {
    if (open) setFilter('all');
  }, [open]);

  const products = useMemo(() => filterKnowledgeProducts(KNOWLEDGE_PRODUCTS, filter), [filter]);

  if (!open) return null;

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className={`daily-modal knowledge-shop-modal ${eyeCare ? 'is-eye-care' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="knowledge-shop-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label={t('關閉知識書櫃')}>×</button>

      <header className="knowledge-shop-head">
        <p className="eyebrow">KNOWLEDGE ISLAND · 学問の神さま</p>
        <h2 id="knowledge-shop-title" className="inline-flex items-center gap-2"><GameIcon name="book" size={19} />{KNOWLEDGE_MODAL_TITLE}</h2>
        <p className="knowledge-shop-lead">{t('島民整理了自己學日語時真正用過的教材與工具。透過書櫃連結購買不會增加你的花費，也能支持太陽島繼續營運。')}</p>
        <button
          type="button"
          className={`knowledge-eye-care ${eyeCare ? 'is-on' : ''}`}
          aria-pressed={eyeCare}
          onClick={() => setEyeCare((value) => !value)}
        >
          <GameIcon name={eyeCare ? 'moon' : 'sun'} size={13} /> {eyeCare ? t('夜間護眼：開啟') : t('夜間護眼：關閉')}
        </button>
      </header>

      {!isEnglish && <div className="knowledge-filter-bar" role="group" aria-label={t('依程度篩選教材')}>
        {KNOWLEDGE_FILTERS.map((option) => <button
          key={option.id}
          type="button"
          className={`knowledge-filter ${filter === option.id ? 'is-active' : ''}`}
          aria-pressed={filter === option.id}
          onClick={() => setFilter(option.id)}
        >
          {option.label}
        </button>)}
      </div>}

      {!isEnglish && filter !== 'all' && <p className="knowledge-filter-note">
        {KNOWLEDGE_CATEGORIES.find((category) => category.id === filter)?.description}
      </p>}

      {isEnglish
        ? <div className="knowledge-empty" role="status">
          <span className="knowledge-empty-icon" aria-hidden="true"><GameIcon name="book" size={30} /></span>
          <strong>{t('shopee.chineseOnly')}</strong>
          <p>{t('support.kofiOnlyNote')}</p>
        </div>
        : products.length === 0
        ? <div className="knowledge-empty" role="status">
          <span className="knowledge-empty-icon" aria-hidden="true"><GameIcon name="book" size={30} /></span>
          <strong>{KNOWLEDGE_EMPTY_MESSAGE}</strong>
          <p>{t('站長正在挑選真正用得到的日語教材與學習好物，書櫃很快就會開張。先到島上走走，或回文法島繼續練句型吧。')}</p>
        </div>
        : <div className="knowledge-product-grid">
          {products.map((product) => {
            const shopee = affiliateUrl(product.shopeeUrl);
            const coupang = affiliateUrl(product.coupangUrl);
            return <article key={product.id} className="knowledge-product-card">
              {product.imageUrl && <img className="knowledge-product-image" src={product.imageUrl} alt={product.title} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
              <header>
                <h3>{product.title}</h3>
                <span className="knowledge-level-badge">{product.level}</span>
              </header>
              <p className="knowledge-category-chip">{knowledgeCategoryLabel(product.category)}</p>
              <p className="knowledge-god-comment"><GameIcon name="sparkle" size={12} /> {product.godComment}</p>
              {(shopee || coupang) && <div className="knowledge-links">
                {!isEnglish && shopee && <a className="knowledge-link is-shopee" href={shopee} target="_blank" rel="noopener noreferrer sponsored"><GameIcon name="shop" size={13} /> 前往蝦皮查看</a>}
                {coupang && <a className="knowledge-link is-coupang" href={coupang} target="_blank" rel="noopener noreferrer sponsored"><GameIcon name="shop" size={13} /> 前往酷澎查看</a>}
              </div>}
              {!isEnglish && !hasShopeeLink(product) && !hasCoupangLink(product) && <p className="knowledge-link-pending">{t('通路連結準備中')}</p>}
            </article>;
          })}
        </div>}

      <footer className="knowledge-disclosure">
        <GameIcon name="bulb" size={13} />
        <p>{isEnglish ? t('shopee.chineseOnly') : KNOWLEDGE_DISCLOSURE_ZH}</p>
      </footer>
    </section>
  </div>;
}
