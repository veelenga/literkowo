import type { PetPower } from '../../../../course/powers';
import type { MechanicContext } from '../../Mechanic';
import { powerCallout } from '../callouts';
import type { Pet } from '../Pet';
import { isActiveThreat, nearestOpenEnemy } from '../targets';
import type { TroubleWatch } from '../TroubleWatch';
import { ChargedPower } from './ChargedPower';

export class ZapNearest extends ChargedPower {
  constructor(
    power: PetPower,
    private readonly pet: Pet,
    private readonly context: MechanicContext,
    private readonly trouble: TroubleWatch,
  ) {
    super(power.strength);
  }

  update(): void {
    if (this.charges.isEmpty || this.pet.isBusy || !this.trouble.isOn) return;
    const enemy = nearestOpenEnemy(this.context.enemies.filter(isActiveThreat));
    if (!enemy || !this.charges.use()) return;
    this.pet.catch({
      enemy,
      callout: powerCallout('zap'),
      onMissed: () => this.charges.refund(),
    });
  }
}
