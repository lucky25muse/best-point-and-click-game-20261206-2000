// Layout and tuning for "The Clockmaker's Confession", an original point-and-click game.
// The world is drawn on one logical canvas and scaled to fit the window, so screenshots are
// framed the same way on every machine.

export const VIEW = { width: 1280, height: 720 };

// The coloured bands the scene is composed in, top to bottom (wall, dado, floor).
export const ROOM = {
  wallTop: 0,
  wallBottom: 470,
  floorTop: 470,
  floorBottom: 720,
};

// The three hotspots, each a rectangle over a drawn object, with the word the cursor shows.
// `rect` is in logical canvas pixels; the centre is where the sparkle and its label sit.
export const HOTSPOTS = [
  { id: 'bench', label: 'Workbench', rect: { x: 96, y: 402, w: 340, h: 138 } },
  { id: 'shelf', label: 'Bookshelf', rect: { x: 690, y: 150, w: 292, h: 300 } },
  { id: 'clock', label: 'Grandfather Clock', rect: { x: 1032, y: 118, w: 176, h: 402 } },
];

// The inventory holds a small set of named objects; each has a one-word caption and a draw icon key.
export const ITEMS = {
  key: { name: 'Brass Key', icon: 'key' },
  watch: { name: 'Pocket Watch', icon: 'watch' },
  letter: { name: 'Sealed Letter', icon: 'letter' },
};

// A palette shared by the artwork so the scene reads as one illustration.
export const PALETTE = {
  wallHi: '#4a3b2f',
  wallLo: '#241b16',
  dado: '#3a2a20',
  floorHi: '#2c211a',
  floorLo: '#150f0b',
  wood: '#5a3d27',
  woodDark: '#3a2617',
  brass: '#d8a44a',
  brassHi: '#f4d489',
  lamp: '#ffcf8a',
  moon: '#bcd4ff',
  ink: '#efe4cf',
  inkDim: '#b9a98c',
  accent: '#e8b45a',
  shadow: 'rgba(6,4,3,0.55)',
};
