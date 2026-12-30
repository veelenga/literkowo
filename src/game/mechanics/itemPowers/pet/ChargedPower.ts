import type { Phase } from '../../../RunPlan';
import type { Mechanic } from '../../Mechanic';
import { Charges } from '../Charges';

export abstract class ChargedPower implements Partial<Mechanic> {
  protected readonly charges: Charges;

  constructor(charges: number) {
    this.charges = new Charges(charges);
  }

  onPhaseChange(phase: Phase): void {
    this.charges.refillFor(phase);
  }
}
