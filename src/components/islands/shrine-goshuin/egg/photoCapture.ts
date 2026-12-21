/** 觸發瀏覽器下載 PNG；手機與電腦共用同一段邏輯。 */
export function downloadPhoto(dataUrl: string) {
  if (typeof document === "undefined") return;
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = "itsukushima-goshuin-photo.png";
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
