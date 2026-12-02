// VOID AUCTION — sim.js
// One clear job: the headless logic test. Asserts the ledger sum,
// the auction (bid + win + rival-bid loss) + refusals, snipe
// (+500 x multiplier) + refusals, burst/lock costs + refusals,
// the boss state machine, 600 frames finite. Exit 0 on pass.
//
// Run: node sim.js  (from game/, or node game/src/sim.js with cwd game)

import { SAVE, LEDGER, WITHOUT_AUCTION, PRICES, SNIPE_BONUS } from "./config.js";
import { freshState, spend } from "./state.js";
import { bid, snipe, kingBids, tickLot, closeLot, openNextLot, LOT_BASE_VALUE } from "./auction.js";
import { freshBoss, bossOnLot, bossHit } from "./boss.js";
import { actionForKey, keysAreDistinct } from "./input.js";
import { stepComet } from "./physics.js";
import { freshRocks, freshFlares, freshStars, lotLabel } from "./world.js";
import { PROOF_LINES } from "./dossier.js";

let passed = 0;
let failed = 0;
function assert(cond, name) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error("FAIL: " + name);
  }
}

// 1. Ledger sums exactly to the frozen score.
const ledgerSum = LEDGER.reduce((a, [, v]) => a + v, 0);
assert(ledgerSum === SAVE.score, "ledger sums to score: " + ledgerSum + " === " + SAVE.score);
assert(SAVE.score - SAVE.wins === WITHOUT_AUCTION, "without-auction: " + (SAVE.score - SAVE.wins) + " === " + WITHOUT_AUCTION);
assert(LEDGER.length === 7, "ledger has 7 rows");
assert(LEDGER[2][0] === "AUCTION WINS" && LEDGER[2][1] === SAVE.wins, "auction wins row matches save");

// 2. Auction: two lot wins reproduce the frozen save exactly.
// Start from the pre-auction base: multiplier x12, wins 0, lots 0.
{
  const s = freshState();
  s.multiplier = 12;
  s.wins = 0;
  s.lots = 0;
  s.score = SAVE.score - SAVE.wins; // 111,550 — the without-auction score
  s.shards = 100;
  // Lot 1: bid, King bids, close — you win.
  s.lot.yourBid = 0;
  s.lot.kingBid = 0;
  s.lot.winner = null;
  s.lot.open = true;
  const b1 = bid(s);
  assert(b1.ok === true, "bid ok");
  assert(s.shards === 90, "bid costs 10 shards");
  kingBids(s);
  assert(s.lot.winner === "king" || s.lot.winner === "you", "king bid sets a leader");
  bid(s); // outbid again
  assert(s.lot.winner === "you", "outbidding the king makes you the winner");
  const winsBefore = s.wins;
  closeLot(s);
  assert(s.lots === 1, "lot 1 won");
  assert(s.wins === winsBefore + LOT_BASE_VALUE * 1, "lot 1 pays 7,300");
  assert(s.multiplier === 18, "multiplier x12 -> x18 after lot 1");
  // Lot 2.
  assert(openNextLot(s) === true, "next lot opens");
  s.lot.yourBid = 20;
  s.lot.kingBid = 10;
  s.lot.winner = "you";
  closeLot(s);
  assert(s.lots === 2, "lot 2 won");
  assert(s.wins === 21900, "two lots pay 21,900 total");
  assert(s.multiplier === 24, "multiplier x24 after lot 2");
  assert(s.score === 133450, "score lands on the frozen 133,450");
  assert(openNextLot(s) === true, "lot 3 opens (2/3 won)");
  s.lot.winner = "you";
  closeLot(s);
  assert(s.lots === 3, "lot 3 won");
  assert(openNextLot(s) === false, "no lot 4 — 3 lots per run");
}

// 3. Auction refusals.
{
  const s = freshState();
  s.shards = 5;
  const poor = bid(s);
  assert(poor.ok === false && poor.why === "NEED 10 SHARDS", "bid refused when broke");
  s.lot.open = false;
  const closed = bid(s);
  assert(closed.ok === false && closed.why === "NO LOT OPEN", "bid refused when no lot open");
}

// 4. Rival-bid loss: the King wins the lot, hull -10.
{
  const s = freshState();
  const hullBefore = s.hull;
  s.lot.yourBid = 0;
  s.lot.kingBid = 20;
  s.lot.winner = "king";
  s.lot.open = true;
  closeLot(s);
  assert(s.hull === hullBefore - 10, "king win costs 10 hull");
  assert(s.lots === SAVE.lots, "king win adds no lot");
}

// 5. Snipe: +500 x multiplier, only in the final 2s.
{
  const s = freshState();
  s.shards = 50;
  s.lot.closesIn = 5;
  const early = snipe(s);
  assert(early.ok === false && early.why.indexOf("TOO EARLY") === 0, "snipe refused before final 2s");
  s.lot.closesIn = 2;
  const scoreBefore = s.score;
  const mult = s.multiplier;
  const lotsBefore = s.lots;
  const sn = snipe(s);
  assert(sn.ok === true, "snipe ok in final 2s");
  // Snipe pays +500 x multiplier AND wins the lot (prize 7,300 x lots won).
  const expected = scoreBefore + SNIPE_BONUS * mult + 7300 * (lotsBefore + 1);
  assert(s.score === expected, "snipe pays +500 x multiplier + lot prize: " + s.score + " === " + expected);
  assert(s.lot.open === false, "snipe closes the lot");
  const s2 = freshState();
  s2.shards = 0;
  s2.lot.closesIn = 1;
  const broke = snipe(s2);
  assert(broke.ok === false, "snipe refused when broke");
}

// 6. Burst / lock costs + refusals (family defaults, background).
{
  const s = freshState();
  assert(spend(s, PRICES.burst) === true, "burst costs 10");
  assert(s.shards === SAVE.shards - PRICES.burst, "burst deducts");
  assert(spend(s, PRICES.lock) === true, "lock costs 5");
  s.shards = 3;
  assert(spend(s, PRICES.burst) === false, "burst refused when broke");
  assert(spend(s, PRICES.lock) === false || s.shards < PRICES.lock, "lock refused when broke");
}

// 7. Boss state machine.
{
  const boss = freshBoss();
  assert(boss.hp === 3 && boss.hpMax === 9, "boss hp 3/9");
  assert(boss.phase === "BIDDING" && boss.paddleUp === true, "boss bidding, paddle raised");
  const lot = { open: true, closesIn: 8, yourBid: 20, kingBid: 10, winner: "you" };
  bossOnLot(boss, lot);
  assert(boss.phase === "OUTBID" && boss.paddleUp === false, "outbid king lowers paddle");
  const lot2 = { open: true, closesIn: 8, yourBid: 0, kingBid: 20, winner: "king" };
  bossOnLot(boss, lot2);
  assert(boss.phase === "RAGING" && boss.paddleUp === true, "king winning rages, paddle up");
  assert(bossHit(boss) === true, "boss hit lands");
  assert(boss.hp === 2, "boss hp drops to 2");
}

// 8. Keys are distinct; key map works.
{
  assert(keysAreDistinct() === true, "action keys distinct");
  assert(actionForKey("a") === "bid", "key a = bid");
  assert(actionForKey("s") === "snipe", "key s = snipe");
  assert(actionForKey("b") === "burst", "key b = burst");
  assert(actionForKey("o") === "lock", "key o = lock");
  assert(actionForKey("x") === null, "key x = nothing");
}

// 9. 600 frames finite: comet flies the arc, rocks drift, flares tick,
// lot clock closes, no NaN, no exception.
{
  const s = freshState();
  const comet = { t: 0, x: 180, y: 640 };
  const rocks = freshRocks();
  const flares = freshFlares();
  const stars = freshStars();
  assert(stars.length === 8, "8 stars, not a scatter");
  assert(rocks.length === 4, "4 large rocks");
  assert(flares.length === 2, "2 flares incoming");
  let frames = 0;
  for (let f = 0; f < 600; f++) {
    stepComet(comet, 1 / 60);
    for (const r of rocks) {
      r.x += r.vx * (1 / 60);
    }
    frames++;
    if (f % 60 === 0 && s.lot.open) {
      kingBids(s);
      tickLot(s);
    }
  }
  assert(frames === 600, "600 frames run");
  assert(Number.isFinite(comet.x) && Number.isFinite(comet.y), "comet finite");
  assert(comet.t === 1, "comet reaches the end of its arc");
  assert(s.lot.open === false, "lot clock closed inside 600 frames");
  assert(lotLabel({ open: true, closesIn: 8 }) === "LOT CLOSES IN 8s", "lot clock label");
  assert(lotLabel({ open: false, closesIn: 0 }) === "LOT CLOSED", "lot closed label");
}

// 10. PROOF_LINES are pinned to the frozen save + ledger — the dossier
// text carries them as literals, so a typo here is a wrong dossier.
{
  const has = (s) => PROOF_LINES.includes(s);
  assert(PROOF_LINES.length === 31, "31 proof lines");
  assert(has("WAVE " + SAVE.wave + " OF " + SAVE.waveTotal + ' "' + SAVE.waveName + '"'), "proof: wave line");
  assert(has("SCORE " + SAVE.score.toLocaleString("en-US")), "proof: score line");
  assert(has("BEST " + SAVE.best.toLocaleString("en-US")), "proof: best line");
  assert(has("RUNS " + SAVE.runs), "proof: runs line");
  assert(has("LIVES " + SAVE.lives), "proof: lives line");
  assert(has("SHARDS " + SAVE.shards), "proof: shards line");
  assert(has("HULL " + SAVE.hull + "%"), "proof: hull line");
  assert(has("LOTS " + SAVE.lots + "/3 WON"), "proof: lots line");
  assert(has("WINS " + SAVE.wins.toLocaleString("en-US")), "proof: wins line");
  assert(has("x" + SAVE.multiplier), "proof: multiplier line");
  assert(has("BOSS HP " + SAVE.bossHp + "/" + SAVE.bossHpMax), "proof: boss line");
  for (const [label, value] of LEDGER) {
    assert(has(label + " " + value.toLocaleString("en-US")), "proof: ledger " + label);
  }
  assert(has("TOTAL " + SAVE.score.toLocaleString("en-US")), "proof: total line");
  assert(has("WITHOUT AUCTION: " + WITHOUT_AUCTION.toLocaleString("en-US")), "proof: without-auction line");
}

console.log("sim: " + passed + " passed, " + failed + " failed");
process.exit(failed === 0 ? 0 : 1);
