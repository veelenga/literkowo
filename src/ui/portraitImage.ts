import { el } from './dom';

export function portraitImage(className: string, src?: string): HTMLImageElement {
  return el('img', { class: className, src, alt: '', draggable: 'false' });
}

export function revealWhenRendered(
  portrait: Promise<string>,
  image: HTMLImageElement,
  onReady: () => void,
): void {
  portrait
    .then(async (url) => {
      image.src = url;
      await image.decode();
      onReady();
    })
    .catch(() => undefined);
}
