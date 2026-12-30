import { SECONDS_PER_MINUTE, twoDigits } from '../units';

export function clockText(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(whole / SECONDS_PER_MINUTE);
  const rest = twoDigits(whole % SECONDS_PER_MINUTE);
  return `${minutes}:${rest}`;
}
