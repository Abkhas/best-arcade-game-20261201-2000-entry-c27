// VOID AUCTION — state.js
// One clear job: the mutable game state and its transitions.
// All numbers start from the frozen SAVE in config.js.

import { SAVE, PRICES, LOT_CLOSE_SECONDS } from "./config.js";

export function freshState() {
  return {
    wave: SAVE.wave,
    score: SAVE.score,
    lives: SAVE.lives,
    shards: SAVE.shards,
    hull: SAVE.hull,
    lots: SAVE.lots,
    wins: SAVE.wins,
    multiplier: SAVE.multiplier,
    bossHp: SAVE.bossHp,
    timerSeconds: 57,
    // Auction state: a lot is on the block right now.
    lot: {
      open: true,
      closesIn: LOT_CLOSE_SECONDS,
      yourBid: 0,
      kingBid: 0,
      winner: null, // "you" | "king" | null
    },
    burstReady: true,
    lockReady: true,
    over: false,
    overReason: "",
    frame: 0,
  };
}

// The comet's slingshot position on the trail arc (quadratic Bezier).
// t goes 0 -> 1 as the comet flies; the cover freezes it mid-flight.
export function trailPoint(t) {
  const [x0, y0] = [180, 640];
  const [cx, cy] = [360, 300];
  const [x1, y1] = [640, 380];
  const u = 1 - t;
  return {
    x: u * u * x0 + 2 * u * t * cx + t * t * x1,
    y: u * u * y0 + 2 * u * t * cy + t * t * y1,
  };
}

export function canAfford(state, price) {
  return state.shards >= price;
}

export function spend(state, price) {
  if (!canAfford(state, price)) return false;
  state.shards -= price;
  return true;
}

export function applyHullDamage(state, amount) {
  state.hull = Math.max(0, state.hull - amount);
  if (state.hull <= 0) {
    state.lives -= 1;
    state.hull = 72;
    if (state.lives <= 0) {
      state.over = true;
      state.overReason = "OUTBID";
    }
  }
}
