/**
 * 3D 和菓子台尚未就緒時的佔位畫面，沿用原本的內嵌樣式。
 */

export function StagePlaceholder({ label }: { label: string }) {
  return <div style={{
    width: "100%",
    aspectRatio: "1 / 1",
    borderRadius: 18,
    display: "grid",
    placeItems: "center",
    background: "radial-gradient(circle at 42% 28%, #fffaf0 0%, #f4e6cf 56%, #d8c09c 100%)",
    color: "#5a4b36",
    fontSize: ".78rem",
    fontWeight: 800,
  }}>{label}</div>;
}
