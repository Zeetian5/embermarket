// cards.js — the Embermarket card pool. Card text is generated from the effect
// data so the numbers on a card can never lie about what it does.

export const STATUS_INFO = {
  scorched: { name: 'Scorched', chip: 'SCORCH', color: '#e4572e', blurb: 'burns at turn start' },
  soaked: { name: 'Soaked', chip: 'SOAKED', color: '#2e86e4', blurb: 'takes +50% damage' },
  dazzled: { name: 'Dazzled', chip: 'DAZZLE', color: '#b04fe0', blurb: 'deals -25% damage' },
  kindled: { name: 'Kindled', chip: 'KINDLE', color: '#f2a007', blurb: '+damage on attacks' },
  aegis: { name: 'Aegis', chip: 'AEGIS', color: '#1fa37a', blurb: '+Block from cards' },
  regrowth: { name: 'Regrowth', chip: 'REGROW', color: '#57b53a', blurb: 'heals each turn' },
  briarhex: { name: 'Briarhex', chip: 'BRIAR', color: '#d13d7a', blurb: 'attackers take damage' },
};

// fx fields: dmg, hits, aoe, block, draw, energy, heal, gold,
// foe: {status: stacks} applied to target (or all with aoe),
// self: {status: stacks} applied to the hero, exhaust, retain, randomHits.
function C(id, name, cost, type, rarity, icon, hue, fx, up) {
  return { id, name, cost, type, rarity, icon, hue, fx, up: up || {} };
}

export const CARDS = [
  // ---- starter / common attacks ----
  C('spark_toss', 'Spark Toss', 1, 'attack', 'common', 'spark', '#e4572e', { dmg: 6 }, { dmg: 9 }),
  C('lantern_swing', 'Lantern Swing', 1, 'attack', 'common', 'lantern', '#f2a007', { dmg: 8 }, { dmg: 11 }),
  C('chili_burst', 'Chili Burst', 1, 'attack', 'common', 'chili', '#d92b2b', { dmg: 4, hits: 2 }, { dmg: 5 }),
  C('oil_slick', 'Oil Slick', 1, 'attack', 'common', 'flask', '#8a5a12', { dmg: 5, foe: { soaked: 1 } }, { dmg: 8 }),
  C('firecracker', 'Firecracker String', 0, 'attack', 'common', 'cracker', '#e4572e', { dmg: 3, hits: 2, exhaust: true }, { dmg: 4 }),
  C('spice_cloud', 'Spice Cloud', 1, 'attack', 'common', 'cloud', '#c96a1b', { dmg: 5, aoe: true }, { dmg: 8 }),
  C('brass_knuckles', 'Brass Knuckles', 1, 'attack', 'common', 'fist', '#b8860b', { dmg: 9 }, { dmg: 13 }),
  C('ember_dart', 'Ember Dart', 1, 'attack', 'common', 'dart', '#e4572e', { dmg: 6, foe: { scorched: 2 } }, { dmg: 8, foe: { scorched: 3 } }),
  C('wok_slam', 'Wok Slam', 2, 'attack', 'common', 'wok', '#5b4a8a', { dmg: 14 }, { dmg: 19 }),
  C('needle_fan', 'Needle Fan', 1, 'attack', 'common', 'fan', '#2e86e4', { dmg: 3, hits: 3 }, { dmg: 4 }),
  // ---- common skills ----
  C('paper_screen', 'Paper Screen', 1, 'skill', 'common', 'screen', '#1fa37a', { block: 8 }, { block: 11 }),
  C('awning_dodge', 'Awning Dodge', 1, 'skill', 'common', 'awning', '#178f7d', { block: 6, draw: 1 }, { block: 9 }),
  C('tonic_sip', 'Tonic Sip', 1, 'skill', 'common', 'tonic', '#57b53a', { heal: 5 }, { heal: 8 }),
  C('haggle', 'Haggle', 0, 'skill', 'common', 'coin', '#f2a007', { gold: 6, draw: 1 }, { gold: 10 }),
  C('smoke_bomb', 'Smoke Bomb', 1, 'skill', 'common', 'smoke', '#6b6f8a', { block: 5, foe: { dazzled: 1 } }, { block: 8 }),
  C('bucket_splash', 'Bucket Splash', 1, 'skill', 'common', 'bucket', '#2e86e4', { foe: { soaked: 2 }, draw: 1 }, { foe: { soaked: 3 } }),
  C('second_cup', 'Second Cup', 1, 'skill', 'common', 'cup', '#c96a1b', { draw: 2 }, { draw: 3 }),
  C('stall_counter', 'Stall Counter', 2, 'skill', 'common', 'stall', '#8a5a12', { block: 14 }, { block: 19 }),
  // ---- uncommon attacks ----
  C('dragon_dance', 'Dragon Dance', 2, 'attack', 'uncommon', 'dragon', '#d92b2b', { dmg: 7, hits: 2, foe: { scorched: 2 } }, { dmg: 9 }),
  C('gilded_strike', 'Gilded Strike', 1, 'attack', 'uncommon', 'coin', '#f2a007', { dmg: 10, gold: 4 }, { dmg: 14, gold: 6 }),
  C('neon_lash', 'Neon Lash', 1, 'attack', 'uncommon', 'lash', '#d13d7a', { dmg: 7, foe: { dazzled: 1 } }, { dmg: 10, foe: { dazzled: 2 } }),
  C('mortar_pestle', 'Mortar & Pestle', 2, 'attack', 'uncommon', 'mortar', '#5b4a8a', { dmg: 16, foe: { soaked: 1 } }, { dmg: 22 }),
  C('skyrocket', 'Skyrocket', 2, 'attack', 'uncommon', 'rocket', '#e4572e', { dmg: 12, aoe: true, exhaust: true }, { dmg: 16 }),
  C('fan_of_knives', 'Fan of Knives', 1, 'attack', 'uncommon', 'knives', '#2e86e4', { dmg: 2, hits: 4 }, { dmg: 3 }),
  C('phoenix_oil', 'Phoenix Oil', 1, 'attack', 'uncommon', 'flask', '#e4572e', { dmg: 4, foe: { scorched: 4 } }, { dmg: 6, foe: { scorched: 6 } }),
  C('auction_hammer', 'Auction Hammer', 2, 'attack', 'uncommon', 'hammer', '#b8860b', { dmg: 18 }, { dmg: 25 }),
  // ---- uncommon skills ----
  C('lantern_wall', 'Lantern Wall', 2, 'skill', 'uncommon', 'lantern', '#f2a007', { block: 12, self: { briarhex: 2 } }, { block: 16, self: { briarhex: 3 } }),
  C('quick_brew', 'Quick Brew', 0, 'skill', 'uncommon', 'tonic', '#57b53a', { energy: 1, exhaust: true }, { energy: 2 }),
  C('mirror_polish', 'Mirror Polish', 1, 'skill', 'uncommon', 'mirror', '#2e86e4', { block: 7, self: { aegis: 1 } }, { block: 10 }),
  C('spice_rack', 'Spice Rack', 1, 'skill', 'uncommon', 'jar', '#c96a1b', { draw: 2, energy: 1, exhaust: true }, { draw: 3 }),
  C('silk_veil', 'Silk Veil', 1, 'skill', 'uncommon', 'veil', '#d13d7a', { block: 9, retain: true }, { block: 13 }),
  C('festival_feast', 'Festival Feast', 2, 'skill', 'uncommon', 'feast', '#57b53a', { heal: 10, draw: 1 }, { heal: 15 }),
  C('counterfeit_coin', 'Counterfeit Coin', 0, 'skill', 'uncommon', 'coin', '#f2a007', { gold: 12, exhaust: true }, { gold: 18 }),
  // ---- powers ----
  C('kindling_heart', 'Kindling Heart', 1, 'power', 'uncommon', 'heart', '#e4572e', { self: { kindled: 2 } }, { self: { kindled: 3 } }),
  C('jade_aegis', 'Jade Aegis', 1, 'power', 'uncommon', 'jade', '#1fa37a', { self: { aegis: 2 } }, { self: { aegis: 3 } }),
  C('herb_garden', 'Herb Garden', 1, 'power', 'uncommon', 'herb', '#57b53a', { self: { regrowth: 2 } }, { self: { regrowth: 3 } }),
  C('briar_coat', 'Briar Coat', 1, 'power', 'common', 'briar', '#d13d7a', { self: { briarhex: 3 } }, { self: { briarhex: 5 } }),
  // ---- rares ----
  C('grand_finale', 'Grand Finale', 3, 'attack', 'rare', 'finale', '#d92b2b', { dmg: 10, hits: 3, aoe: true, exhaust: true }, { dmg: 13 }),
  C('thousand_lanterns', 'Thousand Lanterns', 2, 'attack', 'rare', 'lantern', '#f2a007', { dmg: 6, aoe: true, foe: { scorched: 3 } }, { dmg: 9, foe: { scorched: 4 } }),
  C('golden_hour', 'Golden Hour', 2, 'skill', 'rare', 'sun', '#f2a007', { energy: 2, draw: 2, exhaust: true }, { cost: 1 }),
  C('phoenix_rebirth', 'Phoenix Rebirth', 2, 'skill', 'rare', 'phoenix', '#e4572e', { heal: 16, self: { kindled: 2 }, exhaust: true }, { heal: 22, self: { kindled: 3 } }),
  C('master_alchemist', 'Master Alchemist', 2, 'power', 'rare', 'flask', '#5b4a8a', { self: { kindled: 2, aegis: 2, regrowth: 1 } }, { self: { kindled: 3, aegis: 3, regrowth: 2 } }),
  C('jackpot_jar', 'Jackpot Jar', 1, 'attack', 'rare', 'jar', '#b8860b', { dmg: 8, gold: 15 }, { dmg: 12, gold: 22 }),
  C('storm_of_coins', 'Storm of Coins', 2, 'attack', 'rare', 'coin', '#f2a007', { dmg: 4, hits: 5 }, { dmg: 5 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function makeCard(id, upgraded = false) {
  return { id, upgraded };
}

export function cardDef(card) {
  return CARD_BY_ID[card.id];
}

export function cardFx(card) {
  const def = cardDef(card);
  if (!card.upgraded) return def.fx;
  const fx = { ...def.fx };
  for (const [k, v] of Object.entries(def.up)) {
    if (k === 'foe' || k === 'self') fx[k] = { ...(fx[k] || {}), ...v };
    else fx[k] = v;
  }
  return fx;
}

export function cardCost(card) {
  const def = cardDef(card);
  if (card.upgraded && def.up.cost !== undefined) return def.up.cost;
  return def.cost;
}

export function cardName(card) {
  return cardDef(card).name + (card.upgraded ? '+' : '');
}

export function cardText(card) {
  const fx = cardFx(card);
  const parts = [];
  if (fx.dmg) {
    let s = `Deal ${fx.dmg} damage`;
    if (fx.hits && fx.hits > 1) s += ` ${fx.hits} times`;
    if (fx.aoe) s += ' to ALL foes';
    parts.push(s + '.');
  }
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.foe) {
    for (const [st, n] of Object.entries(fx.foe)) {
      parts.push(`Apply ${n} ${STATUS_INFO[st].name}${fx.aoe ? ' to ALL' : ''}.`);
    }
  }
  if (fx.self) {
    for (const [st, n] of Object.entries(fx.self)) {
      parts.push(`Gain ${n} ${STATUS_INFO[st].name}.`);
    }
  }
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Ember.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} gold.`);
  if (fx.retain) parts.push('Retain.');
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function starterDeck() {
  return [
    makeCard('spark_toss'), makeCard('spark_toss'), makeCard('spark_toss'), makeCard('spark_toss'),
    makeCard('lantern_swing'), makeCard('paper_screen'), makeCard('paper_screen'),
    makeCard('paper_screen'), makeCard('awning_dodge'), makeCard('haggle'),
  ];
}

export function rewardPool(rng, count, rareBoost = 0) {
  const picks = [];
  const seen = new Set();
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng.next();
    const rarity = roll < 0.08 + rareBoost ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
    const pool = CARDS.filter((c) => c.rarity === rarity && !seen.has(c.id));
    if (!pool.length) continue;
    const card = rng.pick(pool);
    seen.add(card.id);
    picks.push(makeCard(card.id));
  }
  return picks;
}
