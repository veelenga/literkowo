import type { Profile } from '../profiles/Profile';
import type { Overlay } from '../ui/overlay';
import type { HomeOpening } from '../ui/home/HomeScreen';
import type { ShopTab } from '../ui/ShopPanel';
import type { GameRun } from './GameRun';

export interface FlowHost {
  showMap(profile: Profile): void;
  showHome(opening?: HomeOpening): void;
  startRun(profile: Profile, run: GameRun): void;
  openOverlay(overlay: Overlay): void;
  dismissThen(next: () => void): () => void;
  save(profile: Profile): Profile;
}

export type Leave = (profile: Profile) => void;

export function visitShop(host: Pick<FlowHost, 'showHome'>, onClose: Leave, tab?: ShopTab): void {
  host.showHome({ panel: 'shop', tab, onClose });
}
