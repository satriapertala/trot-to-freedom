// Keyboard and mouse: jump (Space / W / Up / click), duck (S / Down), sprint (Shift) and the
// menu confirm (Enter or click). Presses are latched into actions the world consumes one frame
// at a time, so a tap between simulation steps is never lost.
export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_SPRINT = 4;
export const ACTION_CONFIRM = 8;

export function createInput(canvas) {
  const held = { duck: false, sprint: false };
  const latched = [];
  let confirmLatch = false;

  function push(action) { latched.push(action); }

  window.addEventListener('keydown', (e) => {
    switch (e.code) {
      case 'Space': case 'KeyW': case 'ArrowUp': e.preventDefault(); push(ACTION_JUMP); break;
      case 'KeyS': case 'ArrowDown': e.preventDefault(); held.duck = true; break;
      case 'ShiftLeft': case 'ShiftRight': held.sprint = true; break;
      case 'Enter': confirmLatch = true; break;
      default: break;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyS' || e.code === 'ArrowDown') held.duck = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') held.sprint = false;
  });
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); push(ACTION_JUMP); confirmLatch = true; });

  return {
    /** Consume the next latched action, or 0. */
    nextAction() { return latched.length > 0 ? latched.shift() : 0; },
    confirmPressed() { const p = confirmLatch; confirmLatch = false; return p; },
    ducking() { return held.duck; },
    sprinting() { return held.sprint; },
  };
}
