// The dozer is wide awake in the sun and asleep in the shade. A loud noise still wakes him for a look round.
import { inShade } from '../shade/shade-hides-you.js';

export const nodsOff = (w, shade) => w.rule.dozes && w.mood === 'beat' && inShade(shade, w.x, w.z);
