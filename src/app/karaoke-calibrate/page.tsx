import type { Metadata } from 'next';
import CalibratePanel from '../../components/games/karaoke/CalibratePanel';

export const metadata: Metadata = {
  title: '卡拉 OK 譜面校準工具',
  robots: { index: false, follow: false },
};

export default function KaraokeCalibratePage() {
  return <CalibratePanel />;
}
