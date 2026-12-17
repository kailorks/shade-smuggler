// A square drawn flat and small, with its shade at a given hour: for the map and the report at the end of a day.
import { DEEP, WIDE, readSquare } from '../town/read-a-hand-laid-square.js';
import { castShade } from '../shade/every-solid-throws-shade.js';
import { DYE } from '../draw/parasols.js';

const INK = { wall: '#d9683c', house: '#c9563a', hedge: '#4f8f45', sail: '#fff6dc', water: '#3aa5cf', laundry: '#c43d6b', stall: '#e4572e', gnomon: '#c9a13b', fountain: '#49b7d6', column: '#fffaf0', crate: '#a9652f', barrel: '#8a5228', tree: '#5f9a3f', pot: '#f0569a', statue: '#b8ab98', vat: '#7a4fb0' };
const ROUND = { fountain: 1, column: 0.36, barrel: 0.4, tree: 0.95, pot: 0.34, statue: 0.4, vat: 0.46 };

export function drawPlan(canvas, place, t, { track, route } = {}) {
  const pen = canvas.getContext('2d'), s = canvas.width / WIDE, square = readSquare(place.rows);
  pen.setTransform(s, 0, 0, s, 0, 0);
  pen.fillStyle = place.district.stone;
  pen.fillRect(0, 0, WIDE, DEEP);
  const veil = new OffscreenCanvas(canvas.width, canvas.height), v = veil.getContext('2d');
  v.scale(s, s);
  v.fillStyle = '#5a48a8';
  for (const { poly } of castShade(square.solids, t)) {
    v.beginPath();
    poly.forEach(([x, z], i) => (i ? v.lineTo(x, z) : v.moveTo(x, z)));
    v.fill();
  }
  pen.globalAlpha = 0.5;
  pen.drawImage(veil, 0, 0, WIDE, DEEP);
  pen.globalAlpha = 1;
  for (const p of square.pieces) {
    pen.fillStyle = INK[p.kind];
    pen.beginPath();
    if (ROUND[p.kind]) pen.arc(p.x + p.w / 2, p.z + p.d / 2, ROUND[p.kind], 0, 7);
    else pen.roundRect(p.x + 0.06, p.z + (p.kind === 'laundry' ? 0.35 : 0.06), p.w - 0.12, p.kind === 'laundry' ? 0.3 : p.d - 0.12, 0.2);
    pen.fill();
  }
  if (track) drawTrack(pen, track);
  square.loot.forEach(([x, z], i) => dot(pen, x, z, 0.6, DYE[(i + 1) % DYE.length]));
  dot(pen, ...square.exit, 0.62, '#0f9f6b');
  dot(pen, ...square.entry, 0.5, '#6d6a86');
}

function dot(pen, x, z, r, ink) {
  pen.beginPath();
  pen.arc(x, z, r, 0, 7);
  pen.fillStyle = ink;
  pen.fill();
  pen.strokeStyle = '#fff';
  pen.lineWidth = 0.16;
  pen.stroke();
}

/** Your way round: green where you walked in the shade, orange where you crossed the sun. */
function drawTrack(pen, track) {
  pen.lineCap = 'round';
  for (const [wide, ink] of [[0.62, '#fff'], [0.36, null]]) {
    for (let i = 1; i < track.length; i++) {
      pen.strokeStyle = ink || (track[i][2] ? '#0f9f6b' : '#f26a12');
      pen.lineWidth = wide;
      pen.beginPath();
      pen.moveTo(track[i - 1][0], track[i - 1][1]);
      pen.lineTo(track[i][0], track[i][1]);
      pen.stroke();
    }
  }
}
