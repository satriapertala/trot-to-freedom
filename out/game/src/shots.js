// The screenshot scenes behind ?shot=title|play|caught|escaped. Each plays the real rules forward
// from a fresh world for a fixed number of steps, steered by a simple autopilot (dodge hazards,
// chase corn, slide under hanging knives), so the frame is what a real run looks like and the
// same seed always paints the same frame.
import { ESCAPE_DISTANCE, STEP, TURKEY, VIEW } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 2;
const PLAY_SECONDS = 30;
const CAUGHT_SECONDS = 90;
const ESCAPED_SECONDS = 200;
const SAMPLE = 1 / 30;
const HORIZON = 0.30;

/** Seconds until moving with `jump` (flapping now) or `duck` runs into something; Infinity if never. */
function timeToHit(state, duck, flap, horizon) {
  const t = state.turkey;
  for (let time = SAMPLE; time <= horizon; time += SAMPLE) {
    // Where the turkey will be: flapping lifts then falls; ducking shrinks and stays grounded.
    const fall = (y0, vy0, dt) => {
      const vy = vy0 + TURKEY.gravity * dt;
      const y = y0 + vy * dt;
      return y + t.height >= VIEW.ground ? { y: VIEW.ground - t.height, vy: 0 } : { y, vy };
    };
    let y = t.y, vy = flap && t.flaps < 2 ? -TURKEY.jumpSpeed : t.vy;
    let height = duck && y + t.height >= VIEW.ground ? 34 : t.height;
    if (duck && y + t.height >= VIEW.ground) y = VIEW.ground - height;
    for (let up = SAMPLE; up <= time; up += SAMPLE) {
      const nxt = fall(y, vy, SAMPLE);
      y = nxt.y; vy = nxt.vy;
    }
    for (const e of state.entities) {
      const ex = e.x - 300 * time;
      if (e.kind === 'corn' || e.kind === 'berry') continue;
      if (ex < t.x + t.width && ex + e.width > t.x && e.y < y + height && e.y + e.height > y) return time;
    }
  }
  return Infinity;
}

export function autopilot(state) {
  // Kind-aware reflexes: knives hang at head height so the answer is a slide; ground blocks and
  // rolling ovens need a flap. React as soon as the hazard is half a second out; else stay.
  const t = state.turkey;
  const grounded = t.y + t.height >= VIEW.ground;
  for (const e of state.entities) {
    if (e.kind === 'corn' || e.kind === 'berry') continue;
    const entry = (e.x - (t.x + t.width)) / TURKEY.runSpeed;
    const danger = Math.max(0, (e.x + e.width - t.x) / TURKEY.runSpeed);
    if (danger < 0 || entry > 0.30) continue;
    if (e.kind === 'knife') {
      if (grounded) return { duck: true, flap: false };
    } else {
      if (grounded) return { duck: false, flap: true };
      if (t.flaps < 2 && entry < 0.2) return { duck: false, flap: true };
    }
  }
  return { duck: false, flap: false };
}

/**
 * Stage `world` for the named scene and return the screen to draw plus the score to show.
 * `caught` plays until the farmer closes in; `escaped` plays an autopilot run all the way out.
 */
export function stageShot(name, world) {
  world.reset();
  const st = world.state;
  if (name === 'title') {
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) world.step(STEP, { ducking: () => false, sprinting: () => false, nextAction: () => 0 }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'caught' ? CAUGHT_SECONDS : name === 'escaped' ? ESCAPED_SECONDS : PLAY_SECONDS;
  const sloppy = name === 'caught'; // a hurried pilot who misses slides, so the farmer wins
  for (let i = 0; i < limit / STEP; i += 1) {
    const plan = sloppy ? { duck: false, flap: i % 120 < 30 } : autopilot(st);
    let queued = plan.flap ? 1 : 0;
    const actions = {
      ducking: () => plan.duck,
      sprinting: () => false,
      nextAction: () => { const a = queued; queued = 0; return a; },
    };
    if (world.step(STEP, actions, false) & EVENT_OVER) break;
  }
  const over = st.over !== 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: st.score, escaped: st.over === 2 };
}
