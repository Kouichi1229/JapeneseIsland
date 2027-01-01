'use client';

/**
 * 白川鄉舞台底層的浮層群：點燈紀念證書、提示吐司、接駁巴士面板、望遠鏡、
 * 虛擬搖桿、巴士過場與黑幕淡出。
 *
 * 這些浮層只讀頁面狀態、不自己算任何規則，抽出來讓頁面元件專注在 3D 舞台與流程。
 */
import type { MutableRefObject } from 'react';
import VirtualJoystick from '@/components/ui/VirtualJoystick';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import type { ShirakawaViewCopy } from '../../../data/shirakawa/uiView';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import type { ShirakawaBusRideState } from '../../../features/shirakawa/engine/shirakawaBusRide';
import ShirakawaBinocularOverlay from './ShirakawaBinocularOverlay';
import ShirakawaBusOverlay from './ShirakawaBusOverlay';
import ShirakawaBusPanel from './ShirakawaBusPanel';
import ShirakawaCertificateModal from './ShirakawaCertificateModal';
import type { useShirakawaBinocular } from '../../../features/shirakawa/hooks/useShirakawaBinocular';

export interface ShirakawaStageModalsProps {
  copy: ShirakawaCopy;
  viewCopy: ShirakawaViewCopy;
  english: boolean;
  playerName: string;
  certificateOpen: boolean;
  goshuinOwned: boolean;
  onClaimGoshuin: () => void;
  onCloseCertificate: () => void;
  onReplayEndingVoice: () => void;
  toast: string | null;
  busOpen: boolean;
  zoneId: ShirakawaZoneId;
  onDepart: (destination: ShirakawaZoneId) => void;
  onCloseBus: () => void;
  binocularOpen: boolean;
  binocular: ReturnType<typeof useShirakawaBinocular>;
  showJoystick: boolean;
  virtualMoveRef: MutableRefObject<{ x: number; y: number }>;
  ride: ShirakawaBusRideState;
  onSkipRide: () => void;
  fadeNonce: number;
}

export default function ShirakawaStageModals({
  copy,
  viewCopy,
  english,
  playerName,
  certificateOpen,
  goshuinOwned,
  onClaimGoshuin,
  onCloseCertificate,
  onReplayEndingVoice,
  toast,
  busOpen,
  zoneId,
  onDepart,
  onCloseBus,
  binocularOpen,
  binocular,
  showJoystick,
  virtualMoveRef,
  ride,
  onSkipRide,
  fadeNonce,
}: ShirakawaStageModalsProps) {
  return <>
    {certificateOpen && <ShirakawaCertificateModal
      copy={copy}
      english={english}
      playerName={playerName}
      owned={goshuinOwned}
      onClaim={onClaimGoshuin}
      onReplayVoice={onReplayEndingVoice}
      onClose={onCloseCertificate}
    />}

    {toast && <div className="shirakawa-toast" role="status">{toast}</div>}

    {busOpen && <ShirakawaBusPanel
      copy={copy}
      zoneId={zoneId}
      onDepart={onDepart}
      onClose={onCloseBus}
    />}

    {binocularOpen && <ShirakawaBinocularOverlay
      copy={viewCopy}
      pan={binocular.binocularPan}
      pitch={binocular.binocularPitch}
      zoom={binocular.binocularZoom}
      onPan={binocular.panBinoculars}
      onPitch={binocular.pitchBinoculars}
      onZoom={binocular.zoomBinoculars}
      onExit={binocular.closeBinoculars}
    />}

    {showJoystick && <VirtualJoystick
      onChange={(vector) => { virtualMoveRef.current = vector; }}
      label={copy.joystickLabel}
    />}

    <ShirakawaBusOverlay copy={copy} ride={ride} onSkip={onSkipRide} />
    {fadeNonce > 0 && <div key={fadeNonce} className="shirakawa-fade" aria-hidden="true" />}
  </>;
}
