const DEGREES_PER_RADIAN = 180 / Math.PI;
const HALF = 2;

export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface Slot extends Size {
  readonly x: number;
  readonly y: number;
}

export interface SlotFraming {
  readonly fov: number;
  readonly offsetX: number;
  readonly offsetY: number;
}

export function frameInSlot(view: Size, slot: Slot, subject: Size, distance: number): SlotFraming {
  const pixelsPerUnit = Math.min(slot.width / subject.width, slot.height / subject.height);
  const visibleHeight = view.height / pixelsPerUnit;
  return {
    fov: HALF * Math.atan(visibleHeight / HALF / distance) * DEGREES_PER_RADIAN,
    offsetX: view.width / HALF - (slot.x + slot.width / HALF),
    offsetY: view.height / HALF - (slot.y + slot.height / HALF),
  };
}
