// The picture of a day in progress. It reads the rules and never changes them.
import * as THREE from './three.js';
import { frameSquare, setUpStage } from './set-up-the-stage.js';
import { hangTheSun, moveTheSun } from './sunlight-follows-the-dial.js';
import { paintSafeGround, safeGround } from '../shade/paint-the-safe-ground.js';
import { buildSquare, clearAway } from './build-the-square.js';
import { bakeStill } from './fewer-pieces-to-draw.js';
import { lightThreshold, swingGate } from './gates-in-and-out.js';
import { stirWater } from './pools-fountains-and-vats.js';
import { WardenOnScreen } from './one-warden-on-screen.js';
import { Rings } from './footsteps-ring-through-walls.js';
import { WhereYouStand } from './where-you-stand.js';
import { SIZE, loadBundle, makeSmuggler } from './the-smuggler.js';
import { stepFigure } from './figure-parts.js';
import { openCanopy, taxedParasol } from './parasols.js';
import { inkLine } from './ink-line-round-figures.js';
import { mesh, paint } from './soft-cornered-shapes.js';

export class Picture {
  constructor(canvas) {
    this.stage = setUpStage(canvas);
    const { scene } = this.stage;
    this.lights = hangTheSun(scene);
    this.safe = safeGround();
    this.rings = new Rings(scene);
    this.feet = new WhereYouStand(scene);
    this.you = makeSmuggler();
    this.coins = Array.from({ length: 3 }, () => mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 16), paint('#ffcf33', { glow: 0.5, metal: 0.3, rough: 0.3 })));
    scene.add(this.you, ...this.coins);
    this.time = 0;
    this.canopies = [];
  }

  resize(w, h) {
    frameSquare(this.stage, w, h);
  }

  /** Builds the square for a day. The same square is kept when the same place is tried again. */
  open(day) {
    const { scene } = this.stage;
    if (this.placeId !== day.level.id) {
      if (this.square) clearAway(this.square.town);
      this.square = buildSquare(day.level, day, this.safe);
      bakeStill(this.square.town, [this.square.wayOut, this.square.mat]);
      scene.add(this.square.town);
      this.placeId = day.level.id;
    }
    this.meetTheWatch(day);
    if (this.loot) clearAway(this.loot);
    this.loot = new THREE.Group();
    for (const p of day.loot) {
      const stand = inkLine(taxedParasol(p.dye), '#ffffff', 0.03);
      stand.position.set(p.x, 0, p.z);
      this.loot.add(stand);
    }
    scene.add(this.loot);
    this.rings.clear();
  }

  meetTheWatch(day) {
    if (this.watch) for (const w of this.watch) clearAway(w.root);
    this.watch = day.wardens.map((w, i) => new WardenOnScreen(w, i, this.safe));
    this.stage.scene.add(...this.watch.map((w) => w.root));
  }

  showCanopies(day) {
    if (this.canopies.length !== day.opened.length || this.canopies.some((c, i) => c.userData.at !== day.opened[i])) {
      this.canopies.forEach(clearAway);
      this.canopies = day.opened.map((p) => {
        const c = inkLine(openCanopy(1.2, p.dye), '#ffffff', 0.02);
        c.position.set(p.x, 0, p.z);
        c.userData.at = p;
        this.stage.scene.add(c);
        return c;
      });
    }
  }

  draw(day, dt) {
    this.time += dt;
    const { who } = day, { time } = this;
    moveTheSun(this.lights, day.t);
    const sameShade = this.painted === day.still && day.shade.length === day.still.length;
    if (!sameShade) paintSafeGround(this.safe, day.shade);
    this.painted = day.still;
    stirWater(time);
    this.you.position.set(who.x, 0, who.z);
    this.you.rotation.y = -who.dir;
    this.you.scale.y = who.gait === 'sneak' ? SIZE * 0.82 : SIZE;
    stepFigure(this.you, who.stride + day.track.length, !who.still);
    loadBundle(this.you, day.held);
    this.feet.update(who, time);
    const treads = this.watch.filter((v, i) => v.update(day.wardens[i], day, time, this.rings)).map((v) => day.wardens[this.watch.indexOf(v)]);
    this.showCanopies(day);
    this.loot.children.forEach((s, i) => {
      s.visible = !day.loot[i].taken;
      s.userData.top.rotation.y = time * 0.7;
      s.userData.top.position.y = 0.36 + Math.sin(time * 2.4 + i) * 0.05;
    });
    this.coins.forEach((c, i) => {
      const f = day.flying[i];
      c.visible = !!f;
      if (f) c.position.set(f.x0 + (f.x - f.x0) * f.k, 0.6 + Math.sin(f.k * Math.PI) * 1.5 - f.k * 0.55, f.z0 + (f.z - f.z0) * f.k);
      c.rotation.x = time * 14;
    });
    swingGate(this.square.wayOut, day.gateOpen, dt);
    lightThreshold(this.square.mat, day.gateOpen, time);
    this.rings.update(dt);
    this.stage.renderer.render(this.stage.scene, this.stage.camera);
    return treads;
  }
}
