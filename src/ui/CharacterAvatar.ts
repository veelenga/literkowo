import { avatarImage } from '../profiles/Profile';
import { cachedPortrait, portraitFor } from './CharacterPortraits';
import { el } from './dom';
import { portraitImage, revealWhenRendered } from './portraitImage';

const AVATAR_CLASS = 'avatar';
const READY_CLASS = 'is-ready';

export function characterAvatar(character: string, className?: string): HTMLElement {
  const cached = cachedPortrait(character);
  const portrait = portraitImage('avatar-portrait', cached);
  const classes = [AVATAR_CLASS, className, cached && READY_CLASS].filter(Boolean).join(' ');
  const avatar = el(
    'span',
    { class: classes },
    cached ? null : portraitImage('avatar-placeholder', avatarImage(character)),
    portrait,
  );
  if (!cached) {
    revealWhenRendered(portraitFor(character), portrait, () => avatar.classList.add(READY_CLASS));
  }
  return avatar;
}
