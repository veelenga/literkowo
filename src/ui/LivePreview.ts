import { hatSpec, petSpec } from '../course/shop';
import { hasCoarsePointer } from '../game/deviceProbe';
import type { Equipped } from '../profiles/Profile';
import { prefersReducedMotion } from './motionPreference';
import type { Outfit } from './portraits/outfitStage';
import type { OutfitView } from './portraits/OutfitView';

export const LIVE_CLASS = 'is-live';
const PREVIEW_UNAVAILABLE = 'Live character preview is unavailable, keeping the portrait';
const NOTHING_EQUIPPED: Equipped = {};

export function outfitOf(character: string, equipped = NOTHING_EQUIPPED): Outfit {
  return { character, pet: petSpec(equipped.pet), hat: hatSpec(equipped.hat) };
}

export function loadOutfitView(): Promise<OutfitView | undefined> {
  const animate = !prefersReducedMotion() && !hasCoarsePointer();
  return import('./portraits/OutfitView')
    .then(({ OutfitView }) => new OutfitView({ animate }))
    .catch((error: unknown) => {
      console.warn(PREVIEW_UNAVAILABLE, error);
      return undefined;
    });
}
