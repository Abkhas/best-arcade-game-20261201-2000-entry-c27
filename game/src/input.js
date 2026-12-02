// VOID AUCTION — input.js
// One clear job: the keys. [A] BID, [S] SNIPE, [B] BURST,
// [O] ORBIT LOCK. Four distinct keys, no collision.

export const KEYS = Object.freeze({
  bid: "a",
  snipe: "s",
  burst: "b",
  lock: "o",
});

export function keyFor(action) {
  return KEYS[action];
}

// Map a pressed key to an action name, or null if it is not a game key.
export function actionForKey(key) {
  const k = String(key).toLowerCase();
  if (k === KEYS.bid) return "bid";
  if (k === KEYS.snipe) return "snipe";
  if (k === KEYS.burst) return "burst";
  if (k === KEYS.lock) return "lock";
  return null;
}

// Every action key is distinct — a key collision killed a v23 draft.
export function keysAreDistinct() {
  const values = Object.values(KEYS);
  return new Set(values).size === values.length;
}
