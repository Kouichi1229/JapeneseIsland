'use client';

import VirtualJoystick, { type JoystickVector } from '../../ui/VirtualJoystick';
import { useOkinawaVirtualJoystick } from '../../../features/okinawa/hooks/useOkinawaVirtualJoystick';
import { MonorailIcon } from './rail/okinawaRailIcons';
import { CasualChatIcon } from './casual/okinawaCasualIcons';
import OkinawaBenchPrompt from './OkinawaBenchPrompt';
import type { ActiveLocale } from '../../../i18n/types';
import type { OkinawaBenchController } from '../../../features/okinawa/hooks/useOkinawaBenchSitting';

/** 街景底部操作列：虛擬搖桿、搭車／對話提示與語音版權標註。 */
export default function OkinawaStageHud({
  virtualMoveRef,
  railRideActive,
  railNear,
  railPrompt,
  onOpenRail,
  nearLevelId,
  talkLabel,
  onTalkLevel,
  nearCasualId,
  casualTalkLabel,
  onTalkCasual,
  moveHint,
  voiceCredit,
  bench,
  locale,
}: {
  virtualMoveRef: React.MutableRefObject<JoystickVector>;
  railRideActive: boolean;
  railNear: boolean;
  railPrompt: string;
  onOpenRail: () => void;
  nearLevelId: string | null;
  talkLabel: string;
  onTalkLevel: () => void;
  nearCasualId: string | null;
  casualTalkLabel: string;
  onTalkCasual: () => void;
  moveHint: string;
  voiceCredit: string;
  bench: OkinawaBenchController;
  locale: ActiveLocale;
}) {
  const { showJoystick, showKeyHint } = useOkinawaVirtualJoystick();
  return <>
    <OkinawaBenchPrompt bench={bench} locale={locale} />
    {showJoystick && <div className="okinawa-joystick">
      <VirtualJoystick onChange={(vector) => { virtualMoveRef.current = vector; }} label={moveHint} />
    </div>}<div className="okinawa-hud-bottom">
      {railRideActive
        ? null
        : railNear
          ? <button type="button" className="okinawa-talk-btn okinawa-rail-entry" onClick={onOpenRail}>
            <MonorailIcon size={22} /> {showKeyHint && <kbd className="okinawa-kbd" aria-hidden="true">E</kbd>} {railPrompt}
          </button>
          : nearLevelId
            ? <button type="button" className="okinawa-talk-btn" onClick={onTalkLevel}>
              💬 {talkLabel}
            </button>
            : nearCasualId
              ? <button type="button" className="okinawa-talk-btn" onClick={onTalkCasual}>
                <CasualChatIcon size={17} /> {casualTalkLabel}
              </button>
              : <p className="okinawa-move-hint">{moveHint}</p>}
    </div>
    <p className="okinawa-footer-credit">{voiceCredit}</p>
  </>;
}
