/**
 * 全站和風圖示名稱的型別契約（純型別，供 `data/` 等純資料層引用）。
 *
 * 圖示本體與實作在 `src/components/ui/GameIcons.tsx`；該檔目前仍自行宣告同一組
 * 名稱（檔案過大，拆檔另案處理），`architectureLayering` 守門測試會比對兩邊
 * 的成員是否完全一致，避免日後新增圖示時漏改。
 */
export type GameIconName =
  | 'flame' | 'coin' | 'torii' | 'bottle' | 'shirt' | 'bolt' | 'book' | 'bulb'
  | 'question' | 'camera' | 'sun' | 'sunset' | 'moon' | 'compass' | 'list' | 'bell'
  | 'check' | 'checkbox' | 'hiker' | 'shop' | 'shrine' | 'flower' | 'sprout' | 'leaf'
  | 'maple' | 'snow' | 'island' | 'castle' | 'bag' | 'chart' | 'gear' | 'close'
  | 'arrowRight' | 'arrowLeft' | 'arrowUp' | 'arrowDown' | 'chevronDown' | 'chevronLeft' | 'chevronRight'
  | 'music' | 'sound' | 'mute' | 'mic' | 'sparkle' | 'gift' | 'lock' | 'pin'
  | 'walk' | 'paw' | 'scissors' | 'face' | 'hat' | 'food' | 'scroll' | 'chest'
  | 'flag' | 'key' | 'star' | 'heart' | 'coffee' | 'mail' | 'phone' | 'rotate'
  | 'firework' | 'dango' | 'map' | 'eye' | 'crown' | 'sword' | 'clock' | 'save'
  | 'download' | 'upload' | 'warning' | 'copy' | 'folder' | 'globe' | 'pencil'
  | 'target' | 'gamepad' | 'footprints' | 'lantern' | 'ticket' | 'palette' | 'dice'
  | 'yukata' | 'cameraFlash' | 'bookmark' | 'graduation' | 'medal' | 'drop' | 'video' | 'play';
