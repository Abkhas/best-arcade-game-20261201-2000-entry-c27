// VOID AUCTION — main.js
// One clear job: wire the game together. Canvas setup, the loop,
// input dispatch, and the four views the dossier renders.

import { STAGE, SAVE } from "./config.js";
import { freshState } from "./state.js";
import { bid, snipe, kingBids, tickLot, openNextLot } from "./auction.js";
import { freshBoss, bossOnLot } from "./boss.js";
import { freshRocks, freshFlares, freshStars } from "./world.js";
import { actionForKey } from "./input.js";
import { drawCover, drawCards, drawGameOver, drawMoment } from "./render.js";

export function createGame(canvas) {
  const ctx = canvas.getContext("2d");
  canvas.width = STAGE.w;
  canvas.height = STAGE.h;
  const state = freshState();
  const boss = freshBoss();
  const rocks = freshRocks();
  const flares = freshFlares();
  const stars = freshStars();
  const comet = { t: 0.55, x: 640, y: 380 }; // frozen mid-slingshot
  let seconds = 0;

  function dispatch(action) {
    if (action === "bid") return bid(state);
    if (action === "snipe") return snipe(state);
    return { ok: false, why: "NO-OP" };
  }

  function frame() {
    bossOnLot(boss, state.lot);
    drawCover(ctx, { stars, rocks, flares, state, boss, comet });
    return state;
  }

  function tick(dt) {
    seconds += dt;
    if (seconds >= 1) {
      seconds -= 1;
      if (state.lot.open) {
        kingBids(state);
        tickLot(state);
        if (!state.lot.open) openNextLot(state);
      }
    }
    frame();
  }

  canvas.addEventListener("keydown", (e) => {
    const action = actionForKey(e.key);
    if (action) dispatch(action);
  });

  return { state, boss, frame, tick, dispatch };
}

// The four dossier views, drawn on demand for the shots.
export function drawView(ctx, kind) {
  const stars = freshStars();
  const rocks = freshRocks();
  const flares = freshFlares();
  if (kind === "cover") drawCover(ctx, { stars, rocks, flares });
  else if (kind === "pick") drawCards(ctx);
  else if (kind === "over") drawGameOver(ctx);
  else if (kind === "moment") drawMoment(ctx, stars, rocks);
  return kind;
}

export { SAVE };
