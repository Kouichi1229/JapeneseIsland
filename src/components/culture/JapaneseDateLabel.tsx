"use client";

import { useMemo } from "react";
import { toReiwaLabel } from "@/features/culture/date/japaneseEra";

export interface JapaneseDateLabelProps {
  /** 日期字串或 Date；字串會先交給 Date 解析。 */
  date: string | Date;
  className?: string;
}

/**
 * 令和日期標籤。統一以 Asia/Tokyo 換算（PRD §6.4），
 * 早於 2019-05-01 的日期不硬轉令和，改顯示「令和以前」。
 */
export default function JapaneseDateLabel({ date, className = "" }: JapaneseDateLabelProps) {
  const { label, iso } = useMemo(() => {
    const parsed = typeof date === "string" ? new Date(date) : date;
    if (Number.isNaN(parsed.getTime())) {
      return { label: "日期不明", iso: undefined };
    }
    try {
      return { label: toReiwaLabel(parsed), iso: parsed.toISOString() };
    } catch {
      return { label: "令和以前", iso: parsed.toISOString() };
    }
  }, [date]);

  return <time className={`japanese-date-label ${className}`} dateTime={iso} title={iso}>
    {label}
  </time>;
}
