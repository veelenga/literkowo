export const PERCENT = 100;
export const SECONDS_PER_MINUTE = 60;
export const MS_PER_SECOND = 1000;

const TWO_DIGITS = 2;

export function twoDigits(value: number): string {
  return String(value).padStart(TWO_DIGITS, '0');
}
