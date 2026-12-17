// The assessor never walks without a parasol over him, so a round of shade goes along beside him. Keep in it.
import { shadeOf } from '../shade/every-solid-throws-shade.js';

export const carriedParasol = (w) => ({ shape: 'drum', x: w.x, z: w.z, r: 1.3, y0: 1.75, y1: 1.85, high: true });

export function carriedShade(watch, lean) {
  return watch.filter((w) => w.rule.shades).map((w) => shadeOf(carriedParasol(w), lean));
}
