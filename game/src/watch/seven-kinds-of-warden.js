// The Duke's watch: what each kind sees and hears, and the one weakness that the sun gives you over him.

export const KINDS = {
  warden: { name: 'Warden', far: 6, near: 2, half: 0.56, ears: 1, coat: '#d8432f', tip: 'Walks a beat by the clock. Shade hides you past two steps.' },
  lookout: { name: 'Lookout', far: 8.5, near: 1.6, half: 0.36, ears: 1, still: true, coat: '#2c62b8', tip: 'Sees far from his box and whistles. He never leaves it.' },
  dozer: { name: 'Dozer', far: 6.5, near: 1.8, half: 0.5, ears: 0.6, still: true, dozes: true, coat: '#7a5bb5', tip: 'Nods off whenever his chair is in the shade. Turn the sun.' },
  lamplighter: { name: 'Lamplighter', far: 4.4, near: 4.4, half: 0.62, ears: 1, coat: '#e59a1c', tip: 'Carries a lamp. Shade is no help in front of him.' },
  assessor: { name: 'Assessor', far: 5.2, near: 2, half: 0.5, ears: 1, shades: true, coat: '#1f9a86', tip: 'Walks under his own parasol. Walk in its shade behind him.' },
  hound: { name: 'Hound', far: 1.7, near: 1.7, half: Math.PI, ears: 1.9, blind: true, coat: '#8a5a3b', tip: 'Old and blind, but hears twice as far. Sneak.' },
  mirror: { name: 'Sun mirror', far: 1.15, near: 1.15, half: Math.PI, ears: 0, still: true, device: true, coat: '#c9a13b', tip: 'Throws a pool of sunlight. Put it in the shade and it goes out.' },
};

/** Notice past this and a warden leaves his beat to look. */
export const DOUBT = 0.34;

export const SPEED = { curious: 2.1, chase: 3.45, home: 2.5 };
