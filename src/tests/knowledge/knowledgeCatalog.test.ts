import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_DISCLOSURE_ZH,
  KNOWLEDGE_EMPTY_MESSAGE,
  KNOWLEDGE_PRODUCTS,
  type KnowledgeProduct,
} from "@/data/knowledgeGoods";
import {
  KNOWLEDGE_FILTERS,
  affiliateUrl,
  filterKnowledgeProducts,
  hasAnyAffiliateLink,
  hasCoupangLink,
  hasShopeeLink,
  isKnowledgeShelfEmpty,
  knowledgeCategoryLabel,
} from "@/features/knowledge/selectors/knowledgeCatalog";

describe("知識之島書櫃資料", () => {
  it("四個程度分類齊全", () => {
    assert.deepEqual(
      KNOWLEDGE_CATEGORIES.map((category) => category.id),
      ["N5-N4入門", "N3-N2進階", "N1衝刺", "單字文法工具"],
    );
  });

  it("商品清單尚未填入時保持空陣列，不捏造書名或連結", () => {
    assert.ok(Array.isArray(KNOWLEDGE_PRODUCTS));
    assert.equal(KNOWLEDGE_PRODUCTS.length, 0);
    assert.equal(isKnowledgeShelfEmpty(), true);
    assert.equal(KNOWLEDGE_EMPTY_MESSAGE, "書櫃整理中，敬請期待");
  });

  it("聯盟行銷揭露同時說明不增加花費與支持營運", () => {
    assert.match(KNOWLEDGE_DISCLOSURE_ZH, /不會增加(你的)?花費/);
    assert.match(KNOWLEDGE_DISCLOSURE_ZH, /支持太陽島/);
  });

  it("若未來填入商品，分類與必填欄位仍符合型別規範", () => {
    const sample: KnowledgeProduct = {
      id: "sample",
      title: "範例教材",
      level: "N5",
      category: "N5-N4入門",
      godComment: "學問之神的短評",
      shopeeUrl: "https://shopee.tw/sample",
      coupangUrl: "",
    };
    const allowed = new Set(KNOWLEDGE_CATEGORIES.map((category) => category.id));
    assert.ok(allowed.has(sample.category));
    assert.equal(knowledgeCategoryLabel(sample.category), "N5-N4 入門");
  });
});

describe("知識書櫃篩選與連結", () => {
  const sample: KnowledgeProduct[] = [
    { id: "a", title: "A", level: "N4", category: "N5-N4入門", godComment: "", shopeeUrl: "https://shopee.tw/a", coupangUrl: "" },
    { id: "b", title: "B", level: "N2", category: "N3-N2進階", godComment: "", shopeeUrl: "", coupangUrl: "https://www.coupang.com/b" },
  ];

  it("全部與分類篩選", () => {
    assert.equal(filterKnowledgeProducts(sample, "all").length, 2);
    assert.deepEqual(filterKnowledgeProducts(sample, "N3-N2進階").map((product) => product.id), ["b"]);
    assert.deepEqual(filterKnowledgeProducts(sample, "N1衝刺"), []);
  });

  it("空字串與非 http(s) 連結不會產生按鈕", () => {
    assert.equal(affiliateUrl(""), null);
    assert.equal(affiliateUrl("   "), null);
    assert.equal(affiliateUrl("javascript:alert(1)"), null);
    assert.equal(affiliateUrl("https://shopee.tw/a"), "https://shopee.tw/a");
    assert.equal(hasShopeeLink(sample[1]), false);
    assert.equal(hasCoupangLink(sample[1]), true);
    assert.equal(hasAnyAffiliateLink(sample[0]), true);
    assert.equal(hasAnyAffiliateLink({ ...sample[0], shopeeUrl: "", coupangUrl: "" }), false);
  });

  it("篩選標籤為全部加上四個分類", () => {
    assert.equal(KNOWLEDGE_FILTERS.length, 5);
    assert.deepEqual(KNOWLEDGE_FILTERS.map((filter) => filter.id), ["all", "N5-N4入門", "N3-N2進階", "N1衝刺", "單字文法工具"]);
  });

  it("篩選結果是複本，不會改動原始清單", () => {
    const result = filterKnowledgeProducts(sample, "all");
    result.pop();
    assert.equal(sample.length, 2);
  });
});
