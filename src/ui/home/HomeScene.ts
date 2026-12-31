import * as THREE from 'three';
import type { ThemeId } from '../../course/catalog';
import { CHARACTER_HEIGHT } from '../../game/characterModel';
import { disposeObject } from '../../game/disposal';
import { currentQuality } from '../../game/quality';
import { renderHost } from '../../game/RenderHost';
import { themeFor } from '../../game/themes';
import { World } from '../../game/World';
import { IdleCharacter } from '../portraits/characterStage';
import type { Outfit } from '../portraits/outfitStage';
import { HomeHero } from './HomeHero';
import { frameInSlot, type Slot } from './homeFraming';
import { loadBlockFont, NameBlocks } from './NameBlocks';

export interface HomeLook {
  readonly theme: ThemeId;
  readonly outfit: Outfit;
  readonly name: string;
}

const HERO_ROOM = CHARACTER_HEIGHT * 1.6;
const MIN_WIDTH = 4.4;
const SIDE_ROOM = 0.7;
const HALF = 2;
const CAMERA = { distance: 9.5, azimuth: 0.04, rise: 0.9, near: 3.5, far: 120 };
const SWAY = { speed: 0.3, angle: 0.06 };
const LIGHT = { color: 0xfff0d8, intensity: 48, distance: 14, position: [2.4, 4.2, 6] } as const;
const ZOOM_SHARPNESS = 6;
const MAX_FRAME_DELTA = 0.05;
const HERO_LOAD_ERROR = 'Could not load the hero of the home screen';

export class HomeScene {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(undefined, 1, CAMERA.near, CAMERA.far);
  private readonly hero = new HomeHero();
  private readonly blocks = new NameBlocks();
  private readonly timer = new THREE.Timer();
  private readonly subject = { width: MIN_WIDTH, height: HERO_ROOM };
  private world: World | undefined;
  private theme: ThemeId | undefined;
  private look: HomeLook | undefined;
  private slot: Slot | undefined;
  private frame = 0;
  private disposed = false;

  constructor(
    container: HTMLElement,
    private readonly animated: boolean,
  ) {
    const light = new THREE.PointLight(LIGHT.color, LIGHT.intensity, LIGHT.distance);
    light.position.set(...LIGHT.position);
    this.scene.add(light, this.hero.object, this.blocks.object);
    renderHost.attach(container, this.scene, this.camera, currentQuality(), () => this.aim());
  }

  show(look: HomeLook): void {
    const previous = this.look;
    this.look = look;
    this.enter(look.theme);
    if (!previous || !isSameOutfit(previous.outfit, look.outfit)) void this.greet(look.outfit);
    void this.spell(look.name);
    this.play();
  }

  frameSlot(slot: Slot): void {
    this.slot = slot;
    this.aim();
    this.play();
  }

  hop(): void {
    if (this.animated) this.hero.hop();
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.world?.dispose();
    this.hero.dispose();
    this.blocks.dispose();
    disposeObject(this.scene);
    renderHost.detach();
  }

  private enter(theme: ThemeId): void {
    if (this.theme === theme) return;
    this.theme = theme;
    this.world?.dispose();
    this.world = new World(this.scene, themeFor(theme), currentQuality());
  }

  private async greet(outfit: Outfit): Promise<void> {
    this.hero.leave();
    const character = await IdleCharacter.load(outfit.character).catch((error: unknown) => {
      console.error(HERO_LOAD_ERROR, error);
    });
    if (!character) return;
    if (this.disposed || !this.look || !isSameOutfit(this.look.outfit, outfit)) {
      return character.dispose();
    }
    this.hero.become(character, outfit);
    this.play();
  }

  private async spell(name: string): Promise<void> {
    await loadBlockFont(name);
    if (this.disposed || this.look?.name !== name) return;
    this.blocks.spell(name);
    this.play();
  }

  private play(): void {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame((time) => (this.animated ? this.tick(time) : this.still()));
  }

  private tick(time: number): void {
    this.timer.update(time);
    const delta = Math.min(this.timer.getDelta(), MAX_FRAME_DELTA);
    const elapsed = this.timer.getElapsed();
    renderHost.recordFrame(this.timer.getDelta());
    this.blocks.update(delta);
    this.hero.update(delta, elapsed, this.blocks.surface);
    this.world?.update(delta, elapsed);
    this.follow(1 - Math.exp(-ZOOM_SHARPNESS * delta));
    this.orbit(Math.sin(elapsed * SWAY.speed) * SWAY.angle);
    renderHost.render();
    this.play();
  }

  private still(): void {
    this.blocks.settle();
    this.hero.land(this.blocks.surface);
    this.follow(1);
    this.orbit(0);
    renderHost.render();
  }

  private follow(share: number): void {
    const { width, height } = this.blocks.size;
    const wide = Math.max(MIN_WIDTH, width + SIDE_ROOM);
    this.subject.width += (wide - this.subject.width) * share;
    this.subject.height += (height + HERO_ROOM - this.subject.height) * share;
    this.aim();
  }

  private aim(): void {
    if (!this.slot) return;
    const { viewport } = renderHost;
    const { width, height } = viewport;
    const framing = frameInSlot(viewport, this.slot, this.subject, CAMERA.distance);
    this.camera.fov = framing.fov;
    this.camera.setViewOffset(width, height, framing.offsetX, framing.offsetY, width, height);
  }

  private orbit(sway: number): void {
    const focus = this.subject.height / HALF;
    const angle = CAMERA.azimuth + sway;
    this.camera.position.set(
      Math.sin(angle) * CAMERA.distance,
      focus + CAMERA.rise,
      Math.cos(angle) * CAMERA.distance,
    );
    this.camera.lookAt(0, focus, 0);
  }
}

function isSameOutfit(first: Outfit, second: Outfit): boolean {
  return (
    first.character === second.character && first.hat === second.hat && first.pet === second.pet
  );
}
