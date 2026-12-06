// Emberwick's painter: every pixel on screen is drawn here with the canvas
// 2D API — the dusk-lit workshop, Wren, Miso the cat, the hotspots, the
// dialogue box and the inventory strip. `time` is seconds; staged
// screenshots pass a fixed time so the frame is always the same.
import {
  DIALOGUE_BOTTOM,
  DIALOGUE_TOP,
  HOTSPOTS,
  INVENTORY_TOP,
  ITEMS,
  PALETTE,
  SCENE_BOTTOM,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';

const INVENTORY_SLOTS = 6;
const SLOT = 56;
const SLOT_GAP = 10;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines.slice(0, 3);
}

/** The room itself: wall, floor, window with rain, portrait, bookshelf. */
function drawRoom(ctx, state, time, rain) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_BOTTOM);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_BOTTOM);
  const floor = ctx.createLinearGradient(0, 470, 0, SCENE_BOTTOM);
  floor.addColorStop(0, PALETTE.floorTop);
  floor.addColorStop(1, PALETTE.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, VIEW_WIDTH, SCENE_BOTTOM - 470);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_WIDTH; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x - 24, SCENE_BOTTOM);
    ctx.stroke();
  }
  // Rug under the cat.
  ctx.fillStyle = '#7a2e3d';
  ctx.beginPath();
  ctx.ellipse(910, 528, 130, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(910, 528, 108, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Window: night sky, moon, stars, rain.
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(70, 60, 220, 220);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(245, 105, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.night;
  ctx.beginPath();
  ctx.arc(235, 98, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8d0';
  const stars = [[95, 95], [130, 140], [180, 85], [210, 160], [105, 200], [265, 210], [160, 210]];
  for (const [sx, sy] of stars) {
    const tw = 0.5 + 0.5 * Math.sin(time * 2 + sx);
    ctx.globalAlpha = 0.35 + 0.6 * tw;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(180,200,255,0.5)';
  ctx.lineWidth = 1.5;
  for (const drop of rain) {
    const dy = (drop.y + time * drop.speed) % 220;
    ctx.beginPath();
    ctx.moveTo(70 + drop.x, 60 + dy);
    ctx.lineTo(70 + drop.x - 3, 60 + dy + drop.len);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(70, 60, 220, 220);
  ctx.beginPath();
  ctx.moveTo(180, 60);
  ctx.lineTo(180, 280);
  ctx.moveTo(70, 170);
  ctx.lineTo(290, 170);
  ctx.stroke();
  // Portrait of Grandmother Elowen.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(556, 66, 148, 168);
  ctx.fillStyle = '#e8d5a8';
  ctx.fillRect(566, 76, 128, 148);
  ctx.fillStyle = '#5a3a5e';
  ctx.fillRect(566, 76, 128, 148);
  ctx.fillStyle = '#d9c08a';
  ctx.beginPath();
  ctx.arc(630, 140, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a4a';
  ctx.beginPath();
  ctx.arc(630, 112, 30, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.arc(620, 138, 3, 0, Math.PI * 2);
  ctx.arc(640, 138, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(630, 152, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#f3e3bd';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Elowen, 1897', 630, 214);
  // Bookshelf with coloured spines.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(60, 320, 210, 230);
  const spineColors = ['#a33d2e', '#2f7f7a', '#c9a35a', '#5a3a5e', '#3d6b35', '#b07a2e'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const y = 332 + shelf * 72;
    for (let i = 0; i < 9; i += 1) {
      ctx.fillStyle = spineColors[(shelf * 3 + i) % spineColors.length];
      ctx.fillRect(70 + i * 21, y, 17, 56);
    }
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(60, y + 56, 210, 8);
  }
}

/** The brass telescope on its tripod, pointing at the window. */
function drawTelescope(ctx) {
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(400, 278);
  ctx.lineTo(365, 410);
  ctx.moveTo(400, 278);
  ctx.lineTo(435, 410);
  ctx.moveTo(400, 278);
  ctx.lineTo(400, 415);
  ctx.stroke();
  ctx.save();
  ctx.translate(400, 262);
  ctx.rotate(-0.35);
  const tube = ctx.createLinearGradient(-90, 0, 90, 0);
  tube.addColorStop(0, PALETTE.brassLight);
  tube.addColorStop(1, PALETTE.brass);
  ctx.fillStyle = tube;
  ctx.fillRect(-90, -16, 180, 32);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(70, -20, 24, 40);
  ctx.fillStyle = '#9fc4e8';
  ctx.beginPath();
  ctx.arc(-92, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The desk and its star-keyholed drawer. */
function drawDesk(ctx, state) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(430, 400, 420, 150);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(430, 400, 420, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(450, 548, 16, 8);
  ctx.fillRect(814, 548, 16, 8);
  // Inkwell, candle and scattered gears on the desk top.
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(470, 378, 26, 22);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(760, 372, 10, 28);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(765, 366, 5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  for (const [gx, gy, gr] of [[520, 392, 9], [700, 390, 7], [800, 395, 8]]) {
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The drawer front, with its star keyhole.
  ctx.fillStyle = state.drawerUnlocked ? '#8a5a34' : PALETTE.woodDark;
  ctx.fillRect(560, 440, 160, 90);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(560, 440, 160, 90);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(640, 485, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.drawerUnlocked) {
    ctx.fillStyle = '#241a2e';
    ctx.fillRect(570, 448, 140, 74);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('open', 640, 490);
  }
}

/** The grandfather clock: stuck at midnight until wound. */
function drawClock(ctx, state, time) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(950, 120, 190, 430);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(950, 120, 190, 16);
  ctx.fillStyle = PALETTE.parchment;
  ctx.beginPath();
  ctx.arc(1045, 210, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(1045, 210, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(1045 + Math.sin(a) * 52, 210 - Math.cos(a) * 52);
    ctx.lineTo(1045 + Math.sin(a) * 58, 210 - Math.cos(a) * 58);
    ctx.stroke();
  }
  // Both hands at midnight; the minute hand ticks once the clock is wound.
  const minuteAngle = state.clockWound ? (time % 60) / 60 * Math.PI * 2 : 0;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1045, 210);
  ctx.lineTo(1045, 210 - 44);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1045, 210);
  ctx.lineTo(1045 + Math.sin(minuteAngle) * 52, 210 - Math.cos(minuteAngle) * 52);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1045, 210, 5, 0, Math.PI * 2);
  ctx.fill();
  // Winding square.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(1039, 292, 12, 12);
  // The clock's lower panel, behind the pendulum.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(985, 320, 120, 190);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(985, 320, 120, 190);
  // Pendulum: still until wound, swinging after.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  const swing = state.clockWound ? Math.sin(time * 2.2) * 0.35 : 0;
  ctx.save();
  ctx.translate(1045, 330);
  ctx.rotate(swing);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 130);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 140, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Hidden compartment, sprung open once the clock chimes.
  if (state.chartFound) {
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(1000, 470, 90, 60);
    ctx.fillStyle = '#2f5a8a';
    for (const [sx, sy] of [[1015, 485], [1040, 505], [1070, 488], [1055, 520]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.clockWound ? 'EMBERWICK' : '— still —', 1045, 545);
}

/** Wren, the clockmaker's apprentice: teal coat, red scarf, hair bun. */
function drawWren(ctx, time) {
  const bob = Math.sin(time * 1.6) * 1.5;
  ctx.save();
  ctx.translate(375, 300 + bob);
  // Back hair and bun.
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(0, 8, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -20, 12, 0, Math.PI * 2);
  ctx.fill();
  // Coat.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(-26, 40);
  ctx.quadraticCurveTo(-34, 130, -30, 210);
  ctx.lineTo(30, 210);
  ctx.quadraticCurveTo(34, 130, 26, 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.tealDark;
  ctx.fillRect(-30, 120, 60, 10);
  // Scarf.
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(-24, 34, 48, 12);
  ctx.beginPath();
  ctx.moveTo(14, 44);
  ctx.lineTo(30, 84);
  ctx.lineTo(18, 88);
  ctx.lineTo(8, 46);
  ctx.closePath();
  ctx.fill();
  // Face and arms.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, 8, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.arc(-8, 6, 2.5, 0, Math.PI * 2);
  ctx.arc(8, 6, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 14, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.tealDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-22, 60);
  ctx.lineTo(-40, 110);
  ctx.moveTo(22, 60);
  ctx.lineTo(44, 100);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(-26, 208, 20, 18);
  ctx.fillRect(8, 208, 20, 18);
  ctx.restore();
}

/** Miso the cat, asleep on the rug until spoken to. */
function drawCat(ctx, state, time) {
  const purr = Math.sin(time * 6) * 1;
  ctx.save();
  ctx.translate(910, 512);
  ctx.fillStyle = '#c96a2e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(34, -12, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(24, -24);
  ctx.lineTo(28, -36);
  ctx.lineTo(34, -25);
  ctx.closePath();
  ctx.moveTo(38, -26);
  ctx.lineTo(44, -37);
  ctx.lineTo(47, -24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e3bd';
  ctx.beginPath();
  ctx.ellipse(-8, 8, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c96a2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-40, 4);
  ctx.quadraticCurveTo(-62, -6 + purr, -52, -22 + purr);
  ctx.stroke();
  ctx.fillStyle = '#2e2118';
  if (state.talkCount > 0) {
    ctx.beginPath();
    ctx.arc(30, -14, 2.5, 0, Math.PI * 2);
    ctx.arc(40, -14, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(27, -14);
    ctx.lineTo(33, -14);
    ctx.moveTo(37, -14);
    ctx.lineTo(43, -14);
    ctx.stroke();
  }
  ctx.restore();
}

/** Pulsing sparkles over every hotspot so they read as usable at a glance. */
function drawHotspotMarks(ctx, time, hoverId) {
  for (const spot of HOTSPOTS) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + 14;
    const pulse = 0.6 + 0.4 * Math.sin(time * 2.4 + cx);
    ctx.globalAlpha = 0.55 + 0.35 * pulse;
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (hoverId === spot.id) {
      ctx.strokeStyle = PALETTE.brassLight;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

/** One inventory icon, painted from shapes. */
function drawItemIcon(ctx, icon, x, y, size) {
  const s = size / 56;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = PALETTE.brass;
  ctx.fillStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  if (icon === 'key') {
    ctx.beginPath();
    ctx.arc(16, 28, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(25, 28);
    ctx.lineTo(46, 28);
    ctx.moveTo(40, 28);
    ctx.lineTo(40, 36);
    ctx.moveTo(46, 28);
    ctx.lineTo(46, 36);
    ctx.stroke();
  } else if (icon === 'letter') {
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(10, 12, 36, 30);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 12, 36, 30);
    ctx.beginPath();
    ctx.moveTo(10, 12);
    ctx.lineTo(28, 28);
    ctx.lineTo(46, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(16, 34);
    ctx.lineTo(40, 34);
    ctx.stroke();
  } else if (icon === 'crank') {
    ctx.beginPath();
    ctx.arc(28, 28, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(28, 28);
    ctx.lineTo(46, 14);
    ctx.stroke();
    ctx.fillRect(42, 8, 8, 12);
    ctx.beginPath();
    ctx.arc(28, 28, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'chart') {
    ctx.fillStyle = '#2f5a8a';
    ctx.fillRect(10, 10, 36, 34);
    ctx.strokeStyle = PALETTE.parchment;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 36, 34);
    ctx.fillStyle = '#ffe9b0';
    for (const [sx, sy] of [[18, 18], [30, 26], [38, 16], [24, 36]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** The dialogue box and the inventory strip along the bottom. */
function drawChrome(ctx, state) {
  // Dialogue box.
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, 16, DIALOGUE_TOP, VIEW_WIDTH - 32, DIALOGUE_BOTTOM - DIALOGUE_TOP, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, 16, DIALOGUE_TOP, VIEW_WIDTH - 32, DIALOGUE_BOTTOM - DIALOGUE_TOP, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.red;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.dialogue.speaker, 36, DIALOGUE_TOP + 26);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, VIEW_WIDTH - 90);
  lines.forEach((line, i) => ctx.fillText(line, 36, DIALOGUE_TOP + 52 + i * 22));
  // Inventory strip.
  ctx.fillStyle = '#1a1220';
  ctx.fillRect(0, INVENTORY_TOP, VIEW_WIDTH, VIEW_HEIGHT - INVENTORY_TOP);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 16, INVENTORY_TOP + 34);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#9c8fb0';
  const hint = state.selected
    ? 'Click something in the room to use it \u2014 click the item again to read it.'
    : 'Click an item to hold it, then click the room. Click Miso to talk.';
  ctx.fillText(hint, 550, INVENTORY_TOP + 34);
  state.inventory.forEach((id, i) => {
    const x = 130 + i * (SLOT + SLOT_GAP);
    const y = INVENTORY_TOP + 4;
    ctx.fillStyle = state.selected === id ? '#4a2f1d' : '#2a1e33';
    roundRect(ctx, x, y, SLOT, SLOT - 8, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === id ? PALETTE.brassLight : '#5a4a6a';
    ctx.lineWidth = state.selected === id ? 3 : 1.5;
    roundRect(ctx, x, y, SLOT, SLOT - 8, 8);
    ctx.stroke();
    drawItemIcon(ctx, ITEMS[id].icon, x, y - 4, SLOT);
  });
  for (let i = state.inventory.length; i < INVENTORY_SLOTS; i += 1) {
    const x = 130 + i * (SLOT + SLOT_GAP);
    ctx.strokeStyle = '#3a2e4a';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    roundRect(ctx, x, INVENTORY_TOP + 4, SLOT, SLOT - 8, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Objective line at the top.
  ctx.fillStyle = 'rgba(20,12,26,0.75)';
  roundRect(ctx, 320, 8, 640, 30, 15);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  const goal = state.endingShown
    ? 'The sky remembers \u2014 click the clock to celebrate, or press R to play again.'
    : state.chartFound
      ? 'The star chart glows. The night is saved \u2014 click the clock!'
      : state.clockWound
        ? 'The clock chimes!'
        : state.drawerUnlocked
          ? 'You hold the crank. The clock is waiting.'
          : 'Wind the clock before the last star fades.';
  ctx.fillText(goal, 640, 28);
}

/** The ending overlay once the chart is found and the clock is clicked. */
function drawEnding(ctx, state, time) {
  if (!state.endingShown) return;
  ctx.fillStyle = 'rgba(14,10,24,0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const glow = 0.7 + 0.3 * Math.sin(time * 2);
  ctx.globalAlpha = glow;
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(640, 220, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE END', 640, 330);
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(ctx, 'Wren winds the clock, the stars flare back to life, and Miso purrs the shop awake. Emberwick keeps its light \u2014 tonight, and every night after.', 760);
  lines.forEach((line, i) => ctx.fillText(line, 640, 380 + i * 28));
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, 540, 480, 200, 48, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Play again (R)', 640, 510);
}

/** Paint one whole frame of the game. */
export function drawScene(ctx, state, time, hoverId, motes, rain) {
  drawRoom(ctx, state, time, rain);
  drawTelescope(ctx);
  drawDesk(ctx, state);
  drawClock(ctx, state, time);
  drawWren(ctx, time);
  drawCat(ctx, state, time);
  // Dust motes drifting in the lamplight.
  ctx.fillStyle = '#ffe9b0';
  for (const mote of motes) {
    const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.2 + mote.phase));
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc((mote.x + time * mote.speed) % VIEW_WIDTH, mote.y, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHotspotMarks(ctx, time, hoverId);
  drawChrome(ctx, state);
  drawEnding(ctx, state, time);
}
