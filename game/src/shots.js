// shots.js — deterministic screenshot staging. Each scene is reached by
// playing through the real run/combat APIs, then arranging the exact moment
// (hand, intents, statuses, log) the cover needs to show.

import { makeCard } from './cards.js';
import { startCombat, makeFoe, logLine } from './combat.js';
import { ELITES, FOE_BY_ID, BOSS } from './foes.js';
import { gainRelic, reachableNodes } from './run.js';
import { Rng } from './random.js';

function dressRun(state, lane) {
  const run = state.run;
  run.lane = lane;
  run.hp = 54;
  run.maxHp = 72;
  run.gold = 137;
  run.kills = 11;
  run.elitesBeaten = 1;
  run.badges = new Set(['first', 'spotless']);
  // walk a plausible path down the map so the mini-map shows progress
  run.path = [];
  let node = run.lanes[0][0];
  for (let l = 0; l <= lane; l++) {
    node.done = true;
    run.path.push(node.id);
    run.nodeId = node.id;
    const next = node.next
      .map((id) => run.lanes[l + 1] && run.lanes[l + 1].find((n) => n.id === id))
      .filter(Boolean);
    if (next.length) node = next[Math.floor(next.length / 2)];
  }
  for (const id of ['brass_lantern', 'jade_teapot', 'spice_mill', 'lucky_cat']) {
    if (!run.relics.includes(id)) gainRelic(run, run.rng, id);
  }
  const extras = ['chili_burst', 'neon_lash', 'lantern_wall', 'kindling_heart', 'dragon_dance'];
  for (const id of extras) {
    if (!run.deck.some((c) => c.id === id)) run.deck.push(makeCard(id));
  }
  state.reachable = reachableNodes(run);
}

function stageCover(state) {
  dressRun(state, 5);
  const run = state.run;
  const node = { id: '5-1', lane: 5, type: 'elite' };
  const combat = startCombat(run, node);
  // Madame Lantern + a Lantern Moth, mid-fight
  const madame = makeFoe(ELITES[0], new Rng('madame'), 5);
  madame.hp = 71;
  madame.maxHp = 98;
  madame.statuses = { scorched: 2 };
  madame.intent = ELITES[0].moves[0]; // Lantern Flare · Attack 13
  const moth = makeFoe(FOE_BY_ID.moth, new Rng('moth'), 5);
  moth.hp = 18;
  moth.maxHp = 28;
  moth.statuses = { soaked: 1 };
  moth.intent = FOE_BY_ID.moth.moves[0];
  combat.foes = [madame, moth];
  combat.turn = 3;
  combat.energy = 3;
  combat.block = 9;
  combat.statuses = { kindled: 1, briarhex: 3 };
  combat.banner = 'Madame Lantern lights every wick!';
  combat.hand = [
    makeCard('dragon_dance', true), makeCard('chili_burst'), makeCard('lantern_wall'),
    makeCard('second_cup'), makeCard('neon_lash'),
  ];
  combat.drawPile = run.deck.slice(0, 10);
  combat.discard = run.deck.slice(10, 13);
  combat.exhaust = [];
  combat.target = 0;
  combat.log = [
    'Lane 6: Madame Lantern guards this tier!',
    '— Turn 3: your move. Ember 3.',
    'You play Chili Burst.',
    'Chili Burst hits Madame Lantern for 14.',
    'Madame Lantern is Scorched 2.',
  ];
  combat.floaters = [
    { side: 'foe', index: 0, text: '-14', color: '#d92b2b', t: 0.25 },
    { side: 'hero', index: 0, text: '+9 Block', color: '#178f7d', t: 0.35 },
  ];
  state.combat = combat;
  state.screen = 'combat';
  state.objective = 'Beat the elite to claim its relic. Madame Lantern hits for 13 — Block first!';
}

function stageMap(state) {
  dressRun(state, 5);
  state.combat = null;
  state.screen = 'map';
  state.objective = 'Pick the next glowing stall on the map.';
  state.run.log = [
    'Lane 6 cleared. The market glows brighter.',
    'Relic gained: Lucky Cat.',
    'Two lanes branch ahead — elite or tea rest?',
  ];
}

function stageReward(state) {
  dressRun(state, 8);
  const run = state.run;
  run.gold = 212;
  run.badges = new Set(['first', 'spotless', 'elite', 'gilded']);
  state.combat = null;
  state.reward = {
    title: 'ELITE DEFEATED!',
    subtitle: '+64 gold · +4 HP from your teapot · HP 58/72',
    relic: 'ember_core',
    cards: [makeCard('thousand_lanterns'), makeCard('master_alchemist'), makeCard('storm_of_coins')],
  };
  state.screen = 'reward';
  state.objective = 'Choose a card, then pick the next lane.';
  run.log = [
    'Baron von Broth bursts into sparks!',
    'Elite defeated: +64 gold.',
    'Relic gained: Ember Core.',
  ];
}

function stageBoss(state) {
  dressRun(state, 14);
  const run = state.run;
  run.hp = 41;
  run.gold = 268;
  run.kills = 31;
  run.elitesBeaten = 3;
  run.badges = new Set(['first', 'spotless', 'elite', 'gilded']);
  const node = { id: '14-0', lane: 14, type: 'boss' };
  const combat = startCombat(run, node);
  const boss = makeFoe(BOSS, new Rng('boss'), 14);
  boss.hp = 76;
  boss.maxHp = 185;
  boss.phase = 2;
  boss.block = 12;
  boss.statuses = { scorched: 3, soaked: 1 };
  boss.intent = { name: 'FINAL BID!', kind: 'attack', w: 3, dmg: 19 };
  const imp = makeFoe(FOE_BY_ID.pickpocket, new Rng('imp'), 14);
  imp.hp = 22;
  imp.maxHp = 27;
  imp.intent = FOE_BY_ID.pickpocket.moves[0];
  combat.foes = [boss, imp];
  combat.turn = 7;
  combat.energy = 4;
  combat.maxEnergy = 4;
  combat.block = 14;
  combat.statuses = { kindled: 3, aegis: 2, regrowth: 2, briarhex: 3 };
  combat.banner = 'THE FINAL BID BEGINS!';
  combat.hand = [
    makeCard('grand_finale'), makeCard('phoenix_rebirth'), makeCard('auction_hammer', true),
    makeCard('golden_hour'), makeCard('thousand_lanterns'),
  ];
  combat.drawPile = run.deck.slice(0, 8);
  combat.discard = run.deck.slice(8, 14);
  combat.target = 0;
  combat.log = [
    'The Gilded Auctioneer opens the final bidding!',
    '— Turn 7: your move. Ember 4.',
    'You play Thousand Lanterns.',
    'The Auctioneer slams the gavel — phase two!',
    'FINAL BID! is coming. Block, alchemist!',
  ];
  combat.floaters = [
    { side: 'foe', index: 0, text: '-18', color: '#d92b2b', t: 0.2 },
  ];
  state.combat = combat;
  state.screen = 'combat';
  state.objective = 'Outbid the Gilded Auctioneer. FINAL BID hits for 19!';
  logLine(combat, 'The crowd holds its breath…');
}

export function stageShot(state, shot) {
  if (shot === 'cover') stageCover(state);
  else if (shot === 'map') stageMap(state);
  else if (shot === 'reward') stageReward(state);
  else if (shot === 'boss') stageBoss(state);
  else if (shot === 'title') state.screen = 'title';
  return state;
}
