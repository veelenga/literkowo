import { HATS, itemKey, PETS, type ShopItem } from '../course/shop';
import { characterAvatar } from './CharacterAvatar';
import { PortraitCache, type PortraitRenderer } from './CharacterPortraits';
import { el } from './dom';
import { portraitImage, revealWhenRendered } from './portraitImage';

const READY_CLASS = 'is-ready';

function loadStudio(): Promise<PortraitRenderer> {
  return import('./portraits/ItemStudio').then(({ ItemStudio }) => new ItemStudio());
}

const previews = new PortraitCache({
  createRenderer: loadStudio,
  keyOf: (key) => key,
  rosterSize: PETS.length + HATS.length,
});

export function itemPreview(item: ShopItem): HTMLElement {
  if (item.kind === 'skin') return characterAvatar(item.id);
  const key = itemKey(item);
  const cached = previews.cached(key);
  const image = portraitImage('avatar-portrait', cached);
  const preview = el('span', { class: cached ? `avatar ${READY_CLASS}` : 'avatar' }, image);
  if (!cached) {
    revealWhenRendered(previews.portraitFor(key), image, () => preview.classList.add(READY_CLASS));
  }
  return preview;
}

export function releaseItemPreviews(): void {
  previews.release();
}
