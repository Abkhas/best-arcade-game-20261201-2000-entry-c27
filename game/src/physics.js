// VOID AUCTION — physics.js
// One clear job: the slingshot. The comet flies a quadratic Bezier
// arc; the trail is the same curve the cover freezes mid-flight.

import { trailPoint } from "./state.js";

// Advance the comet one frame along its arc. t in [0, 1].
export function stepComet(comet, dt) {
  comet.t = Math.min(1, comet.t + dt * 0.55);
  const p = trailPoint(comet.t);
  comet.x = p.x;
  comet.y = p.y;
  return comet;
}

// The full trail arc as a list of points (for the renderer).
export function trailArc(steps) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    pts.push(trailPoint(i / steps));
  }
  return pts;
}

// A rock drifts slowly across the field; it is a hazard, not scenery.
export function stepRock(rock, dt) {
  rock.x += rock.vx * dt;
  rock.y += rock.vy * dt;
  if (rock.x < -80) rock.x = 1360;
  if (rock.x > 1360) rock.x = -80;
  return rock;
}
