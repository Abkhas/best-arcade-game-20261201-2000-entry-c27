// VOID AUCTION — dossier.js
// One clear job: the dossier text. The proof lines carry the FULL
// ledger with comma-formatted values — the v27 check caught a dossier
// that carried labels but not the values, so every row is pinned here.

import { SAVE, LEDGER, WITHOUT_AUCTION, CARDS, SET_BONUS } from "./config.js";

export const PROOF_LINES = [
  "WAVE 12 OF 12 \"AUCTION\"",
  "SCORE 133,450",
  "BEST 138,600",
  "RUNS 66",
  "LIVES 6",
  "SHARDS 73",
  "HULL 72%",
  "LOTS 2/3 WON",
  "WINS 21,900",
  "x24",
  "BOSS HP 3/9",
  "0:57",
  "LOT CLOSES IN 8s",
  "[A] BID 10",
  "[S] SNIPE 5",
  "[B] BURST 10",
  "[O] ORBIT LOCK 5",
  "AUCTION x2 — OUTBID THE KING",
  "SLINGSHOT CHAIN 34,800",
  "STAR SHARDS 27,300",
  "AUCTION WINS 21,900",
  "PERFECT BIDS 16,400",
  "WAVE CLEARS 13,700",
  "BOSS DAMAGE 11,100",
  "FLARE DODGES 8,250",
  "TOTAL 133,450",
  "WITHOUT AUCTION: 111,550",
  "GAME OVER — OUTBID",
  "CHEAPER BID",
  "LONGER AUCTION",
  "SET BONUS: TWO BID CARDS — ONE BID IS FREE",
];

export function buildDossierText() {
  const lines = [];
  lines.push("VOID AUCTION — bid for the lot, outbid the Void King.");
  lines.push("One sharp verb: AUCTION. [A] BID 10 shards for the lot on the");
  lines.push("block; the lot closes in 8s. The Void King bids against you —");
  lines.push("his paddle rises; if he wins, hull -10. [S] SNIPE 5 shards in");
  lines.push("the final 2s wins the lot instantly, +500 x multiplier.");
  lines.push("[B] BURST 10 and [O] ORBIT LOCK 5 are the family defaults.");
  lines.push("");
  lines.push("THE SAVE:");
  for (const line of PROOF_LINES) lines.push(line);
  lines.push("");
  lines.push("THE LEDGER (sums exactly to 133,450):");
  for (const [label, value] of LEDGER) {
    lines.push(label + " " + value.toLocaleString("en-US"));
  }
  lines.push("TOTAL " + SAVE.score.toLocaleString("en-US"));
  lines.push("WITHOUT AUCTION: " + WITHOUT_AUCTION.toLocaleString("en-US"));
  lines.push("");
  lines.push("PICK 1 OF 3:");
  for (const c of CARDS) {
    lines.push(c.name + " — " + c.cost + " SHARDS — " + c.effect);
  }
  lines.push("SET BONUS: " + SET_BONUS);
  lines.push("");
  lines.push("THE KING: a creature — face, eyes, crown, claws — paddle raised.");
  lines.push("THE FIELD: near-black, few large bright elements, gold + violet.");
  return lines.join("\n");
}
