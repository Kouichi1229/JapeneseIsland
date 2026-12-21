/**
 * 3D 染坊尚未就緒時的佔位畫面，沿用原本的內嵌樣式。
 */

export function StagePlaceholder({ label }: { label: string }) {
  return <div style={{
    width: "100%",
    aspectRatio: "1 / 1",
    borderRadius: 18,
    display: "grid",
    placeItems: "center",
    background: "radial-gradient(circle at 42% 26%, #fbf7ec 0%, #e2dac6 58%, #c2b79f 100%)",
    color: "#5a4b36",
    fontSize: ".78rem",
    fontWeight: 800,
  }}>{label}</div>;
}
