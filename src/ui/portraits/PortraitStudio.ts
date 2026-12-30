import type { PortraitRenderer } from '../CharacterPortraits';
import { canvasToDataUrl } from './canvasImage';
import {
  CharacterStage,
  IdleCharacter,
  createStillRenderer,
  releaseRenderer,
} from './characterStage';

const PORTRAIT_SIZE = 512;
const STUDIO_CLOSED_ERROR = 'The portrait studio is closed';

export class PortraitStudio implements PortraitRenderer {
  private readonly renderer = createStillRenderer(PORTRAIT_SIZE, PORTRAIT_SIZE);
  private readonly stage = new CharacterStage();
  private posed: IdleCharacter | undefined;
  private closed = false;

  async render(character: string): Promise<string> {
    const next = await IdleCharacter.load(character);
    if (this.closed) {
      next.dispose();
      throw new Error(STUDIO_CLOSED_ERROR);
    }
    return this.capture(next);
  }

  dispose(): void {
    this.closed = true;
    this.posed?.dispose();
    this.stage.dispose();
    releaseRenderer(this.renderer);
  }

  private capture(next: IdleCharacter): Promise<string> {
    const previous = this.posed;
    this.posed = next;
    this.stage.show(next);
    this.renderer.render(this.stage.scene, this.stage.camera);
    previous?.dispose();
    return canvasToDataUrl(this.renderer.domElement);
  }
}
