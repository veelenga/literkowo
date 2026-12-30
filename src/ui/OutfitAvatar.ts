import { HATS, PETS } from '../course/shop';
import { AVATARS, type Equipped } from '../profiles/Profile';
import { characterAvatar } from './CharacterAvatar';
import { PortraitCache, type PortraitRenderer } from './CharacterPortraits';
import { el } from './dom';
import { outfitOf } from './LivePreview';
import { portraitImage, revealWhenRendered } from './portraitImage';
import type { Outfit } from './portraits/outfitStage';
import './outfitAvatar.css';

const DRESSED_CLASS = 'is-dressed';
const STILL_CLASS = 'avatar-outfit';
const KEY_SEPARATOR = '|';
const OUTFIT_COUNT = AVATARS.length * (HATS.length + 1) * (PETS.length + 1);

function loadStudio(): Promise<PortraitRenderer<Outfit>> {
  return import('./portraits/OutfitStudio').then(({ OutfitStudio }) => new OutfitStudio());
}

const stills = new PortraitCache<Outfit>({
  createRenderer: loadStudio,
  keyOf: outfitKey,
  rosterSize: OUTFIT_COUNT,
});

export function outfitKey({ character, hat, pet }: Outfit): string {
  return [character, hat?.id, pet?.id].join(KEY_SEPARATOR);
}

export function outfitAvatar(character: string, equipped: Equipped): HTMLElement {
  const outfit = outfitOf(character, equipped);
  if (!outfit.hat && !outfit.pet) return characterAvatar(character);
  const cached = stills.cached(outfit);
  return cached ? dressedAvatar(cached) : dressWhenRendered(outfit);
}

export function releaseOutfitAvatars(): void {
  stills.release();
}

function dressedAvatar(url: string): HTMLElement {
  return el('span', { class: `avatar ${DRESSED_CLASS}` }, portraitImage(STILL_CLASS, url));
}

function dressWhenRendered(outfit: Outfit): HTMLElement {
  const avatar = characterAvatar(outfit.character);
  const still = portraitImage(STILL_CLASS);
  avatar.append(still);
  revealWhenRendered(stills.portraitFor(outfit), still, () => avatar.classList.add(DRESSED_CLASS));
  return avatar;
}
