// The book of the watch: seven kinds of warden and the weakness each one has.
import { KINDS } from '../watch/seven-kinds-of-warden.js';
import { memory, sealsWon } from '../play/remember-between-visits.js';
import { portraitOf } from '../draw/portraits.js';

export const watchPage = () => `
<section class="watch">
  <header><h2>Know the watch</h2><p>Watch a warden for a while and you learn his beat. Every kind has one weakness.</p><button data-go="title">Back</button></header>
  <div>${Object.entries(KINDS).map(([k, r]) => `<article style="--ink-of:${r.coat}"><img alt="" data-kind="${k}"><h3>${r.name}</h3><p>${r.tip}</p><small>${memory.kinds[k] ? `${memory.kinds[k]} beats learned` : r.device ? 'A device, not a man' : 'No beats learned yet'}</small></article>`).join('')}
  <article style="--ink-of:#5b2fd0"><img alt="" data-kind="you"><h3>You</h3><p>Soft shoes, three coins, and every parasol you have stolen.</p><small>${sealsWon()} seals won</small></article></div>
</section>`;

export function drawWatch(root) {
  root.querySelectorAll('[data-kind]').forEach((img) => (img.src = portraitOf(img.dataset.kind)));
}
