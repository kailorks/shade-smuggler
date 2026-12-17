// The dial holds two hours of winding. It fills again only while you wait in the shade, so patience buys time.

export const FULL = 120;
export const REFILL = 11; // minutes of winding won back per second of shade

export function refill(day, dt) {
  if (day.who.shaded) day.charge = Math.min(FULL, day.charge + REFILL * dt);
}
