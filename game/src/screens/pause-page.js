// A breather, with every key written out.
const ROWS = [['WASD', 'walk'], ['Q E', 'turn the sun back and on (or the wheel)'], ['Shift', 'sneak, silent'], ['Space', 'run, loud'], ['F', 'open or fold a parasol (or the right button)'], ['Click', 'toss a coin'], ['H', 'ask the swift for a way (costs the Quick seal)'], ['R', 'start the day over'], ['M', 'sound on or off']];

export const pausePage = () => `<section class="slip"><h2>Siesta</h2><dl>${ROWS.map(([k, v]) => `<dt>${k.split(' ').map((x) => `<kbd>${x}</kbd>`).join(' ')}</dt><dd>${v}</dd>`).join('')}</dl>
<nav><button class="main" data-go="resume">Back to the square</button><button data-go="retry">Start the day over</button><button data-go="map">The squares</button><button data-go="title">Front page</button></nav></section>`;
