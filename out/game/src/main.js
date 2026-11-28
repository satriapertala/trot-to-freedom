// Boot and the one loop: fixed 1/60 s simulation steps, a renderer paint each frame, and the four
// screens (title, play, paused, over) wired to keyboard and mouse. Sounds fire on the event bits
// each step returns. ?seed=N pins the hazard pattern; ?shot=title|play|caught|escaped stages a
// scene instead of running the loop and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_HIT, EVENT_JUMP, EVENT_OVER, EVENT_PICKUP, EVENT_STAGE } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, world.state.elapsed);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let paused = false;

  function onOver() {
    const st = world.state;
    if (st.score > best) { best = st.score; saveBest(best); }
    if (st.over === 2) audio.escaped(); else audio.caught();
    screen = SCREEN_OVER;
    statusLine.textContent = st.over === 2 ? 'Escaped! Press Enter to run again' : 'Caught. Press Enter to try again';
  }

  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    if (!paused) {
      if (screen === SCREEN_TITLE && input.confirmPressed()) {
        world.reset();
        screen = SCREEN_PLAY;
        audio.stage();
      } else if (screen === SCREEN_OVER && input.confirmPressed()) {
        world.reset();
        screen = SCREEN_PLAY;
        audio.stage();
      } else if (screen === SCREEN_PLAY) {
        if (input.confirmPressed()) paused = true;
        accumulator += dt;
        while (accumulator >= STEP && screen === SCREEN_PLAY) {
          accumulator -= STEP;
          const events = world.step(STEP, input, false);
          if (events & EVENT_JUMP) audio.flap();
          if (events & EVENT_PICKUP) audio.pickup();
          if (events & EVENT_HIT) audio.hit();
          if (events & EVENT_STAGE) audio.stage();
          if (events & EVENT_OVER) onOver();
        }
      }
    } else if (input.confirmPressed()) paused = false;
    renderer.draw(world.state, screen, best, performance.now() / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot !== null && shot !== undefined && shot !== '') runShot(shot);
else runGame();
