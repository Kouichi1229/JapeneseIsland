'use client';

import Link from 'next/link';
import { GOSHUIN_DISCLAIMER_ZH } from '../../features/culture/constants';
import { useI18n } from '../../i18n';
import GoshuinSvg from '../culture/GoshuinSvg';
import { GameIcon } from '../ui/GameIcons';
import type { GoshuinViewEntry } from './progressView';

interface Props {
  entries: GoshuinViewEntry[];
  onZoomGoshuin: (shrineId: string) => void;
}

export default function ProgressGoshuinWall({ entries, onZoomGoshuin }: Props) {
  const { t } = useI18n();
  return <section className="goshuin-wall" aria-label={t('文化御朱印收藏')}>
    <div className="stamp-wall-head">
      <div>
        <p className="progress-eyebrow">CULTURE GOSHUIN · 文化御朱印</p>
        <h2>{t('文化御朱印收藏')}</h2>
        <p className="progress-section-copy">
          神社島八座名社的御朱印與地理達人御朱印都收在這本護照；點擊卡片可放大檢視原創 SVG 與令和日期。
        </p>
      </div>
      <div className="stamp-wall-total">
        <span aria-hidden="true"><GameIcon name="pencil" size={18} /></span>
        <b>{entries.length}</b>
        <span>枚</span>
      </div>
    </div>

    {entries.length === 0
      ? <p className="goshuin-wall-empty">
        還沒有文化御朱印。前往 <Link href="/island/shrine-goshuin">神社與御朱印島</Link> 完成參拜，
        或到 <Link href="/island/japan-geography">日本地理觀光島</Link> 連續答對 3 題。
      </p>
      : <div className="goshuin-wall-grid">
        {entries.map(({ record, display }) => (
          <button
            type="button"
            key={record.shrineId}
            className={`goshuin-wall-card ${display.source === 'geography-master' ? 'is-master' : ''}`}
            onClick={() => onZoomGoshuin(record.shrineId)}
            aria-label={`放大檢視 ${display.title} 御朱印`}
          >
            <GoshuinSvg style={display.style} eraLabel={record.eraLabel} title={display.title} compact />
            <span className="goshuin-wall-meta">
              <strong>{display.title}</strong>
              <small>{record.eraLabel}</small>
            </span>
          </button>
        ))}
      </div>}

    <p className="goshuin-wall-disclaimer"><GameIcon name="warning" size={14} /> {GOSHUIN_DISCLAIMER_ZH}</p>
  </section>;
}
