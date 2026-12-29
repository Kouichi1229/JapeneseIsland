/** 句型卡共用的小型顯示片段：日文引號分段與蓋章圖示。 */
export function renderJapaneseSegments(text: string) {
  return text.split(/(「[^」]*」)/g).map((part, index) => part.startsWith('「')
    ? <span key={index} lang="ja" className="font-jp">{part}</span>
    : part);
}

export function StampIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M9 3.5h6l-1 5.2h2.4a2.1 2.1 0 0 1 2.1 2.1v1.4H5.5v-1.4a2.1 2.1 0 0 1 2.1-2.1H10z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M5 14.6h14v2.2a1.7 1.7 0 0 1-1.7 1.7H6.7A1.7 1.7 0 0 1 5 16.8z" fill="currentColor" />
  </svg>;
}
