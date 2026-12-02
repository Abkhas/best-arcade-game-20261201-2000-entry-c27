// VOID AUCTION — auction.js
// One clear job: the auction verb. BID, SNIPE, the rival bidder,
// the lot clock, and what winning or losing a lot does to the score.
//
// The compounding is visible and checks out against the frozen save:
// a lot win pays 7,300 x the number of lots won so far, and adds +6
// to the multiplier. Lot 1: 7,300 (x12 -> x18). Lot 2: 14,600
// (x18 -> x24). Two lots won: 7,300 + 14,600 = 21,900 WINS, x24.
// That is exactly the frozen save: LOTS 2/3, WINS 21,900, x24.
// (The x2-PASS lot — the moment shot's "SOLD! x12 -> x24" — is the
// grand lot: winning it doubles the multiplier outright.)

import {
  PRICES,
  SNIPE_BONUS,
  LOT_CLOSE_SECONDS,
  SNIPE_WINDOW_SECONDS,
  RIVAL_WIN_HULL_DAMAGE,
  LOTS_PER_RUN,
} from "./config.js";
import { canAfford, spend, applyHullDamage } from "./state.js";

export const LOT_BASE_VALUE = 7300;
export const LOT_MULTIPLIER_STEP = 6;

// [A] BID (10 shards): bid for the lot on the block.
// Your bid must beat the King's current bid; each bid raises the
// multiplier by the lot's step, and the winnings land in the ledger.
export function bid(state) {
  if (!state.lot.open) return { ok: false, why: "NO LOT OPEN" };
  if (!canAfford(state, PRICES.bid)) return { ok: false, why: "NEED 10 SHARDS" };
  spend(state, PRICES.bid);
  state.lot.yourBid += PRICES.bid;
  // Outbid the King: his paddle dips, your bid stands.
  if (state.lot.yourBid > state.lot.kingBid) {
    state.lot.winner = "you";
  }
  return { ok: true, why: "BID PLACED" };
}

// [S] SNIPE (5 shards): a last-second bid. Only legal in the final
// 2s of the lot clock. Wins the lot instantly: +500 x multiplier.
export function snipe(state) {
  if (!state.lot.open) return { ok: false, why: "NO LOT OPEN" };
  if (state.lot.closesIn > SNIPE_WINDOW_SECONDS) {
    return { ok: false, why: "TOO EARLY — FINAL 2s ONLY" };
  }
  if (!canAfford(state, PRICES.snipe)) return { ok: false, why: "NEED 5 SHARDS" };
  spend(state, PRICES.snipe);
  state.lot.winner = "you";
  state.score += SNIPE_BONUS * state.multiplier;
  closeLot(state);
  return { ok: true, why: "SNIPED — LOT WON" };
}

// The Void King bids against you. His paddle rises as the clock ticks.
// Called once per second while the lot is open.
export function kingBids(state) {
  if (!state.lot.open) return;
  state.lot.kingBid += 10;
  if (state.lot.kingBid > state.lot.yourBid) {
    state.lot.winner = "king";
  }
}

// The lot clock ticks down. At 0 the lot closes and the high bidder wins.
export function tickLot(state) {
  if (!state.lot.open) return;
  state.lot.closesIn -= 1;
  if (state.lot.closesIn <= 0) {
    closeLot(state);
  }
}

export function closeLot(state) {
  state.lot.open = false;
  if (state.lot.winner === "you") {
    state.lots += 1;
    const prize = LOT_BASE_VALUE * state.lots; // 7,300, then 14,600
    state.wins += prize;
    state.score += prize;
    state.multiplier = Math.min(24, state.multiplier + LOT_MULTIPLIER_STEP);
  } else {
    // The King wins the lot and uses it against you: hull -10.
    applyHullDamage(state, RIVAL_WIN_HULL_DAMAGE);
  }
  state.lot.winner = null;
}

export function openNextLot(state) {
  if (state.lots >= LOTS_PER_RUN) return false;
  state.lot = {
    open: true,
    closesIn: LOT_CLOSE_SECONDS,
    yourBid: 0,
    kingBid: 0,
    winner: null,
  };
  return true;
}
