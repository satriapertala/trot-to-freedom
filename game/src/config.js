// Tuning constants for Trot to Freedom. Every number the game feels lives here, so balancing is
// one file: speeds, the farmer's pursuit physics, hazard density per stage and the stage table.

export const VIEW = { width: 960, height: 540, ground: 460 };

// The turkey's own motion. Sprint is a stamina burn; flap is a double jump with air control.
export const TURKEY = {
  runSpeed: 300,          // px/s the world scrolls past
  sprintSpeed: 460,       // px/s while Shift is held
  staminaMax: 100,        // sprint seconds x sprintDrain
  staminaDrain: 30,       // per second sprinting
  staminaRegen: 14,       // per second not sprinting
  jumpSpeed: 640,         // px/s of the first flap
  flapSpeed: 560,         // px/s of the second flap
  gravity: 1300,          // px/s^2
  duckHeight: 34,         // hitbox height while sliding
  bodyWidth: 58,
  bodyHeight: 52,
};

// The farmer chases from the left of the screen; the gap is the panic meter.
export const FARMER = {
  safeGap: 300,           // px of screen-space gap when things go well
  catchGap: 60,           // closer than this and the run ends, caught
  creep: 3.5,             // px/s the farmer gains by himself
  hitClose: 100,          // px the farmer gains on a hazard hit
  sprintOpen: 80,         // px the turkey opens while sprinting clean
};

// Distance (metres) at which each stage takes over. The run is the escape to the kitchen door.
export const STAGES = [
  { id: 'farmyard', name: 'The Farmyard', endsAt: 450, tint: '#e8a24b' },
  { id: 'barn', name: 'The Barn', endsAt: 1000, tint: '#a34b32' },
  { id: 'kitchen', name: "Grandma's Kitchen", endsAt: 1600, tint: '#c9b18a' },
];
export const ESCAPE_DISTANCE = 1600; // metres to freedom

export const HAZARDS = {
  knife: { width: 70, height: 16, damage: 1 },
  oven: { width: 84, height: 62, damage: 1 },
  fork: { width: 26, height: 62, damage: 1 },
  hay: { width: 58, height: 40, damage: 1 },
};

export const PICKUP = { corn: { width: 30, height: 46, score: 25 }, berry: { width: 26, height: 26, stamina: 35 } };

export const LIVES = 3;
export const STEP = 1 / 60;
export const BEST_KEY = 'trot-to-freedom-best';
