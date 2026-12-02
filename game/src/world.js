// VOID AUCTION — world.js
// One clear job: the field. The pedestal, the lot, the rocks, the
// stars, the flares — where everything sits and how it is described.

import { LAYOUT, PALETTE } from "./config.js";

// A flare is incoming: a bright streak with a countdown label.
// It is a threat, not decoration — dodge it or lose hull.
export function freshFlares() {
  return [
    { x: LAYOUT.flare.x, y: LAYOUT.flare.y, seconds: LAYOUT.flare.seconds, id: 1 },
    { x: 700, y: 600, seconds: 5, id: 2 },
  ];
}

// The rocks: few, LARGE, light-on-dark. Bright rims, shaded faces,
// crater pits — never dim brown circles on near-black.
export function freshRocks() {
  return LAYOUT.rocks.map((r, i) => ({
    x: r.x,
    y: r.y,
    r: r.r,
    vx: i % 2 === 0 ? 6 : -6,
    vy: 0,
    craters: [
      { dx: -r.r * 0.3, dy: -r.r * 0.2, cr: r.r * 0.22 },
      { dx: r.r * 0.35, dy: r.r * 0.3, cr: r.r * 0.16 },
      { dx: r.r * 0.1, dy: -r.r * 0.45, cr: r.r * 0.12 },
    ],
  }));
}

// A handful of stars — not a scatter. Fixed positions, deterministic.
export function freshStars() {
  return [
    { x: 90, y: 90, r: 2.5 },
    { x: 660, y: 110, r: 2 },
    { x: 760, y: 90, r: 2.5 },
    { x: 1180, y: 110, r: 2 },
    { x: 60, y: 420, r: 2 },
    { x: 1240, y: 380, r: 2.5 },
    { x: 700, y: 640, r: 2 },
    { x: 980, y: 80, r: 1.8 },
  ];
}

export function lotLabel(lot) {
  if (!lot.open) return "LOT CLOSED";
  return "LOT CLOSES IN " + lot.closesIn + "s";
}

export function palette() {
  return PALETTE;
}
