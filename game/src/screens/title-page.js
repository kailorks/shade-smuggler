// The first page: the story in three lines, over a square where the swift is already showing how it is done.
import { DAYS, PARASOLS, PLACES } from '../day/every-day-in-the-book.js';
import { SEALS } from '../day/three-seals.js';
import { sealsWon } from '../play/remember-between-visits.js';

export const titlePage = ({ next }) => `
<section class="cover">
  <h1>Shade<br>Smuggler</h1>
  <p class="hook">Turn the sun. Walk in the shade it throws.</p>
  <p>Duke Meridio has taxed the shade of Noon and locked up the town's ${PARASOLS} parasols. You have stolen his sundial. Wind it, and the sun, the shade and every warden on his beat turn with it. You do not.</p>
  <nav>
    <button class="main" data-go="play">${next ? 'Carry on' : 'Begin'}: ${PLACES[next].name}</button>
    <button data-go="map">All ${PLACES.length} squares</button>
    <button data-go="daily">Today's job</button>
    <button data-go="watch">Know the watch</button>
  </nav>
  <p class="count">${sealsWon()} of ${DAYS * SEALS.length} seals won. <kbd>WASD</kbd> walk <kbd>Q</kbd> <kbd>E</kbd> turn the sun <kbd>Shift</kbd> sneak <kbd>F</kbd> parasol <kbd>Click</kbd> coin</p>
</section>`;
