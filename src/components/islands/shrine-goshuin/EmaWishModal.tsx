"use client";

import { GameIcon, EmojiIcon } from "@/components/ui/GameIcons";

import { useEffect, useMemo, useState } from "react";
import JapaneseDateLabel from "@/components/culture/JapaneseDateLabel";
import { useI18n } from "@/i18n";
import {
  EMA_DISCLAIMER_ZH,
  EMA_MOTIF_OPTIONS,
  EMA_RACK_DISPLAY_LIMIT,
  EMA_RACK_NAME_JA,
  EMA_WISH_TEMPLATES,
} from "@/data/culture/emaWishes";
import { EMA_WISH_LIMIT, EMA_WISH_MAX_LENGTH, createEmaWish } from "@/features/culture/keepsakes";
import type { EmaMotif, EmaWish } from "@/features/culture/types";
import { playDangoChime, playUiClick } from "@/utils/soundEffects";
import EmaPlaqueSvg from "./EmaPlaqueSvg";

export interface EmaWishModalProps {
  wishes: EmaWish[];
  /** 從 3D 繪馬架點擊自己的繪馬時，直接開啟檢視模式。 */
  initialWishId?: string | null;
  onClose: () => void;
  onSubmit: (wish: EmaWish) => boolean;
}

function newWishId() {
  return `ema-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * 繪馬掛所許願 Modal：選圖案、輸入日語或中文願望、掛上後可在 3D 繪馬架看到。
 *
 * 願望只寫入既有 `jli-progress`，不會上傳；已掛上的繪馬可隨時回來查看。
 */
export default function EmaWishModal({ wishes, initialWishId = null, onClose, onSubmit }: EmaWishModalProps) {
  const { t } = useI18n();
  const [viewingId, setViewingId] = useState<string | null>(initialWishId);
  const [motif, setMotif] = useState<EmaMotif>("torii");
  const [text, setText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [localAdded, setLocalAdded] = useState<EmaWish | null>(null);

  useEffect(() => {
    setViewingId(initialWishId);
  }, [initialWishId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const viewingWish = useMemo(() => {
    if (!viewingId) return undefined;
    return wishes.find((wish) => wish.id === viewingId)
      ?? (localAdded?.id === viewingId ? localAdded : undefined);
  }, [localAdded, viewingId, wishes]);

  const remaining = EMA_WISH_MAX_LENGTH - Array.from(text.trim()).length;
  const full = wishes.length >= EMA_WISH_LIMIT;

  const submit = () => {
    if (full) {
      setNotice(`繪馬架已掛滿 ${EMA_WISH_LIMIT} 塊，先保留最想實現的願望吧。`);
      return;
    }
    const wish = createEmaWish({
      id: newWishId(),
      motif,
      text,
      createdAtISO: new Date().toISOString(),
    });
    if (!wish) {
      setNotice("願望需要 1–80 字，且不能只有空白。");
      return;
    }
    if (!onSubmit(wish)) {
      setNotice("掛上繪馬失敗，請確認瀏覽器儲存空間後再試一次。");
      return;
    }
    playDangoChime();
    setLocalAdded(wish);
    setViewingId(wish.id);
    setText("");
    setNotice(null);
  };

  const startNew = () => {
    playUiClick();
    setViewingId(null);
    setNotice(null);
  };

  return <div className="daily-modal-backdrop" role="presentation" onClick={onClose}>
    <section
      className="daily-modal ema-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ema-modal-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="daily-modal-close" onClick={onClose} aria-label="關閉繪馬掛所">×</button>
      <p className="eyebrow">EMA · {EMA_RACK_NAME_JA}</p>
      <h2 id="ema-modal-title" className="inline-flex items-center gap-2"><GameIcon name="sprout" size={19} />繪馬掛所・寫下願望</h2>

      {viewingWish ? <section className="ema-view" aria-label="查看已掛上的繪馬">
        <div className="ema-view-art">
          <EmaPlaqueSvg motif={viewingWish.motif} />
        </div>
        <div className="ema-view-body">
          <p className="ema-view-label">
            <span lang="ja" className="font-jp">{EMA_MOTIF_OPTIONS.find((option) => option.id === viewingWish.motif)?.nameJa ?? viewingWish.motif}</span>繪馬
          </p>
          <p className="ema-view-text">{viewingWish.text}</p>
          <p className="ema-view-date">掛上日期：<JapaneseDateLabel date={viewingWish.createdAtISO} /></p>
          <div className="ema-view-actions">
            <button type="button" className="shrine-primary-button" onClick={startNew}><GameIcon name="pencil" size={13} /> 再寫一塊</button>
            <button type="button" className="shrine-ghost-button" onClick={onClose}>回到參道</button>
          </div>
        </div>
      </section> : <section className="ema-form" aria-label="繪馬許願表單">
        <p className="ema-copy">{t('選一塊繪馬圖案，寫下日語或中文願望。掛上後，3D 繪馬架會多出屬於你的那一塊；架上展示最近 {count} 塊，全部願望都保存在護照進度中。', { count: EMA_RACK_DISPLAY_LIMIT })}</p>

        <fieldset className="ema-motifs">
          <legend>1. 選擇繪馬圖案</legend>
          <div className="ema-motif-grid">
            {EMA_MOTIF_OPTIONS.map((option) => <button
              key={option.id}
              type="button"
              className={`ema-motif-option ${motif === option.id ? "is-selected" : ""}`}
              aria-pressed={motif === option.id}
              onClick={() => {
                playUiClick();
                setMotif(option.id);
              }}
            >
              <EmaPlaqueSvg motif={option.id} className="ema-motif-svg" />
              <span>{option.emoji} <span lang="ja" className="font-jp">{option.nameJa}</span></span>
              <small>{option.nameZh}</small>
            </button>)}
          </div>
        </fieldset>

        <label className="ema-text-field">
          <span>{t('2. 寫下願望（{count} 字以內）', { count: remaining })}</span>
          <textarea
            value={text}
            maxLength={EMA_WISH_MAX_LENGTH}
            rows={3}
            placeholder="例：日本語が上手になりますように"
            onChange={(event) => setText(event.target.value)}
          />
        </label>

        <div className="ema-templates">
          <p>常用日語祈願範本（點擊填入）</p>
          <div className="ema-template-list">
            {EMA_WISH_TEMPLATES.map((template) => <button
              key={template.id}
              type="button"
              className="ema-template"
              onClick={() => {
                playUiClick();
                setText(template.ja);
              }}
            >
              <span lang="ja" className="font-jp">{template.ja}</span>
              <small>{template.zh}</small>
            </button>)}
          </div>
        </div>

        <button
          type="button"
          className="shrine-primary-button ema-submit"
          onClick={submit}
          disabled={text.trim().length === 0 || full}
        >
          <GameIcon name="sprout" size={13} /> 掛上繪馬
        </button>
        {full && <p className="ema-limit-note" role="note">繪馬架已掛滿 {EMA_WISH_LIMIT} 塊。</p>}
      </section>}

      {notice && <p className="ema-notice" role="status">{notice}</p>}

      {wishes.length > 0 && <section className="ema-list" aria-label="我的繪馬">
        <h3 className="inline-flex items-center gap-1.5"><GameIcon name="scroll" size={15} />我的繪馬（{wishes.length} / {EMA_WISH_LIMIT}）</h3>
        <ul>
          {wishes.map((wish) => <li key={wish.id}>
            <button type="button" className={wish.id === viewingId ? "is-active" : ""} onClick={() => {
              playUiClick();
              setViewingId(wish.id);
            }}>
              <span className="ema-list-motif"><EmojiIcon emoji={EMA_MOTIF_OPTIONS.find((option) => option.id === wish.motif)?.emoji ?? "🪧"} size={18} /></span>
              <span className="ema-list-text">{wish.text}</span>
              <small><JapaneseDateLabel date={wish.createdAtISO} /></small>
            </button>
          </li>)}
        </ul>
      </section>}

      <p className="ema-disclaimer" role="note"><GameIcon name="warning" size={13} /> {EMA_DISCLAIMER_ZH}</p>
    </section>
  </div>;
}
