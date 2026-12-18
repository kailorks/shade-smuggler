// The line along the very bottom: how much there is, counted from the game's own tables.
import { DAYS, PARASOLS, PLACES } from '../day/every-day-in-the-book.js';
import { DISTRICTS } from '../day/eight-districts.js';
import { SKIES } from '../day/four-skies.js';
import { KINDS } from '../watch/seven-kinds-of-warden.js';

export const tallyLine = () => `${PLACES.length} SQUARES × ${SKIES.length} SKIES = ${DAYS} DAYS · ${DISTRICTS.length} DISTRICTS · ${Object.keys(KINDS).length} KINDS OF WARDEN · ${PARASOLS} PARASOLS · EVERY DAY PROVEN UNSEEN BY A BOT`;
