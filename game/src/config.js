// VOID AUCTION — config.js
// One clear job: every constant the game runs on. Nothing else lives here.
// The save state is FROZEN (brief, entry-c27). Never edit these numbers.

export const SAVE = Object.freeze({
  wave: 12,
  waveTotal: 12,
  waveName: "AUCTION",
  score: 133450,
  best: 138600,
  runs: 66,
  lives: 6,
  shards: 73,
  hull: 72,
  lots: 2,
  lotsTotal: 3,
  wins: 21900,
  multiplier: 24,
  bossHp: 3,
  bossHpMax: 9,
  timer: "0:57",
});

// Ledger — must sum EXACTLY to SAVE.score (133,450).
// 34,800 + 27,300 + 21,900 + 16,400 + 13,700 + 11,100 + 8,250 = 133,450.
export const LEDGER = Object.freeze([
  ["SLINGSHOT CHAIN", 34800],
  ["STAR SHARDS", 27300],
  ["AUCTION WINS", 21900],
  ["PERFECT BIDS", 16400],
  ["WAVE CLEARS", 13700],
  ["BOSS DAMAGE", 11100],
  ["FLARE DODGES", 8250],
]);
export const WITHOUT_AUCTION = 111550; // 133,450 - 21,900

// Priced actions. BID is the verb; SNIPE is the escape valve;
// BURST and ORBIT LOCK are the family defaults, background only.
export const PRICES = Object.freeze({
  bid: 10, // [A] BID — bid for the lot on the block
  snipe: 5, // [S] SNIPE — last-second bid, +500 x multiplier
  burst: 10, // [B] BURST — family default
  lock: 5, // [O] ORBIT LOCK — family default
});
export const SNIPE_BONUS = 500;
export const LOT_CLOSE_SECONDS = 8; // lot closes in 8s
export const SNIPE_WINDOW_SECONDS = 2; // snipe only in the final 2s
export const RIVAL_WIN_HULL_DAMAGE = 10; // Void King wins the lot: hull -10
export const LOTS_PER_RUN = 3;

// Pick-1-of-3 cards (decision shot).
export const CARDS = Object.freeze([
  { name: "CHEAPER BID", cost: 15, effect: "BID COSTS 5, NOT 10" },
  { name: "+1 LOT SLOT", cost: 20, effect: "4 LOTS PER RUN" },
  { name: "LONGER AUCTION", cost: 10, effect: "LOTS STAY OPEN 12s, NOT 8s" },
]);
export const SET_BONUS = "TWO BID CARDS — ONE BID IS FREE";

// Palette — near-black + bright gold + violet. No cyan (v27), no
// amber/teal (v26), no molten orange (v12), no lime (v25), no pale field.
export const PALETTE = Object.freeze({
  field: "#0B0B12",
  fieldDeep: "#07070C",
  gold: "#FFC93C",
  goldBright: "#FFD76A",
  goldDeep: "#E8A800",
  goldPale: "#FFE9A8",
  violet: "#7B4DFF",
  violetBright: "#9B6DFF",
  violetDeep: "#5A2EC8",
  violetPale: "#C9B3FF",
  ink: "#F5F0DC",
  muted: "#B8B2A0",
  rockFace: "#3A3347",
  rockRim: "#C9B8E8",
  danger: "#FF5A5A",
});

// Field layout (1280x720 stage). Few LARGE bright elements, not a scatter.
export const STAGE = Object.freeze({ w: 1280, h: 720 });
export const LAYOUT = Object.freeze({
  comet: { x: 640, y: 380, r: 58 }, // BIG gold fireball, mid-slingshot
  pedestal: { x: 880, y: 470 }, // violet pedestal + glowing gold lot
  lot: { x: 880, y: 392, r: 46 },
  boss: { x: 1075, y: 225, r: 88 }, // BIG creature, paddle RAISED (left, toward the lot)
  rocks: [
    { x: 210, y: 500, r: 64 },
    { x: 420, y: 600, r: 48 },
    { x: 1080, y: 560, r: 56 },
    { x: 180, y: 250, r: 40 },
  ],
  flare: { x: 520, y: 180, seconds: 5 },
  trail: { from: [180, 640], ctrl: [360, 300], to: [640, 380] },
});
