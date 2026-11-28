// All painting: layered parallax scenery per stage, hand-drawn canvas sprites for the turkey,
// the farmer and every hazard, the HUD (score, metres, lives, stamina, farmer gap) and the
// title, paused and end screens. No image files — every pixel is drawn here.
import { ESCAPE_DISTANCE, FARMER, STAGES, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const SKY = {
  farmyard: ['#f6c25e', '#e88a3a'],
  barn: ['#8a4a5e', '#d97a48'],
  kitchen: ['#3a2c3e', '#b0563a'],
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function drawTurkey(ctx, t, phase) {
  ctx.save();
  ctx.translate(t.x + t.width / 2, t.y + t.height);
  const bob = Math.sin(phase * 6) * 2;
  ctx.translate(0, bob);
  if (t.hurtFlash > 0) ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t.hurtFlash * 40);
  // Tail fan
  ctx.fillStyle = '#8c4a2f';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-14, -t.height + 6);
    ctx.rotate(i * 0.34);
    ctx.beginPath();
    ctx.ellipse(0, -14, 8, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body
  ctx.fillStyle = '#6b3a20';
  ctx.beginPath();
  ctx.ellipse(0, -t.height / 2, t.width / 2, t.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly highlight
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.ellipse(2, -t.height / 2 + 6, t.width / 2.6, t.height / 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing
  ctx.fillStyle = '#4f2a16';
  ctx.beginPath();
  ctx.ellipse(-4, -t.height / 2 + 2, 14, 9, Math.sin(phase * 8) * 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head and snood
  ctx.fillStyle = '#a05028';
  ctx.beginPath();
  ctx.arc(16, -t.height - 2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d43b3b';
  ctx.beginPath();
  ctx.ellipse(24, -t.height - 8, 3, 8, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.moveTo(24, -t.height - 2);
  ctx.lineTo(34, -t.height + 1);
  ctx.lineTo(24, -t.height + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(19, -t.height - 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(20, -t.height - 4, 1.5, 0, Math.PI * 2);
  ctx.fill();
  // Legs
  ctx.strokeStyle = '#e8a24b';
  ctx.lineWidth = 3;
  const swing = Math.sin(phase * 10) * 6;
  ctx.beginPath();
  ctx.moveTo(-6, -6); ctx.lineTo(-6 + swing, 0); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, -6); ctx.lineTo(6 - swing, 0); ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, gap, phase) {
  const x = -70 - gap * 0.25;
  const y = VIEW.ground;
  ctx.save();
  ctx.translate(x, y);
  const lunge = Math.sin(phase * 8) * 3;
  // Legs
  ctx.strokeStyle = '#33415c';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(6, -40); ctx.lineTo(2 + lunge, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -40); ctx.lineTo(16 - lunge, 0); ctx.stroke();
  // Overalls
  ctx.fillStyle = '#3f5d8a';
  roundRect(ctx, 0, -76, 22, 40, 6);
  // Shirt + head
  ctx.fillStyle = '#c95d2a';
  roundRect(ctx, -2, -96, 26, 24, 5);
  ctx.fillStyle = '#e0b090';
  ctx.beginPath(); ctx.arc(11, -104, 11, 0, Math.PI * 2); ctx.fill();
  // Straw hat
  ctx.fillStyle = '#d9a94e';
  ctx.beginPath(); ctx.ellipse(11, -112, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  roundRect(ctx, 3, -124, 16, 12, 4);
  // Pitchfork brandished
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(20, -60); ctx.lineTo(34, -96); ctx.stroke();
  ctx.fillStyle = '#9aa5b1';
  roundRect(ctx, 28, -106, 4, 14, 2);
  ctx.restore();
}

function drawHazard(ctx, e) {
  ctx.save();
  ctx.translate(e.x + e.width / 2, e.y + e.height / 2);
  if (e.kind === 'knife') {
    ctx.rotate(Math.sin(e.spin) * 0.5);
    ctx.fillStyle = '#c9d2dc';
    ctx.beginPath();
    ctx.moveTo(-e.width / 2, 0);
    ctx.lineTo(e.width / 2, -6);
    ctx.lineTo(e.width / 2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2c22';
    roundRect(ctx, -e.width / 2 - 14, -5, 16, 10, 3);
  } else if (e.kind === 'oven') {
    ctx.fillStyle = '#4a4440';
    roundRect(ctx, -e.width / 2, -e.height / 2, e.width, e.height, 6);
    ctx.fillStyle = '#2c2825';
    roundRect(ctx, -e.width / 2 + 8, -e.height / 2 + 10, e.width - 16, e.height - 26, 4);
    ctx.fillStyle = '#ff7a3a';
    roundRect(ctx, -e.width / 2 + 14, -6, e.width - 28, 8, 3);
    ctx.fillStyle = '#1f1c1a';
    ctx.beginPath(); ctx.arc(-e.width / 2 + 12, e.height / 2, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(e.width / 2 - 12, e.height / 2, 8, 0, Math.PI * 2); ctx.fill();
  } else if (e.kind === 'fork') {
    ctx.fillStyle = '#8f9aa6';
    roundRect(ctx, -3, -e.height / 2, 6, e.height, 3);
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.moveTo(dx, -e.height / 2);
      ctx.lineTo(dx, -e.height / 2 - 14);
      ctx.lineTo(dx + 3, -e.height / 2 - 2);
      ctx.closePath();
      ctx.fill();
    }
  } else { // hay
    ctx.fillStyle = '#c99a3e';
    roundRect(ctx, -e.width / 2, -e.height / 2, e.width, e.height, 8);
    ctx.strokeStyle = '#a37c2c';
    ctx.lineWidth = 2;
    for (let i = -e.width / 2 + 8; i < e.width / 2; i += 12) {
      ctx.beginPath(); ctx.moveTo(i, -e.height / 2); ctx.lineTo(i + 6, e.height / 2); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPickup(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x + e.width / 2, e.y + e.height / 2 + Math.sin(time * 4 + e.x * 0.02) * 4);
  if (e.kind === 'corn') {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a027';
    ctx.lineWidth = 1;
    for (let r = -14; r <= 14; r += 5) {
      ctx.beginPath(); ctx.moveTo(-8, r); ctx.lineTo(8, r); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#e04a6b';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f8a3f';
    ctx.beginPath(); ctx.ellipse(2, -10, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawBackdrop(ctx, stageIndex, scrollX) {
  const [top, bottom] = SKY[STAGES[stageIndex].id];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.ground);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.ground);

  // Far clouds / hills
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 6; i += 1) {
    const cx = ((i * 260 - scrollX * 0.15) % (VIEW.width + 260)) - 130;
    ctx.beginPath();
    ctx.ellipse(cx, 90 + (i % 3) * 40, 70, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = stageIndex === 2 ? 'rgba(60,30,40,0.5)' : 'rgba(120,70,40,0.35)';
  for (let i = 0; i < 8; i += 1) {
    const hx = ((i * 200 - scrollX * 0.3) % (VIEW.width + 200)) - 100;
    ctx.beginPath();
    ctx.ellipse(hx, VIEW.ground, 130, 70, 0, Math.PI, 0);
    ctx.fill();
  }
  // Near props: fence posts (farm), bales (barn), counters (kitchen)
  if (stageIndex === 0) {
    ctx.strokeStyle = '#6e4a2a';
    ctx.lineWidth = 6;
    for (let i = 0; i < 12; i += 1) {
      const px = ((i * 120 - scrollX * 0.6) % (VIEW.width + 120)) - 60;
      ctx.beginPath(); ctx.moveTo(px, VIEW.ground - 30); ctx.lineTo(px, VIEW.ground); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, VIEW.ground - 18);
    for (let i = 0; i < 12; i += 1) {
      const px = ((i * 120 - scrollX * 0.6) % (VIEW.width + 120)) - 60;
      ctx.lineTo(px, VIEW.ground - 18);
    }
    ctx.stroke();
  } else if (stageIndex === 1) {
    ctx.fillStyle = '#5a3a28';
    for (let i = 0; i < 8; i += 1) {
      const px = ((i * 180 - scrollX * 0.6) % (VIEW.width + 180)) - 90;
      roundRect(ctx, px, VIEW.ground - 54, 90, 54, 10);
    }
  } else {
    ctx.fillStyle = '#7a5a48';
    for (let i = 0; i < 8; i += 1) {
      const px = ((i * 220 - scrollX * 0.6) % (VIEW.width + 220)) - 110;
      roundRect(ctx, px, VIEW.ground - 64, 130, 20, 4);
      ctx.fillStyle = '#9a7a62';
      roundRect(ctx, px + 6, VIEW.ground - 82, 40, 18, 3);
      ctx.fillStyle = '#7a5a48';
    }
  }
  // Ground
  ctx.fillStyle = stageIndex === 2 ? '#5c4636' : '#8a5f34';
  ctx.fillRect(0, VIEW.ground, VIEW.width, VIEW.height - VIEW.ground);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 20; i += 1) {
    const gx = ((i * 90 - scrollX) % (VIEW.width + 90)) - 45;
    ctx.fillRect(gx, VIEW.ground + 12 + (i % 3) * 22, 40, 4);
  }
}

function drawHud(ctx, st) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, 12, 12, 250, 86, 10);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`SCORE ${st.score}`, 24, 40);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(st.distance)} m  ·  ${st.stage.name}`, 24, 64);
  // Lives as little turkeys
  for (let i = 0; i < st.lives; i += 1) {
    ctx.fillStyle = '#f2b134';
    ctx.beginPath(); ctx.arc(34 + i * 22, 80, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Stamina bar
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, VIEW.width - 222, 12, 210, 30, 8);
  ctx.fillStyle = '#3f8a3f';
  roundRect(ctx, VIEW.width - 216, 18, 198 * (st.stamina / 100), 18, 6);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('SPRINT', VIEW.width - 196, 32);
  // Farmer panic meter: gap as a bar that reddens as he closes
  const closeness = 1 - Math.min(1, (st.farmerGap - FARMER.catchGap) / (FARMER.safeGap - FARMER.catchGap));
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, VIEW.width - 222, 52, 210, 30, 8);
  ctx.fillStyle = closeness > 0.7 ? '#d43b3b' : closeness > 0.45 ? '#e8913a' : '#3f8a3f';
  roundRect(ctx, VIEW.width - 216, 58, 198 * closeness, 18, 6);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('FARMER!', VIEW.width - 208, 72);
  // Progress to the door
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, VIEW.width / 2 - 150, 12, 300, 22, 8);
  ctx.fillStyle = '#f2b134';
  roundRect(ctx, VIEW.width / 2 - 144, 16, 288 * (st.distance / ESCAPE_DISTANCE), 14, 5);
}

function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(30,16,10,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2b134';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('TROT TO FREEDOM', VIEW.width / 2, 170 + Math.sin(time * 2) * 5);
  ctx.fillStyle = '#fff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Escape Thanksgiving: outrun the farmer past the carving knife and the oven', VIEW.width / 2, 224);
  ctx.fillText('to the kitchen door.', VIEW.width / 2, 252);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#f2d9a0';
  ctx.fillText('Space / click — flap (twice)   ·   S — slide under the knife   ·   Shift — sprint (stamina)', VIEW.width / 2, 310);
  ctx.fillText('Grab corn for points, berries for stamina. Reach 1600 m before the farmer grabs you!', VIEW.width / 2, 338);
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(`Press ENTER or click to run`, VIEW.width / 2, 410 + Math.sin(time * 3) * 4);
  ctx.textAlign = 'left';
}

function drawOver(ctx, st, best) {
  ctx.fillStyle = 'rgba(20,10,6,0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  const caught = st.over === 1;
  ctx.fillStyle = caught ? '#d43b3b' : '#7ec97e';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(caught ? 'CAUGHT!' : 'ESCAPED!', VIEW.width / 2, 180);
  ctx.fillStyle = '#fff';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(caught
    ? 'The farmer got his Thanksgiving dinner after all.'
    : 'The turkey slipped out the kitchen door into the moonlight.',
    VIEW.width / 2, 232);
  ctx.fillStyle = '#f2b134';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`Score ${st.score}   ·   ${Math.floor(st.distance)} m`, VIEW.width / 2, 296);
  ctx.fillStyle = '#fff';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`Best score: ${best}`, VIEW.width / 2, 328);
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to run again', VIEW.width / 2, 396);
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');

  function draw(st, screen, best, time) {
    ctx.save();
    if (st.shake > 0) ctx.translate((Math.random() - 0.5) * st.shake * 18, (Math.random() - 0.5) * st.shake * 18);
    const scrollX = st.distance * 10;
    drawBackdrop(ctx, st.stageIndex, scrollX);
    drawFarmer(ctx, st.farmerGap, st.elapsed);
    for (const e of st.entities) {
      if (e.kind === 'corn' || e.kind === 'berry') drawPickup(ctx, e, st.elapsed);
      else drawHazard(ctx, e);
    }
    drawTurkey(ctx, st.turkey, st.turkey.runPhase);
    // Kitchen door at the far end once the last stage opens
    if (st.stageIndex === STAGES.length - 1) {
      ctx.fillStyle = '#5a3a22';
      roundRect(ctx, VIEW.width - 90, VIEW.ground - 120, 80, 120, 6);
      ctx.fillStyle = '#f2b134';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('FREEDOM', VIEW.width - 82, VIEW.ground - 128);
    }
    for (const f of st.floaters) {
      ctx.fillStyle = `rgba(255,240,190,${f.life})`;
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText(f.text, f.x, f.y);
    }
    drawHud(ctx, st);
    if (screen === SCREEN_TITLE) drawTitle(ctx, time);
    if (screen === SCREEN_OVER) drawOver(ctx, st, best);
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 40px Georgia, serif';
      ctx.fillText('PAUSED — P to resume', VIEW.width / 2, VIEW.height / 2);
      ctx.textAlign = 'left';
    }
    ctx.restore();
  }

  return { draw };
}
