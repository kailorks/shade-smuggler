// One thing to learn per square, said once, while there is nothing else to worry about.

const LESSONS = [
  'Violet ground is shade. A warden sees into it no further than two steps. Keep to it and cross the sun when his cone is away.',
  'Hold E to wind the sun on, Q to wind it back. The shade moves, and so do the wardens. Wait in the shade to wind the dial up again.',
  'Walking is heard up close. Hold Ctrl to sneak behind a warden, Shift to run when nobody is near.',
  'Press Space to open a parasol and stand in its shade. Press it again to fold it. Every parasol must come with you.',
  'Click to toss a coin. Wardens go to see what rang. You have three.',
  'Watch a warden and you learn his beat: dots show his way, and his ghost walks it half an hour ahead.',
];
const FIRST_OF_DISTRICT = {
  cloister: 'The lookout sees a long way from his box. Make a column stand between you and the sun.',
  harbour: 'The hound is blind, but he hears footsteps twice as far. Sneak past him.',
  dyers: 'A lamplighter sees into the shade. Use the wet cloth: nobody sees through it, and you can walk through.',
  orchard: 'A dozer sleeps when his chair is in the shade. Turn the sun until a tree shades him.',
  baths: 'Keep out of the mirror’s pool of light. Put the mirror itself in the shade and it goes out.',
  court: 'The assessor carries a parasol. There is room in its shade for two.',
  dial: 'Every kind of warden, and the longest shadow in town. Turn it.',
};

export const lessonFor = (level) => LESSONS[level.id] || (level.n === 0 && FIRST_OF_DISTRICT[level.district.key]) || '';
