// VOID AUCTION — render.js
// One clear job: draw the game on a 2D canvas. Deterministic —
// no random, no Date. The Pillow shot renderer mirrors these exact
// coordinates, so the dossier shots are the game, not a mockup.
//
// Rules learned the hard way: glow is concentric circles (never a
// square-halo gradient image); every sprite gets a gradient wash +
// texture + highlight (no flat circles); the boss is a CREATURE;
// the headline is a SMALL label; the cover shows the game RUNNING.

import { SAVE, LEDGER, WITHOUT_AUCTION, PALETTE, STAGE, LAYOUT, CARDS, SET_BONUS } from "./config.js";
import { trailArc } from "./physics.js";
import { lotLabel } from "./world.js";
import { bossHpLabel } from "./boss.js";

const W = STAGE.w;
const H = STAGE.h;

// Glow as concentric circles with falling alpha. Now that alpha is
// real (Pillow needed a composite fix; canvas always had it), 0.25
// max is a visible halo — 0.06 was nearly invisible.
export function glow(ctx, x, y, r, color, steps) {
  for (let i = steps; i >= 1; i--) {
    const rr = (r * i) / steps;
    ctx.globalAlpha = (0.25 * (steps - i + 1)) / steps;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawField(ctx, stars) {
  ctx.fillStyle = PALETTE.field;
  ctx.fillRect(0, 0, W, H);
  // Deep vignette wash, darker at the edges — subtle, never rings.
  // (An outline wash made violet rings across the whole field.)
  const g = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 800);
  g.addColorStop(0, "rgba(123,77,255,0.05)");
  g.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (const s of stars) {
    ctx.fillStyle = "#FFF6D8";
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTrail(ctx) {
  const pts = trailArc(48);
  ctx.strokeStyle = PALETTE.gold;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // Slingshot anchor: the planet the comet swings from.
  ctx.fillStyle = PALETTE.violetDeep;
  ctx.beginPath();
  ctx.arc(180, 640, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.violetBright;
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawComet(ctx, x, y, r) {
  glow(ctx, x, y, r * 1.8, PALETTE.gold, 5);
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "#FFF3C4");
  g.addColorStop(0.55, PALETTE.gold);
  g.addColorStop(1, PALETTE.goldDeep);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // Texture: ember pits + a hard highlight so it never reads flat.
  ctx.fillStyle = "rgba(184,106,0,0.55)";
  ctx.beginPath(); ctx.arc(x - r * 0.35, y + r * 0.2, r * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.35, r * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.38, r * 0.2, 0, Math.PI * 2); ctx.fill();
}

export function drawPedestal(ctx, x, y) {
  // Violet pedestal: a stepped plinth with a gold rim.
  ctx.fillStyle = PALETTE.violetDeep;
  ctx.fillRect(x - 95, y + 58, 190, 22);
  ctx.fillStyle = "#4A24A8";
  ctx.fillRect(x - 70, y + 30, 140, 28);
  ctx.fillStyle = PALETTE.violet;
  ctx.fillRect(x - 48, y + 6, 96, 24);
  ctx.strokeStyle = PALETTE.violetBright;
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 48, y + 6, 96, 24);
}

export function drawLot(ctx, x, y, r) {
  // The lot: a SHIELD prize, glowing gold, floating over the pedestal.
  glow(ctx, x, y, r * 1.6, PALETTE.gold, 5);
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, "#FFF3C4");
  g.addColorStop(0.5, PALETTE.gold);
  g.addColorStop(1, PALETTE.goldDeep);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.95, y - r * 0.7, x + r * 0.85, y - r * 0.1);
  ctx.quadraticCurveTo(x + r * 0.8, y + r * 0.6, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.8, y + r * 0.6, x - r * 0.85, y - r * 0.1);
  ctx.quadraticCurveTo(x - r * 0.95, y - r * 0.7, x, y - r);
  ctx.fill();
  ctx.strokeStyle = "#FFF6D8";
  ctx.lineWidth = 4;
  ctx.stroke();
  // Shield boss + highlight so it reads as a prize, not a thin circle.
  ctx.fillStyle = PALETTE.goldPale;
  ctx.beginPath(); ctx.arc(x, y - r * 0.1, r * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.45, r * 0.14, 0, Math.PI * 2); ctx.fill();
}

export function drawBoss(ctx, x, y, r, paddleUp) {
  // THE VOID KING — a creature. Face, glowing eyes, gold crown,
  // clawed arms, and a PADDLE raised when he is bidding.
  glow(ctx, x, y, r * 1.4, PALETTE.violet, 5);
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, "#4A376E");
  g.addColorStop(0.6, "#2C204A");
  g.addColorStop(1, "#1A122E");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.violetBright;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Crown: three gold spikes.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.55, y - r * 0.72);
  ctx.lineTo(x - r * 0.55, y - r * 1.25);
  ctx.lineTo(x - r * 0.28, y - r * 0.82);
  ctx.lineTo(x, y - r * 1.35);
  ctx.lineTo(x + r * 0.28, y - r * 0.82);
  ctx.lineTo(x + r * 0.55, y - r * 1.25);
  ctx.lineTo(x + r * 0.55, y - r * 0.72);
  ctx.closePath();
  ctx.fill();
  // Eyes: BIG glowing gold slits with a glint — the face must read
  // as a creature at 256×160, not a smiley.
  ctx.fillStyle = PALETTE.goldBright;
  ctx.beginPath(); ctx.ellipse(x - r * 0.32, y - r * 0.15, r * 0.20, r * 0.12, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + r * 0.32, y - r * 0.15, r * 0.20, r * 0.12, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1A1030";
  ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.15, r * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.32, y - r * 0.15, r * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath(); ctx.arc(x - r * 0.38, y - r * 0.19, r * 0.04, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.26, y - r * 0.19, r * 0.04, 0, Math.PI * 2); ctx.fill();
  // Grin: wide, thick, gold-toothed.
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y + r * 0.28, r * 0.42, 0.25, Math.PI - 0.25);
  ctx.stroke();
  // Clawed arms reaching toward the lot.
  ctx.strokeStyle = "#2E2150";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - r * 0.8, y + r * 0.35); ctx.lineTo(x - r * 1.25, y + r * 0.75); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + r * 0.8, y + r * 0.35); ctx.lineTo(x + r * 1.2, y + r * 0.7); ctx.stroke();
  // Paddle: raised high when bidding, lowered when outbid.
  // On the LEFT side, raised toward the lot — close to the body,
  // clearly held, not a balloon on a string: short thick handle,
  // blade just above the shoulder.
  const px = paddleUp ? x - r * 1.05 : x - r * 0.9;
  const py = paddleUp ? y - r * 1.15 : y - r * 0.6;
  ctx.strokeStyle = "#8A6D2B";
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x - r * 0.9, y - r * 0.5); ctx.lineTo(px, py); ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.ellipse(px, py - 14, 26, 32, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Paddle face: a darker inset + a highlight, so it reads as a
  // paddle, not a balloon.
  ctx.fillStyle = PALETTE.goldDeep;
  ctx.beginPath(); ctx.ellipse(px, py - 14, 18, 22, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.beginPath(); ctx.ellipse(px - 7, py - 24, 5, 7, -0.3, 0, Math.PI * 2); ctx.fill();
}

export function drawRocks(ctx, rocks) {
  for (const rock of rocks) {
    // Light-on-dark: bright rim, shaded face, crater pits.
    const g = ctx.createRadialGradient(
      rock.x - rock.r * 0.3, rock.y - rock.r * 0.35, rock.r * 0.1,
      rock.x, rock.y, rock.r
    );
    g.addColorStop(0, "#5A4A78");
    g.addColorStop(0.6, PALETTE.rockFace);
    g.addColorStop(1, "#241D33");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rockRim;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "rgba(20,14,34,0.6)";
    for (const c of rock.craters) {
      ctx.beginPath();
      ctx.arc(rock.x + c.dx, rock.y + c.dy, c.cr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.arc(rock.x - rock.r * 0.35, rock.y - rock.r * 0.4, rock.r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawFlares(ctx, flares) {
  for (const f of flares) {
    // Incoming flare: a bright streak with a countdown label.
    glow(ctx, f.x, f.y, 46, PALETTE.danger, 5);
    // Solid red core: the flare is a THREAT, it must read as one.
    ctx.fillStyle = "rgba(255,90,90,0.9)";
    ctx.beginPath(); ctx.arc(f.x, f.y, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#FF8A5A";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(f.x - 34, f.y - 20);
    ctx.lineTo(f.x + 30, f.y + 16);
    ctx.stroke();
    ctx.fillStyle = "#FFD0C0";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("FLARE " + f.seconds + "s", f.x, f.y - 34);
  }
}

// HUD: FEW stats, BIG key numbers, one hierarchy. Gold on near-black.
export function drawHud(ctx, view) {
  ctx.textAlign = "left";
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = "bold 54px sans-serif";
  ctx.fillText("SCORE " + SAVE.score.toLocaleString("en-US"), 36, 64);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("WINS " + SAVE.wins.toLocaleString("en-US"), 36, 108);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(
    "WAVE " + SAVE.wave + " OF " + SAVE.waveTotal + "  \"" + SAVE.waveName + "\"",
    36, 142
  );
  ctx.fillText(
    "LIVES " + SAVE.lives + "   SHARDS " + SAVE.shards + "   HULL " + SAVE.hull + "%",
    36, 172
  );
  ctx.textAlign = "right";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("0:57", W - 36, 64);
  ctx.fillText(bossHpLabel({ hp: SAVE.bossHp, hpMax: SAVE.bossHpMax }), W - 36, 96);
  // LOTS + multiplier live bottom-right: the boss crown reaches y=106
  // up top, so the top-right block stops at BOSS HP.
  ctx.fillStyle = PALETTE.violetPale;
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("LOTS " + SAVE.lots + "/" + 3 + "   x" + SAVE.multiplier, W - 36, 690);
  // Lot clock: always on screen, UNDER the pedestal — gold on gold
  // above the lot was unreadable. BID above it, clock below.
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("[A] BID 10", LAYOUT.lot.x, LAYOUT.pedestal.y + 108);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "bold 26px sans-serif";
  ctx.fillText(lotLabel({ open: true, closesIn: 8 }), LAYOUT.lot.x, LAYOUT.pedestal.y + 145);
}

// SMALL headline: a label in the top margin, no larger than the score.
// Centered at x=790 — the clear space between the SCORE block (ends
// ~x456) and the timer (starts ~x1180). Centered at 640 it would
// collide with the SCORE text.
export function drawHeadline(ctx) {
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.violetPale;
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("AUCTION x2 — OUTBID THE KING", 790, 34);
}

export function drawCards(ctx) {
  ctx.fillStyle = PALETTE.field;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = "bold 44px sans-serif";
  ctx.fillText("PICK 1 OF 3", W / 2, 90);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "24px sans-serif";
  ctx.fillText("SHARDS " + SAVE.shards + "   —   CHOOSE YOUR EDGE", W / 2, 130);
  const cw = 300, ch = 380, gap = 60;
  const x0 = (W - (cw * 3 + gap * 2)) / 2;
  CARDS.forEach((card, i) => {
    const x = x0 + i * (cw + gap);
    const y = 180;
    ctx.fillStyle = "#171226";
    ctx.fillRect(x, y, cw, ch);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, cw, ch);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(card.name, x + cw / 2, y + 70);
    ctx.fillStyle = PALETTE.violetPale;
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(card.cost + " SHARDS", x + cw / 2, y + 130);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "22px sans-serif";
    wrapText(ctx, card.effect, x + cw / 2, y + 200, cw - 48, 30);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("[" + (i + 1) + "]", x + cw / 2, y + ch - 36);
  });
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("SET BONUS: " + SET_BONUS, W / 2, 620);
}

function wrapText(ctx, text, cx, y, maxW, lh) {
  const words = text.split(" ");
  const lines = [""];
  for (const w of words) {
    const test = lines[lines.length - 1] + (lines[lines.length - 1] ? " " : "") + w;
    if (ctx.measureText(test).width > maxW) lines.push(w);
    else lines[lines.length - 1] = test;
  }
  lines.forEach((line, i) => ctx.fillText(line, cx, y + i * lh));
}

export function drawGameOver(ctx) {
  ctx.fillStyle = "#0A0910";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = "bold 58px sans-serif";
  ctx.fillText("GAME OVER — OUTBID", W / 2, 96);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("FINAL SCORE " + SAVE.score.toLocaleString("en-US"), W / 2, 148);
  // The 7-line ledger, summing exactly to 133,450.
  ctx.textAlign = "left";
  ctx.font = "28px sans-serif";
  let y = 210;
  for (const [label, value] of LEDGER) {
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(label, 330, y);
    ctx.textAlign = "right";
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(value.toLocaleString("en-US"), 950, y);
    ctx.textAlign = "left";
    y += 42;
  }
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(330, y - 18); ctx.lineTo(950, y - 18); ctx.stroke();
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("TOTAL", 330, y + 16);
  ctx.textAlign = "right";
  ctx.fillText(SAVE.score.toLocaleString("en-US"), 950, y + 16);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.violetPale;
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("WITHOUT AUCTION: " + WITHOUT_AUCTION.toLocaleString("en-US"), W / 2, y + 76);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "24px sans-serif";
  ctx.fillText("LOTS " + SAVE.lots + "/3 WON   —   RUNS " + SAVE.runs, W / 2, y + 116);
}

export function drawMoment(ctx, stars, rocks) {
  drawField(ctx, stars);
  drawRocks(ctx, rocks);
  // The gavel falls: gold light bursting from the pedestal.
  glow(ctx, LAYOUT.pedestal.x, LAYOUT.pedestal.y, 200, PALETTE.gold, 7);
  drawPedestal(ctx, LAYOUT.pedestal.x, LAYOUT.pedestal.y);
  drawLot(ctx, LAYOUT.lot.x, LAYOUT.lot.y, LAYOUT.lot.r);
  // Burst rays.
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(LAYOUT.lot.x + Math.cos(a) * 70, LAYOUT.lot.y + Math.sin(a) * 70);
    ctx.lineTo(LAYOUT.lot.x + Math.cos(a) * 150, LAYOUT.lot.y + Math.sin(a) * 150);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = "bold 64px sans-serif";
  ctx.fillText("SOLD!", W / 2, 130);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 40px sans-serif";
  ctx.fillText("x12 → x24", W / 2, 190);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("THE x2-PASS LOT IS YOURS", W / 2, 695);
}

// Full cover: the game RUNNING in one frame.
export function drawCover(ctx, view) {
  drawField(ctx, view.stars);
  drawTrail(ctx);
  drawRocks(ctx, view.rocks);
  drawPedestal(ctx, LAYOUT.pedestal.x, LAYOUT.pedestal.y);
  drawLot(ctx, LAYOUT.lot.x, LAYOUT.lot.y, LAYOUT.lot.r);
  drawBoss(ctx, LAYOUT.boss.x, LAYOUT.boss.y, LAYOUT.boss.r, true);
  drawComet(ctx, LAYOUT.comet.x, LAYOUT.comet.y, LAYOUT.comet.r);
  drawFlares(ctx, view.flares);
  drawHud(ctx, view);
  drawHeadline(ctx);
}
