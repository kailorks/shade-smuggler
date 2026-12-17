// Puts a whole square together from its pieces.
import * as THREE from './three.js';
import { seeded } from './soft-cornered-shapes.js';
import { layPaving } from './paving-laid-by-hand.js';
import { closeInTheSquare } from './facades-round-the-square.js';
import { gate, threshold } from './gates-in-and-out.js';
import { barrel, crate, stall } from './stalls-crates-and-barrels.js';
import { column, house, wall } from './columns-walls-and-houses.js';
import { hedge, pot, tree } from './trees-hedges-and-pots.js';
import { fountain, vat, water } from './pools-fountains-and-vats.js';
import { gnomon, statue } from './statues-and-the-gnomon.js';
import { laundry, sail } from './sailcloth-and-laundry.js';

const MAKERS = { barrel, crate, stall, column, house, wall, hedge, pot, tree, fountain, vat, water, gnomon, statue, laundry, sail };

export function buildSquare(place, day, safe) {
  const town = new THREE.Group(), d = place.district;
  town.add(layPaving(place, day.pieces, safe), closeInTheSquare(place));
  day.pieces.forEach((p, i) => {
    const thing = MAKERS[p.kind](p, { district: d, cloth: d.cloth, roof: d.roof, accent: d.accent, rng: seeded(place.id * 1009 + i * 37) });
    thing.position.set(p.x, 0, p.z);
    town.add(thing);
  });
  const wayIn = gate(day.entry, '#6d6a86'), wayOut = gate(day.exit, '#1f9a5f');
  const mat = threshold(day.exit);
  town.add(wayIn, wayOut, mat);
  return { town, wayIn, wayOut, mat };
}

export function clearAway(node) {
  node.traverse((m) => {
    if (!m.isMesh) return;
    m.geometry.dispose();
    if (m.material.map) m.material.map.dispose();
  });
  node.removeFromParent();
}
