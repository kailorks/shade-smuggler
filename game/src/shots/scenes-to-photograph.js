// The moments photographed for screenshots/, by name.
export const SCENES = {
  cover: { day: [46, 0], secs: 12.283, slips: [[7.8, 8.63, -0.707, -0.707]] },
  chase: { day: [13, 1], secs: 10.667, slips: [[9.087, 9.926, -0.707, 0.707]] },
  map: { page: 'map' },
  report: { page: 'report', day: [8, 1], secs: 60, about: (game) => ({ day: game.day, best: true }) },
  watch: { page: 'watch' },
  title: { page: 'title', day: [3, 0], secs: 4 },
};
