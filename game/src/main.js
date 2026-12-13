// main.js — Embermarket game state machine and screen flow.

import { startRun, dailyRun, nodeById, reachableNodes, gainRelic, relicHook, checkBadges, EVENTS, laneName } from './run.js';
import { startCombat, playCard, endTurn, combatRewards, aliveFoes } from './combat.js';
import { rewardPool, makeCard, CARD_BY_ID } from './cards.js';
import { W, H, clearButtons, drawBackground, drawCombat } from './render.js';
import {
  drawTitle, drawMapScreen, drawReward, drawShop, drawRest, drawEvent,
  drawDeckViewer, drawEnd,
} from './screens.js';
import { attachInput } from './input.js';
import { sfx, startMusic, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

export function newState(seed) {
  const run = seed === 'daily' ? dailyRun() : startRun(seed);
  return {
    run, screen: 'title', combat: null, reward: null, shop: null, event: null,
    reachable: reachableNodes(run), objective: 'Climb the lanes. Outbid the Auctioneer.',
    hoverCard: null, pickTitle: '', pickAction: null, restBonus: 0, returnScreen: 'map',
  };
}

function refreshReachable(state) {
  state.reachable = reachableNodes(state.run);
}

function enterNode(state, nodeId) {
  const run = state.run;
  const node = nodeById(run, nodeId);
  if (!node) return;
  run.nodeId = node.id;
  run.lane = node.lane;
  run.path.push(node.id);
  node.done = true;
  checkBadges(run);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    state.combat = startCombat(run, node);
    state.screen = 'combat';
    state.objective = node.type === 'boss'
      ? 'Outbid the Gilded Auctioneer. Mind the gavel!'
      : node.type === 'elite'
        ? `Beat the elite to claim its relic. Watch the intent plate!`
        : `Clear Lane ${node.lane + 1} — ${laneName(node.lane)}.`;
    sfx.gong();
  } else if (node.type === 'rest') {
    state.restBonus = relicHook(run, 'restPct');
    state.screen = 'rest';
    state.objective = 'Rest, or upgrade a card for the lanes ahead.';
  } else if (node.type === 'shop') {
    state.shop = makeShop(state);
    state.screen = 'shop';
    state.objective = 'Spend gold on cards, a relic, tonic or a card burning.';
  } else if (node.type === 'event') {
    state.event = run.rng.pick(EVENTS);
    state.screen = 'event';
    state.objective = 'A curious door. Choose carefully, alchemist.';
  } else if (node.type === 'cache') {
    const relic = gainRelic(run, run.rng);
    state.reward = {
      title: 'RELIC CACHE',
      subtitle: relic ? 'The cache clicks open.' : 'The cache is empty — take gold instead.',
      relic: relic ? relic.id : null,
      cards: [],
    };
    if (!relic) run.gold += 40;
    state.screen = 'reward';
    state.objective = 'A relic for the climb.';
    sfx.coin();
  }
  refreshReachable(state);
}

function makeShop(state) {
  const run = state.run;
  const discount = 1 + relicHook(run, 'shopPct') / 100;
  const price = (base) => Math.max(1, Math.round(base * discount));
  const cards = rewardPool(run.rng, 4, 0.06).map((card) => {
    const rarity = CARD_BY_ID[card.id].rarity;
    const base = rarity === 'rare' ? 150 : rarity === 'uncommon' ? 85 : 50;
    return { card, price: price(base + run.rng.int(-8, 12)), sold: false };
  });
  const owned = new Set(run.relics);
  const relicPool = ['brass_lantern', 'coin_purse', 'jade_teapot', 'spice_mill', 'silk_slippers',
    'ember_core', 'paper_umbrella', 'golden_spoon', 'firecracker_belt', 'mirror_coin',
    'herb_satchel', 'drumstick', 'lucky_cat', 'auction_paddle'].filter((id) => !owned.has(id));
  return {
    cards,
    relic: relicPool.length ? run.rng.pick(relicPool) : null,
    relicPrice: price(160),
    healPrice: price(45), healed: false,
    removePrice: price(60), removed: false,
  };
}

function afterCombat(state) {
  const run = state.run;
  const combat = state.combat;
  if (!combat.won) {
    state.screen = 'end';
    sfx.lose();
    return;
  }
  const { gold, heal } = combatRewards(run, combat);
  sfx.win();
  if (combat.node.type === 'boss') {
    state.screen = 'end';
    return;
  }
  let relic = null;
  if (combat.node.type === 'elite') {
    const gained = gainRelic(run, run.rng);
    relic = gained ? gained.id : null;
  }
  const choices = 3 + relicHook(run, 'rewardChoices');
  state.reward = {
    title: combat.node.type === 'elite' ? 'ELITE DEFEATED!' : 'LANE CLEARED!',
    subtitle: `+${gold} gold${heal ? ` · +${heal} HP from your teapot` : ''} · HP ${run.hp}/${run.maxHp}`,
    relic,
    cards: rewardPool(run.rng, choices, combat.node.type === 'elite' ? 0.1 : 0),
  };
  state.combat = null;
  state.screen = 'reward';
  state.objective = 'Choose a card, then pick the next lane.';
  checkBadges(run);
}

function toMap(state) {
  state.screen = 'map';
  state.reward = null;
  state.shop = null;
  state.event = null;
  refreshReachable(state);
  state.objective = 'Pick the next glowing stall on the map.';
}

function applyEventFx(state, fx) {
  const run = state.run;
  if (fx.gold) run.gold = Math.max(0, run.gold + fx.gold);
  if (fx.hp) run.hp += fx.hp;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.card) run.deck.push(makeCard(fx.card));
  if (fx.rareCard) run.deck.push(rewardPool(run.rng, 1, 1)[0]);
  if (fx.relic) gainRelic(run, run.rng, fx.relic);
  if (fx.relicRandom) gainRelic(run, run.rng);
  if (fx.gamble) {
    run.gold -= fx.gamble;
    if (run.rng.chance(0.5)) {
      const won = fx.gamble === 40 ? 100 : 40;
      run.gold += won;
      run.log.push(`The dice love you: +${won} gold!`);
      sfx.coin();
    } else {
      run.log.push('The dice are cruel tonight.');
    }
  }
  if (fx.upgradeRandom) {
    const candidates = run.deck.filter((c) => !c.upgraded);
    if (candidates.length) run.rng.pick(candidates).upgraded = true;
  }
  checkBadges(run);
  if (run.hp <= 0) {
    run.hp = 0;
    run.over = true;
    state.screen = 'end';
    return true;
  }
  if (fx.removeCard) {
    state.pickTitle = 'CHOOSE A CARD TO REMOVE';
    state.pickAction = 'remove';
    state.returnScreen = 'map';
    state.screen = 'pickCard';
    return true;
  }
  return false;
}

export function dispatch(state, action, data) {
  const run = state.run;
  switch (action) {
    case 'hover':
      state.hoverCard = data;
      return;
    case 'newRun': {
      const fresh = newState();
      Object.assign(state, fresh, { screen: 'map' });
      sfx.click();
      return;
    }
    case 'dailyRun': {
      const fresh = newState('daily');
      Object.assign(state, fresh, { screen: 'map' });
      sfx.click();
      return;
    }
    case 'enter':
      if (state.screen === 'title' || state.screen === 'end') dispatch(state, 'newRun');
      return;
    case 'mute':
      toggleMute();
      return;
    case 'node':
      if (state.screen === 'map') enterNode(state, data);
      return;
    case 'card':
    case 'keyCard': {
      if (state.screen === 'reward' && action === 'keyCard') {
        dispatch(state, 'rewardCard', data);
        return;
      }
      if (state.screen === 'event' && action === 'keyCard') {
        dispatch(state, 'eventChoice', data);
        return;
      }
      if (state.screen !== 'combat' || !state.combat) return;
      const card = state.combat.hand[data];
      if (!card) return;
      const before = aliveFoes(state.combat).length;
      if (playCard(run, state.combat, data)) {
        sfx.card();
        if (aliveFoes(state.combat).length < before) sfx.coin();
        else sfx.attack();
        if (state.combat.over) afterCombat(state);
      }
      return;
    }
    case 'target':
      if (state.combat) state.combat.target = data;
      return;
    case 'cycleTarget': {
      if (!state.combat) return;
      const foes = state.combat.foes;
      for (let step = 1; step <= foes.length; step++) {
        const idx = (state.combat.target + step) % foes.length;
        if (!foes[idx].dead) { state.combat.target = idx; break; }
      }
      return;
    }
    case 'endTurn':
      if (state.screen === 'combat' && state.combat && !state.combat.over) {
        const hpBefore = run.hp;
        endTurn(run, state.combat);
        if (run.hp < hpBefore) sfx.hurt();
        if (state.combat.over) afterCombat(state);
      }
      return;
    case 'rewardCard': {
      if (state.screen !== 'reward' || !state.reward) return;
      const card = state.reward.cards[data];
      if (card) {
        run.deck.push(card);
        checkBadges(run);
        sfx.card();
      }
      toMap(state);
      return;
    }
    case 'skipReward':
      toMap(state);
      return;
    case 'shopCard': {
      const item = state.shop && state.shop.cards[data];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        run.deck.push(item.card);
        checkBadges(run);
        sfx.coin();
      }
      return;
    }
    case 'shopRelic': {
      const shop = state.shop;
      if (shop && shop.relic && run.gold >= shop.relicPrice) {
        run.gold -= shop.relicPrice;
        gainRelic(run, run.rng, shop.relic);
        shop.relic = null;
        sfx.coin();
      }
      return;
    }
    case 'shopHeal': {
      const shop = state.shop;
      if (shop && !shop.healed && run.gold >= shop.healPrice) {
        run.gold -= shop.healPrice;
        shop.healed = true;
        run.hp = Math.min(run.maxHp, run.hp + 18);
        sfx.heal();
      }
      return;
    }
    case 'shopRemove': {
      const shop = state.shop;
      if (shop && !shop.removed && run.gold >= shop.removePrice) {
        run.gold -= shop.removePrice;
        shop.removed = true;
        state.pickTitle = 'CHOOSE A CARD TO BURN';
        state.pickAction = 'remove';
        state.returnScreen = 'shop';
        state.screen = 'pickCard';
      }
      return;
    }
    case 'leaveShop':
      toMap(state);
      return;
    case 'restHeal': {
      const heal = Math.round(run.maxHp * 0.3 * (1 + (state.restBonus || 0) / 100));
      run.hp = Math.min(run.maxHp, run.hp + heal);
      sfx.heal();
      toMap(state);
      return;
    }
    case 'restUpgrade':
      state.pickTitle = 'CHOOSE A CARD TO UPGRADE';
      state.pickAction = 'upgrade';
      state.returnScreen = 'map';
      state.screen = 'pickCard';
      return;
    case 'eventChoice': {
      if (state.screen !== 'event' || !state.event) return;
      const choice = state.event.choices[data];
      if (!choice) return;
      if (choice.needGold && run.gold < choice.needGold) return;
      const handled = applyEventFx(state, choice.fx);
      if (!handled) toMap(state);
      return;
    }
    case 'pickCard': {
      const card = run.deck[data];
      if (!card) return;
      if (state.pickAction === 'upgrade') {
        if (card.upgraded) return;
        card.upgraded = true;
        sfx.heal();
      } else if (state.pickAction === 'remove') {
        run.deck.splice(data, 1);
        sfx.attack();
      }
      state.screen = state.returnScreen;
      if (state.screen === 'map') toMap(state);
      return;
    }
    case 'cancelPick':
      state.screen = state.returnScreen;
      if (state.screen === 'map') toMap(state);
      return;
    case 'deck':
      if (state.screen === 'deck') {
        state.screen = state.returnScreen;
      } else if (state.screen !== 'title' && state.screen !== 'end') {
        state.returnScreen = state.screen;
        state.screen = 'deck';
      }
      return;
    case 'closeDeck':
      state.screen = state.returnScreen;
      return;
    case 'escape':
      if (state.screen === 'deck' || state.screen === 'pickCard') {
        state.screen = state.returnScreen;
      }
      return;
    default:
  }
}

export function render(ctx, state) {
  clearButtons();
  drawBackground(ctx);
  switch (state.screen) {
    case 'title': drawTitle(ctx, state); break;
    case 'map': drawMapScreen(ctx, state); break;
    case 'combat': drawCombat(ctx, state); break;
    case 'reward': drawReward(ctx, state); break;
    case 'shop': drawShop(ctx, state); break;
    case 'rest': drawRest(ctx, state); break;
    case 'event': drawEvent(ctx, state); break;
    case 'deck':
    case 'pickCard': drawDeckViewer(ctx, state); break;
    case 'end': drawEnd(ctx, state); break;
    default: drawTitle(ctx, state);
  }
  // age floaters for the browser loop; screenshots stage them frozen
  if (state.combat && state.animateFloaters) {
    for (const f of state.combat.floaters) f.t += 0.016;
    state.combat.floaters = state.combat.floaters.filter((f) => f.t < 1);
    for (const foe of state.combat.foes) foe.flash = Math.max(0, foe.flash - 0.04);
  }
}

export function boot() {
  const canvas = document.getElementById('game');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const state = newState(params.get('seed') || undefined);
  state.animateFloaters = true;
  const shot = params.get('shot');
  if (shot) stageShot(state, shot);
  attachInput(canvas, (action, data) => {
    startMusic();
    dispatch(state, action, data);
  });
  const frame = () => {
    render(ctx, state);
    requestAnimationFrame(frame);
  };
  frame();
  return state;
}

if (typeof document !== 'undefined' && document.getElementById('game')) {
  boot();
}
