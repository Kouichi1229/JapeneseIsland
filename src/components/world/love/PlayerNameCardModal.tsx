'use client';

import { useEffect, useState } from 'react';
import { GameIcon } from '../../ui/GameIcons';
import { useI18n } from '../../../i18n';
import { playLoveSe } from '../../../features/love/audio/loveAudioManager';
import {
  LOVE_PROFILE_DEFAULT_NAME,
  LOVE_PROFILE_NAME_MAX,
  formatLovePlayerName,
} from '../../../features/love/persistence/loveProfileStorage';
import {
  LOVE_NAME_SUFFIXES,
  type LoveNameSuffix,
  type LovePlayerProfile,
} from '../../../features/love/types';
import LoveVoiceCredit from './LoveVoiceCredit';

type PlayerNameCardModalProps = {
  open: boolean;
  profile: LovePlayerProfile | null;
  /** 首次登島時不可關閉，必須完成命名登記。 */
  required?: boolean;
  night?: boolean;
  onSave: (name: string, suffix: LoveNameSuffix) => boolean;
  onClose: () => void;
};

const PRESET_NAMES: readonly { label: string; name: string; suffix?: LoveNameSuffix }[] = [
  { label: 'コウイチ', name: 'コウイチ' },
  { label: '旅人さん', name: LOVE_PROFILE_DEFAULT_NAME, suffix: 'さん' },
  { label: 'ミナト', name: 'ミナト' },
  { label: 'さくら', name: 'さくら' },
];

const SUFFIX_LABEL: Record<LoveNameSuffix, string> = {
  '': '直接叫名字',
  'さん': '〜さん（禮貌）',
  'くん': '〜くん（親切）',
  'ちゃん': '〜ちゃん（可愛）',
};

export default function PlayerNameCardModal({
  open, profile, required = false, night = false, onSave, onClose,
}: PlayerNameCardModalProps) {
  const { t } = useI18n();
  const [name, setName] = useState(profile?.name ?? '');
  const [suffix, setSuffix] = useState<LoveNameSuffix>(profile?.suffix ?? 'さん');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(profile?.name ?? '');
    setSuffix(profile?.suffix ?? 'さん');
    setError(false);
  }, [open, profile]);

  if (!open) return null;

  const trimmed = name.trim();
  const preview = formatLovePlayerName({ version: 1, name: trimmed || LOVE_PROFILE_DEFAULT_NAME, suffix, updatedAt: '' });

  const submit = () => {
    if (!trimmed) {
      setError(true);
      return;
    }
    if (onSave(trimmed, suffix)) {
      playLoveSe('namecard_stamp');
      onClose();
    } else {
      setError(true);
    }
  };

  return <div className="love-namecard-backdrop" role="presentation">
    <section
      className={`love-namecard ${night ? 'is-night' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="love-namecard-title"
    >
      {!required && <button type="button" className="love-dialog-close" onClick={onClose} aria-label={t('關閉主人翁命名卡')}>×</button>}
      <header className="love-namecard-head">
        <span className="love-namecard-eyebrow">NAME REGISTRATION</span>
        <h3 id="love-namecard-title"><GameIcon name="heart" size={16} /> {t('主人翁命名登記卡')}</h3>
        <p>{required
          ? t('歡迎第一次登上戀愛心動島。請在名片寫下名字，島上的居民才會記得你。')
          : t('修改名片後，所有角色會用新的稱呼叫你。')}</p>
      </header>

      <div className="love-namecard-body">
        <label className="love-namecard-field">
          <span>{t('玩家名字／暱稱')}</span>
          <input
            type="text"
            value={name}
            maxLength={LOVE_PROFILE_NAME_MAX}
            placeholder={t('例如：コウイチ、Haru、小春')}
            onChange={(event) => { setName(event.target.value); setError(false); }}
            onKeyDown={(event) => { if (event.key === 'Enter') submit(); }}
            aria-invalid={error}
          />
          <small>{t('支援日文、英文與中文輸入（最多 {max} 字）', { max: LOVE_PROFILE_NAME_MAX })}</small>
        </label>

        <div className="love-namecard-presets" aria-label={t('推薦名字')}>
          {PRESET_NAMES.map((preset) => <button
            key={preset.label}
            type="button"
            onClick={() => {
              setName(preset.name);
              if (preset.suffix) setSuffix(preset.suffix);
              setError(false);
              playLoveSe('choice_select');
            }}
          >{preset.label}</button>)}
        </div>

        <fieldset className="love-namecard-suffix">
          <legend>{t('角色怎麼稱呼你？')}</legend>
          {LOVE_NAME_SUFFIXES.map((value) => <button
            key={value || 'plain'}
            type="button"
            className={suffix === value ? 'active' : ''}
            onClick={() => { setSuffix(value); playLoveSe('choice_select'); }}
          >{t(SUFFIX_LABEL[value])}</button>)}
        </fieldset>

        <div className="love-namecard-preview">
          <span>{t('名片預覽')}</span>
          <strong>{preview}</strong>
          <small>{t('對話中的 {playerName} 會替換成這個稱呼。')}</small>
        </div>

        {error && <p className="love-namecard-error" role="alert">{t('請先輸入名字，才能完成登記。')}</p>}

        <div className="love-namecard-actions">
          {!required && <button type="button" className="love-namecard-cancel" onClick={onClose}>{t('取消')}</button>}
          <button type="button" className="love-namecard-save" onClick={submit}>
            <GameIcon name="check" size={14} /> {required ? t('蓋章完成登記') : t('更新名片')}
          </button>
        </div>

        <LoveVoiceCredit />
      </div>
    </section>
  </div>;
}
