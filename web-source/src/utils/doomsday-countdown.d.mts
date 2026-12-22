export const DOOMSDAY_2027_TARGET: number;

export type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function getCountdownParts(milliseconds: number): CountdownParts;
