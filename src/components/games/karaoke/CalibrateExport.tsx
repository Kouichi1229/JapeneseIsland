'use client';

import { useRef } from 'react';
import { useI18n } from '../../../i18n';

export function CalibrateExport({
  exportText,
  markedCount,
  totalCount,
  copied,
  onDownload,
  onCopy,
}: {
  exportText: string;
  markedCount: number;
  totalCount: number;
  copied: boolean;
  onDownload: () => void;
  onCopy: () => void;
}) {
  const { t } = useI18n();
  const textarea = useRef<HTMLTextAreaElement>(null);

  return (
    <section className="calibrate-export" aria-label={t('校準結果匯出')}>
      <div className="calibrate-export-head">
        <div>
          <h2>{t('匯出校準資料')}</h2>
          <p>{t('已標記 {n} / {total} 個單字。把 JSON 貼回給開發者或 AI，套進 src/data/karaokeSongs.ts。').replace('{n}', String(markedCount)).replace('{total}', String(totalCount))}</p>
        </div>
        <div className="calibrate-export-actions">
          <button type="button" onClick={onDownload}>{t('下載 JSON')}</button>
          <button type="button" onClick={onCopy}>{copied ? t('已複製') : t('複製到剪貼簿')}</button>
        </div>
      </div>
      <textarea
        ref={textarea}
        className="calibrate-export-json"
        readOnly
        rows={12}
        value={exportText}
        aria-label={t('校準匯出 JSON')}
        onFocus={(event) => event.currentTarget.select()}
      />
      <p className="calibrate-export-hint">
        {t('句首微調只寫進這份匯出檔，不會即時改動站上資料；hitTime 為歌手開口的影片秒數，套用後下落卡會自動提前 0.2 秒。')}
      </p>
    </section>
  );
}
