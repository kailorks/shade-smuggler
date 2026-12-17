// Small drawings used on signs and buttons.
import { DYE } from '../draw/parasols.js';

export const parasolPicture = (dye, have = true) => {
  const ink = have ? DYE[dye % DYE.length] : 'none', line = have ? '#fff6e2' : '#8f7fb8';
  return `<svg viewBox="0 0 40 40"><path d="M4 22a16 16 0 0 1 32 0q-4-4-8 0q-4-4-8 0q-4-4-8 0q-4-4-8 0z" fill="${ink}" stroke="${line}" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 21v12q0 3 3 3t3-3" fill="none" stroke="${line}" stroke-width="2.5" stroke-linecap="round"/></svg>`;
};

export const coverPicture = (how) => {
  const eye = '<path d="M4 24q20-24 40 0q-20 22-40 0z" fill="#fff6e2"/>';
  if (how === 'safe') return `<svg viewBox="0 0 48 48">${eye}<path d="M4 24q20-24 40 0z" fill="#2a1848"/><path d="M6 25l-3 6M16 31l-2 7M27 32l2 7M40 26l4 5" stroke="#2a1848" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 48 48">${eye}<circle cx="24" cy="23.5" r="8.5" fill="#2a1848"/><circle cx="27" cy="20.5" r="2.6" fill="#fff"/></svg>`;
};

export const sealPicture = (won, ink = '#f0452f') => {
  const edge = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2, r = i % 2 ? 19 : 22.5;
    return `${(24 + Math.cos(a) * r).toFixed(1)},${(24 + Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  return `<svg viewBox="0 0 48 48"><polygon points="${edge}" fill="${won ? ink : '#0000'}" stroke="${won ? '#0000' : '#b9a27a'}" stroke-width="2" stroke-dasharray="${won ? '' : '3 3'}"/>${won ? '<path d="M14 25l7 7l14-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`;
};
