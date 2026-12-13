// screens.js — title, branching map, reward draft, shop, tea rest, events,
// relic cache, deck viewer and the run's end screens.

import { INK, panel, drawMarketBackdrop, drawHero, drawIcon, rr } from './art.js';
import {
  W, H, SERIF, SANS, text, wrapText, drawTopBar, drawRightPanel,
  drawMiniMap, drawCard, addButton, NODE_STYLE,
} from './render.js';
import { RELIC_BY_ID, laneName, runScore } from './run.js';
import { cardName } from './cards.js';
import { isMuted } from './audio.js';

function bigButton(ctx, id, x, y, w, h, label, fill, data, fontSize = 21) {
  panel(ctx, x, y, w, h, fill, INK, 3, 14);
  text(ctx, label, x + w / 2, y + h / 2 + fontSize * 0.36, `bold ${fontSize}px ${SERIF}`, '#fff7e0', 'center');
  addButton(id, x, y, w, h, data);
}

export function drawTitle(ctx, state) {
  drawMarketBackdrop(ctx, 0, 0, W, H, 4);
  ctx.fillStyle = 'rgba(43,20,48,0.45)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 96, 700, 470, '#fff7e0', INK, 3.5, 20);
  drawIcon(ctx, 'lantern', 400, 176, 74, '#d92b2b');
  drawIcon(ctx, 'lantern', 880, 176, 74, '#f2a007');
  text(ctx, 'EMBERMARKET', 640, 196, `bold 64px ${SERIF}`, '#b31f5e', 'center');
  text(ctx, 'Alchemist of the Night Market', 640, 232, `italic 23px ${SERIF}`, '#7a5a6b', 'center');
  wrapText(ctx,
    'Brew your deck, haggle with spirits, and climb 15 lanes of lanterns, '
    + 'spice stalls and neon signs to outbid the Gilded Auctioneer.',
    640, 276, 560, 27, `18px ${SANS}`, INK, 'center');
  drawHero(ctx, 470, 500, 0.92);
  const bullets = [
    '44 cards · 7 statuses · 14 relics',
    'Branching lanes: elites, stalls, tea rests, curious doors',
    'Enemies show their intent — plan around the hit',
  ];
  bullets.forEach((b, i) => {
    drawIcon(ctx, 'spark', 566, 352 + i * 42, 26, '#e4572e');
    text(ctx, b, 590, 360 + i * 42, `16.5px ${SANS}`, INK);
  });
  bigButton(ctx, 'newRun', 430, 592, 200, 62, 'New Run', '#b31f5e');
  bigButton(ctx, 'dailyRun', 650, 592, 200, 62, 'Daily Seed', '#178f7d');
  text(ctx, 'Mouse + keyboard · 1–9 play cards · E end turn · M mute',
    640, 700, `14px ${SANS}`, '#ffe9c9', 'center');
  text(ctx, `Seed: ${state.run.seed}`, 640, 726, `12.5px ${SANS}`, '#e8b4d8', 'center');
}

export function drawMapScreen(ctx, state) {
  const { run } = state;
  drawTopBar(ctx, run, run.lane < 0 ? 'Choose your first lane' : `Lane ${run.lane + 2} · ${laneName(run.lane + 1)}`);
  panel(ctx, 14, 70, 912, 716, '#fff7e0', INK, 3, 14);
  text(ctx, 'THE LANES OF THE EMBERMARKET', 470, 112, `bold 27px ${SERIF}`, '#b31f5e', 'center');
  text(ctx, 'Pick a glowing stall to visit next. Every road ends at the Auction Hall.',
    470, 140, `15px ${SANS}`, '#7a5a6b', 'center');
  const reachableIds = state.reachable.map((n) => n.id);
  drawMiniMap(ctx, run, 90, 156, 760, 500, reachableIds);
  // node buttons + labels
  for (const node of state.reachable) {
    const nx = 90 + 16 + node.x * (760 - 32);
    const ny = 156 + 500 - 16 - node.y * (500 - 32);
    addButton('node', nx - 34, ny - 34, 68, 68, node.id);
    const style = NODE_STYLE[node.type];
    panel(ctx, nx - 52, ny + 16, 104, 24, '#2b1430', INK, 2, 12);
    text(ctx, style.label, nx, ny + 32, `bold 12.5px ${SANS}`, '#ffd166', 'center');
  }
  // legend
  const legend = Object.values(NODE_STYLE);
  legend.forEach((style, i) => {
    const lx = 70 + i * 124;
    ctx.beginPath();
    ctx.arc(lx + 12, 706, 11, 0, Math.PI * 2);
    ctx.fillStyle = style.color;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    text(ctx, style.label, lx + 30, 712, `bold 13px ${SANS}`, INK);
  });
  text(ctx, `HP ${run.hp}/${run.maxHp} · Gold ${run.gold} · Deck ${run.deck.length} cards · Relics ${run.relics.length}`,
    470, 752, `bold 16px ${SANS}`, '#7a5a6b', 'center');
  drawRightPanel(ctx, state);
}

export function drawReward(ctx, state) {
  const { run, reward } = state;
  drawTopBar(ctx, run);
  drawMarketBackdrop(ctx, 14, 70, 912, 716, run.lane);
  ctx.fillStyle = 'rgba(43,20,48,0.55)';
  rr(ctx, 14, 70, 912, 716, 14);
  ctx.fill();
  panel(ctx, 110, 120, 720, 560, '#fff7e0', INK, 3.5, 18);
  drawIcon(ctx, 'coin', 470, 186, 62, '#f2a007');
  text(ctx, reward.title, 470, 256, `bold 36px ${SERIF}`, '#b31f5e', 'center');
  text(ctx, reward.subtitle, 470, 290, `16.5px ${SANS}`, '#7a5a6b', 'center');
  if (reward.relic) {
    const relic = RELIC_BY_ID[reward.relic];
    panel(ctx, 270, 308, 400, 58, '#ffe9a8', INK, 2.8, 14);
    drawIcon(ctx, relic.icon, 316, 337, 42, '#c96a1b');
    text(ctx, `Relic: ${relic.name}`, 348, 334, `bold 19px ${SERIF}`, INK);
    text(ctx, relic.blurb, 348, 356, `14px ${SANS}`, '#7a5a6b');
  }
  const cards = reward.cards || [];
  const cardW = 168;
  const cardH = 252;
  const totalW = cards.length * cardW + (cards.length - 1) * 26;
  cards.forEach((card, i) => {
    const cx = 470 - totalW / 2 + i * (cardW + 26);
    drawCard(ctx, card, cx, 396, cardW, cardH, { keyHint: `${i + 1}` });
    addButton('rewardCard', cx, 396, cardW, cardH, i);
  });
  if (cards.length) {
    text(ctx, 'Choose a card for your deck', 470, 390, `bold 15.5px ${SANS}`, INK, 'center');
  }
  bigButton(ctx, 'skipReward', 380, 716 - 52, 180, 50, cards.length ? 'Skip' : 'Continue', '#5b4a8a', null, 19);
  drawRightPanel(ctx, state);
}

export function drawShop(ctx, state) {
  const { run, shop } = state;
  drawTopBar(ctx, run);
  panel(ctx, 14, 70, 912, 716, '#fff7e0', INK, 3, 14);
  text(ctx, 'THE GILDED STALL', 470, 118, `bold 32px ${SERIF}`, '#b31f5e', 'center');
  text(ctx, `"Finest wares in the market, alchemist. You have ${run.gold} gold."`,
    470, 150, `italic 16px ${SERIF}`, '#7a5a6b', 'center');
  shop.cards.forEach((item, i) => {
    const cx = 70 + i * 196;
    if (item.sold) {
      panel(ctx, cx, 186, 168, 252, '#e8dcc8', INK, 2.5, 12);
      text(ctx, 'SOLD', cx + 84, 322, `bold 26px ${SERIF}`, '#a08b74', 'center');
    } else {
      drawCard(ctx, item.card, cx, 186, 168, 252, {});
      addButton('shopCard', cx, 186, 168, 252, i);
    }
    const afford = run.gold >= item.price && !item.sold;
    panel(ctx, cx + 34, 448, 100, 36, afford ? '#ffd166' : '#e8dcc8', INK, 2.5, 18);
    drawIcon(ctx, 'coin', cx + 58, 466, 26, '#f2a007');
    text(ctx, `${item.price}`, cx + 96, 475, `bold 19px ${SERIF}`, afford ? INK : '#a08b74', 'center');
  });
  // relic + services row
  const services = [
    { id: 'shopRelic', label: shop.relic ? `Relic: ${RELIC_BY_ID[shop.relic].name}` : 'Relic sold out',
      price: shop.relicPrice, icon: shop.relic ? RELIC_BY_ID[shop.relic].icon : 'jar', sold: !shop.relic },
    { id: 'shopHeal', label: 'Hot tonic: heal 18 HP', price: shop.healPrice, icon: 'tonic', sold: shop.healed },
    { id: 'shopRemove', label: 'Burn a card from deck', price: shop.removePrice, icon: 'spark', sold: shop.removed },
  ];
  services.forEach((svc, i) => {
    const sx = 70 + i * 272;
    const afford = run.gold >= svc.price && !svc.sold;
    panel(ctx, sx, 524, 252, 96, svc.sold ? '#e8dcc8' : '#fdf0d8', INK, 2.8, 14);
    drawIcon(ctx, svc.icon, sx + 42, 572, 52, '#c96a1b');
    wrapText(ctx, svc.label, sx + 76, 562, 168, 21, `bold 16px ${SERIF}`, svc.sold ? '#a08b74' : INK);
    drawIcon(ctx, 'coin', sx + 88, 600, 24, '#f2a007');
    text(ctx, svc.sold ? '—' : `${svc.price} gold`, sx + 104, 608,
      `bold 16px ${SANS}`, afford ? INK : '#a08b74');
    if (!svc.sold) addButton(svc.id, sx, 524, 252, 96);
  });
  bigButton(ctx, 'leaveShop', 380, 656, 180, 56, 'Leave Stall', '#b31f5e');
  drawRightPanel(ctx, state);
}

export function drawRest(ctx, state) {
  const { run } = state;
  drawTopBar(ctx, run);
  drawMarketBackdrop(ctx, 14, 70, 912, 716, run.lane);
  ctx.fillStyle = 'rgba(43,20,48,0.5)';
  rr(ctx, 14, 70, 912, 716, 14);
  ctx.fill();
  panel(ctx, 170, 150, 600, 470, '#fff7e0', INK, 3.5, 18);
  drawIcon(ctx, 'cup', 470, 228, 76, '#1fa37a');
  text(ctx, 'TEA REST', 470, 306, `bold 38px ${SERIF}`, '#b31f5e', 'center');
  text(ctx, 'Steam, cushions, and a moment without spirits.',
    470, 340, `italic 16.5px ${SERIF}`, '#7a5a6b', 'center');
  text(ctx, `HP ${run.hp}/${run.maxHp}`, 470, 380, `bold 22px ${SERIF}`, INK, 'center');
  const heal = Math.round(run.maxHp * 0.3 * (1 + (state.restBonus || 0) / 100));
  bigButton(ctx, 'restHeal', 250, 420, 200, 84, `Rest · +${heal} HP`, '#178f7d', null, 20);
  bigButton(ctx, 'restUpgrade', 490, 420, 200, 84, 'Upgrade a Card', '#b04fe0', null, 20);
  text(ctx, 'Choose one, then the market calls again.',
    470, 556, `14.5px ${SANS}`, '#7a5a6b', 'center');
  drawRightPanel(ctx, state);
}

export function drawEvent(ctx, state) {
  const { run, event } = state;
  drawTopBar(ctx, run);
  drawMarketBackdrop(ctx, 14, 70, 912, 716, run.lane);
  ctx.fillStyle = 'rgba(43,20,48,0.5)';
  rr(ctx, 14, 70, 912, 716, 14);
  ctx.fill();
  panel(ctx, 150, 130, 640, 540, '#fff7e0', INK, 3.5, 18);
  drawIcon(ctx, event.icon, 470, 208, 78, '#5b4a8a');
  text(ctx, event.title.toUpperCase(), 470, 286, `bold 34px ${SERIF}`, '#b31f5e', 'center');
  wrapText(ctx, event.text, 470, 330, 520, 27, `italic 18px ${SERIF}`, INK, 'center');
  event.choices.forEach((choice, i) => {
    const cy = 440 + i * 72;
    const afford = !choice.needGold || run.gold >= choice.needGold;
    panel(ctx, 220, cy, 500, 58, afford ? '#fdf0d8' : '#e8dcc8', INK, 2.8, 14);
    text(ctx, `${i + 1}. ${choice.label}`, 470, cy + 37,
      `bold 17px ${SANS}`, afford ? INK : '#a08b74', 'center');
    if (afford) addButton('eventChoice', 220, cy, 500, 58, i);
  });
  drawRightPanel(ctx, state);
}

export function drawDeckViewer(ctx, state) {
  const { run } = state;
  drawTopBar(ctx, run);
  panel(ctx, 14, 70, 912, 716, '#fff7e0', INK, 3, 14);
  const picking = state.screen === 'pickCard';
  text(ctx, picking ? state.pickTitle : `YOUR DECK — ${run.deck.length} CARDS`,
    470, 116, `bold 28px ${SERIF}`, '#b31f5e', 'center');
  const sorted = run.deck
    .map((card, index) => ({ card, index }))
    .sort((a, b) => cardName(a.card).localeCompare(cardName(b.card)));
  const cols = 6;
  const cardW = 132;
  const cardH = 196;
  sorted.slice(0, 18).forEach(({ card, index }, i) => {
    const cx = 52 + (i % cols) * (cardW + 14);
    const cy = 140 + Math.floor(i / cols) * (cardH + 14);
    drawCard(ctx, card, cx, cy, cardW, cardH, {});
    if (picking) addButton('pickCard', cx, cy, cardW, cardH, index);
  });
  if (sorted.length > 18) {
    text(ctx, `…and ${sorted.length - 18} more`, 470, 140 + 3 * (cardH + 14) + 8,
      `italic 15px ${SANS}`, '#7a5a6b', 'center');
  }
  bigButton(ctx, picking ? 'cancelPick' : 'closeDeck', 380, 716, 180, 52,
    picking ? 'Cancel' : 'Close (D)', '#b31f5e', null, 19);
  drawRightPanel(ctx, state);
}

export function drawEnd(ctx, state) {
  const { run } = state;
  drawMarketBackdrop(ctx, 0, 0, W, H, 14);
  ctx.fillStyle = 'rgba(43,20,48,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 340, 110, 600, 520, '#fff7e0', INK, 3.5, 20);
  drawIcon(ctx, run.won ? 'sun' : 'lantern', 640, 200, 84, run.won ? '#f2a007' : '#6b5570');
  text(ctx, run.won ? 'SOLD! THE MARKET IS YOURS' : 'THE LANTERNS GO DARK',
    640, 288, `bold 36px ${SERIF}`, '#b31f5e', 'center');
  wrapText(ctx, run.won
    ? 'The Gilded Auctioneer bows and hands over the master key. Every lantern in the Embermarket burns for Wren tonight.'
    : `Wren falls in Lane ${run.lane + 1}, ${laneName(run.lane)}. The market keeps her satchel — and her story.`,
    640, 330, 480, 27, `italic 17px ${SERIF}`, INK, 'center');
  const rows = [
    ['Lanes climbed', `${Math.min(15, run.lane + 1)} / 15`],
    ['Spirits defeated', `${run.kills}`],
    ['Elites beaten', `${run.elitesBeaten}`],
    ['Relics held', `${run.relics.length}`],
    ['Badges earned', `${run.badges.size} / 6`],
    ['Gold in purse', `${run.gold}`],
    ['Final score', `${runScore(run)}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = 420 + i * 30;
    text(ctx, label, 480, ry, `16px ${SANS}`, '#7a5a6b');
    text(ctx, value, 800, ry, `bold 17px ${SANS}`, INK, 'right');
  });
  bigButton(ctx, 'newRun', 440, 652, 190, 58, 'New Run', '#b31f5e');
  bigButton(ctx, 'dailyRun', 650, 652, 190, 58, 'Daily Seed', '#178f7d');
  void isMuted;
}
