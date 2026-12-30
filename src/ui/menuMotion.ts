import { hasCoarsePointer } from '../game/deviceProbe';
import { currentQuality } from '../game/quality';
import { prefersReducedMotion } from './dom';

const STATIC_QUALITY = 'low';

export function hasAmbientMotion(): boolean {
  if (prefersReducedMotion() || hasCoarsePointer()) return false;
  return currentQuality().level !== STATIC_QUALITY;
}
