const WINDOW_MS = 2000;
const TARGET_FRAME_MS = 1000 / 60;
const SLOW_FRAME_MS = 20;
const STEADY_FRAME_MS = 18;
const RECOVERY_MS = 10000;
const SMOOTH_RUN_MS = 30000;
const FULL_PIXEL_RATIO = 1;
export const MIN_PIXEL_RATIO = 0.75;
export const PIXEL_RATIO_STEP = 0.25;

export type RunSpeed = 'slow' | 'smooth' | 'unclear';

export class DynamicResolution {
  private ratio: number;
  private limit: number;
  private readonly min: number;
  private windowMs = 0;
  private windowFrames = 0;
  private steadyMs = 0;
  private hasRaised = false;

  constructor(
    private readonly max: number,
    min = MIN_PIXEL_RATIO,
    private readonly step = PIXEL_RATIO_STEP,
  ) {
    this.ratio = max;
    this.limit = max;
    this.min = Math.min(min, max);
  }

  get pixelRatio(): number {
    return this.ratio;
  }

  get runSpeed(): RunSpeed {
    if (this.ratio < Math.min(FULL_PIXEL_RATIO, this.max)) return 'slow';
    return this.ratio === this.max && this.steadyMs >= SMOOTH_RUN_MS ? 'smooth' : 'unclear';
  }

  record(frameMs: number): boolean {
    this.windowMs += frameMs;
    this.windowFrames += 1;
    if (this.windowMs < WINDOW_MS) return false;
    const span = this.windowMs;
    const average = span / this.windowFrames;
    this.windowMs = 0;
    this.windowFrames = 0;
    return this.judge(average, span);
  }

  private judge(average: number, span: number): boolean {
    if (average > SLOW_FRAME_MS) return this.lower(average);
    this.steadyMs = average < STEADY_FRAME_MS ? this.steadyMs + span : 0;
    if (this.ratio >= this.limit || this.steadyMs < RECOVERY_MS) return false;
    this.hasRaised = true;
    return this.moveTo(this.ratio + this.step);
  }

  private lower(average: number): boolean {
    const affordable = this.ratio * Math.sqrt(TARGET_FRAME_MS / average);
    const next = Math.floor(affordable / this.step) * this.step;
    if (this.hasRaised) this.limit = Math.max(this.min, this.ratio - this.step);
    return this.moveTo(next);
  }

  private moveTo(ratio: number): boolean {
    this.steadyMs = 0;
    const next = Math.min(this.limit, Math.max(this.min, ratio));
    if (next === this.ratio) return false;
    this.ratio = next;
    return true;
  }
}
