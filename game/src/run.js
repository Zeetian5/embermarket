// run.js — run state, the branching market map, relics, events and badges.

import { Rng, dailySeed } from './random.js';
import { starterDeck } from './cards.js';
import { LANE_NAMES } from './foes.js';

export const RELICS = [
  { id: 'brass_lantern', name: 'Brass Lantern', icon: 'lantern', blurb: 'Start each fight with 8 Block.', hook: { startBlock: 8 } },
  { id: 'coin_purse', name: 'Bottomless Purse', icon: 'coin', blurb: '+25% gold from fights.', hook: { goldPct: 25 } },
  { id: 'jade_teapot', name: 'Jade Teapot', icon: 'teapot', blurb: 'Heal 4 HP after each fight.', hook: { healAfter: 4 } },
  { id: 'spice_mill', name: 'Spice Mill', icon: 'jar', blurb: 'First attack each turn deals +4.', hook: { firstAttack: 4 } },
  { id: 'silk_slippers', name: 'Silk Slippers', icon: 'veil', blurb: 'Draw +1 card on turn 1.', hook: { firstDraw: 1 } },
  { id: 'ember_core', name: 'Ember Core', icon: 'heart', blurb: '+1 Ember every turn.', hook: { energy: 1 } },
  { id: 'paper_umbrella', name: 'Paper Umbrella', icon: 'awning', blurb: 'Start each fight with 1 Aegis.', hook: { startAegis: 1 } },
  { id: 'golden_spoon', name: 'Golden Spoon', icon: 'spoon', blurb: '+12 max HP.', hook: { maxHp: 12 } },
  { id: 'firecracker_belt', name: 'Firecracker Belt', icon: 'cracker', blurb: 'Foes start Scorched 2.', hook: { foeScorched: 2 } },
  { id: 'mirror_coin', name: 'Mirror Coin', icon: 'mirror', blurb: 'Shop prices -20%.', hook: { shopPct: -20 } },
  { id: 'herb_satchel', name: 'Herb Satchel', icon: 'herb', blurb: 'Rest sites heal +50%.', hook: { restPct: 50 } },
  { id: 'drumstick', name: 'Festival Drumstick', icon: 'drum', blurb: 'Start each fight with 1 Kindled.', hook: { startKindled: 1 } },
  { id: 'lucky_cat', name: 'Lucky Cat', icon: 'cat', blurb: 'Card rewards offer 4 choices.', hook: { rewardChoices: 1 } },
  { id: 'auction_paddle', name: 'Auction Paddle', icon: 'hammer', blurb: 'Elites drop +40 gold.', hook: { eliteGold: 40 } },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const EVENTS = [
  {
    id: 'fortune_teller', title: 'The Fortune Teller', icon: 'mirror',
    text: 'An old teller rattles her bamboo sticks. "Your fortune, alchemist — for a price, or for a risk?"',
    choices: [
      { label: 'Pay 30 gold: upgrade a random card', needGold: 30, fx: { gold: -30, upgradeRandom: true } },
      { label: 'Risk it: gain a rare card, lose 8 HP', fx: { hp: -8, rareCard: true } },
      { label: 'Walk away', fx: {} },
    ],
  },
  {
    id: 'spice_merchant', title: 'The Spice Merchant', icon: 'jar',
    text: 'Sacks of chili, star anise and something that glows. "Taste, taste! First one is free, friend."',
    choices: [
      { label: 'Taste the glowing spice: gain 2 Kindled relic-fire', fx: { relic: 'drumstick' } },
      { label: 'Buy a tonic: heal 14 HP for 25 gold', needGold: 25, fx: { gold: -25, heal: 14 } },
      { label: 'Politely decline', fx: {} },
    ],
  },
  {
    id: 'lost_child', title: 'A Lost Lantern Child', icon: 'lantern',
    text: 'A small spirit clutches a paper lantern, crying sparks. The crowd flows around her.',
    choices: [
      { label: 'Guide her home: lose 6 HP, gain a relic', fx: { hp: -6, relicRandom: true } },
      { label: 'Give her 20 gold for a guide', needGold: 20, fx: { gold: -20, heal: 8 } },
      { label: 'Hurry past', fx: {} },
    ],
  },
  {
    id: 'gambling_den', title: 'The Gambling Den', icon: 'coin',
    text: 'Dice clatter behind a red curtain. "Double or nothing, alchemist. The house is feeling kind."',
    choices: [
      { label: 'Bet 40 gold: 50% to win 100', needGold: 40, fx: { gamble: 40 } },
      { label: 'Bet 15 gold: 50% to win 40', needGold: 15, fx: { gamble: 15 } },
      { label: 'Keep your coins', fx: {} },
    ],
  },
  {
    id: 'old_shrine', title: 'Shrine of Embers', icon: 'heart',
    text: 'A tiny shrine smoulders between two stalls. Someone has left a bowl of oranges.',
    choices: [
      { label: 'Offer 10 HP: remove a card from your deck', fx: { hp: -10, removeCard: true } },
      { label: 'Pray: heal 10 HP', fx: { heal: 10 } },
      { label: 'Leave an orange, gain 15 gold', fx: { gold: 15 } },
    ],
  },
  {
    id: 'firework_maker', title: 'The Firework Maker', icon: 'rocket',
    text: '"Hold this fuse, would you? No no, the OTHER end. …Mostly safe. Probably."',
    choices: [
      { label: 'Help: gain a Skyrocket, take 5 damage', fx: { hp: -5, card: 'skyrocket' } },
      { label: 'Buy fireworks for 35 gold', needGold: 35, fx: { gold: -35, card: 'grand_finale' } },
      { label: 'Step well back', fx: {} },
    ],
  },
];

export const BADGES = [
  { id: 'first', name: 'First Sale', icon: 'coin', blurb: 'Win a fight' },
  { id: 'spotless', name: 'Spotless', icon: 'screen', blurb: 'Win a fight untouched' },
  { id: 'elite', name: 'Elite Haggle', icon: 'hammer', blurb: 'Beat an elite' },
  { id: 'gilded', name: 'Gilded', icon: 'sun', blurb: 'Hold 200 gold' },
  { id: 'satchel', name: 'Full Satchel', icon: 'jar', blurb: 'Deck of 20 cards' },
  { id: 'highlane', name: 'High Lane', icon: 'lantern', blurb: 'Reach Lane 10' },
];

// Map: 15 lanes (floors). Lane 0 start fight, lane 6 relic cache guaranteed,
// lane 13 rest guaranteed, lane 14 boss. Nodes link forward to 1-3 nodes.
export function generateMap(rng) {
  const lanes = [];
  for (let lane = 0; lane < 15; lane++) {
    const count = lane === 0 || lane === 14 ? 1 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type = 'fight';
      if (lane === 14) type = 'boss';
      else if (lane === 13) type = 'rest';
      else if (lane === 6 && i === 0) type = 'cache';
      else if (lane > 0) {
        type = rng.weighted([
          ['fight', 46], ['elite', lane >= 3 ? 13 : 0], ['rest', 12],
          ['shop', 12], ['event', 13], ['cache', 4],
        ]);
      }
      nodes.push({
        id: `${lane}-${i}`, lane, index: i, type,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + rng.next() * 0.05,
        y: lane / 14, next: [], done: false,
      });
    }
    lanes.push(nodes);
  }
  for (let lane = 0; lane < 14; lane++) {
    const here = lanes[lane];
    const there = lanes[lane + 1];
    for (const node of here) {
      const targets = new Set();
      const nearest = there.reduce((best, t) =>
        Math.abs(t.x - node.x) < Math.abs(best.x - node.x) ? t : best, there[0]);
      targets.add(nearest.id);
      for (const t of there) {
        if (Math.abs(t.x - node.x) < 0.34 && rng.chance(0.55)) targets.add(t.id);
      }
      node.next = [...targets];
    }
    // every node in the next lane must be reachable
    for (const t of there) {
      if (!here.some((n) => n.next.includes(t.id))) {
        const nearest = here.reduce((best, n) =>
          Math.abs(n.x - t.x) < Math.abs(best.x - t.x) ? n : best, here[0]);
        nearest.next.push(t.id);
      }
    }
  }
  return lanes;
}

export function startRun(seedText) {
  const seed = seedText || `run-${Math.floor(Math.random() * 1e9)}`;
  const rng = new Rng(seed);
  const run = {
    seed, rng,
    hp: 72, maxHp: 72, gold: 99,
    deck: starterDeck(),
    relics: [],
    lanes: generateMap(rng),
    lane: -1, nodeId: null, path: [],
    badges: new Set(),
    kills: 0, elitesBeaten: 0, score: 0,
    log: ['The Embermarket opens its gates.'],
    over: false, won: false,
  };
  return run;
}

export function dailyRun() {
  return startRun(dailySeed());
}

export function nodeById(run, id) {
  for (const lane of run.lanes) {
    const found = lane.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

export function reachableNodes(run) {
  if (!run.nodeId) return run.lanes[0];
  const current = nodeById(run, run.nodeId);
  return current.next.map((id) => nodeById(run, id)).filter(Boolean);
}

export function relicHook(run, key) {
  let total = 0;
  for (const id of run.relics) {
    const hook = RELIC_BY_ID[id].hook;
    if (hook[key]) total += hook[key];
  }
  return total;
}

export function gainRelic(run, rng, specificId) {
  const owned = new Set(run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  if (!pool.length) return null;
  const relic = specificId && !owned.has(specificId)
    ? RELIC_BY_ID[specificId]
    : rng.pick(pool);
  run.relics.push(relic.id);
  if (relic.hook.maxHp) {
    run.maxHp += relic.hook.maxHp;
    run.hp += relic.hook.maxHp;
  }
  return relic;
}

export function checkBadges(run) {
  const earned = [];
  const award = (id, cond) => {
    if (cond && !run.badges.has(id)) {
      run.badges.add(id);
      earned.push(BADGES.find((b) => b.id === id));
    }
  };
  award('first', run.kills >= 1);
  award('elite', run.elitesBeaten >= 1);
  award('gilded', run.gold >= 200);
  award('satchel', run.deck.length >= 20);
  award('highlane', run.lane >= 9);
  return earned;
}

export function laneName(lane) {
  return LANE_NAMES[Math.max(0, Math.min(14, lane))];
}

export function runScore(run) {
  return Math.max(0, (run.lane + 1) * 100 + run.kills * 25 + run.elitesBeaten * 150
    + run.gold + run.hp * 2 + (run.won ? 1000 : 0));
}
