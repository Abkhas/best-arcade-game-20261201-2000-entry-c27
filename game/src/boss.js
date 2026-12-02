// VOID AUCTION — boss.js
// One clear job: THE VOID KING. He must read as a CREATURE (face,
// eyes, crown, claws) AND as the RIVAL BIDDER (his paddle raised,
// his bid on screen). Not a dark disc + rim + label.

import { SAVE } from "./config.js";

// Boss state machine: IDLE -> BIDDING (paddle rises) -> OUTBID
// (paddle dips) -> RAGING (he won the lot, paddle slams) -> IDLE.
export const BOSS_PHASES = Object.freeze(["IDLE", "BIDDING", "OUTBID", "RAGING"]);

export function freshBoss() {
  return {
    hp: SAVE.bossHp,
    hpMax: SAVE.bossHpMax,
    phase: "BIDDING",
    paddleUp: true, // his paddle is RAISED — he is bidding
    bid: 0,
  };
}

// The King reacts to the lot. While it is open he bids every second
// and his paddle stays raised. If you outbid him, his paddle dips.
export function bossOnLot(boss, lot) {
  if (!lot.open) {
    boss.phase = "IDLE";
    boss.paddleUp = false;
    return boss;
  }
  if (lot.winner === "you") {
    boss.phase = "OUTBID";
    boss.paddleUp = false;
  } else if (lot.winner === "king") {
    boss.phase = "RAGING";
    boss.paddleUp = true;
  } else {
    boss.phase = "BIDDING";
    boss.paddleUp = true;
  }
  boss.bid = lot.kingBid;
  return boss;
}

// Boss damage: a slingshot hit lands. Returns true if the hit killed
// a hit-point (boss HP 3/9 in the frozen save).
export function bossHit(boss) {
  if (boss.hp <= 0) return false;
  boss.hp -= 1;
  return true;
}

export function bossHpLabel(boss) {
  return "BOSS HP " + boss.hp + "/" + boss.hpMax;
}
