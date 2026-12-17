// The eight districts of Noon in the order you work them, six hand-laid squares in each.
import market from './lemon-market.js';
import cloister from './cloister-of-wells.js';
import harbour from './salt-harbour.js';
import dyers from './dyers-yard.js';
import orchard from './orange-terraces.js';
import baths from './tiled-baths.js';
import court from './dukes-court.js';
import dial from './the-great-dial.js';

export const SQUARES = { market, cloister, harbour, dyers, orchard, baths, court, dial };

export const rowsOf = (text) => text.trim().split('\n');
