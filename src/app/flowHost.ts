import type { Profile } from '../profiles/Profile';
import type { Overlay } from '../ui/overlay';
import type { ShopExit, ShopTab } from '../ui/ShopScreen';
import type { GameRun } from './GameRun';

export interface FlowHost {
  showMap(profile: Profile): void;
  showShop(profile: Profile, exit: ShopExit, tab?: ShopTab): void;
  startRun(profile: Profile, run: GameRun): void;
  openOverlay(overlay: Overlay): void;
  dismissThen(next: () => void): () => void;
  save(profile: Profile): Profile;
}

export type Leave = (profile: Profile) => void;

export function visitShopFromMap(
  host: Pick<FlowHost, 'showMap' | 'showShop'>,
  profile: Profile,
  tab?: ShopTab,
): void {
  host.showShop(profile, { onBack: (current) => host.showMap(current) }, tab);
}
