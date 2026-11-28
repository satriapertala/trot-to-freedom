// The simulation: one state object stepped in fixed 1/60 s increments. The turkey runs right in
// place while the scenery scrolls; the farmer chases from behind, the gap shrinking on hazard
// hits; the run ends caught (gap too small) or escaped (distance reaches the kitchen door).
// Every collision, spawn and stage change fires a bit flag so main.js and shots.js can react.
import { ESCAPE_DISTANCE, FARMER, HAZARDS, LIVES, PICKUP, STEP, STAGES, TURKEY, VIEW } from './config.js';

export const EVENT_JUMP = 1;
export const EVENT_PICKUP = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;
export const EVENT_STAGE = 16;

const OVER_CAUGHT = 1;
const OVER_ESCAPED = 2;

function spawnableKinds(stageId) {
  if (stageId === 'farmyard') return ['hay', 'fork', 'corn', 'corn', 'berry'];
  if (stageId === 'barn') return ['hay', 'fork', 'knife', 'corn', 'corn', 'berry'];
  return ['knife', 'oven', 'fork', 'corn', 'berry', 'knife'];
}

function makeEntity(kind, x, random) {
  if (kind === 'corn' || kind === 'berry') {
    const spec = PICKUP[kind];
    return { kind, x, y: VIEW.ground - spec.height - random.range(20, 150), width: spec.width, height: spec.height, dead: false };
  }
  const spec = HAZARDS[kind];
  // Knives hang at head height so the only way past is a slide; ovens roll low so the only way
  // past is a jump. Forks and hay are ground blocks to clear.
  const y = kind === 'knife'
    ? VIEW.ground - spec.height - 34
    : VIEW.ground - spec.height;
  return { kind, x, y, width: spec.width, height: spec.height, dead: false, spin: random.range(0, Math.PI * 2) };
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  let events = 0;
  const state = {
    seed: random.seed,
    random,
    distance: 0,
    score: 0,
    lives: LIVES,
    stamina: TURKEY.staminaMax,
    stageIndex: 0,
    stage: STAGES[0],
    farmerGap: FARMER.safeGap + 80,
    over: 0,
    elapsed: 0,
    turkey: { x: 170, y: VIEW.ground - TURKEY.bodyHeight, vy: 0, width: TURKEY.bodyWidth, height: TURKEY.bodyHeight, ducking: false, flaps: 0, runPhase: 0, hurtFlash: 0 },
    entities: [],
    nextSpawnX: 500,
    floaters: [], // rising score/pickup captions
    shake: 0,
  };

  // -- one fixed step ------------------------------------------------------
  function step(dt, actions, effectsOn) {
    const st = state;
    events = 0;
    if (st.over !== 0) return events;
    st.elapsed += dt;

    const sprinting = effectsOn ? false : actions.sprinting() && st.stamina > 1;
    if (sprinting) st.stamina = Math.max(0, st.stamina - TURKEY.staminaDrain * dt);
    else st.stamina = Math.min(TURKEY.staminaMax, st.stamina + TURKEY.staminaRegen * dt);

    const speed = sprinting ? TURKEY.sprintSpeed : TURKEY.runSpeed;
    st.distance += speed * dt / 10; // 10 px of scroll = 1 metre

    // Stage transitions
    while (st.stageIndex + 1 < STAGES.length && st.distance >= st.stage.endsAt) {
      st.stageIndex += 1;
      st.stage = STAGES[st.stageIndex];
      events |= EVENT_STAGE;
    }
    if (st.distance >= ESCAPE_DISTANCE) {
      st.over = OVER_ESCAPED;
      st.score += 500;
      events |= EVENT_OVER;
      return events;
    }

    // Vertical motion and duck: settle the posture against the ground first, so a flap out of a
    // slide (or a landing) is not eaten by the standing-height clamp right after it.
    const t = st.turkey;
    t.ducking = !effectsOn && actions.ducking() && t.y + t.height >= VIEW.ground;
    t.height = t.ducking ? TURKEY.duckHeight : TURKEY.bodyHeight;
    if (t.ducking) t.y = VIEW.ground - TURKEY.duckHeight; // a slide hugs the ground, clearing hanging knives
    else if (t.vy >= 0 && t.y + TURKEY.bodyHeight >= VIEW.ground) t.y = VIEW.ground - TURKEY.bodyHeight;
    if (!effectsOn) {
      let action;
      while ((action = actions.nextAction()) !== 0) {
        if (action & 1 /* ACTION_JUMP */ && t.flaps < 2) {
          t.vy = t.flaps === 0 ? -TURKEY.jumpSpeed : -TURKEY.flapSpeed;
          t.flaps += 1;
          events |= EVENT_JUMP;
        }
      }
    }
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y + t.height >= VIEW.ground) { t.y = VIEW.ground - t.height; t.vy = 0; t.flaps = 0; }
    t.runPhase += speed * dt * 0.04;
    if (t.hurtFlash > 0) t.hurtFlash -= dt;

    // Spawning keeps pace with the stage's difficulty: denser later, never closer than a jump.
    while (st.nextSpawnX < VIEW.width + 400) {
      let kind = st.random.pick(spawnableKinds(st.stage.id));
      // Fairness rule: never hang a knife right behind (or in front of) a ground block — a combo
      // no flap-or-slide choice can clear. Swap the pick for corn instead.
      const groundKind = kind !== 'knife' && kind !== 'corn' && kind !== 'berry';
      const lastGround = st.entities.length > 0 && (() => { const p = st.entities[st.entities.length - 1]; return p.kind !== 'knife' && p.kind !== 'corn' && p.kind !== 'berry'; })();
      if (groundKind === lastGround && (groundKind || kind === 'knife')) kind = 'corn';
      st.entities.push(makeEntity(kind, st.nextSpawnX, st.random));
      const density = st.stageIndex === 0 ? 420 : st.stageIndex === 1 ? 360 : 330;
      st.nextSpawnX += density * st.random.range(0.75, 1.3);
    }

    // Entities scroll left at the world speed (oven rolls faster toward the turkey).
    for (const e of st.entities) {
      e.x -= speed * dt * (e.kind === 'oven' ? 1.35 : 1);
      if (e.kind === 'knife') e.spin += dt * 9;
      if (e.x + e.width < -40) e.dead = true;
    }
    st.entities = st.entities.filter((e) => !e.dead);
    st.nextSpawnX -= speed * dt;

    // Collisions
    const box = { x: t.x + 6, y: t.y, width: t.width - 12, height: t.height };
    for (const e of st.entities) {
      if (overlaps(box, e)) {
        if (e.kind === 'corn' || e.kind === 'berry') {
          e.dead = true;
          events |= EVENT_PICKUP;
          if (e.kind === 'corn') { st.score += PICKUP.corn.score; st.floaters.push({ x: e.x, y: e.y, text: '+25', life: 0.9 }); }
          else { st.stamina = Math.min(TURKEY.staminaMax, st.stamina + PICKUP.berry.stamina); st.floaters.push({ x: e.x, y: e.y, text: '+stamina', life: 0.9 }); }
        } else if (t.hurtFlash <= 0) {
          e.dead = true;
          st.lives -= 1;
          st.farmerGap = Math.max(FARMER.catchGap, st.farmerGap - FARMER.hitClose);
          t.hurtFlash = 1.1;
          st.shake = 0.4;
          events |= EVENT_HIT;
          if (st.lives <= 0) { st.over = OVER_CAUGHT; events |= EVENT_OVER; return events; }
        }
      }
    }

    // The farmer: creeps closer always, is held off by a clean sprint.
    if (sprinting) st.farmerGap = Math.min(FARMER.safeGap + 120, st.farmerGap + FARMER.sprintOpen * dt);
    else st.farmerGap = Math.max(FARMER.catchGap, st.farmerGap - FARMER.creep * dt);
    if (st.farmerGap <= FARMER.catchGap) { st.over = OVER_CAUGHT; events |= EVENT_OVER; return events; }

    // Floating captions and screen shake decay
    for (const f of st.floaters) { f.life -= dt; f.y -= 40 * dt; }
    st.floaters = st.floaters.filter((f) => f.life > 0);
    if (st.shake > 0) st.shake = Math.max(0, st.shake - dt);

    return events;
  }

  function reset() {
    state.distance = 0; state.score = 0; state.lives = LIVES;
    state.stamina = TURKEY.staminaMax; state.stageIndex = 0; state.stage = STAGES[0];
    state.farmerGap = FARMER.safeGap + 80; state.over = 0; state.elapsed = 0;
    state.turkey.y = VIEW.ground - TURKEY.bodyHeight; state.turkey.vy = 0;
    state.turkey.ducking = false; state.turkey.flaps = 0; state.turkey.hurtFlash = 0;
    state.entities = []; state.nextSpawnX = 500; state.floaters = []; state.shake = 0;
  }

  return { state, step, reset };
}

export const OVER_KIND_CAUGHT = OVER_CAUGHT;
export const OVER_KIND_ESCAPED = OVER_ESCAPED;
export const METRES_PER_PX = 10;
export { STEP as SIM_STEP };
