// render.js — the combat screen: top bar, market arena, fanned hand,
// and the dense stacked right panel (map, objective, relics, deck, badges, log).

import { INK, rr, panel, drawMarketBackdrop, drawHero, drawFoe, drawIcon } from './art.js';
import { cardCost, cardDef, cardName, cardText, STATUS_INFO } from './cards.js';
import { intentText, aliveFoes } from './combat.js';
import { RELIC_BY_ID, BADGES, laneName, nodeById } from './run.js';
import { isMuted } from './audio.js';

export const W = 1280;
export const H = 800;
export const SERIF = 'Georgia, "Noto Serif", serif';
export const SANS = 'Verdana, "Noto Sans", sans-serif';

export const buttons = [];
export function clearButtons() { buttons.length = 0; }
export function addButton(id, x, y, w, h, data) {
  buttons.push({ id, x, y, w, h, data });
}

export function text(ctx, str, x, y, font, color = INK, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, font, color = INK, align = 'left') {
  ctx.font = font;
  const words = String(str).split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      text(ctx, line, x, cy, font, color, align);
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  if (line) text(ctx, line, x, cy, font, color, align);
  return cy + lineHeight;
}

export function drawTopBar(ctx, run, laneLabel) {
  ctx.fillStyle = '#2b1430';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#f2a007';
  ctx.fillRect(0, 58, W, 3);
  text(ctx, 'EMBERMARKET', 18, 34, `bold 30px ${SERIF}`, '#ffd166');
  text(ctx, 'Alchemist of the Night Market', 19, 52, `12px ${SANS}`, '#e8b4d8');
  const lane = Math.max(0, run.lane);
  text(ctx, laneLabel || `Lane ${lane + 1} · ${laneName(lane)}`, 640, 30, `bold 23px ${SERIF}`, '#fff7e0', 'center');
  for (let i = 0; i < 15; i++) {
    ctx.beginPath();
    ctx.arc(640 - 7 * 17 + i * 17, 47, 4.6, 0, Math.PI * 2);
    ctx.fillStyle = i < lane ? '#57b53a' : i === lane ? '#ff5fa2' : '#6b5570';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  // HP heart + bar
  drawIcon(ctx, 'heart', 1006, 28, 34, '#d92b2b');
  text(ctx, `${Math.max(0, run.hp)}/${run.maxHp}`, 1030, 37, `bold 24px ${SERIF}`, '#fff7e0');
  panel(ctx, 1108, 18, 78, 16, '#4a2b4d', INK, 2, 8);
  const hpFrac = Math.max(0, Math.min(1, run.hp / run.maxHp));
  if (hpFrac > 0) {
    rr(ctx, 1110, 20, 74 * hpFrac, 12, 6);
    ctx.fillStyle = hpFrac > 0.35 ? '#57b53a' : '#d92b2b';
    ctx.fill();
  }
  drawIcon(ctx, 'coin', 1208, 28, 32, '#f2a007');
  text(ctx, `${run.gold}`, 1228, 37, `bold 24px ${SERIF}`, '#ffd166');
}

const NODE_STYLE = {
  fight: { icon: 'spark', color: '#d92b2b', label: 'Fight' },
  elite: { icon: 'hammer', color: '#b04fe0', label: 'Elite' },
  rest: { icon: 'cup', color: '#57b53a', label: 'Tea Rest' },
  shop: { icon: 'coin', color: '#f2a007', label: 'Stall Shop' },
  event: { icon: 'mirror', color: '#2e86e4', label: 'Curious Door' },
  cache: { icon: 'jar', color: '#1fa37a', label: 'Relic Cache' },
  boss: { icon: 'sun', color: '#b8860b', label: 'Auctioneer' },
};
export { NODE_STYLE };

export function drawMiniMap(ctx, run, x, y, w, h, reachableIds = []) {
  const pos = (node) => ({
    x: x + 16 + node.x * (w - 32),
    y: y + h - 16 - node.y * (h - 32),
  });
  ctx.lineWidth = 1.6;
  for (const lane of run.lanes) {
    for (const node of lane) {
      const a = pos(node);
      for (const nextId of node.next) {
        const target = nodeById(run, nextId);
        if (!target) continue;
        const b = pos(target);
        const onPath = run.path.includes(node.id) && run.path.includes(nextId);
        ctx.strokeStyle = onPath ? '#f2a007' : 'rgba(43,20,48,0.4)';
        ctx.lineWidth = onPath ? 3 : 1.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
  for (const lane of run.lanes) {
    for (const node of lane) {
      const p = pos(node);
      const style = NODE_STYLE[node.type];
      const isCurrent = node.id === run.nodeId;
      const isReachable = reachableIds.includes(node.id);
      const r = node.type === 'boss' ? 12 : 9;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = node.done ? '#cbb8a8' : style.color;
      ctx.fill();
      ctx.lineWidth = isCurrent || isReachable ? 3.2 : 2;
      ctx.strokeStyle = isCurrent ? '#d92b2b' : isReachable ? '#f2a007' : INK;
      ctx.stroke();
      if (node.done) {
        text(ctx, '✓', p.x, p.y + 4, `bold 11px ${SANS}`, '#5b4a3a', 'center');
      } else if (node.type === 'boss') {
        drawIcon(ctx, 'hammer', p.x, p.y, 17, '#fff7e0');
      } else if (w > 400) {
        drawIcon(ctx, style.icon, p.x, p.y, 15, '#fff7e0');
      }
    }
  }
}

function sectionTitle(ctx, label, x, y, right) {
  text(ctx, label, x, y, `bold 15px ${SANS}`, '#b31f5e');
  if (right) text(ctx, right, x + 300, y, `bold 13px ${SANS}`, '#7a5a6b', 'right');
}

export function drawRightPanel(ctx, state) {
  const { run, combat, screen } = state;
  const px = 938;
  const pw = 328;
  // RUN MAP
  panel(ctx, px, 70, pw, 172, '#fff7e0');
  sectionTitle(ctx, 'RUN MAP — EMBERMARKET', px + 14, 94, `Lane ${Math.max(1, run.lane + 1)}/15`);
  const reachable = screen === 'map' ? state.reachable.map((n) => n.id) : [];
  drawMiniMap(ctx, run, px + 8, 100, pw - 16, 134, reachable);
  // OBJECTIVE
  panel(ctx, px, 250, pw, 76, '#fff7e0');
  sectionTitle(ctx, 'OBJECTIVE', px + 14, 274);
  wrapText(ctx, state.objective || 'Climb the lanes. Outbid the Auctioneer.',
    px + 14, 296, pw - 28, 19, `14.5px ${SANS}`, INK);
  // RELICS
  panel(ctx, px, 334, pw, 82, '#fff7e0');
  sectionTitle(ctx, 'RELICS', px + 14, 354, `${run.relics.length} owned`);
  if (!run.relics.length) {
    text(ctx, 'None yet — elites and caches hold them.', px + 14, 386, `13px ${SANS}`, '#7a5a6b');
  } else {
    run.relics.slice(-6).forEach((id, i) => {
      const relic = RELIC_BY_ID[id];
      const cx = px + 36 + i * 48;
      ctx.beginPath();
      ctx.arc(cx, 381, 19, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe9a8';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawIcon(ctx, relic.icon, cx, 381, 29, '#c96a1b');
    });
    const last = RELIC_BY_ID[run.relics[run.relics.length - 1]];
    text(ctx, last.name, px + 14, 413, `italic 12.5px ${SANS}`, '#7a5a6b');
  }
  // YOUR DECK
  panel(ctx, px, 424, pw, 66, '#fff7e0');
  sectionTitle(ctx, 'YOUR DECK', px + 14, 448, `${run.deck.length} cards`);
  const counts = combat
    ? [['Draw', combat.drawPile.length], ['Hand', combat.hand.length],
       ['Discard', combat.discard.length], ['Exhaust', combat.exhaust.length]]
    : [['Deck', run.deck.length], ['Relics', run.relics.length],
       ['Kills', run.kills], ['Badges', `${run.badges.size}/6`]];
  counts.forEach(([label, value], i) => {
    const bx = px + 14 + i * 78;
    panel(ctx, bx, 456, 70, 26, '#fdf0d8', INK, 2, 8);
    text(ctx, `${label} ${value}`, bx + 35, 474, `bold 11.5px ${SANS}`, INK, 'center');
  });
  // BADGES
  panel(ctx, px, 498, pw, 92, '#fff7e0');
  sectionTitle(ctx, 'BADGES', px + 14, 522, `${run.badges.size}/6`);
  BADGES.forEach((badge, i) => {
    const bx = px + 14 + (i % 3) * 104;
    const by = 532 + Math.floor(i / 3) * 30;
    const earned = run.badges.has(badge.id);
    panel(ctx, bx, by, 96, 25, earned ? '#ffd166' : '#e8dcc8', INK, 2, 12);
    drawIcon(ctx, badge.icon, bx + 15, by + 12, 19, earned ? '#b31f5e' : '#a08b74');
    text(ctx, badge.name, bx + 25, by + 17, `bold 10.5px ${SANS}`, earned ? INK : '#a08b74');
  });
  // MARKET LOG
  panel(ctx, px, 598, pw, 188, '#fff7e0');
  sectionTitle(ctx, 'MARKET LOG', px + 14, 622);
  const lines = (combat ? combat.log : run.log).slice(-8);
  lines.forEach((lineText, i) => {
    wrapText(ctx, lineText, px + 14, 646 + i * 17.5, pw - 28, 17.5, `12.5px ${SANS}`,
      i === lines.length - 1 ? INK : '#6b4a5a');
  });
}

function statusChips(ctx, statuses, cx, y) {
  const entries = Object.entries(statuses).filter(([, n]) => n > 0);
  if (!entries.length) return;
  const widths = entries.map(([st, n]) => STATUS_INFO[st].chip.length * 7.4 + 26);
  const total = widths.reduce((a, b) => a + b, 0) + (entries.length - 1) * 6;
  let x = cx - total / 2;
  entries.forEach(([st, n], i) => {
    panel(ctx, x, y, widths[i], 21, STATUS_INFO[st].color, INK, 2, 10);
    text(ctx, `${STATUS_INFO[st].chip} ${n}`, x + widths[i] / 2, y + 15,
      `bold 11px ${SANS}`, '#fff7e0', 'center');
    x += widths[i] + 6;
  });
}

function hpBar(ctx, cx, y, w, hp, maxHp, block) {
  panel(ctx, cx - w / 2, y, w, 17, '#4a2b4d', INK, 2, 8);
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    rr(ctx, cx - w / 2 + 2, y + 2, (w - 4) * frac, 13, 6);
    ctx.fillStyle = frac > 0.35 ? '#57b53a' : '#d92b2b';
    ctx.fill();
  }
  text(ctx, `${Math.max(0, hp)}/${maxHp}`, cx, y + 13.5, `bold 12px ${SANS}`, '#fff7e0', 'center');
  if (block > 0) {
    ctx.beginPath();
    ctx.arc(cx - w / 2 - 2, y + 8, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#2e86e4';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    text(ctx, `${block}`, cx - w / 2 - 2, y + 13, `bold 13px ${SANS}`, '#fff', 'center');
  }
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const def = cardDef(card);
  const cost = cardCost(card);
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  if (opts.shadow !== false) {
    rr(ctx, x + 4, y + 6, w, h, 12);
    ctx.fillStyle = 'rgba(43,20,48,0.35)';
    ctx.fill();
  }
  const frame = def.type === 'attack' ? '#d92b2b' : def.type === 'power' ? '#b04fe0' : '#178f7d';
  panel(ctx, x, y, w, h, '#fff7e0', opts.selected ? '#f2a007' : INK, opts.selected ? 4 : 2.8, 12);
  // header band
  rr(ctx, x + 4, y + 4, w - 8, 34, 9);
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const name = cardName(card);
  let nameSize = 15.5;
  ctx.font = `bold ${nameSize}px ${SERIF}`;
  while (ctx.measureText(name).width > w - 70 && nameSize > 10.5) {
    nameSize -= 0.5;
    ctx.font = `bold ${nameSize}px ${SERIF}`;
  }
  text(ctx, name, x + 30, y + 27, `bold ${nameSize}px ${SERIF}`, '#fff7e0', 'left');
  // cost orb
  ctx.beginPath();
  ctx.arc(x + 4, y + 6, 17, 0, Math.PI * 2);
  ctx.fillStyle = opts.affordable === false ? '#a08b74' : '#f2a007';
  ctx.fill();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  text(ctx, `${cost}`, x + 4, y + 13, `bold 19px ${SERIF}`, INK, 'center');
  // art window
  const artH = h * 0.36;
  panel(ctx, x + 10, y + 46, w - 20, artH, '#ffe9c9', INK, 2, 8);
  ctx.save();
  rr(ctx, x + 10, y + 46, w - 20, artH, 8);
  ctx.clip();
  const grad = ctx.createLinearGradient(x, y + 46, x, y + 46 + artH);
  grad.addColorStop(0, '#ffd9ec');
  grad.addColorStop(1, '#ffe9c9');
  ctx.fillStyle = grad;
  ctx.fillRect(x + 10, y + 46, w - 20, artH);
  // mini lanterns in art window
  drawIcon(ctx, 'lantern', x + 26, y + 66, 26, '#d92b2b');
  drawIcon(ctx, 'lantern', x + w - 26, y + 66, 26, '#f2a007');
  ctx.restore();
  drawIcon(ctx, def.icon, x + w / 2, y + 46 + artH / 2 + 4, Math.min(64, artH * 0.92), def.hue);
  // type line
  const typeLabel = `${def.type.toUpperCase()} · ${def.rarity.toUpperCase()}`;
  text(ctx, typeLabel, x + 12, y + 58 + artH, `bold 10.5px ${SANS}`,
    def.rarity === 'rare' ? '#b8860b' : '#7a5a6b', 'left');
  wrapText(ctx, cardText(card), x + 58, y + 78 + artH, 104, 17,
    `13px ${SANS}`, INK, 'center');
  if (opts.keyHint) {
    panel(ctx, x + w / 2 - 11, y + h - 24, 22, 19, '#2b1430', INK, 1.8, 6);
    text(ctx, opts.keyHint, x + w / 2, y + h - 10, `bold 12px ${SANS}`, '#ffd166', 'center');
  }
  ctx.restore();
}

export function drawCombat(ctx, state) {
  const { run, combat } = state;
  drawTopBar(ctx, run);
  // arena
  drawMarketBackdrop(ctx, 14, 70, 912, 402, run.lane);
  // banner pill
  const banner = combat.banner;
  ctx.font = `bold 19px ${SERIF}`;
  const bw = Math.min(620, ctx.measureText(banner).width + 56);
  panel(ctx, 470 - bw / 2, 84, bw, 38, '#2b1430', '#f2a007', 2.8, 19);
  text(ctx, banner, 470, 109, `bold 19px ${SERIF}`, '#ffd166', 'center');
  // turn pill
  panel(ctx, 30, 84, 104, 38, '#2b1430', INK, 2.5, 19);
  text(ctx, `TURN ${combat.turn}`, 82, 109, `bold 17px ${SERIF}`, '#fff7e0', 'center');

  const groundY = 448;
  // hero
  drawHero(ctx, 196, groundY, 1.06);
  text(ctx, 'Wren · Alchemist', 196, groundY + 2, `bold 16px ${SERIF}`, '#fff7e0', 'center');
  hpBar(ctx, 196, groundY + 8, 150, run.hp, run.maxHp, combat.block);
  statusChips(ctx, combat.statuses, 196, groundY - 222);

  // foes
  const alive = combat.foes;
  const slots = alive.length === 1 ? [640] : alive.length === 2 ? [540, 760] : [470, 640, 810];
  alive.forEach((foe, i) => {
    const cx = foe.boss ? 520 : (slots[i] || 640);
    const scale = foe.boss ? 1.18 : foe.elite ? 1.1 : 1.0;
    if (foe.dead) ctx.globalAlpha = 0.25;
    const isTarget = combat.foes[combat.target] === foe && !foe.dead;
    if (isTarget) {
      ctx.beginPath();
      ctx.ellipse(cx, groundY + 4, 66, 14, 0, 0, Math.PI * 2);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#ffd166';
      ctx.stroke();
    }
    drawFoe(ctx, foe, cx, groundY, scale);
    ctx.globalAlpha = 1;
    if (!foe.dead) {
      // intent plate
      const label = intentText(foe);
      ctx.font = `bold 15px ${SANS}`;
      const iw = ctx.measureText(label).width + 44;
      const iy = groundY - 232 * scale;
      panel(ctx, cx - iw / 2, iy, iw, 32, '#7a1f2b', INK, 2.5, 16);
      drawIcon(ctx, foe.intent && foe.intent.kind === 'block' ? 'screen' : 'spark',
        cx - iw / 2 + 18, iy + 16, 22, '#ffd166');
      text(ctx, label, cx + 12, iy + 21, `bold 15px ${SANS}`, '#fff7e0', 'center');
      addButton('target', cx - 62, groundY - 190, 124, 190, i);
    }
    text(ctx, foe.name, cx, groundY + 2, `bold 16px ${SERIF}`, '#fff7e0', 'center');
    hpBar(ctx, cx, groundY + 8, 150, foe.hp, foe.maxHp, foe.block);
    statusChips(ctx, foe.statuses, cx, groundY - 232 * scale - 28);
  });

  // floaters
  for (const f of combat.floaters) {
    const fx = f.side === 'hero' ? 362 : (slots[f.index] || 640) + 56;
    const fy = (f.side === 'hero' ? groundY - 118 : groundY - 150) - f.t * 34;
    ctx.globalAlpha = Math.max(0, 1 - f.t);
    ctx.font = `bold 24px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.strokeText(f.text, fx, fy);
    text(ctx, f.text, fx, fy, `bold 24px ${SERIF}`, f.color, 'center');
    ctx.globalAlpha = 1;
  }

  drawHandArea(ctx, state);
  drawRightPanel(ctx, state);
}

function drawHandArea(ctx, state) {
  const { run, combat } = state;
  panel(ctx, 14, 482, 912, 304, '#fdf0d8', INK, 3, 14);
  // energy orb
  ctx.beginPath();
  ctx.arc(84, 566, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#fff7e0';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  drawIcon(ctx, 'heart', 84, 548, 44, '#e4572e');
  text(ctx, `${combat.energy}/${combat.maxEnergy}`, 84, 592, `bold 24px ${SERIF}`, INK, 'center');
  text(ctx, 'EMBER', 84, 628, `bold 13px ${SANS}`, '#7a5a6b', 'center');
  // draw pile
  drawPile(ctx, 40, 648, combat.drawPile.length, 'Draw', '#5b2358');
  addButton('deck', 40, 648, 88, 118);
  // discard pile
  drawPile(ctx, 812, 648, combat.discard.length, 'Discard', '#7a1f2b');
  // hand fan
  const hand = combat.hand;
  const cardW = 150;
  const cardH = 236;
  const spread = Math.min(127, hand.length > 1 ? 590 / (hand.length - 1) : 0);
  const startX = 448 - ((hand.length - 1) * spread) / 2 - cardW / 2;
  hand.forEach((card, i) => {
    const cx = startX + i * spread;
    const angle = (i - (hand.length - 1) / 2) * 0.045;
    const lift = state.hoverCard === i ? -22 : Math.abs(i - (hand.length - 1) / 2) * 7;
    const affordable = cardCost(card) <= combat.energy;
    drawCard(ctx, card, cx, 516 + lift, cardW, cardH, {
      angle, affordable, keyHint: `${i + 1}`,
      selected: state.hoverCard === i,
    });
    addButton('card', cx, 516 + lift, cardW, cardH, i);
  });
  if (!hand.length) {
    text(ctx, 'No cards in hand — end your turn.', 470, 640, `italic 18px ${SERIF}`, '#7a5a6b', 'center');
  }
  // End turn + utility buttons
  panel(ctx, 758, 512, 156, 56, '#b31f5e', INK, 3, 14);
  text(ctx, 'End Turn ▸', 836, 548, `bold 23px ${SERIF}`, '#fff7e0', 'center');
  addButton('endTurn', 758, 512, 156, 56);
  panel(ctx, 758, 578, 74, 40, '#178f7d', INK, 2.5, 12);
  text(ctx, 'Deck', 795, 604, `bold 16px ${SANS}`, '#fff7e0', 'center');
  addButton('deck', 758, 578, 74, 40);
  panel(ctx, 840, 578, 74, 40, '#5b4a8a', INK, 2.5, 12);
  text(ctx, isMuted() ? 'Muted' : 'Sound', 877, 604, `bold 16px ${SANS}`, '#fff7e0', 'center');
  addButton('mute', 840, 578, 74, 40);
  text(ctx, 'Keys 1–9 play · Tab target · E end turn · D deck · M mute',
    462, 781, `12.5px ${SANS}`, '#7a5a6b', 'center');
  void run;
}

function drawPile(ctx, x, y, count, label, color) {
  panel(ctx, x, y, 88, 104, color, INK, 3, 12);
  panel(ctx, x + 8, y + 8, 72, 88, '#fff7e0', INK, 2, 9);
  drawIcon(ctx, 'lantern', x + 44, y + 46, 52, '#d92b2b');
  ctx.beginPath();
  ctx.arc(x + 88, y + 4, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#f2a007';
  ctx.fill();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  text(ctx, `${count}`, x + 88, y + 11, `bold 17px ${SERIF}`, INK, 'center');
  text(ctx, label, x + 44, y + 122, `bold 14px ${SANS}`, INK, 'center');
}

export function drawBackground(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2a1650');
  grad.addColorStop(0.55, '#5b2358');
  grad.addColorStop(1, '#a83a4e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}
