'use client';

/** 換裝台的存檔代碼面板：複製、匯入與站長密技碼。 */
import { useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import { useI18n } from '../../../i18n';
import { isLoveAccessCode } from '../../../features/love/persistence/loveAccess';

const DEV_ALL_UNLOCK_CODES = new Set(['POKA-DEV-ALL', 'SUNNY2026']);

type SaveCodePanelProps = {
  exportSaveCode: () => string;
  importProgress: (value: string) => void;
  onDevAllUnlock?: () => void;
  onLoveUnlock?: () => void;
  devSnapshotAvailable?: boolean;
  onRestoreDevSnapshot?: () => void;
};

export default function SaveCodePanel({
  exportSaveCode,
  importProgress,
  onDevAllUnlock,
  onLoveUnlock,
  devSnapshotAvailable = false,
  onRestoreDevSnapshot,
}: SaveCodePanelProps) {
  const { t } = useI18n();
  const [saveInput, setSaveInput] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  const copySaveCode = async () => {
    try {
      await navigator.clipboard.writeText(exportSaveCode());
      setSaveNotice(t('已複製存檔代碼到剪貼簿！'));
    } catch {
      setSaveInput(exportSaveCode());
      setSaveNotice(t('已將存檔代碼顯示在下方欄位，請手動全選複製。'));
    }
  };

  const applySaveCode = () => {
    const value = saveInput.normalize('NFKC').trim();
    if (!value) return;
    if (isLoveAccessCode(value)) {
      if (!onLoveUnlock) {
        setSaveNotice(t('此裝置未啟用站長密技。'));
        return;
      }
      onLoveUnlock();
      setSaveNotice(t('站長碼驗證成功：🌸 戀愛心動島已解鎖'));
      setSaveInput('');
      return;
    }
    if (DEV_ALL_UNLOCK_CODES.has(value.toUpperCase())) {
      if (!onDevAllUnlock) {
        setSaveNotice(t('此裝置未啟用站長密技。'));
        return;
      }
      onDevAllUnlock();
      setSaveNotice(t('站長測試模式：全道具已解鎖（42 件外觀、圖鑑、御朱印、99999 金幣）。'));
      setSaveInput('');
      return;
    }
    try {
      importProgress(value);
      setSaveNotice(t('存檔代碼匯入成功！進度、名產與裝扮已還原。'));
      setSaveInput('');
    } catch {
      setSaveNotice(t('存檔代碼格式無效，請確認完整貼上。'));
    }
  };

  return <details className="savecode-box customizer-savecode">
    <summary className="inline-flex items-center gap-1.5"><GameIcon name="save" size={15} />{t('存檔代碼 / 匯入')}</summary>
    <div className="savecode-actions mt-2">
      <button type="button" className="tag" onClick={copySaveCode}><GameIcon name="copy" size={14} />{t('複製存檔代碼')}</button>
      <input value={saveInput} onChange={(event) => setSaveInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') applySaveCode(); }} placeholder={t('貼上 JLI1-... 存檔代碼還原進度')} aria-label={t('存檔代碼')} />
      <button type="button" className="tag" onClick={applySaveCode}><GameIcon name="download" size={14} />{t('匯入')}</button>
    </div>
    {devSnapshotAvailable && <div className="dev-unlock-row">
      <span>{t('已啟用站長預覽模式')}</span>
      <button type="button" className="tag" onClick={onRestoreDevSnapshot}>{t('一鍵恢復一般模式')}</button>
    </div>}
    {saveNotice && <p className="savecode-notice">{saveNotice}</p>}
  </details>;
}
