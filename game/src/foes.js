// foes.js — the spirits and stall-keepers of the Embermarket.
// Move kinds: attack (dmg x hits), block, buff (self status), hex (hero status),
// summon (calls a named minion), drain (attack + heal self).

function F(id, name, kind, hue, hp, moves, banner) {
  return { id, name, kind, hue, hp, moves, banner };
}
function M(name, kind, w, extra = {}) {
  return { name, kind, w, ...extra };
}

export const FOES = [
  F('moth', 'Lantern Moth', 'moth', '#f2a007', [26, 32], [
    M('Wing Buffet', 'attack', 3, { dmg: 6 }),
    M('Dust Veil', 'hex', 2, { status: { dazzled: 1 } }),
    M('Glow Up', 'buff', 1, { status: { kindled: 1 } }),
  ], 'A Lantern Moth flutters out of the glow!'),
  F('pickpocket', 'Pickpocket Imp', 'imp', '#d13d7a', [24, 30], [
    M('Quick Slash', 'attack', 3, { dmg: 5, hits: 2 }),
    M('Snatch', 'attack', 2, { dmg: 4, steal: 8 }),
    M('Smoke Veil', 'block', 1, { block: 8 }),
  ], 'A Pickpocket Imp eyes your coin purse!'),
  F('dumpling', 'Dumpling Golem', 'dumpling', '#e8dcc0', [38, 46], [
    M('Steam Slam', 'attack', 3, { dmg: 9 }),
    M('Dough Armor', 'block', 2, { block: 12 }),
    M('Scalding Spray', 'hex', 1, { status: { scorched: 2 } }),
  ], 'A Dumpling Golem steams toward you!'),
  F('noodle', 'Noodle Serpent', 'serpent', '#e8b84b', [34, 42], [
    M('Broth Lash', 'attack', 3, { dmg: 4, hits: 3 }),
    M('Coil Guard', 'block', 2, { block: 10 }),
    M('Chili Spit', 'hex', 2, { status: { scorched: 2 } }),
  ], 'A Noodle Serpent slithers from the stall!'),
  F('kite', 'Kite Wraith', 'kite', '#2e86e4', [30, 38], [
    M('Paper Cut', 'attack', 3, { dmg: 8 }),
    M('Gust', 'hex', 2, { status: { dazzled: 2 } }),
    M('Tailwind', 'buff', 1, { status: { kindled: 2 } }),
  ], 'A Kite Wraith dives from the lanterns!'),
  F('crab', 'Coin Crab', 'crab', '#e4572e', [40, 48], [
    M('Pincer Snap', 'attack', 3, { dmg: 11 }),
    M('Shell Up', 'block', 2, { block: 14 }),
    M('Gold Rush', 'attack', 1, { dmg: 7, steal: 6 }),
  ], 'A Coin Crab clatters over the cobbles!'),
  F('teapot', 'Teapot Djinn', 'teapot', '#1fa37a', [36, 44], [
    M('Scalding Jet', 'attack', 3, { dmg: 10 }),
    M('Steam Cloud', 'hex', 2, { status: { soaked: 1 } }),
    M('Refill', 'buff', 1, { status: { regrowth: 2 } }),
  ], 'A Teapot Djinn pours itself into the lane!'),
  F('drum', 'Festival Drum', 'drum', '#d92b2b', [44, 52], [
    M('Thunder Beat', 'attack', 3, { dmg: 12 }),
    M('Rhythm Guard', 'block', 2, { block: 12 }),
    M('War Tempo', 'buff', 2, { status: { kindled: 2 } }),
  ], 'A Festival Drum booms down the lane!'),
  F('mask', 'Mask Seller', 'mask', '#5b4a8a', [38, 46], [
    M('Grinning Slash', 'attack', 3, { dmg: 9 }),
    M('Swap Faces', 'hex', 2, { status: { dazzled: 2 } }),
    M('Many Masks', 'block', 2, { block: 11 }),
  ], 'The Mask Seller wears your face tonight!'),
  F('fox', 'Nine-Tail Fox', 'fox', '#e87722', [42, 50], [
    M('Foxfire', 'attack', 3, { dmg: 8, status: { scorched: 2 } }),
    M('Illusion', 'block', 2, { block: 13 }),
    M('Charm', 'hex', 2, { status: { dazzled: 1, soaked: 1 } }),
  ], 'A Nine-Tail Fox grins from the awning!'),
  F('turtle', 'Fortune Turtle', 'turtle', '#178f7d', [52, 62], [
    M('Shell Bash', 'attack', 3, { dmg: 13 }),
    M('Fortune Shell', 'block', 3, { block: 16 }),
    M('Slow Blessing', 'buff', 1, { status: { regrowth: 3 } }),
  ], 'A Fortune Turtle blocks the whole lane!'),
  F('puppet', 'Shadow Puppeteer', 'puppet', '#3a2b5c', [40, 48], [
    M('String Slash', 'attack', 3, { dmg: 6, hits: 2 }),
    M('Call Marionette', 'summon', 2, { summon: 'moth' }),
    M('Dark Curtain', 'hex', 2, { status: { dazzled: 2 } }),
  ], 'A Shadow Puppeteer pulls the strings!'),
];

export const ELITES = [
  F('madame_lantern', 'Madame Lantern', 'madame', '#d92b2b', [90, 100], [
    M('Lantern Flare', 'attack', 3, { dmg: 13 }),
    M('Blinding Glow', 'hex', 2, { status: { dazzled: 2 } }),
    M('Paper Armor', 'block', 2, { block: 16 }),
    M('Kindle Court', 'buff', 1, { status: { kindled: 2 } }),
  ], 'Madame Lantern lights every wick at once!'),
  F('baron_broth', 'Baron von Broth', 'baron', '#c96a1b', [100, 110], [
    M('Broth Cannon', 'attack', 3, { dmg: 8, hits: 2 }),
    M('Steam Bath', 'hex', 2, { status: { soaked: 2 } }),
    M('Cauldron Guard', 'block', 2, { block: 18 }),
    M('Second Helping', 'drain', 1, { dmg: 10 }),
  ], 'Baron von Broth ladles out trouble!'),
  F('captain_firework', 'Captain Firework', 'captain', '#5b4a8a', [85, 95], [
    M('Rocket Barrage', 'attack', 3, { dmg: 5, hits: 3 }),
    M('Powder Keg', 'hex', 2, { status: { scorched: 3 } }),
    M('Fuse Guard', 'block', 1, { block: 14 }),
    M('Grand Salvo', 'attack', 1, { dmg: 20 }),
  ], 'Captain Firework lights the whole sky!'),
];

export const BOSS = F('auctioneer', 'The Gilded Auctioneer', 'auctioneer', '#b8860b', [185, 185], [
  M('Gavel Slam', 'attack', 3, { dmg: 14 }),
  M('Going Once…', 'hex', 2, { status: { dazzled: 2, soaked: 1 } }),
  M('Vault Guard', 'block', 2, { block: 22 }),
  M('Call the Bidders', 'summon', 1, { summon: 'pickpocket' }),
  M('Sold! To the Flames', 'attack', 1, { dmg: 10, hits: 2, status: { scorched: 2 } }),
], 'The Gilded Auctioneer opens the final bidding!');

export const BOSS_PHASE2 = [
  M('FINAL BID!', 'attack', 3, { dmg: 19 }),
  M('Gavel Storm', 'attack', 2, { dmg: 8, hits: 3 }),
  M('Vault Guard', 'block', 1, { block: 24 }),
  M('Going Twice…', 'hex', 1, { status: { dazzled: 2, scorched: 2 } }),
];

export const FOE_BY_ID = Object.fromEntries(
  [...FOES, ...ELITES, BOSS].map((f) => [f.id, f]),
);

export const LANE_NAMES = [
  'Gate of First Lanterns', 'Spice Row', 'Dumpling Alley', 'Silk Bend', 'Teapot Court',
  'Lantern Steps', 'Firecracker Lane', 'Mask Arcade', 'Broth Quarter', 'Kite Rooftops',
  'Jade Bridge', 'Drum Circle', 'Auction Steps', 'The Gilded Mile', 'The Auction Hall',
];
