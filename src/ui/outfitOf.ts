import { hatSpec, petSpec } from '../course/shop';
import type { Equipped } from '../profiles/Profile';
import type { Outfit } from './portraits/outfitStage';

const NOTHING_EQUIPPED: Equipped = {};

export function outfitOf(character: string, equipped = NOTHING_EQUIPPED): Outfit {
  return { character, pet: petSpec(equipped.pet), hat: hatSpec(equipped.hat) };
}
