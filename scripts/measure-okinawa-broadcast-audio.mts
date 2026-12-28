/**
 * 量測沖繩電車／接駁巴士車內廣播 MP3 的實際長度，並比對程式內的秒數表。
 *
 *   npm run audio:measure-broadcast
 *
 * 乘車動畫長度是由廣播長度反推的（廣播講完才到站），因此重新用 AivisSpeech
 * 合成音檔後，必須把印出的秒數貼回
 * `OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS` 與 `OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS`。
 * 秒數表與實際音檔差超過容許值時以 exit code 1 結束。
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mp3DurationSeconds } from '@/features/okinawa/engine/okinawaBroadcastAudioLength';
import {
  OKINAWA_RAIL_AUDIO_PATHS,
  OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS,
  type OkinawaRailBroadcastId,
} from '@/features/okinawa/engine/okinawaRailBroadcast';
import {
  OKINAWA_SHUTTLE_BUS_AUDIO_PATHS,
  OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS,
  type OkinawaShuttleBusAudioId,
} from '@/data/okinawa/shuttleBus';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOLERANCE_SECONDS = 0.06;

interface Measurement {
  label: string;
  path: string;
  tableSeconds: number;
}

const MEASUREMENTS: Measurement[] = [
  ...(Object.keys(OKINAWA_RAIL_AUDIO_PATHS) as OkinawaRailBroadcastId[]).map((id) => ({
    label: `ゆいレール ${id}`,
    path: OKINAWA_RAIL_AUDIO_PATHS[id],
    tableSeconds: OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS[id],
  })),
  ...(Object.keys(OKINAWA_SHUTTLE_BUS_AUDIO_PATHS) as OkinawaShuttleBusAudioId[]).map((id) => ({
    label: `接駁巴士 ${id}`,
    path: OKINAWA_SHUTTLE_BUS_AUDIO_PATHS[id],
    tableSeconds: OKINAWA_SHUTTLE_BUS_AUDIO_SECONDS[id],
  })),
];

let drifted = 0;
console.log('廣播音檔長度（秒）');
for (const entry of MEASUREMENTS) {
  const bytes = new Uint8Array(readFileSync(join(ROOT, 'public', entry.path)));
  const measured = mp3DurationSeconds(bytes);
  const delta = measured - entry.tableSeconds;
  const ok = Math.abs(delta) <= TOLERANCE_SECONDS;
  if (!ok) drifted += 1;
  console.log(
    `${ok ? 'ok  ' : 'DRIFT'} ${entry.label.padEnd(22)} 實測 ${measured.toFixed(2)} 程式 ${entry.tableSeconds.toFixed(2)} 差 ${delta >= 0 ? '+' : ''}${delta.toFixed(2)}`,
  );
}

if (drifted > 0) {
  console.error(`\n有 ${drifted} 段廣播長度與程式秒數表不符，請更新對應的 *_AUDIO_SECONDS。`);
  process.exit(1);
}
console.log('\n全部廣播長度與程式秒數表一致。');
