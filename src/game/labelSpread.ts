export interface LabelBox {
  readonly x: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

const LABEL_GAP = 6;

export function liftLabels(boxes: readonly LabelBox[], top: number): number[] {
  const lifts = boxes.map(() => 0);
  const settled: LabelBox[] = [];
  const lowestFirst = [...boxes.keys()].sort((a, b) => boxes[b].bottom - boxes[a].bottom);
  for (const index of lowestFirst) {
    const box = boxes[index];
    if (box.width === 0) continue;
    const bottom = Math.max(top, clearBottom(box, settled));
    lifts[index] = box.bottom - bottom;
    settled.push({ ...box, bottom });
  }
  return lifts;
}

function clearBottom(box: LabelBox, settled: readonly LabelBox[]): number {
  const blocker = settled.find((other) => overlaps(box, other));
  if (!blocker) return box.bottom;
  return clearBottom({ ...box, bottom: blocker.bottom - blocker.height - LABEL_GAP }, settled);
}

function overlaps(a: LabelBox, b: LabelBox): boolean {
  return (
    Math.abs(a.x - b.x) < (a.width + b.width) / 2 + LABEL_GAP &&
    a.bottom > b.bottom - b.height - LABEL_GAP &&
    b.bottom > a.bottom - a.height - LABEL_GAP
  );
}
