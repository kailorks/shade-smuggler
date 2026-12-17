// The Duke's watch in the round. You can tell the kinds apart by hat, coat and what they carry.
import * as THREE from './three.js';
import { group, mesh, paint, shade, softBox, turned } from './soft-cornered-shapes.js';
import { belt, boots, brimHat, coat, head, moustache, skinOf } from './figure-parts.js';
import { inkLine } from './ink-line-round-figures.js';
import { openCanopy } from './parasols.js';
import { hound } from './the-old-hound.js';

const BRASS = '#e8b530', INK = '#33203f';

function uniform(rule, i) {
  const body = new THREE.Group(), feet = boots('#3b2b3f');
  body.add(coat(rule.coat), belt('#fff4dc', BRASS), head(skinOf(i)));
  for (const z of [-0.26, 0.26]) body.add(mesh(new THREE.SphereGeometry(0.085, 12, 8), paint(BRASS, { metal: 0.3, rough: 0.4 }), 0, 0.78, z));
  const g = group(feet, body);
  g.userData = { feet: feet.userData.feet, body };
  return g;
}

function staff(body, high = 1.5) {
  const pole = group(mesh(new THREE.CylinderGeometry(0.025, 0.025, high, 8), paint('#7a4a2a'), 0, high / 2, 0), mesh(new THREE.ConeGeometry(0.07, 0.2, 8), paint('#f0ead8', { metal: 0.4, rough: 0.3 }), 0, high + 0.08, 0));
  pole.position.set(0.14, 0.05, 0.33);
  body.add(pole);
}

const DRESS = {
  warden(b) {
    b.add(brimHat(BRASS, '#a8242c'), moustache('#4a2f22'));
    staff(b);
  },
  lookout(b) {
    b.add(mesh(turned([[0, 0], [0.22, 0], [0.22, 0.3], [0.25, 0.34], [0, 0.36]]), paint('#24467f'), 0, 1.16, 0));
    const glass = mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.46, 12).rotateZ(-Math.PI / 2), paint(BRASS, { metal: 0.4, rough: 0.35 }), 0.4, 1.06, 0.07);
    b.add(glass);
  },
  dozer(b) {
    b.add(brimHat('#f4e3b8', '#7a5bb5', 0.5), moustache('#efe8da'));
  },
  lamplighter(b) {
    b.add(mesh(new THREE.ConeGeometry(0.27, 0.5, 16), paint('#7a3f1a'), 0, 1.42, 0), moustache('#d8732c'));
    const lamp = group(mesh(new THREE.SphereGeometry(0.13, 14, 10), paint('#fff2a8', { glow: 1.6 })), mesh(new THREE.ConeGeometry(0.15, 0.12, 8), paint('#4a3540'), 0, 0.16, 0));
    lamp.position.set(0.42, 0.72, 0.16);
    lamp.traverse((m) => (m.castShadow = false));
    b.add(lamp);
  },
  assessor(b) {
    b.add(mesh(turned([[0, 0], [0.3, 0], [0.3, 0.03], [0.19, 0.05], [0.18, 0.38], [0, 0.4]]), paint('#15483f'), 0, 1.18, 0));
    const shadeOver = openCanopy(1.3, 3, 1.76);
    shadeOver.traverse((m) => (m.userData.bare = true));
    b.add(shadeOver, mesh(softBox(0.05, 0.34, 0.26, 0.02), paint('#fff6e0'), 0.34, 0.62, -0.12));
  },
};

/** The box a lookout stands on, or the chair a dozer dozes in. */
function perch(kind) {
  if (kind === 'lookout') return group(mesh(softBox(0.9, 0.34, 0.9, 0.05), paint('#b9793f'), 0, 0.17, 0), mesh(softBox(0.96, 0.08, 0.96, 0.03), paint('#2c62b8'), 0, 0.36, 0));
  const g = group(mesh(softBox(0.62, 0.1, 0.62, 0.03), paint('#9a5a30'), 0, 0.2, 0), mesh(softBox(0.09, 0.78, 0.62, 0.03), paint('#9a5a30'), -0.3, 0.55, 0));
  for (const x of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) g.add(mesh(softBox(0.07, 0.2, 0.07, 0.02), paint('#6d3f20'), x, 0.1, z));
  return g;
}

function mirrorStand() {
  const disc = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.07, 32).rotateZ(Math.PI / 2), paint('#fffbe0', { glow: 0.9, rough: 0.1 }), 0.05, 1.15, 0);
  const tilt = group(disc, mesh(new THREE.TorusGeometry(0.48, 0.06, 10, 32).rotateY(Math.PI / 2), paint(BRASS, { metal: 0.4, rough: 0.35 }), 0.02, 1.15, 0));
  const g = group(mesh(turned([[0, 0], [0.34, 0], [0.3, 0.1], [0.07, 0.2], [0.06, 0.75], [0, 0.76]]), paint('#8a5228')), tilt);
  g.userData = { disc };
  return g;
}

export function makeFigure(w, i) {
  if (w.rule.device) return inkLine(mirrorStand(), INK, 0.03);
  if (w.kind === 'hound') return inkLine(hound(), INK, 0.03);
  const g = uniform(w.rule, i), dress = DRESS[w.kind];
  dress(g.userData.body);
  if (w.rule.still) {
    const seat = perch(w.kind), lift = w.kind === 'lookout' ? 0.38 : 0.1;
    for (const c of g.children) c.position.y += lift;
    g.userData = { body: null, sleeper: g.userData.body, lift };
    g.add(seat);
    g.userData.seat = seat;
  }
  g.scale.setScalar(1.16);
  return inkLine(g, shade(INK, 0), 0.032);
}
