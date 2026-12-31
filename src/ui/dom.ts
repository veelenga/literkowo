import { prefersReducedMotion } from './motionPreference';

export type Child = Node | string | null | undefined | false;

const SVG_NS = 'http://www.w3.org/2000/svg';
const COUNT_DURATION_MS = 450;

function present(...items: Child[]): Array<Node | string> {
  return items.filter((item): item is Node | string => Boolean(item));
}

type EventHandlers = {
  [K in keyof HTMLElementEventMap as `on${Capitalize<K>}`]?: (
    event: HTMLElementEventMap[K],
  ) => void;
};

type AttributeProps = {
  class?: string;
  text?: string;
  title?: string;
  type?: string;
  href?: string;
  target?: string;
  rel?: string;
  placeholder?: string;
  style?: string;
  src?: string;
  alt?: string;
  draggable?: 'true' | 'false';
  disabled?: boolean;
  maxlength?: number;
  autocomplete?: string;
  autocapitalize?: string;
  autocorrect?: string;
  inputmode?: string;
  enterkeyhint?: string;
  spellcheck?: 'true' | 'false';
  role?: string;
  [aria: `aria-${string}`]: string | undefined;
  [data: `data-${string}`]: string | undefined;
};

export type ElementProps = AttributeProps & EventHandlers;

type PropValue = ElementProps[keyof ElementProps];

const EVENT_PREFIX = 'on';
const CHIP_CLASS = 'chip';
const ACTIVE_CHIP_CLASS = 'chip is-active';

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: ElementProps = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) applyProp(element, key, value);
  element.append(...present(...children));
  return element;
}

function applyProp(element: HTMLElement, key: string, value: PropValue): void {
  if (value === undefined || value === false) return;
  if (typeof value === 'function') {
    element.addEventListener(key.slice(EVENT_PREFIX.length).toLowerCase(), { handleEvent: value });
  } else if (key === 'class') element.className = String(value);
  else if (key === 'text') element.textContent = String(value);
  else if (key === 'style') element.style.cssText = String(value);
  else element.setAttribute(key, value === true ? '' : String(value));
}

export function toggleChip(label: string, active: boolean, onClick: () => void): HTMLButtonElement {
  return el('button', {
    class: active ? ACTIVE_CHIP_CLASS : CHIP_CLASS,
    text: label,
    'aria-pressed': String(active),
    onClick,
  });
}

export function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attributes: Record<string, string | number> = {},
  ...children: SVGElement[]
): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  element.append(...children);
  return element;
}

export function trustedSvg(
  attributes: Record<string, string | number>,
  staticMarkup: string,
): SVGSVGElement {
  const element = svg('svg', attributes);
  element.innerHTML = staticMarkup;
  return element;
}

export function releaseFocus(event: Event): void {
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.blur();
}

export function restartAnimation(element: Element, className: string): void {
  element.classList.remove(className);
  element.getBoundingClientRect();
  element.classList.add(className);
}

function easeOutCubic(progress: number): number {
  return 1 - Math.pow(1 - progress, 3);
}

export class Counter {
  private shown = 0;
  private target = 0;
  private frame = 0;

  constructor(
    readonly element: HTMLElement,
    private readonly format: (value: number) => string = (value) => String(Math.round(value)),
    private readonly duration = COUNT_DURATION_MS,
  ) {
    this.render(0);
  }

  set(value: number): void {
    if (value === this.target) return;
    this.target = value;
    this.stop();
    if (prefersReducedMotion()) return this.render(value);
    this.animate(this.shown, value, performance.now());
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
  }

  private animate(from: number, to: number, startedAt: number): void {
    const step = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / this.duration);
      this.render(from + (to - from) * easeOutCubic(progress));
      if (progress < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  private render(value: number): void {
    this.shown = value;
    this.element.textContent = this.format(value);
  }
}

export function fingerColor(finger: string | undefined): string {
  return `var(--finger-${finger ?? 'thumb'})`;
}
