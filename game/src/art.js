// art.js — every drawn thing: the saturated night-market backdrop, the hero,
// the market spirits, and the little icon set used on cards and relics.

export const INK = '#2b1430';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill, stroke = INK, lw = 2.5, r = 12) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function circle(ctx, x, y, r, fill, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function ellipse(ctx, x, y, rx, ry, fill, stroke) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function line(ctx, x1, y1, x2, y2, color, w = 2.5) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}

const JAR_COLORS = ['#d92b2b', '#f2a007', '#1fa37a', '#2e86e4', '#b04fe0', '#d13d7a', '#57b53a', '#e87722'];

function lantern(ctx, x, y, r, color, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r * 3.2);
    g.addColorStop(0, 'rgba(255,190,80,0.55)');
    g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, x, y, r * 0.82, r, color, INK);
  ctx.strokeStyle = 'rgba(43,20,48,0.45)';
  ctx.lineWidth = 1.6;
  for (const f of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.82 * (1 - Math.abs(f))), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a12';
  ctx.fillRect(x - r * 0.34, y - r - 4, r * 0.68, 6);
  ctx.fillRect(x - r * 0.34, y + r - 2, r * 0.68, 6);
  line(ctx, x, y + r + 4, x, y + r + 16, '#f2a007', 3);
  circle(ctx, x, y + r + 19, 3.5, '#d92b2b', INK);
}

function jar(ctx, x, y, w, h, color) {
  rr(ctx, x, y, w, h, 5);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x + 3, y + 4, 4, h - 10);
  ctx.fillStyle = '#6b3a12';
  ctx.fillRect(x + 2, y - 5, w - 4, 6);
  ctx.strokeRect(x + 2, y - 5, w - 4, 6);
}

function awning(ctx, x, y, w, colorA, colorB) {
  const stripes = 8;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? colorA : colorB;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y);
    ctx.lineTo(x + (i + 1) * sw - 4, y + 30);
    ctx.arc(x + i * sw + sw / 2 - 2, y + 30, sw / 2 - 2, 0, Math.PI);
    ctx.lineTo(x + i * sw + 4, y);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function stringLights(ctx, x1, y1, x2, y2, sag, count) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(43,20,48,0.8)';
  ctx.stroke();
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const color = JAR_COLORS[i % JAR_COLORS.length];
    const g = ctx.createRadialGradient(x, y + 7, 1, x, y + 7, 16);
    g.addColorStop(0, 'rgba(255,210,110,0.8)');
    g.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y + 7, 16, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, x, y + 7, 5, color, INK);
  }
}

function bunting(ctx, x1, y1, x2, y2, sag) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const count = 11;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    ctx.fillStyle = JAR_COLORS[i % JAR_COLORS.length];
    ctx.beginPath();
    ctx.moveTo(x - 13, y);
    ctx.lineTo(x + 13, y);
    ctx.lineTo(x, y + 26);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function neonSign(ctx, x, y, w, h, text, color) {
  panel(ctx, x, y, w, h, '#241033', color, 3, 8);
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#fff7e0';
  ctx.font = `bold ${Math.floor(h * 0.52)}px Georgia, "Noto Serif", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

// The full market backdrop inside the combat frame (x,y,w,h).
export function drawMarketBackdrop(ctx, x, y, w, h, lane = 5) {
  ctx.save();
  rr(ctx, x, y, w, h, 14);
  ctx.clip();
  // night sky gradient
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#2a1650');
  sky.addColorStop(0.45, '#5b2358');
  sky.addColorStop(0.78, '#a83a4e');
  sky.addColorStop(1, '#e87722');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // stars
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  for (let i = 0; i < 46; i++) {
    const sx = x + ((i * 173 + lane * 37) % Math.floor(w));
    const sy = y + 8 + ((i * 89) % 120);
    ctx.fillRect(sx, sy, 2.4, 2.4);
  }
  // moon
  circle(ctx, x + w * 0.52, y + 74, 34, '#ffe9a8', INK);
  circle(ctx, x + w * 0.52 - 12, y + 66, 7, '#f2d488');
  circle(ctx, x + w * 0.52 + 10, y + 84, 5, '#f2d488');
  // rooftops silhouette
  ctx.fillStyle = '#33184a';
  const roofs = [0.02, 0.16, 0.34, 0.58, 0.74, 0.88];
  roofs.forEach((f, i) => {
    const rw = w * 0.17;
    const rx = x + w * f;
    const ry = y + h * (0.34 + (i % 3) * 0.035);
    ctx.fillRect(rx, ry, rw, h * 0.4);
    ctx.beginPath();
    ctx.moveTo(rx - 8, ry);
    ctx.lineTo(rx + rw / 2, ry - 30 - (i % 2) * 10);
    ctx.lineTo(rx + rw + 8, ry);
    ctx.closePath();
    ctx.fill();
    // lit windows
    for (let wy = 0; wy < 3; wy++) {
      for (let wx = 0; wx < 3; wx++) {
        if ((i + wx + wy) % 2 === 0) {
          ctx.fillStyle = '#ffca6a';
          ctx.fillRect(rx + 12 + wx * (rw / 3.2), ry + 14 + wy * 30, 13, 17);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(rx + 12 + wx * (rw / 3.2), ry + 14 + wy * 30, 13, 17);
          ctx.fillStyle = '#33184a';
        }
      }
    }
  });
  // ground: warm checker cobbles
  const gy = y + h * 0.74;
  const cols = 14;
  const rows = 3;
  for (let rI = 0; rI < rows; rI++) {
    for (let cI = 0; cI < cols; cI++) {
      ctx.fillStyle = (rI + cI) % 2 ? '#c65b39' : '#e08a4e';
      ctx.fillRect(x + (w / cols) * cI, gy + ((h * 0.26) / rows) * rI, w / cols + 1, (h * 0.26) / rows + 1);
    }
  }
  ctx.fillStyle = 'rgba(43,20,48,0.25)';
  ctx.fillRect(x, gy, w, 5);
  // left stall: teal awning + spice jars
  awning(ctx, x + 18, y + 96, 232, '#178f7d', '#fff3d6');
  ctx.fillStyle = '#6b3a12';
  ctx.fillRect(x + 26, y + 128, 8, 178);
  ctx.fillRect(x + 232, y + 128, 8, 178);
  for (let shelf = 0; shelf < 2; shelf++) {
    const sy = y + 168 + shelf * 62;
    ctx.fillStyle = '#8a5a12';
    ctx.fillRect(x + 30, sy + 34, 208, 8);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 30, sy + 34, 208, 8);
    for (let j = 0; j < 6; j++) {
      jar(ctx, x + 40 + j * 34, sy, 24, 34, JAR_COLORS[(j + shelf * 3 + lane) % JAR_COLORS.length]);
    }
  }
  // right stall: red awning + jars and crates
  awning(ctx, x + w - 250, y + 96, 232, '#d92b2b', '#ffe9a8');
  ctx.fillStyle = '#6b3a12';
  ctx.fillRect(x + w - 242, y + 128, 8, 178);
  ctx.fillRect(x + w - 36, y + 128, 8, 178);
  for (let shelf = 0; shelf < 2; shelf++) {
    const sy = y + 168 + shelf * 62;
    ctx.fillStyle = '#8a5a12';
    ctx.fillRect(x + w - 238, sy + 34, 208, 8);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + w - 238, sy + 34, 208, 8);
    for (let j = 0; j < 6; j++) {
      jar(ctx, x + w - 228 + j * 34, sy, 24, 34, JAR_COLORS[(j + shelf * 5 + 2) % JAR_COLORS.length]);
    }
  }
  // crates with produce at the edges
  for (const cx of [x + 34, x + w - 104]) {
    panel(ctx, cx, y + h - 108, 70, 44, '#a06a28', INK, 2.5, 5);
    line(ctx, cx, y + h - 86, cx + 70, y + h - 86, INK, 2);
    for (let i = 0; i < 5; i++) {
      circle(ctx, cx + 12 + i * 13, y + h - 112, 9, JAR_COLORS[i % JAR_COLORS.length], INK);
    }
  }
  // neon signs
  neonSign(ctx, x + w * 0.345, y + 176, 124, 38, 'ELIXIRS', '#ff5fa2');
  // hanging lanterns + strings + bunting
  stringLights(ctx, x + 6, y + 26, x + w * 0.5, y + 14, 44, 9);
  stringLights(ctx, x + w * 0.5, y + 14, x + w - 6, y + 26, 44, 9);
  bunting(ctx, x + 10, y + 58, x + w - 10, y + 58, 40);
  lantern(ctx, x + 66, y + 66, 21, '#d92b2b');
  lantern(ctx, x + w - 66, y + 66, 21, '#f2a007');
  lantern(ctx, x + w * 0.5, y + 52, 17, '#d13d7a');
  ctx.restore();
  rr(ctx, x, y, w, h, 14);
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function eyes(ctx, x, y, gap, r = 4.5, angry = false) {
  circle(ctx, x - gap, y, r + 2.5, '#fff', INK);
  circle(ctx, x + gap, y, r + 2.5, '#fff', INK);
  circle(ctx, x - gap, y + 1, r * 0.55, INK);
  circle(ctx, x + gap, y + 1, r * 0.55, INK);
  if (angry) {
    line(ctx, x - gap - 8, y - 11, x - gap + 6, y - 5, INK, 3.5);
    line(ctx, x + gap + 8, y - 11, x + gap - 6, y - 5, INK, 3.5);
  }
}

function mouth(ctx, x, y, w, kind = 'grin') {
  ctx.beginPath();
  if (kind === 'grin') ctx.arc(x, y, w, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (kind === 'o') ctx.arc(x, y + 4, w * 0.55, 0, Math.PI * 2);
  else ctx.arc(x, y + w, w, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (kind === 'o') {
    ctx.fillStyle = '#7a1f2b';
    ctx.fill();
  }
}

// Hero: Wren the night-market alchemist — teal robe, red scarf, lantern staff,
// satchel of vials, goggles pushed up on a topknot.
export function drawHero(ctx, cx, baseY, s = 1, flash = 0) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  ellipse(ctx, 0, 4, 52, 11, 'rgba(43,20,48,0.35)');
  // robe
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-40, -78, -20, -104);
  ctx.lineTo(20, -104);
  ctx.quadraticCurveTo(40, -78, 34, 0);
  ctx.closePath();
  ctx.fillStyle = flash > 0.5 ? '#fff' : '#178f7d';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // robe trim + sash
  ctx.beginPath();
  ctx.moveTo(-20, -104);
  ctx.lineTo(0, -62);
  ctx.lineTo(20, -104);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#f2a007';
  ctx.stroke();
  ctx.fillStyle = '#d92b2b';
  ctx.fillRect(-30, -58, 60, 13);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-30, -58, 60, 13);
  circle(ctx, 0, -51, 8, '#f2a007', INK);
  // satchel with vials
  panel(ctx, -52, -52, 30, 34, '#8a5a12', INK, 2.5, 6);
  jar(ctx, -48, -66, 10, 16, '#d13d7a');
  jar(ctx, -36, -70, 10, 20, '#2e86e4');
  line(ctx, -24, -96, -40, -54, '#6b3a12', 5);
  // arm holding staff
  line(ctx, 24, -92, 52, -70, '#178f7d', 13);
  circle(ctx, 54, -68, 8, '#f6c79b', INK);
  // lantern staff
  line(ctx, 58, -6, 58, -168, '#6b3a12', 6);
  line(ctx, 58, -168, 84, -168, '#6b3a12', 5);
  line(ctx, 84, -168, 84, -156, INK, 2.5);
  lantern(ctx, 84, -128, 24, '#d92b2b');
  // other arm with flask
  line(ctx, -24, -92, -50, -76, '#178f7d', 13);
  circle(ctx, -52, -74, 8, '#f6c79b', INK);
  jar(ctx, -62, -96, 16, 22, '#57b53a');
  // scarf
  ctx.beginPath();
  ctx.moveTo(-18, -112);
  ctx.quadraticCurveTo(0, -100, 18, -112);
  ctx.lineTo(14, -96);
  ctx.quadraticCurveTo(0, -88, -14, -96);
  ctx.closePath();
  ctx.fillStyle = '#d92b2b';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -100);
  ctx.quadraticCurveTo(30, -84, 26, -64);
  ctx.lineTo(14, -70);
  ctx.quadraticCurveTo(16, -86, 6, -94);
  ctx.closePath();
  ctx.fillStyle = '#b31f1f';
  ctx.fill();
  ctx.stroke();
  // head
  circle(ctx, 0, -132, 27, '#f6c79b', INK);
  // hair + topknot
  ctx.beginPath();
  ctx.arc(0, -140, 27, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(0, -122, -27, -140);
  ctx.closePath();
  ctx.fillStyle = '#3a1f4d';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  circle(ctx, 0, -166, 11, '#3a1f4d', INK);
  line(ctx, -14, -170, 16, -160, '#f2a007', 4);
  circle(ctx, 18, -159, 5, '#d13d7a', INK);
  // goggles on forehead
  circle(ctx, -13, -148, 10, 'rgba(58,214,197,0.75)', INK);
  circle(ctx, 13, -148, 10, 'rgba(58,214,197,0.75)', INK);
  line(ctx, -3, -148, 3, -148, INK, 4);
  eyes(ctx, 0, -130, 10, 4);
  mouth(ctx, 0, -118, 8, 'grin');
  circle(ctx, -17, -120, 5, 'rgba(255,120,120,0.65)');
  circle(ctx, 17, -120, 5, 'rgba(255,120,120,0.65)');
  ctx.restore();
}

// Foe portraits by kind. baseY is the ground line, s scales ~180px tall art.
export function drawFoe(ctx, foe, cx, baseY, s = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  if (foe.flash > 0.5) ctx.globalAlpha = 0.75;
  ellipse(ctx, 0, 4, 54, 11, 'rgba(43,20,48,0.35)');
  const hue = foe.hue;
  switch (foe.kind) {
    case 'moth': {
      ellipse(ctx, -38, -104, 36, 22, '#ffe9a8', INK);
      ellipse(ctx, 38, -104, 36, 22, '#ffe9a8', INK);
      circle(ctx, -42, -108, 8, '#d13d7a', INK);
      circle(ctx, 42, -108, 8, '#d13d7a', INK);
      ellipse(ctx, 0, -72, 26, 46, hue, INK);
      circle(ctx, 0, -122, 24, '#f6c79b', INK);
      line(ctx, -10, -142, -26, -166, INK, 3.5);
      line(ctx, 10, -142, 26, -166, INK, 3.5);
      circle(ctx, -28, -168, 6, '#f2a007', INK);
      circle(ctx, 28, -168, 6, '#f2a007', INK);
      eyes(ctx, 0, -124, 9, 4.5, true);
      mouth(ctx, 0, -108, 7, 'o');
      lantern(ctx, 0, -58, 15, '#d92b2b');
      break;
    }
    case 'imp': {
      ctx.beginPath();
      ctx.moveTo(-28, 0); ctx.quadraticCurveTo(-34, -70, -16, -92);
      ctx.lineTo(16, -92); ctx.quadraticCurveTo(34, -70, 28, 0); ctx.closePath();
      ctx.fillStyle = hue; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      circle(ctx, 0, -116, 26, '#f2a0c0', INK);
      ctx.beginPath(); ctx.moveTo(-24, -130); ctx.lineTo(-46, -152); ctx.lineTo(-14, -142); ctx.closePath();
      ctx.fillStyle = '#f2a0c0'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(24, -130); ctx.lineTo(46, -152); ctx.lineTo(14, -142); ctx.closePath();
      ctx.fill(); ctx.stroke();
      eyes(ctx, 0, -118, 10, 4.5, true);
      mouth(ctx, 0, -102, 10, 'grin');
      circle(ctx, 34, -52, 15, '#f2a007', INK);
      ctx.fillStyle = INK; ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('G', 34, -51);
      line(ctx, 18, -80, 32, -62, hue, 11);
      break;
    }
    case 'dumpling': {
      ctx.beginPath();
      ctx.moveTo(-52, 0);
      ctx.quadraticCurveTo(-58, -84, 0, -96);
      ctx.quadraticCurveTo(58, -84, 52, 0);
      ctx.closePath();
      ctx.fillStyle = hue; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(i * 17, -92 + Math.abs(i) * 5, 11, Math.PI, 0);
        ctx.fillStyle = '#f4ead2'; ctx.fill(); ctx.stroke();
      }
      eyes(ctx, 0, -58, 15, 5, true);
      mouth(ctx, 0, -38, 12, 'frown');
      circle(ctx, -34, -44, 7, 'rgba(255,120,120,0.7)');
      circle(ctx, 34, -44, 7, 'rgba(255,120,120,0.7)');
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4;
      for (const sx of [-24, 0, 24]) {
        ctx.beginPath();
        ctx.moveTo(sx, -116);
        ctx.quadraticCurveTo(sx - 8, -132, sx, -148);
        ctx.stroke();
      }
      break;
    }
    case 'serpent': {
      ctx.beginPath();
      ctx.moveTo(-46, 0);
      ctx.quadraticCurveTo(-50, -34, -18, -38);
      ctx.quadraticCurveTo(24, -44, 22, -78);
      ctx.quadraticCurveTo(20, -108, -4, -122);
      ctx.lineWidth = 30; ctx.strokeStyle = hue; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 32; ctx.strokeStyle = 'rgba(43,20,48,0.18)';
      ctx.beginPath(); ctx.moveTo(-46, 4); ctx.quadraticCurveTo(-50, -30, -18, -34); ctx.stroke();
      circle(ctx, -6, -130, 25, hue, INK);
      ctx.fillStyle = '#d92b2b';
      ctx.beginPath(); ctx.arc(-6, -150, 16, Math.PI, 0); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      eyes(ctx, -6, -132, 10, 4.5, true);
      mouth(ctx, -6, -116, 9, 'o');
      line(ctx, -6, -108, -6, -94, '#d92b2b', 4);
      line(ctx, -6, -94, -13, -86, '#d92b2b', 3.5);
      line(ctx, -6, -94, 1, -86, '#d92b2b', 3.5);
      break;
    }
    case 'kite': {
      ctx.beginPath();
      ctx.moveTo(0, -176); ctx.lineTo(46, -108); ctx.lineTo(0, -44); ctx.lineTo(-46, -108);
      ctx.closePath();
      ctx.fillStyle = hue; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -176); ctx.lineTo(0, -44); ctx.moveTo(-46, -108); ctx.lineTo(46, -108);
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(43,20,48,0.5)'; ctx.stroke();
      circle(ctx, 0, -116, 21, '#fff7e0', INK);
      eyes(ctx, 0, -120, 8, 4, true);
      mouth(ctx, 0, -104, 7, 'o');
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.quadraticCurveTo(-24, -22, 4, -8);
      ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const bx = -8 + i * 8, by = -34 + i * 10;
        ctx.fillStyle = JAR_COLORS[i * 2];
        ctx.beginPath(); ctx.moveTo(bx - 9, by); ctx.lineTo(bx + 9, by); ctx.lineTo(bx, by + 13); ctx.closePath();
        ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      }
      break;
    }
    case 'crab': {
      ellipse(ctx, 0, -46, 52, 38, hue, INK);
      circle(ctx, -58, -86, 22, hue, INK);
      circle(ctx, 58, -86, 22, hue, INK);
      ctx.beginPath(); ctx.moveTo(-58, -108); ctx.lineTo(-44, -88); ctx.lineTo(-70, -84); ctx.closePath();
      ctx.fillStyle = '#f6c79b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(58, -108); ctx.lineTo(44, -88); ctx.lineTo(70, -84); ctx.closePath();
      ctx.fill(); ctx.stroke();
      line(ctx, -16, -78, -20, -104, INK, 4);
      line(ctx, 16, -78, 20, -104, INK, 4);
      circle(ctx, -21, -110, 10, '#fff', INK);
      circle(ctx, 21, -110, 10, '#fff', INK);
      circle(ctx, -21, -108, 4.5, INK);
      circle(ctx, 21, -108, 4.5, INK);
      mouth(ctx, 0, -40, 13, 'frown');
      circle(ctx, 0, -64, 14, '#f2a007', INK);
      ctx.fillStyle = INK; ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('G', 0, -63);
      for (const sx of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          line(ctx, sx * 44, -30 + i * 4, sx * (66 + i * 4), -8 + i * 3, hue, 7);
        }
      }
      break;
    }
    case 'teapot': {
      ellipse(ctx, 0, -58, 50, 44, hue, INK);
      ctx.beginPath();
      ctx.moveTo(42, -74); ctx.quadraticCurveTo(78, -92, 84, -122);
      ctx.lineTo(66, -128); ctx.quadraticCurveTo(56, -100, 36, -92);
      ctx.closePath(); ctx.fillStyle = hue; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(-52, -66, 20, Math.PI * 0.4, Math.PI * 1.6);
      ctx.lineWidth = 9; ctx.strokeStyle = hue; ctx.stroke();
      ctx.beginPath(); ctx.arc(-52, -66, 20, Math.PI * 0.4, Math.PI * 1.6);
      ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
      ellipse(ctx, 0, -100, 26, 9, '#14665a', INK);
      circle(ctx, 0, -112, 9, '#f2a007', INK);
      eyes(ctx, 0, -66, 14, 5, true);
      mouth(ctx, 0, -44, 10, 'grin');
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(84, -130); ctx.quadraticCurveTo(74, -148, 86, -164); ctx.stroke();
      break;
    }
    case 'drum': {
      rr(ctx, -50, -128, 100, 104, 14);
      ctx.fillStyle = hue; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ellipse(ctx, 0, -128, 50, 15, '#fff3d6', INK);
      ellipse(ctx, 0, -24, 50, 13, '#a31f1f', INK);
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3.5;
      for (let i = -3; i <= 3; i++) {
        line(ctx, i * 14, -120, i * 14 + (i % 2 ? 7 : -7), -34, '#ffe9a8', 3);
      }
      circle(ctx, 0, -76, 19, '#f2a007', INK);
      eyes(ctx, 0, -80, 8, 4, true);
      mouth(ctx, 0, -66, 7, 'o');
      line(ctx, -52, -96, -80, -140, '#8a5a12', 7);
      circle(ctx, -82, -144, 9, '#fff3d6', INK);
      line(ctx, 52, -96, 80, -140, '#8a5a12', 7);
      circle(ctx, 82, -144, 9, '#fff3d6', INK);
      break;
    }
    case 'mask': {
      ctx.beginPath();
      ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-38, -76, -18, -100);
      ctx.lineTo(18, -100); ctx.quadraticCurveTo(38, -76, 30, 0); ctx.closePath();
      ctx.fillStyle = hue; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ellipse(ctx, 0, -132, 27, 34, '#fff7e0', INK);
      eyes(ctx, 0, -140, 11, 4.5, true);
      ctx.beginPath(); ctx.arc(0, -122, 13, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#d92b2b'; ctx.stroke();
      circle(ctx, -17, -126, 5, 'rgba(255,120,120,0.8)');
      circle(ctx, 17, -126, 5, 'rgba(255,120,120,0.8)');
      ellipse(ctx, -46, -78, 15, 20, '#f2a007', INK);
      ellipse(ctx, 46, -78, 15, 20, '#2e86e4', INK);
      eyes(ctx, -46, -82, 6, 3);
      eyes(ctx, 46, -82, 6, 3);
      line(ctx, -20, -88, -42, -84, hue, 11);
      line(ctx, 20, -88, 42, -84, hue, 11);
      break;
    }
    case 'fox': {
      for (let i = 0; i < 5; i++) {
        const a = -0.9 + i * 0.45;
        ctx.beginPath();
        ctx.moveTo(Math.sin(a) * 26, -30);
        ctx.quadraticCurveTo(Math.sin(a) * 78, -86, Math.sin(a) * 62, -142 - Math.cos(a) * 16);
        ctx.quadraticCurveTo(Math.sin(a) * 34, -96, Math.sin(a) * 12, -36);
        ctx.closePath();
        ctx.fillStyle = i % 2 ? '#f09a3e' : hue;
        ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
        circle(ctx, Math.sin(a) * 62, -142 - Math.cos(a) * 16, 9, '#fff3d6', INK);
      }
      ellipse(ctx, 0, -52, 34, 44, hue, INK);
      ellipse(ctx, 0, -40, 20, 28, '#fff3d6');
      circle(ctx, 0, -116, 28, hue, INK);
      ctx.beginPath(); ctx.moveTo(-24, -134); ctx.lineTo(-34, -172); ctx.lineTo(-6, -146); ctx.closePath();
      ctx.fillStyle = hue; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(24, -134); ctx.lineTo(34, -172); ctx.lineTo(6, -146); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ellipse(ctx, 0, -102, 15, 11, '#fff3d6', INK);
      circle(ctx, 0, -108, 5, INK);
      eyes(ctx, 0, -122, 12, 4.5, true);
      break;
    }
    case 'turtle': {
      ellipse(ctx, 0, -52, 58, 48, hue, INK);
      ellipse(ctx, 0, -58, 42, 34, '#1fa37a', INK);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      for (const [hx, hy] of [[0, -78], [-24, -58], [24, -58], [0, -38]]) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const px = hx + Math.cos(a) * 13, py = hy + Math.sin(a) * 11;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#f2a007'; ctx.fill(); ctx.stroke();
      }
      circle(ctx, 56, -84, 20, '#57b53a', INK);
      eyes(ctx, 58, -88, 8, 4, true);
      mouth(ctx, 60, -72, 7, 'frown');
      ellipse(ctx, -40, -8, 17, 9, '#57b53a', INK);
      ellipse(ctx, 36, -8, 17, 9, '#57b53a', INK);
      circle(ctx, -52, -104, 13, '#f2a007', INK);
      ctx.fillStyle = INK; ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('福', -52, -103);
      break;
    }
    case 'puppet': {
      ctx.beginPath();
      ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-36, -84, -16, -108);
      ctx.lineTo(16, -108); ctx.quadraticCurveTo(36, -84, 30, 0); ctx.closePath();
      ctx.fillStyle = hue; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      circle(ctx, 0, -134, 25, '#e8dcc0', INK);
      ctx.beginPath(); ctx.arc(0, -142, 25, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#241033'; ctx.fill(); ctx.stroke();
      eyes(ctx, 0, -134, 10, 4.5, true);
      mouth(ctx, 0, -116, 9, 'grin');
      line(ctx, -16, -96, -58, -128, hue, 11);
      line(ctx, 16, -96, 58, -128, hue, 11);
      line(ctx, -58, -128, 58, -128, '#8a5a12', 5);
      line(ctx, 0, -128, 0, -112, '#8a5a12', 5);
      for (const sx of [-58, -20, 20, 58]) {
        line(ctx, sx, -128, sx * 0.7, -64, 'rgba(255,247,224,0.75)', 1.8);
      }
      ellipse(ctx, -14, -58, 11, 15, '#fff7e0', INK);
      ellipse(ctx, 14, -58, 11, 15, '#f2a007', INK);
      break;
    }
    case 'madame': {
      ctx.beginPath();
      ctx.moveTo(-44, 0); ctx.quadraticCurveTo(-50, -90, -22, -116);
      ctx.lineTo(22, -116); ctx.quadraticCurveTo(50, -90, 44, 0); ctx.closePath();
      ctx.fillStyle = hue; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-22, -116); ctx.lineTo(0, -82); ctx.lineTo(22, -116);
      ctx.lineWidth = 6; ctx.strokeStyle = '#f2a007'; ctx.stroke();
      ctx.fillStyle = '#7a1f2b'; ctx.fillRect(-34, -72, 68, 13);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(-34, -72, 68, 13);
      circle(ctx, 0, -65, 8, '#f2a007', INK);
      ctx.fillStyle = '#f2a007';
      for (let i = 0; i < 5; i++) circle(ctx, -26 + i * 13, -34 - (i % 2) * 16, 5, '#f2a007', INK);
      for (let i = 0; i < 4; i++) circle(ctx, -20 + i * 13, -16 - (i % 2) * 10, 4, '#ffe9a8', INK);
      circle(ctx, 0, -144, 27, '#f6c79b', INK);
      ctx.beginPath(); ctx.arc(0, -152, 27, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#241033'; ctx.fill(); ctx.stroke();
      circle(ctx, 0, -182, 12, '#241033', INK);
      line(ctx, -16, -186, 18, -176, '#f2a007', 4);
      eyes(ctx, 0, -144, 10, 4.5, true);
      mouth(ctx, 0, -128, 8, 'grin');
      line(ctx, -24, -104, -56, -84, hue, 12);
      line(ctx, 24, -104, 56, -84, hue, 12);
      lantern(ctx, -62, -52, 19, '#d92b2b');
      lantern(ctx, 62, -52, 19, '#f2a007');
      break;
    }
    case 'baron': {
      ellipse(ctx, 0, -56, 56, 52, '#3a2b2b', INK);
      ellipse(ctx, 0, -102, 52, 14, '#c96a1b', INK);
      ellipse(ctx, 0, -104, 42, 10, '#e8a04e');
      for (let i = 0; i < 6; i++) circle(ctx, -34 + i * 14, -106, 6, JAR_COLORS[i % JAR_COLORS.length], INK);
      circle(ctx, 0, -142, 27, '#f6c79b', INK);
      rr(ctx, -24, -196, 48, 34, 6);
      ctx.fillStyle = '#fff7e0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ellipse(ctx, 0, -196, 30, 12, '#fff7e0', INK);
      eyes(ctx, 0, -144, 10, 4.5, true);
      ctx.beginPath(); ctx.arc(0, -128, 14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 7; ctx.strokeStyle = '#6b3a12'; ctx.stroke();
      line(ctx, 44, -84, 76, -118, '#8a5a12', 7);
      ellipse(ctx, 80, -126, 13, 9, '#c0c8d8', INK);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4.5;
      for (const sx of [-26, 0, 26]) {
        ctx.beginPath(); ctx.moveTo(sx, -118);
        ctx.quadraticCurveTo(sx - 8, -134, sx, -150); ctx.stroke();
      }
      break;
    }
    case 'captain': {
      ctx.beginPath();
      ctx.moveTo(-32, 0); ctx.quadraticCurveTo(-38, -82, -18, -106);
      ctx.lineTo(18, -106); ctx.quadraticCurveTo(38, -82, 32, 0); ctx.closePath();
      ctx.fillStyle = hue; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#f2a007'; ctx.fillRect(-26, -62, 52, 11);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(-26, -62, 52, 11);
      circle(ctx, 0, -134, 26, '#f6c79b', INK);
      ctx.beginPath();
      ctx.moveTo(-30, -148); ctx.quadraticCurveTo(0, -188, 30, -148);
      ctx.quadraticCurveTo(0, -136, -30, -148); ctx.closePath();
      ctx.fillStyle = '#d92b2b'; ctx.fill(); ctx.stroke();
      circle(ctx, 0, -176, 8, '#f2a007', INK);
      eyes(ctx, 0, -134, 10, 4.5, true);
      mouth(ctx, 0, -118, 9, 'grin');
      for (const sx of [-1, 1]) {
        line(ctx, sx * 22, -96, sx * 52, -76, hue, 12);
        ctx.save();
        ctx.translate(sx * 60, -92);
        ctx.rotate(sx * 0.5);
        rr(ctx, -9, -34, 18, 52, 7);
        ctx.fillStyle = sx < 0 ? '#d92b2b' : '#2e86e4';
        ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-9, -34); ctx.lineTo(0, -52); ctx.lineTo(9, -34); ctx.closePath();
        ctx.fillStyle = '#f2a007'; ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'auctioneer': {
      ctx.beginPath();
      ctx.moveTo(-48, 0); ctx.quadraticCurveTo(-56, -104, -26, -134);
      ctx.lineTo(26, -134); ctx.quadraticCurveTo(56, -104, 48, 0); ctx.closePath();
      ctx.fillStyle = '#3a1f4d'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-26, -134); ctx.lineTo(0, -84); ctx.lineTo(26, -134);
      ctx.lineWidth = 6; ctx.strokeStyle = '#f2a007'; ctx.stroke();
      for (let i = 0; i < 4; i++) circle(ctx, 0, -78 + i * 17, 5.5, '#f2a007', INK);
      circle(ctx, 0, -164, 30, '#f6c79b', INK);
      rr(ctx, -27, -224, 54, 42, 5);
      ctx.fillStyle = '#241033'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#f2a007'; ctx.fillRect(-27, -196, 54, 10);
      ctx.strokeRect(-27, -196, 54, 10);
      ellipse(ctx, 0, -182, 42, 9, '#241033', INK);
      // monocle + moustache
      circle(ctx, 13, -166, 11, 'rgba(58,214,197,0.5)', '#f2a007');
      line(ctx, 22, -156, 30, -128, '#f2a007', 2.5);
      eyes(ctx, -4, -166, 11, 4.5, true);
      ctx.beginPath(); ctx.arc(0, -146, 17, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 9; ctx.strokeStyle = '#e8dcc0'; ctx.stroke();
      // raised gavel arm
      line(ctx, 28, -122, 72, -138, '#3a1f4d', 15);
      circle(ctx, 74, -140, 9, '#f6c79b', INK);
      line(ctx, 74, -140, 98, -168, '#8a5a12', 7);
      ctx.save();
      ctx.translate(104, -176); ctx.rotate(0.7);
      rr(ctx, -26, -13, 52, 26, 8);
      ctx.fillStyle = '#a06a28'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#f2a007'; ctx.fillRect(-6, -13, 12, 26);
      ctx.strokeRect(-6, -13, 12, 26);
      ctx.restore();
      // coin sack arm
      line(ctx, -28, -122, -58, -92, '#3a1f4d', 15);
      ctx.beginPath();
      ctx.moveTo(-58, -92);
      ctx.quadraticCurveTo(-84, -66, -72, -38);
      ctx.quadraticCurveTo(-58, -22, -42, -38);
      ctx.quadraticCurveTo(-32, -66, -58, -92);
      ctx.closePath();
      ctx.fillStyle = '#c9962e'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = INK; ctx.font = 'bold 22px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('G', -57, -56);
      break;
    }
    default: {
      ellipse(ctx, 0, -70, 44, 62, hue, INK);
      eyes(ctx, 0, -92, 14, 5, true);
      mouth(ctx, 0, -66, 12, 'grin');
    }
  }
  ctx.restore();
}

// Small glyph icons for cards / relics / badges, drawn in a 44px box at cx,cy.
export function drawIcon(ctx, icon, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 44;
  ctx.scale(s, s);
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  const fill = color || '#e4572e';
  switch (icon) {
    case 'spark': case 'finale': case 'rocket': {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r1 = i % 2 ? 8 : 19;
        const px = Math.cos(a) * r1, py = Math.sin(a) * r1;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      circle(ctx, 0, 0, 6, '#ffe9a8', INK);
      break;
    }
    case 'lantern': lantern(ctx, 0, 0, 16, fill, false); break;
    case 'chili': {
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.quadraticCurveTo(18, -6, 12, 14);
      ctx.quadraticCurveTo(6, 22, -8, 18);
      ctx.quadraticCurveTo(4, 4, -10, -6);
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      line(ctx, -4, -14, 2, -21, '#57b53a', 5);
      break;
    }
    case 'flask': case 'tonic': {
      ctx.beginPath();
      ctx.moveTo(-6, -19); ctx.lineTo(6, -19); ctx.lineTo(6, -8);
      ctx.quadraticCurveTo(17, 2, 14, 13);
      ctx.quadraticCurveTo(10, 21, 0, 21);
      ctx.quadraticCurveTo(-10, 21, -14, 13);
      ctx.quadraticCurveTo(-17, 2, -6, -8);
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      circle(ctx, -4, 8, 3.5, 'rgba(255,255,255,0.8)');
      circle(ctx, 5, 13, 2.6, 'rgba(255,255,255,0.8)');
      break;
    }
    case 'cracker': {
      for (let i = -1; i <= 1; i++) {
        rr(ctx, i * 13 - 5, -16, 10, 30, 4);
        ctx.fillStyle = i === 0 ? fill : '#f2a007'; ctx.fill(); ctx.stroke();
      }
      line(ctx, 0, -16, 4, -23, INK, 3);
      break;
    }
    case 'cloud': case 'smoke': {
      circle(ctx, -10, 4, 11, fill, INK);
      circle(ctx, 4, -4, 14, fill, INK);
      circle(ctx, 13, 6, 10, fill, INK);
      ctx.fillStyle = fill; ctx.fillRect(-18, 2, 36, 12);
      break;
    }
    case 'fist': case 'hammer': {
      rr(ctx, -16, -18, 32, 20, 6);
      ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      line(ctx, 0, 2, 0, 20, '#8a5a12', 8);
      break;
    }
    case 'dart': case 'lash': case 'knives': {
      for (const dx of [-11, 0, 11]) {
        ctx.beginPath();
        ctx.moveTo(dx, -19); ctx.lineTo(dx + 5, 2); ctx.lineTo(dx, 18); ctx.lineTo(dx - 5, 2);
        ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      }
      break;
    }
    case 'wok': case 'mortar': case 'feast': {
      ctx.beginPath(); ctx.arc(0, -6, 19, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      line(ctx, -19, -8, -24, -14, INK, 4);
      line(ctx, 19, -8, 24, -14, INK, 4);
      circle(ctx, -7, -13, 5, '#57b53a', INK);
      circle(ctx, 6, -15, 5, '#d92b2b', INK);
      break;
    }
    case 'fan': case 'veil': {
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.arc(0, 18, 30, Math.PI * 1.15, Math.PI * 1.85);
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      for (let i = 0; i <= 4; i++) {
        const a = Math.PI * (1.2 + i * 0.15);
        line(ctx, 0, 18, Math.cos(a) * 29, 18 + Math.sin(a) * 29, INK, 2);
      }
      break;
    }
    case 'screen': case 'awning': case 'stall': {
      rr(ctx, -19, -14, 38, 28, 4);
      ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? '#fff3d6' : fill;
        ctx.fillRect(-19 + i * 9.5, -14, 9.5, 10);
      }
      line(ctx, -19, -4, 19, -4, INK, 2.5);
      break;
    }
    case 'coin': case 'sun': {
      circle(ctx, 0, 0, 17, '#f2a007', INK);
      circle(ctx, 0, 0, 12, 'none', '#b8860b');
      ctx.fillStyle = INK; ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('G', 0, 1);
      break;
    }
    case 'bucket': {
      ctx.beginPath();
      ctx.moveTo(-16, -10); ctx.lineTo(16, -10); ctx.lineTo(12, 18); ctx.lineTo(-12, 18);
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -10, 16, Math.PI, 0); ctx.stroke();
      break;
    }
    case 'cup': case 'teapot': {
      rr(ctx, -15, -10, 28, 24, 5);
      ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(17, 2, 8, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(43,20,48,0.55)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-6, -16); ctx.quadraticCurveTo(-10, -22, -5, -27); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -16); ctx.quadraticCurveTo(1, -22, 6, -27); ctx.stroke();
      break;
    }
    case 'dragon': {
      ctx.beginPath();
      ctx.moveTo(-18, 14);
      ctx.quadraticCurveTo(-20, -12, 2, -16);
      ctx.quadraticCurveTo(18, -18, 16, -2);
      ctx.quadraticCurveTo(14, 8, 22, 14);
      ctx.lineWidth = 11; ctx.strokeStyle = fill; ctx.stroke();
      circle(ctx, 14, -12, 10, fill, INK);
      circle(ctx, 17, -14, 2.6, INK);
      line(ctx, 8, -20, 2, -28, '#f2a007', 4);
      break;
    }
    case 'mirror': {
      ellipse(ctx, 0, -4, 14, 18, '#bfe8ff', INK);
      line(ctx, 0, 14, 0, 22, '#8a5a12', 6);
      line(ctx, -7, -12, 3, 4, 'rgba(255,255,255,0.9)', 4);
      break;
    }
    case 'jar': {
      jar(ctx, -13, -14, 26, 34, fill);
      break;
    }
    case 'heart': case 'phoenix': {
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.quadraticCurveTo(-24, 2, -15, -12);
      ctx.quadraticCurveTo(-7, -22, 0, -10);
      ctx.quadraticCurveTo(7, -22, 15, -12);
      ctx.quadraticCurveTo(24, 2, 0, 18);
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      break;
    }
    case 'jade': {
      ctx.beginPath();
      ctx.moveTo(0, -20); ctx.lineTo(15, -4); ctx.lineTo(0, 20); ctx.lineTo(-15, -4);
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      line(ctx, -15, -4, 15, -4, INK, 2.5);
      line(ctx, 0, -20, 0, 20, 'rgba(43,20,48,0.4)', 2);
      break;
    }
    case 'herb': case 'briar': {
      line(ctx, 0, 20, 0, -14, '#2e7d32', 5);
      for (const [dx, dy] of [[-11, -4], [11, -10], [-10, 8], [10, 2]]) {
        ellipse(ctx, dx, dy, 10, 6, fill, INK);
      }
      circle(ctx, 0, -17, 6, '#d13d7a', INK);
      break;
    }
    case 'spoon': {
      ellipse(ctx, 0, -11, 10, 13, '#f2a007', INK);
      line(ctx, 0, 2, 0, 21, '#b8860b', 6);
      break;
    }
    case 'drum': {
      rr(ctx, -17, -13, 34, 28, 6);
      ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
      ellipse(ctx, 0, -13, 17, 6, '#fff3d6', INK);
      line(ctx, -14, -16, -22, -24, '#8a5a12', 4);
      line(ctx, 14, -16, 22, -24, '#8a5a12', 4);
      break;
    }
    case 'cat': {
      circle(ctx, 0, 2, 16, '#fff7e0', INK);
      ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-17, -22); ctx.lineTo(-4, -14); ctx.closePath();
      ctx.fillStyle = '#fff7e0'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(17, -22); ctx.lineTo(4, -14); ctx.closePath();
      ctx.fill(); ctx.stroke();
      eyes(ctx, 0, 0, 7, 3);
      mouth(ctx, 0, 8, 5, 'grin');
      circle(ctx, 15, 12, 7, '#f2a007', INK);
      break;
    }
    default: {
      circle(ctx, 0, 0, 15, fill, INK);
      circle(ctx, 0, 0, 6, '#ffe9a8', INK);
    }
  }
  ctx.restore();
}
