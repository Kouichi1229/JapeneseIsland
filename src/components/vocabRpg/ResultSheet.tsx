import React from 'react';
import { VrpgNavButton, type VrpgNavIcon } from './VrpgNavButton';
import type { VrpgT } from './text';

export interface SheetAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'ghost';
  disabled?: boolean;
  /** 指定和風圖示時改用立體膠囊導航鈕（例如「回到章節地圖」）。 */
  icon?: VrpgNavIcon;
}

export interface SheetStat {
  label: string;
  value: string;
}

export interface SheetRevealRow {
  label: string;
  value: string;
  /** 日文原文（漢字、讀音、例句）以日文字型呈現。 */
  japanese?: boolean;
}

export interface ResultSheetProps {
  t: VrpgT;
  title: string;
  description?: string;
  stats?: SheetStat[];
  /** 答題後的完整解析：正解、讀音、字義、例句與例句翻譯（長文以區塊直排）。 */
  reveal?: SheetRevealRow[];
  wrongWords?: { word: string; meaning: string }[];
  actions: SheetAction[];
  /** 抽屜內額外內容（例如錯題特訓題目）。 */
  children?: React.ReactNode;
}

/**
 * 手機端底部抽屜：最高 75dvh、內文可獨立捲動，確認按鈕固定在抽屜最底部，
 * 375×667 小螢幕也不需要整頁捲動就能點到按鈕。
 */
export const ResultSheet: React.FC<ResultSheetProps> = ({
  t,
  title,
  description,
  stats,
  reveal,
  wrongWords,
  actions,
  children,
}) => (
  <div className="vrpg-sheet-backdrop" role="presentation">
    <section className="vrpg-sheet" role="dialog" aria-modal="true" aria-label={title}>
      <div className="vrpg-sheet-body">
        <h2>{title}</h2>
        {description ? <p className="vrpg-sub" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{description}</p> : null}
        {stats && stats.length > 0 ? (
          <div>
            {stats.map((stat) => (
              <div key={stat.label} className="vrpg-stat-row">
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>
        ) : null}
        {reveal && reveal.length > 0 ? (
          <div className="vrpg-reveal">
            {reveal.map((row) => (
              <div key={row.label} className="vrpg-reveal-row">
                <span className="vrpg-reveal-label">{row.label}</span>
                <p className="vrpg-reveal-value" lang={row.japanese ? 'ja' : undefined}>{row.value}</p>
              </div>
            ))}
          </div>
        ) : null}
        {wrongWords && wrongWords.length > 0 ? (
          <div>
            <p className="vrpg-eyebrow">{t('vrpg.result.wrongWords')}</p>
            <div className="vrpg-wrong-list">
              {wrongWords.map((word) => (
                <span key={word.word} className="vrpg-wrong-chip">{word.word} · {word.meaning}</span>
              ))}
            </div>
          </div>
        ) : null}
        {children}
      </div>
      <div className="vrpg-sheet-footer">
        {actions.map((action) => (
          action.icon ? (
            <VrpgNavButton
              key={action.label}
              icon={action.icon}
              label={action.label}
              onClick={action.onClick}
              className="vrpg-sheet-nav"
            />
          ) : (
            <button
              key={action.label}
              type="button"
              className={`vrpg-btn ${action.variant === 'primary' ? 'primary' : 'ghost'}`}
              disabled={action.disabled}
              onClick={action.onClick}
            >
              {action.label}
            </button>
          )
        ))}
      </div>
    </section>
  </div>
);
