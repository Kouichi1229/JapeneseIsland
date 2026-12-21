/** 卡拉 OK 遊戲共用的 UI 型別；只放型別，不含執行期程式碼。 */

export type Screen = 'library' | 'play' | 'result';
export type PlayMode = 'voice' | 'rhythm';
/** blocked：示範已結束但麥克風不可用，停在分流畫面等待重試或改玩音遊 */
export type VoicePhase = 'idle' | 'demo' | 'follow' | 'cleared' | 'blocked';
/** 朗讀模式麥克風狀態；error 代表裝置或網路問題，denied 代表權限被拒 */
export type MicStatus = 'idle' | 'listening' | 'denied' | 'unsupported' | 'error';
export type PlayerStatus = 'idle' | 'loading' | 'ready' | 'error';
/** 朗讀模式每次換句時的定位狀態，settled 之前不判斷 endTime */
export type VoiceSeekLock = { index: number; target: number; requestedAt: number; attempts: number };

export type NoteBurst = { id: number; line: number; word: number; char: string };

export type FallingNote = {
  id: string;
  lineIndex: number;
  wordIndex: number;
  lane: number;
  hitTime: number;
  jp: string;
  kana: string;
};

export type NoteResult = 'hit' | 'miss' | 'skip';
export type HitGrade = { id: number; label: 'PERFECT!' | 'GREAT!' | 'MISS'; tone: 'perfect' | 'great' | 'miss' };

export type KaraokeResult = { accuracy: number; title: string; coins: number; songId: string };
