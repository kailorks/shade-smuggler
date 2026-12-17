// The bot never makes a mistake, so it never shows a close shave. These mix a player's slips into its walk: a few
// steps the wrong way, or a coin.

export function stray(ask, day, { slips = [], coin, parasol }) {
  for (const [from, to, mx, mz] of slips) if (day.secs >= from && day.secs < to) Object.assign(ask, { mx, mz, wind: 0 });
  if (coin && !day.coinThrown && day.secs >= coin[0]) {
    day.coinThrown = true;
    ask.toss = { x: coin[1], z: coin[2] };
  }
  if (parasol && !day.parasolUsed && day.secs >= parasol) day.parasolUsed = ask.parasol = true;
  return ask;
}
