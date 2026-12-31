import type { ThemeId } from '../../course/catalog';
import { CRYSTAL_BEETLE } from './crystalBeetle';
import type { BossDesign } from './design';
import { ICE_GOLEM } from './iceGolem';
import { KRAKEN } from './kraken';
import { MEADOW_GOLEM } from './meadowGolem';
import { TREE_GIANT } from './treeGiant';

const BOSS_DESIGNS: Record<ThemeId, BossDesign> = {
  meadow: MEADOW_GOLEM,
  forest: TREE_GIANT,
  mountains: ICE_GOLEM,
  cave: CRYSTAL_BEETLE,
  island: KRAKEN,
};

export function bossDesign(theme: ThemeId): BossDesign {
  return BOSS_DESIGNS[theme];
}
