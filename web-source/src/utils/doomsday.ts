/** Build-time opt-in; normal builds remain the stable AtaVision edition. */
export function isDoomsdayEdition(): boolean {
  return import.meta.env.VITE_DOOMSDAY_EDITION === "1";
}
