export interface LabelBox {
  readonly x: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

const LABEL_GAP = 6;

export function liftLabels(boxes: readonly LabelBox[], minBottom: number): number[] {
  const lifts = boxes.map(() => 0);
  const settled: LabelBox[] = [];
  for (const index of lowestFirst(boxes)) {
    const box = boxes[index];
    if (box.width === 0) continue;
    const bottom = freeBottom(box, settled, minBottom);
    lifts[index] = box.bottom - bottom;
    settled.push({ ...box, bottom });
  }
  return lifts;
}

function lowestFirst(boxes: readonly LabelBox[]): number[] {
  return boxes
    .map((_, index) => index)
    .sort((first, second) => boxes[second].bottom - boxes[first].bottom || first - second);
}

function freeBottom(box: LabelBox, settled: readonly LabelBox[], minBottom: number): number {
  const neighbours = settled
    .filter((other) => Math.abs(other.x - box.x) < (other.width + box.width) / 2 + LABEL_GAP)
    .sort((first, second) => second.bottom - first.bottom);
  let { bottom } = box;
  for (const other of neighbours) {
    const top = other.bottom - other.height - LABEL_GAP;
    const isClear = bottom <= top || bottom - box.height >= other.bottom + LABEL_GAP;
    if (!isClear) bottom = top;
  }
  return Math.min(box.bottom, Math.max(minBottom, bottom));
}
