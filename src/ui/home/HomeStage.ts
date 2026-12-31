import { currentQuality } from '../../game/quality';
import { el } from '../dom';
import { prefersReducedMotion } from '../motionPreference';
import type { HomeLook, HomeScene } from './HomeScene';

const LIVE_CLASS = 'is-live';
const FADE_MS = 220;
const STILL_QUALITY = 'low';
const SCENE_UNAVAILABLE = 'The home scene is unavailable, keeping the plain background';

export class HomeStage {
  readonly element = el('div', { class: 'home-stage', 'aria-hidden': 'true' });
  readonly slot = el('div', {
    class: 'home-slot',
    'aria-hidden': 'true',
    onClick: () => void this.scene.then((scene) => scene?.hop()),
  });
  private readonly scene = this.load();
  private readonly resizer = new ResizeObserver(() => this.frame());
  private theme: HomeLook['theme'] | undefined;
  private request = 0;
  private disposed = false;

  constructor() {
    this.resizer.observe(this.slot);
    this.resizer.observe(this.element);
  }

  async show(look: HomeLook): Promise<void> {
    const request = ++this.request;
    const scene = await this.scene;
    if (!scene || request !== this.request) return;
    if (this.theme && this.theme !== look.theme) {
      this.element.classList.remove(LIVE_CLASS);
      await new Promise((resolve) => setTimeout(resolve, FADE_MS));
      if (request !== this.request) return;
    }
    this.theme = look.theme;
    scene.show(look);
    this.frame();
    this.element.classList.add(LIVE_CLASS);
  }

  dispose(): void {
    this.disposed = true;
    this.request += 1;
    this.resizer.disconnect();
    void this.scene.then((scene) => scene?.dispose());
  }

  private load(): Promise<HomeScene | undefined> {
    const animated = !prefersReducedMotion() && currentQuality().level !== STILL_QUALITY;
    return import('./HomeScene')
      .then(({ HomeScene }) => (this.disposed ? undefined : new HomeScene(this.element, animated)))
      .catch((error: unknown) => {
        console.warn(SCENE_UNAVAILABLE, error);
        return undefined;
      });
  }

  private frame(): void {
    const stage = this.element.getBoundingClientRect();
    const { x, y, width, height } = this.slot.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    const slot = { x: x - stage.x, y: y - stage.y, width, height };
    void this.scene.then((scene) => scene?.frameSlot(slot));
  }
}
