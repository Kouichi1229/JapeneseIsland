import type {
  OkinawaCasualNpc,
  OkinawaGrandmaCgBeat,
  OkinawaGrandmaCgScript,
} from '../../../../data/okinawa/travelCasualChats';
import { OKINAWA_GRANDMA_ENCOUNTER } from '../../../../data/okinawa/travelCasualChats';
import type {
  OkinawaGrandmaCgProgress,
  OkinawaGrandmaCgState,
} from '../../../../features/okinawa/travelChats/grandmaCgFlow';
import type { ActiveLocale } from '../../../../i18n/types';
import OkinawaChoiceOverlay from '../shared/OkinawaChoiceOverlay';
import { useOkinawaDialogueHeight } from '../shared/useOkinawaDialogueHeight';
import type { OkinawaCasualCopy } from './okinawaCasualCopy';
import {
  AchievementMedalIcon,
  CasualCloseIcon,
  CasualSparkIcon,
  GrandmaCaneIcon,
  PhoneGlowIcon,
} from './okinawaCasualIcons';

/**
 * 老奶奶 CG 的底部對話框：名字、日文主行與翻譯副行集中在這裡，
 * 高度由 `okinawa-grandma-cg-panel` 的 40dvh 上限守住，手機橫式一屏看完。
 * 接受／婉拒兩個選項改由中央毛玻璃浮層呈現，壓在 CG 上方。
 */
export default function OkinawaGrandmaCgPanel({
  npc,
  locale,
  copy,
  state,
  beat,
  progress,
  script,
  onStart,
  onAdvance,
  onChoose,
  onRestart,
  onClose,
}: {
  npc: OkinawaCasualNpc;
  locale: ActiveLocale;
  copy: OkinawaCasualCopy;
  state: OkinawaGrandmaCgState;
  beat: OkinawaGrandmaCgBeat | null;
  progress: OkinawaGrandmaCgProgress | null;
  script: OkinawaGrandmaCgScript;
  onStart: () => void;
  onAdvance: () => void;
  onChoose: (choice: 'help' | 'decline') => void;
  onRestart: () => void;
  onClose: () => void;
}) {
  const [panelRef, panelHeight] = useOkinawaDialogueHeight<HTMLElement>();
  const speakerJa = beat?.speaker === 'traveler' ? copy.cgTraveler : npc.nameJa;
  const speaker = beat?.speaker === 'traveler'
    ? copy.cgTraveler
    : locale === 'en' ? npc.nameEn : npc.nameZh;

  return <>
    <section ref={panelRef} className="okinawa-grandma-cg-panel" data-stage={state.stage}>
      {state.stage === 'start' && <div className="okinawa-grandma-cg-start">
        <p className="okinawa-grandma-cg-eyebrow"><PhoneGlowIcon size={13} /> {copy.cgTitle}</p>
        <p className="okinawa-grandma-cg-start-hint">{copy.cgStartHint}</p>
        <button type="button" className="okinawa-primary w-full" onClick={onStart}>
          <CasualSparkIcon size={14} /> {copy.cgStart}
        </button>
      </div>}

      {beat && <div className="okinawa-grandma-cg-line">
        <header className="okinawa-grandma-cg-name">
          <span className="okinawa-grandma-cg-avatar"><GrandmaCaneIcon size={17} /></span>
          <span className="okinawa-grandma-cg-name-text">
            <span className="font-jp block text-[12px] font-black leading-tight text-[#3d2b1f]" lang="ja">{speakerJa}</span>
            <span className="block text-[10px] font-bold leading-tight text-[#8a6a45]">{speaker}</span>
          </span>
          {progress && <span className="okinawa-grandma-cg-counter">
            {copy.cgLineCounter(progress.index + 1, progress.total)}
          </span>}
        </header>
        <p className="okinawa-grandma-cg-jp font-jp" lang="ja" aria-live="polite">{beat.line.jp}</p>
        <p className="okinawa-grandma-cg-sub">{locale === 'en' ? beat.line.en : beat.line.zh}</p>
        {state.stage !== 'decline' && state.stage !== 'choice' && <div className="okinawa-grandma-cg-actions">
          <button type="button" className="okinawa-primary" onClick={onAdvance}>{copy.cgNext}</button>
        </div>}
        {state.stage === 'decline' && <div className="okinawa-grandma-cg-actions">
          <button type="button" className="okinawa-primary" onClick={onRestart}>{copy.cgRestart}</button>
          <button type="button" className="okinawa-chip" onClick={onClose}><CasualCloseIcon size={11} /> {copy.close}</button>
        </div>}
      </div>}

      {state.stage === 'help-done' && <div className="okinawa-grandma-cg-achievement">
        <p className="okinawa-grandma-cg-eyebrow"><AchievementMedalIcon size={15} /> {copy.achievementUnlocked}</p>
        <div className="okinawa-grandma-cg-achievement-name">
          <span className="okinawa-grandma-cg-achievement-medal"><AchievementMedalIcon size={26} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-black leading-tight text-[#6b4208]">
              {locale === 'en'
                ? OKINAWA_GRANDMA_ENCOUNTER.achievement.nameEn
                : OKINAWA_GRANDMA_ENCOUNTER.achievement.nameZh}
            </span>
            <span className="font-jp block text-[10px] font-bold leading-tight text-[#8a6a2a]" lang="ja">
              {OKINAWA_GRANDMA_ENCOUNTER.achievement.nameJa}
            </span>
          </span>
        </div>
        <p className="okinawa-grandma-cg-achievement-desc">{copy.cgAchievementNote}</p>
        <div className="okinawa-grandma-cg-actions">
          <span className="okinawa-grandma-cg-reward">
            {copy.reward}：{locale === 'en'
              ? OKINAWA_GRANDMA_ENCOUNTER.achievement.rewardEn
              : OKINAWA_GRANDMA_ENCOUNTER.achievement.rewardZh}
          </span>
          <button type="button" className="okinawa-primary" onClick={onClose}>{copy.cgFinish}</button>
        </div>
      </div>}
    </section>

    {state.stage === 'choice' && <OkinawaChoiceOverlay
      variant="grandma-cg"
      layout="row"
      title={copy.cgChooseHint}
      options={[
        {
          id: 'help',
          emphasis: true,
          icon: <PhoneGlowIcon size={13} />,
          label: copy.helpChoice,
          sub: <span className="font-jp" lang="ja">{script.choices.help.jp}</span>,
        },
        {
          id: 'decline',
          label: copy.declineChoice,
          sub: <span className="font-jp" lang="ja">{script.choices.decline.jp}</span>,
        },
      ]}
      onChoose={(id) => onChoose(id as 'help' | 'decline')}
      bottomOffset={panelHeight}
    />}
  </>;
}
