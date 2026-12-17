// Every warden has a name, so you can hold a grudge.
const NAMES = 'Bruno Tullio Ansaldo Piero Gaspare Nestore Ottavio Renzo Sisto Ugo Vasco Zeno Beppe Cirillo Donato Egidio Fosco Guido Ilario Lapo Marzio Nicodemo Orso Plinio Quirino Rocco Savino Teo Urbano Vito'.split(' ');
const HOUNDS = ['Biscotto', 'Nocciola', 'Brontolo', 'Polpetta'];

export const nameOf = (w, i, id) => (w.rule.device ? 'Sun mirror' : w.kind === 'hound' ? HOUNDS[(id + i) % 4] : NAMES[(id * 7 + i * 11) % NAMES.length]);
