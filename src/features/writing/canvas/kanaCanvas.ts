/**
 * 假名字帖描紅畫布的純繪圖函式（不依賴 React，只操作 2D context）。
 *
 * 練習元件負責事件與狀態，這裡只負責把格線、筆畫與印章畫到畫布上。
 */

export interface StrokePoint {
  x: number;
  y: number;
  width: number;
}

export interface Stroke {
  points: StrokePoint[];
}

const INK = 'rgba(38, 34, 30, 0.92)';

export function drawGrid(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
  context.save();
  context.lineWidth = 1;
  context.strokeStyle = 'rgba(176, 132, 120, 0.5)';
  context.strokeRect(x, y, size, size);
  context.setLineDash([7, 7]);
  context.strokeStyle = 'rgba(176, 132, 120, 0.34)';
  context.beginPath();
  context.moveTo(x + size / 2, y);
  context.lineTo(x + size / 2, y + size);
  context.moveTo(x, y + size / 2);
  context.lineTo(x + size, y + size / 2);
  context.moveTo(x, y);
  context.lineTo(x + size, y + size);
  context.moveTo(x + size, y);
  context.lineTo(x, y + size);
  context.stroke();
  context.restore();
}

export function drawStrokeSegment(context: CanvasRenderingContext2D, from: StrokePoint, to: StrokePoint) {
  context.strokeStyle = INK;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = Math.max(0.7, (from.width + to.width) / 2);
  context.beginPath();
  context.moveTo(from.x, from.y);
  context.lineTo(to.x, to.y);
  context.stroke();
}

export function drawStrokes(context: CanvasRenderingContext2D, strokes: Stroke[]) {
  for (const stroke of strokes) {
    const points = stroke.points;
    if (points.length === 1) {
      context.fillStyle = INK;
      context.beginPath();
      context.arc(points[0].x, points[0].y, Math.max(0.9, points[0].width / 2), 0, Math.PI * 2);
      context.fill();
      continue;
    }
    for (let index = 1; index < points.length; index += 1) {
      drawStrokeSegment(context, points[index - 1], points[index]);
    }
  }
}

/** 畫布右下角的紅色「練字達成」和風印章。 */
export function drawSeal(context: CanvasRenderingContext2D, width: number, height: number) {
  const size = Math.min(width, height) * 0.2;
  context.save();
  context.translate(width - size * 0.86, height - size * 0.86);
  context.rotate(-0.12);
  context.globalAlpha = 0.9;
  context.strokeStyle = '#b83b2f';
  context.lineWidth = Math.max(2, size * 0.06);
  context.strokeRect(-size / 2, -size / 2, size, size);
  context.strokeRect(-size / 2 + size * 0.09, -size / 2 + size * 0.09, size * 0.82, size * 0.82);
  context.fillStyle = '#b83b2f';
  context.font = `700 ${Math.round(size * 0.27)}px "Klee One", "Noto Sans JP", "Noto Sans TC", "Noto Sans CJK TC", sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('練字', 0, -size * 0.17);
  context.fillText('達成', 0, size * 0.19);
  context.restore();
}
