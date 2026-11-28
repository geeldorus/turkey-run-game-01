// Giblet's Great Escape — everything the player sees.
// One clear job: draw the world. Sky, hills, stage scenery, ground,
// obstacles, pickups, the turkey, the farmer, the HUD and the screens.
// No game rules live here; it only paints what the state already says.

import { GROUND_HEIGHT, GROUND_Y, PLAYER_X, VIEW } from './config.js';
import { TURKEY } from './turkey.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

/** Autumn palette, shared by every drawing. */
const INK = '#3a2415';
const CREAM = '#fff6e0';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'center', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '800' : '400'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** The turkey: a panicked brown bird with a fanned tail. */
function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  const w = turkey.width;
  const h = turkey.height;
  const legSwing = turkey.onGround ? Math.sin(turkey.runTime * 18) * 7 : 4;
  const blink = turkey.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;

  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;

  // Tail feathers, fanned behind.
  const tailColors = ['#c96a2e', '#e8a13c', '#a84a22', '#d97b2f', '#b85c28'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.save();
    ctx.translate(x + 8, y + h * 0.55);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.ellipse(0, -40, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#8a5a2e';
  ellipse(ctx, x + w * 0.55, y + h * 0.62, w * 0.42, h * 0.38);
  ctx.fillStyle = '#a8763e';
  ellipse(ctx, x + w * 0.58, y + h * 0.7, w * 0.3, h * 0.24);

  // Wing, flapping when airborne.
  const wingLift = turkey.onGround ? 0 : -10;
  ctx.fillStyle = '#6d4522';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h * 0.55 + wingLift, 16, 9, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Legs, running.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.45, y + h * 0.92);
  ctx.lineTo(x + w * 0.45 + legSwing, GROUND_Y + 2);
  ctx.moveTo(x + w * 0.65, y + h * 0.92);
  ctx.lineTo(x + w * 0.65 - legSwing, GROUND_Y + 2);
  ctx.stroke();

  // Head, beak, wattle and a very worried eye.
  ctx.fillStyle = '#c96a2e';
  ellipse(ctx, x + w * 0.86, y + h * 0.22, 13, 12);
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.86 + 10, y + h * 0.22);
  ctx.lineTo(x + w * 0.86 + 22, y + h * 0.26);
  ctx.lineTo(x + w * 0.86 + 10, y + h * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23c2e';
  ellipse(ctx, x + w * 0.86 + 6, y + h * 0.34, 4, 7);
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, x + w * 0.86 + 4, y + h * 0.16, 4.5, 4.5);
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, x + w * 0.86 + 5, y + h * 0.16, 2.2, 2.2);

  // A little "!" when hidden in hay.
  if (turkey.hidden) {
    text(ctx, 'HIDDEN!', x + w * 0.5, y - 18, 15, '#2e7d32');
  }
  ctx.restore();
}

/** Farmer Bram: hat, angry face, overalls, pitchfork, running hard. */
function drawFarmer(ctx, farmer, time) {
  // The farmer runs in from the left as the gap closes: at 45 m he is
  // just off the left edge, at 0 m he is right behind the turkey's tail,
  // never on top of it.
  const gapPx = Math.max(-70, 60 - farmer.gap * 2.9);
  const x = gapPx;
  const y = GROUND_Y - 78;
  const legSwing = Math.sin(farmer.runTime * (10 + farmer.effort * 10)) * 9;
  const urgent = farmer.gap < 18;

  ctx.save();
  if (urgent) {
    ctx.fillStyle = '#d23c2e';
    text(ctx, '!', x + 40, y - 26, 30, '#d23c2e');
  }
  // Legs.
  ctx.strokeStyle = '#3b4a6b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 52);
  ctx.lineTo(x + 28 + legSwing, GROUND_Y + 2);
  ctx.moveTo(x + 40, y + 52);
  ctx.lineTo(x + 40 - legSwing, GROUND_Y + 2);
  ctx.stroke();
  // Body and overalls.
  ctx.fillStyle = '#7a2e2e';
  roundRect(ctx, x + 18, y + 22, 34, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#3b4a6b';
  ctx.fillRect(x + 22, y + 40, 26, 16);
  // Head and straw hat.
  ctx.fillStyle = '#f2c89b';
  ellipse(ctx, x + 35, y + 12, 12, 12);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(x + 35, y + 4, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 26, y - 8, 18, 10);
  // Angry eyes and moustache.
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(x + 28, y + 8, 4, 3);
  ctx.fillRect(x + 38, y + 8, 4, 3);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x + 30, y + 17, 12, 3);
  // Pitchfork, held high.
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 52, y + 44);
  ctx.lineTo(x + 62, y - 14);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 62, y - 14);
  ctx.lineTo(x + 56, y - 26);
  ctx.moveTo(x + 62, y - 14);
  ctx.lineTo(x + 62, y - 28);
  ctx.moveTo(x + 62, y - 14);
  ctx.lineTo(x + 68, y - 26);
  ctx.stroke();
  ctx.restore();
}

function drawObstacle(ctx, o, stage, time) {
  if (o.kind === 'fence') {
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(o.x, o.y + 8, 6, o.height);
    ctx.fillRect(o.x + o.width - 6, o.y + 8, 6, o.height);
    ctx.fillStyle = '#a8763e';
    ctx.fillRect(o.x - 4, o.y + 12, o.width + 8, 8);
    ctx.fillRect(o.x - 4, o.y + 36, o.width + 8, 8);
  } else if (o.kind === 'crate') {
    ctx.fillStyle = '#b98a4a';
    ctx.fillRect(o.x, o.y, o.width, o.height);
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 3;
    ctx.strokeRect(o.x + 2, o.y + 2, o.width - 4, o.height - 4);
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(o.x + o.width, o.y + o.height);
    ctx.moveTo(o.x + o.width, o.y);
    ctx.lineTo(o.x, o.y + o.height);
    ctx.stroke();
  } else if (o.kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, o.x + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2);
    ctx.strokeStyle = '#b8862e';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(o.x + o.width / 2 + i * 12, o.y + 8);
      ctx.lineTo(o.x + o.width / 2 + i * 12, o.y + o.height - 8);
      ctx.stroke();
    }
  } else if (o.kind === 'puddle') {
    ctx.fillStyle = '#5a8fc7';
    ellipse(ctx, o.x + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2);
    ctx.fillStyle = '#8fb8dd';
    ellipse(ctx, o.x + o.width / 2 - 14, o.y + o.height / 2, 18, 4);
  } else if (o.kind === 'pitchfork') {
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(o.x + o.width / 2, o.y + o.height);
    ctx.lineTo(o.x + o.width / 2, o.y + 16);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(o.x + o.width / 2 + dx, o.y + 18);
      ctx.lineTo(o.x + o.width / 2 + dx, o.y);
      ctx.stroke();
    }
  } else if (o.kind === 'oven') {
    ctx.fillStyle = '#4a4a52';
    roundRect(ctx, o.x, o.y, o.width, o.height, 8);
    ctx.fill();
    ctx.fillStyle = '#2a2a30';
    roundRect(ctx, o.x + 10, o.y + 14, o.width - 20, 44, 6);
    ctx.fill();
    ctx.fillStyle = '#ff7a2a';
    ctx.beginPath();
    ctx.ellipse(o.x + o.width / 2, o.y + 36, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.ellipse(o.x + o.width / 2, o.y + 38, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(o.x + 10, o.y + o.height - 22, o.width - 20, 8);
  } else if (o.kind === 'pot') {
    ctx.fillStyle = '#5a5a66';
    roundRect(ctx, o.x, o.y + 10, o.width, o.height - 10, 10);
    ctx.fill();
    ctx.fillStyle = '#8a8a96';
    ctx.fillRect(o.x - 4, o.y + 6, o.width + 8, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ellipse(ctx, o.x + o.width / 2, o.y - 6, 12, 5);
    ellipse(ctx, o.x + o.width / 2 + 8, o.y - 14, 8, 4);
  } else if (o.kind === 'knife') {
    const swing = Math.sin(o.swing);
    const angle = swing * 0.55;
    ctx.save();
    ctx.translate(o.x + o.width / 2, o.pivotY);
    ctx.rotate(angle);
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 96);
    ctx.stroke();
    ctx.fillStyle = '#d8dde2';
    ctx.beginPath();
    ctx.moveTo(-9, 96);
    ctx.lineTo(9, 96);
    ctx.lineTo(4, 168);
    ctx.lineTo(-4, 168);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2415';
    ctx.fillRect(-7, 82, 14, 16);
    ctx.restore();
  }
}

function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 4 + p.x * 0.05) * 3;
  const y = p.y + bob;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#ffd23c';
    ellipse(ctx, p.x, y, 9, 14);
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.moveTo(p.x - 8, y + 8);
    ctx.lineTo(p.x, y + 20);
    ctx.lineTo(p.x + 8, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    for (let i = -1; i <= 1; i += 1) ctx.fillRect(p.x + i * 5 - 1, y - 10, 2, 18);
  } else if (p.kind === 'pumpkin') {
    ctx.fillStyle = '#e07840';
    ellipse(ctx, p.x, y, 17, 14);
    ctx.strokeStyle = '#c25a28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, y, 9, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2e7d32';
    ctx.fillRect(p.x - 2, y - 18, 4, 8);
  } else if (p.kind === 'feather') {
    ctx.save();
    ctx.translate(p.x, y);
    ctx.rotate(-0.4 + Math.sin(time * 3) * 0.15);
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();
  }
}

function drawBackground(ctx, stage, distancePx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Sun and slow clouds.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 820, 74, 34, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 340 + time * 6) % (VIEW.width + 200)) - 100;
    ellipse(ctx, cx, 66 + i * 26, 46, 15);
    ellipse(ctx, cx + 30, 70 + i * 26, 34, 12);
  }

  // Far hills, then near hills, scrolling at different speeds.
  const far = (distancePx * 0.2) % 480;
  const near = (distancePx * 0.45) % 360;
  ctx.fillStyle = stage.hillFar;
  for (let x = -far; x < VIEW.width; x += 480) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + 120, GROUND_Y - 110, x + 240, GROUND_Y);
    ctx.quadraticCurveTo(x + 360, GROUND_Y - 70, x + 480, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = stage.hill;
  for (let x = -near; x < VIEW.width; x += 360) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + 90, GROUND_Y - 64, x + 180, GROUND_Y);
    ctx.quadraticCurveTo(x + 270, GROUND_Y - 40, x + 360, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Stage scenery: a farmhouse, a barn, a kitchen window, pine trees.
  if (stage.key === 'farmyard' || stage.key === 'woods') {
    const bx = VIEW.width - ((distancePx * 0.6) % (VIEW.width + 500)) + 60;
    ctx.fillStyle = '#a85638';
    ctx.fillRect(bx, GROUND_Y - 96, 120, 96);
    ctx.fillStyle = '#7a3a24';
    ctx.beginPath();
    ctx.moveTo(bx - 10, GROUND_Y - 96);
    ctx.lineTo(bx + 60, GROUND_Y - 140);
    ctx.lineTo(bx + 130, GROUND_Y - 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(bx + 18, GROUND_Y - 78, 20, 20);
    ctx.fillRect(bx + 82, GROUND_Y - 78, 20, 20);
  }
  if (stage.key === 'barn') {
    const bx = VIEW.width - ((distancePx * 0.6) % (VIEW.width + 520)) + 80;
    ctx.fillStyle = '#8a2f23';
    ctx.fillRect(bx, GROUND_Y - 120, 150, 120);
    ctx.fillStyle = '#6d2318';
    ctx.beginPath();
    ctx.moveTo(bx - 8, GROUND_Y - 120);
    ctx.quadraticCurveTo(bx + 75, GROUND_Y - 180, bx + 158, GROUND_Y - 120);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(bx + 75, GROUND_Y - 120);
    ctx.lineTo(bx + 55, GROUND_Y - 84);
    ctx.lineTo(bx + 95, GROUND_Y - 84);
    ctx.closePath();
    ctx.fill();
  }
  if (stage.key === 'kitchen') {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 4; i += 1) {
      const wx = ((i * 260 - distancePx * 0.3) % (VIEW.width + 260) + VIEW.width + 260) % (VIEW.width + 260) - 130;
      ctx.fillRect(wx, 60, 110, 130);
    }
    ctx.fillStyle = '#fff6e0';
    text(ctx, 'Mmm… roast turkey?', 480, 40, 20, 'rgba(90,40,20,0.55)', 'center', false);
  }
  if (stage.key === 'woods') {
    ctx.fillStyle = '#2e5d33';
    for (let i = 0; i < 5; i += 1) {
      const tx = ((i * 220 - distancePx * 0.7) % (VIEW.width + 220) + VIEW.width + 220) % (VIEW.width + 220) - 110;
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y);
      ctx.lineTo(tx + 22, GROUND_Y - 110);
      ctx.lineTo(tx + 44, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, GROUND_HEIGHT);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
  const dash = (distancePx * 1) % 60;
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = -dash; x < VIEW.width; x += 60) ctx.fillRect(x, GROUND_Y + 34, 30, 5);
  // Fallen leaves drifting by.
  ctx.fillStyle = 'rgba(217,122,47,0.8)';
  for (let i = 0; i < 6; i += 1) {
    const lx = ((i * 190 - distancePx * 1.4 + time * 22) % (VIEW.width + 80) + VIEW.width + 80) % (VIEW.width + 80) - 40;
    const ly = 90 + ((i * 67) % 300) + Math.sin(time * 2 + i) * 8;
    ellipse(ctx, lx, ly, 6, 3);
  }
}

function drawHud(ctx, world, turkey, farmer, muted, bestScore) {
  // Top bar.
  ctx.fillStyle = 'rgba(58,36,21,0.72)';
  roundRect(ctx, 12, 10, VIEW.width - 24, 52, 12);
  ctx.fill();

  // Hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = 34 + i * 30;
    ctx.fillStyle = i < turkey.hearts ? '#e84a4a' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 44);
    ctx.bezierCurveTo(hx - 10, 32, hx - 18, 40, hx, 52);
    ctx.bezierCurveTo(hx + 18, 40, hx + 10, 32, hx, 44);
    ctx.fill();
  }

  text(ctx, `SCORE ${Math.floor(world.score)}`, 150, 37, 22, CREAM, 'left');
  text(ctx, `${Math.floor(world.distanceMetres)} m`, 330, 37, 22, CREAM, 'left');
  text(ctx, world.stage.name.toUpperCase(), 480, 37, 20, '#ffd23c');
  text(ctx, `BEST ${Math.floor(bestScore || 0)}`, 640, 37, 18, CREAM, 'left');
  text(ctx, muted ? 'MUTED (M)' : 'SOUND (M)', 800, 37, 18, CREAM, 'left');

  // The farmer's gap: a bar that fills as he closes in.
  const gapFrac = Math.max(0, Math.min(1, 1 - farmer.gap / 95));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 12, 68, 220, 12, 6);
  ctx.fill();
  ctx.fillStyle = gapFrac > 0.7 ? '#e84a4a' : '#ffd23c';
  roundRect(ctx, 12, 68, 220 * gapFrac, 12, 6);
  ctx.fill();
  text(ctx, 'FARMER', 244, 75, 14, CREAM, 'left');
  if (gapFrac > 0.7) text(ctx, 'HE IS RIGHT BEHIND YOU!', 480, 92, 18, '#ff8a7a');

  // Combo.
  if (world.combo >= 5) {
    text(ctx, `COMBO x2  (${world.combo})`, 850, 92, 18, '#ffd23c', 'right');
  }

  // Floating score popups.
  for (const p of world.popups) {
    ctx.globalAlpha = Math.max(0, p.life);
    text(ctx, p.text, p.x, p.y, 18, '#fff6e0');
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(58,36,21,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'GIBLET\u2019S', 480, 110, 54, '#ffd23c');
  text(ctx, 'GREAT ESCAPE', 480, 168, 64, CREAM);
  text(ctx, 'A turkey. A farmer. One Thanksgiving to survive.', 480, 222, 20, CREAM, 'center', false);
  ctx.fillStyle = '#ffd23c';
  roundRect(ctx, 330, 262, 300, 54, 12);
  ctx.fill();
  text(ctx, 'PRESS SPACE TO RUN', 480, 290, 24, INK);
  text(ctx, 'Jump: SPACE / \u2191 / tap top  \u2022  Slide: \u2193 / tap bottom', 480, 348, 18, CREAM, 'center', false);
  text(ctx, 'Hide in hay bales to shake the farmer  \u2022  Corn pushes him back  \u2022  Reach the woods at 1500 m', 480, 378, 17, CREAM, 'center', false);
  text(ctx, 'P pause  \u2022  M sound  \u2022  R restart', 480, 408, 16, 'rgba(255,246,224,0.8)', 'center', false);
  if (best > 0) text(ctx, `BEST SCORE: ${Math.floor(best)}`, 480, 452, 20, '#ffd23c');
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(58,36,21,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'PAUSED', 480, 250, 56, CREAM);
  text(ctx, 'Press P to keep running', 480, 300, 20, CREAM, 'center', false);
}

function drawCaught(ctx, world) {
  ctx.fillStyle = 'rgba(58,36,21,0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'CAUGHT!', 480, 170, 72, '#ff8a7a');
  text(ctx, 'Farmer Bram got his Thanksgiving dinner…', 480, 228, 22, CREAM, 'center', false);
  text(ctx, `Score ${Math.floor(world.score)}  \u2022  Distance ${Math.floor(world.distanceMetres)} m  \u2022  Best combo x${world.bestCombo}`, 480, 272, 20, CREAM, 'center', false);
  text(ctx, `Stage reached: ${world.stage.name}`, 480, 304, 18, '#ffd23c', 'center', false);
  ctx.fillStyle = '#ffd23c';
  roundRect(ctx, 280, 336, 400, 54, 12);
  ctx.fill();
  text(ctx, 'PRESS SPACE TO RUN AGAIN', 480, 364, 22, INK);
}

function drawEscaped(ctx, world) {
  ctx.fillStyle = 'rgba(46,93,51,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'ESCAPED!', 480, 170, 72, '#ffd23c');
  text(ctx, 'Giblet reached the woods. Thanksgiving is saved!', 480, 228, 22, CREAM, 'center', false);
  text(ctx, `Score ${Math.floor(world.score)}  \u2022  Distance ${Math.floor(world.distanceMetres)} m`, 480, 272, 20, CREAM, 'center', false);
  ctx.fillStyle = '#ffd23c';
  roundRect(ctx, 280, 336, 400, 54, 12);
  ctx.fill();
  text(ctx, 'PRESS SPACE TO RUN AGAIN', 480, 364, 22, INK);
}

/** Paint one frame. `screen` is one of the SCREEN_* constants. */
export function render(ctx, game, time) {
  const { world, turkey, farmer, screen, bestScore, muted } = game;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawBackground(ctx, world.stage, world.distancePx, time);

  for (const o of world.obstacles) drawObstacle(ctx, o, world.stage, time);
  for (const p of world.pickups) {
    if (!p.taken) drawPickup(ctx, p, time);
  }

  if (screen === SCREEN_TITLE) {
    drawTurkey(ctx, turkey, time);
  } else {
    drawFarmer(ctx, farmer, time);
    drawTurkey(ctx, turkey, time);
  }

  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
    drawHud(ctx, world, turkey, farmer, muted, bestScore);
  }
  if (screen === SCREEN_TITLE) drawTitle(ctx, bestScore);
  if (screen === SCREEN_PAUSED) drawPaused(ctx);
  if (screen === SCREEN_CAUGHT) drawCaught(ctx, world);
  if (screen === SCREEN_ESCAPED) drawEscaped(ctx, world);

  // The screen reader's line, updated by main.js through the status element.
}
