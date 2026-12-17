// What is laid into the paving of each district. `pen` draws in tiles.
import { DEEP, WIDE } from '../town/read-a-hand-laid-square.js';
import { shade } from './soft-cornered-shapes.js';

const ring = (pen, x, z, r, w, ink) => {
  pen.strokeStyle = ink;
  pen.lineWidth = w;
  pen.beginPath();
  pen.arc(x, z, r, 0, Math.PI * 2);
  pen.stroke();
};

const star = (pen, x, z, r, points, ink, deep = 0.45) => {
  pen.fillStyle = ink;
  pen.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2, k = i % 2 ? r * deep : r;
    pen.lineTo(x + Math.cos(a) * k, z + Math.sin(a) * k);
  }
  pen.fill();
};

/** Draws thinly, so the inlay stays under the game and never shouts over it. */
const faint = (alpha, draw) => (pen, d, n) => {
  pen.globalAlpha = alpha;
  draw(pen, d, n);
  pen.globalAlpha = 1;
};

const MX = WIDE / 2, MZ = DEEP / 2;

export const INLAYS = {
  market: faint(0.5, (pen, d, n) => {
    pen.fillStyle = shade(d.cloth[0], 0.18);
    pen.fillRect(0.36, 5, WIDE - 0.72, 1);
    for (let i = 0; i < 4; i++) star(pen, 2.5 + i * 5 + (n % 2), 5.5, 0.42, 8, shade(d.accent, 0.12));
  }),
  cloister: faint(0.55, (pen, d) => {
    for (const r of [4.6, 3.9, 2.4]) ring(pen, MX, MZ, r, 0.22, shade(d.accent, 0.2));
    star(pen, MX, MZ, 3.6, 12, shade(d.cloth[2], 0.2), 0.6);
  }),
  harbour: faint(0.45, (pen, d) => {
    pen.strokeStyle = shade(d.accent, 0.18);
    pen.lineWidth = 0.16;
    for (let z = 1.5; z < 9; z += 2.5) {
      pen.beginPath();
      for (let x = 0.4; x < WIDE - 0.4; x += 0.1) pen.lineTo(x, z + Math.sin(x * 2) * 0.22);
      pen.stroke();
    }
  }),
  dyers: faint(0.28, (pen, d) => {
    for (let i = 0; i < 26; i++) {
      pen.fillStyle = d.cloth[i % 3];
      pen.beginPath();
      pen.ellipse(1 + ((i * 7.3) % 18), 1 + ((i * 3.7) % 9), 0.5 + (i % 4) * 0.18, 0.34 + (i % 3) * 0.14, i, 0, Math.PI * 2);
      pen.fill();
    }
  }),
  orchard: faint(0.5, (pen) => {
    pen.fillStyle = shade('#a9b764', 0.08);
    for (let z = 1; z < DEEP; z += 2) pen.fillRect(0.36, z, WIDE - 0.72, 0.55);
  }),
  baths: faint(0.5, (pen, d) => {
    for (let z = 0; z < DEEP; z++) for (let x = 0; x < WIDE; x++) if ((x + z) % 2) star(pen, x + 0.5, z + 0.5, 0.34, 4, shade(d.accent, 0.28), 0.5);
  }),
  court: faint(0.45, (pen, d) => {
    pen.fillStyle = shade(d.accent, 0.34);
    for (let z = 0; z < DEEP; z++) for (let x = z % 2; x < WIDE; x += 2) pen.fillRect(x + 0.03, z + 0.03, 0.94, 0.94);
  }),
  dial: faint(0.65, (pen, d) => {
    for (const r of [5.1, 4.2]) ring(pen, MX, MZ, r, 0.12, d.accent);
    for (let h = 0; h < 24; h++) {
      const a = (h / 24) * Math.PI * 2, quarter = h % 6 === 0;
      pen.strokeStyle = quarter ? d.accent : shade(d.cloth[2], 0.05);
      pen.lineWidth = quarter ? 0.2 : 0.09;
      pen.beginPath();
      pen.moveTo(MX + Math.cos(a) * 4.2, MZ + Math.sin(a) * 4.2);
      pen.lineTo(MX + Math.cos(a) * 5.1, MZ + Math.sin(a) * 5.1);
      pen.stroke();
    }
    star(pen, MX, MZ, 3.7, 16, shade(d.cloth[2], 0.2), 0.55);
  }),
};
