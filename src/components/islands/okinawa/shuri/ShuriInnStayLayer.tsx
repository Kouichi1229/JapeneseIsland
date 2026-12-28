'use client';

import type { CharacterAppearance } from '../../../../types';
import type { ActiveLocale } from '../../../../i18n/types';
import type { OkinawaInnStayController } from '../../../../features/okinawa/hooks/useOkinawaInnStay';
import ShuriInnInteriorStage from './ShuriInnInteriorStage';
import ShuriInnStayPanel from './ShuriInnStayPanel';
import InnKeepsakeCeremony from './InnKeepsakeCeremony';

/** 住宿劇情層：屋內 3D 場景（底層）＋固定在畫面下方的三幕對話卡（上層）。 */
export default function ShuriInnStayLayer({
  appearance,
  locale,
  inn,
  onExit,
}: {
  appearance: CharacterAppearance;
  locale: ActiveLocale;
  inn: OkinawaInnStayController;
  onExit: () => void;
}) {
  return <>
    <ShuriInnInteriorStage appearance={appearance} locale={locale} actId={inn.actId} onExit={onExit} />
    <ShuriInnStayPanel locale={locale} inn={inn} onExit={onExit} />
    <InnKeepsakeCeremony locale={locale} active={inn.actId === 'farewell'} />
  </>;
}
