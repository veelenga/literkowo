import * as THREE from 'three';
import { createContactShadow } from '../../game/characterModel';
import { buildPet } from '../../game/cosmetics/pets';
import { disposeObject } from '../../game/disposal';
import { PetFollower } from '../../game/mechanics/itemPowers/PetFollower';
import { IdleCharacter } from '../portraits/characterStage';
import { wearHat, type Outfit } from '../portraits/outfitStage';

const SCALE = 1.25;
const TURN = 0.22;
const GRAVITY = 26;
const DROP_HEIGHT = 1.8;
const HOP_SPEED = 7;
const BOUNCE = 0.3;
const MIN_BOUNCE_SPEED = 1.5;

export class HomeHero {
  readonly object = new THREE.Group();
  private readonly body = new THREE.Group();
  private character: IdleCharacter | undefined;
  private pet: PetFollower | undefined;
  private speed = 0;
  private floor = 0;

  constructor() {
    this.body.scale.setScalar(SCALE);
    this.body.rotation.y = TURN;
    this.body.add(createContactShadow());
    this.body.visible = false;
    this.object.add(this.body);
  }

  become(character: IdleCharacter, { hat, pet }: Outfit): void {
    this.leave();
    if (hat) wearHat(character, hat);
    this.character = character;
    this.body.add(character.model);
    this.body.visible = true;
    this.body.position.y = this.floor + DROP_HEIGHT;
    this.speed = 0;
    if (!pet) return;
    this.pet = new PetFollower(buildPet(pet), this.body);
    this.object.add(this.pet.object);
  }

  leave(): void {
    this.character?.dispose();
    this.character = undefined;
    if (this.pet) disposeObject(this.pet.object);
    this.pet = undefined;
    this.body.visible = false;
  }

  hop(): void {
    if (this.speed === 0) this.speed = HOP_SPEED;
  }

  update(delta: number, elapsed: number, floor: number): void {
    this.floor = floor;
    this.fall(delta);
    this.character?.advance(delta);
    this.pet?.update(delta, elapsed);
  }

  land(floor: number): void {
    this.floor = floor;
    this.body.position.y = floor;
    this.speed = 0;
    this.pet?.update(1, 0);
  }

  dispose(): void {
    this.leave();
    disposeObject(this.object);
  }

  private fall(delta: number): void {
    const { position } = this.body;
    this.speed -= GRAVITY * delta;
    position.y += this.speed * delta;
    if (position.y > this.floor) return;
    position.y = this.floor;
    this.speed = this.speed < -MIN_BOUNCE_SPEED ? -this.speed * BOUNCE : 0;
  }
}
