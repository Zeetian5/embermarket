// combat.js — turn engine: intents, statuses, card play, enemy phase.

import { cardCost, cardFx, cardName, STATUS_INFO } from './cards.js';
import { FOES, ELITES, BOSS, BOSS_PHASE2, FOE_BY_ID } from './foes.js';
import { relicHook, checkBadges } from './run.js';

export function makeFoe(def, rng, lane, scale = 1) {
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale + lane * 1.0);
  return {
    defId: def.id, name: def.name, kind: def.kind, hue: def.hue,
    hp, maxHp: hp, block: 0, statuses: {}, intent: null,
    lastMoves: [], phase: 1, elite: ELITES.includes(def), boss: def === BOSS,
    flash: 0,
  };
}

export function encounterFor(run, node) {
  const rng = run.rng;
  const lane = node.lane;
  if (node.type === 'boss') return { foes: [makeFoe(BOSS, rng, lane)], banner: BOSS.banner };
  if (node.type === 'elite') {
    const def = rng.pick(ELITES);
    const foes = [makeFoe(def, rng, lane)];
    if (lane >= 9 && rng.chance(0.6)) foes.push(makeFoe(rng.pick(FOES.slice(0, 6)), rng, lane, 0.8));
    return { foes, banner: def.banner };
  }
  const pool = FOES.slice(0, Math.min(FOES.length, 5 + Math.floor(lane * 0.8)));
  const count = lane < 2 ? 1 : rng.weighted([[1, 3], [2, 5], [3, lane >= 7 ? 2 : 0]]);
  const foes = [];
  for (let i = 0; i < count; i++) foes.push(makeFoe(rng.pick(pool), rng, lane, count === 3 ? 0.82 : 1));
  return { foes, banner: FOE_BY_ID[foes[0].defId].banner };
}

export function startCombat(run, node) {
  const { foes, banner } = encounterFor(run, node);
  const combat = {
    node, foes, banner,
    turn: 0, energy: 0, maxEnergy: 3 + relicHook(run, 'energy'),
    block: relicHook(run, 'startBlock'),
    statuses: {},
    drawPile: run.rng.shuffle(run.deck),
    hand: [], discard: [], exhaust: [],
    target: 0, log: [], floaters: [],
    damageTaken: 0, firstAttackUsed: false, over: false, won: false,
  };
  if (relicHook(run, 'startAegis')) combat.statuses.aegis = relicHook(run, 'startAegis');
  if (relicHook(run, 'startKindled')) combat.statuses.kindled = relicHook(run, 'startKindled');
  const scorch = relicHook(run, 'foeScorched');
  if (scorch) for (const foe of foes) foe.statuses.scorched = scorch;
  logLine(combat, `Lane ${node.lane + 1}: ${banner}`);
  beginTurn(run, combat, true);
  return combat;
}

export function logLine(combat, text) {
  combat.log.push(text);
  if (combat.log.length > 30) combat.log.shift();
}

function floater(combat, side, index, text, color) {
  combat.floaters.push({ side, index, text, color, t: 0 });
}

export function drawCards(run, combat, count) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discard.length) return;
      combat.drawPile = run.rng.shuffle(combat.discard);
      combat.discard = [];
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

function chooseIntent(run, combat, foe) {
  const def = FOE_BY_ID[foe.defId];
  let moves = def.moves;
  if (foe.boss && foe.phase === 2) moves = BOSS_PHASE2;
  const options = moves.filter((m) => {
    const recent = foe.lastMoves.slice(-2);
    return !(recent.length === 2 && recent.every((n) => n === m.name));
  });
  foe.intent = run.rng.weighted(options.map((m) => [m, m.w]));
}

export function intentText(foe) {
  const m = foe.intent;
  if (!m) return '';
  if (m.kind === 'attack' || m.kind === 'drain') {
    const per = modifiedDamage(m.dmg, foe.statuses, {});
    return `${m.name} · Attack ${per}${m.hits > 1 ? `×${m.hits}` : ''}`;
  }
  if (m.kind === 'block') return `${m.name} · Guard ${m.block}`;
  if (m.kind === 'buff') return `${m.name} · Buff`;
  if (m.kind === 'hex') return `${m.name} · Hex`;
  if (m.kind === 'summon') return `${m.name} · Summon`;
  return m.name;
}

export function modifiedDamage(base, attackerStatuses, defenderStatuses) {
  let dmg = base + (attackerStatuses.kindled || 0);
  if (attackerStatuses.dazzled) dmg = Math.floor(dmg * 0.75);
  if (defenderStatuses.soaked) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function applyStatuses(target, statuses) {
  for (const [st, n] of Object.entries(statuses || {})) {
    target.statuses[st] = (target.statuses[st] || 0) + n;
  }
}

function damageFoe(run, combat, foe, raw, sourceName) {
  const dmg = modifiedDamage(raw, combat.statuses, foe.statuses);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp -= dealt;
  foe.flash = 1;
  const idx = combat.foes.indexOf(foe);
  floater(combat, 'foe', idx, `-${dmg}`, '#d92b2b');
  if (sourceName) logLine(combat, `${sourceName} hits ${foe.name} for ${dmg}.`);
  if (foe.hp <= 0 && !foe.dead) {
    foe.dead = true;
    run.kills++;
    logLine(combat, `${foe.name} bursts into sparks!`);
    floater(combat, 'foe', idx, 'DOWN!', '#f2a007');
  }
  if (foe.boss && foe.phase === 1 && foe.hp > 0 && foe.hp <= foe.maxHp * 0.4) {
    foe.phase = 2;
    combat.banner = 'THE FINAL BID BEGINS!';
    logLine(combat, 'The Auctioneer slams the gavel — phase two!');
    chooseIntent(run, combat, foe);
  }
  return dealt;
}

function damageHero(run, combat, raw, attacker) {
  const dmg = modifiedDamage(raw, attacker ? attacker.statuses : {}, combat.statuses);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  combat.damageTaken += dealt;
  floater(combat, 'hero', 0, `-${dmg}`, '#d92b2b');
  const briar = combat.statuses.briarhex || 0;
  if (briar && attacker && !attacker.dead && dmg > 0) {
    attacker.hp -= briar;
    floater(combat, 'foe', combat.foes.indexOf(attacker), `-${briar}`, '#d13d7a');
    if (attacker.hp <= 0 && !attacker.dead) {
      attacker.dead = true;
      run.kills++;
      logLine(combat, `${attacker.name} is shredded by Briarhex!`);
    }
  }
  return dealt;
}

export function aliveFoes(combat) {
  return combat.foes.filter((f) => !f.dead);
}

export function canPlay(combat, card) {
  return !combat.over && cardCost(card) <= combat.energy;
}

export function playCard(run, combat, handIndex) {
  const card = combat.hand[handIndex];
  if (!card || !canPlay(combat, card)) return false;
  const fx = cardFx(card);
  combat.energy -= cardCost(card);
  combat.hand.splice(handIndex, 1);
  const name = cardName(card);
  logLine(combat, `You play ${name}.`);

  if (fx.dmg) {
    const bonus = !combat.firstAttackUsed ? relicHook(run, 'firstAttack') : 0;
    combat.firstAttackUsed = true;
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      const targets = fx.aoe ? aliveFoes(combat) : [currentTarget(combat)].filter(Boolean);
      for (const foe of targets) {
        damageFoe(run, combat, foe, fx.dmg + (h === 0 ? bonus : 0), h === 0 ? name : null);
        if (fx.foe) applyStatuses(foe, fx.foe);
      }
      if (!aliveFoes(combat).length) break;
    }
  } else if (fx.foe) {
    const targets = fx.aoe ? aliveFoes(combat) : [currentTarget(combat)].filter(Boolean);
    for (const foe of targets) {
      applyStatuses(foe, fx.foe);
      const labels = Object.entries(fx.foe).map(([s, n]) => `${STATUS_INFO[s].name} ${n}`).join(', ');
      logLine(combat, `${foe.name} is ${labels}.`);
    }
  }
  if (fx.block) {
    const gained = fx.block + (combat.statuses.aegis || 0);
    combat.block += gained;
    floater(combat, 'hero', 0, `+${gained} Block`, '#178f7d');
  }
  if (fx.self) applyStatuses(combat, fx.self);
  if (fx.draw) drawCards(run, combat, fx.draw);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    floater(combat, 'hero', 0, `+${fx.heal} HP`, '#57b53a');
  }
  if (fx.gold) run.gold += fx.gold;

  const def = card;
  if (fx.exhaust || def.id && fx.self && !fx.dmg && !fx.block && cardCost(card) >= 0 && isPower(card)) {
    combat.exhaust.push(card);
  } else {
    combat.discard.push(card);
  }
  checkCombatEnd(run, combat);
  return true;
}

function isPower(card) {
  return ['kindling_heart', 'jade_aegis', 'herb_garden', 'briar_coat', 'master_alchemist'].includes(card.id);
}

export function currentTarget(combat) {
  const alive = aliveFoes(combat);
  if (!alive.length) return null;
  if (combat.foes[combat.target] && !combat.foes[combat.target].dead) {
    return combat.foes[combat.target];
  }
  return alive[0];
}

function tickStatuses(run, combat, holder, isHero) {
  const st = holder.statuses;
  if (st.scorched) {
    if (isHero) {
      run.hp -= st.scorched;
      combat.damageTaken += st.scorched;
      floater(combat, 'hero', 0, `-${st.scorched}`, '#e4572e');
      logLine(combat, `Scorched burns you for ${st.scorched}.`);
    } else {
      holder.hp -= st.scorched;
      floater(combat, 'foe', combat.foes.indexOf(holder), `-${st.scorched}`, '#e4572e');
      logLine(combat, `${holder.name} burns for ${st.scorched}.`);
      if (holder.hp <= 0 && !holder.dead) {
        holder.dead = true;
        run.kills++;
        logLine(combat, `${holder.name} burns away!`);
      }
    }
    st.scorched = Math.max(0, st.scorched - 1);
    if (!st.scorched) delete st.scorched;
  }
  if (st.regrowth) {
    if (isHero) run.hp = Math.min(run.maxHp, run.hp + st.regrowth);
    else holder.hp = Math.min(holder.maxHp, holder.hp + st.regrowth);
  }
  for (const key of ['soaked', 'dazzled']) {
    if (st[key]) {
      st[key]--;
      if (!st[key]) delete st[key];
    }
  }
}

export function beginTurn(run, combat, first = false) {
  combat.turn++;
  combat.energy = combat.maxEnergy;
  combat.firstAttackUsed = false;
  if (!first) combat.block = 0;
  tickStatuses(run, combat, combat, true);
  const draw = 5 + (first ? relicHook(run, 'firstDraw') : 0);
  drawCards(run, combat, draw);
  for (const foe of aliveFoes(combat)) {
    foe.block = 0;
    chooseIntent(run, combat, foe);
  }
  logLine(combat, `— Turn ${combat.turn}: your move. Ember ${combat.energy}.`);
  checkCombatEnd(run, combat);
}

export function endTurn(run, combat) {
  if (combat.over) return;
  // discard non-retained hand
  const kept = [];
  for (const card of combat.hand) {
    if (cardFx(card).retain) kept.push(card);
    else combat.discard.push(card);
  }
  combat.hand = kept;
  for (const foe of aliveFoes(combat)) {
    tickStatuses(run, combat, foe, false);
    if (foe.dead) continue;
    const move = foe.intent;
    if (!move) continue;
    foe.lastMoves.push(move.name);
    if (move.kind === 'attack' || move.kind === 'drain') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        const dealt = damageHero(run, combat, move.dmg, foe);
        logLine(combat, `${foe.name}: ${move.name} hits for ${dealt + 0}.`);
        if (move.steal) {
          const stolen = Math.min(run.gold, move.steal);
          run.gold -= stolen;
          if (stolen) logLine(combat, `${foe.name} snatches ${stolen} gold!`);
        }
        if (run.hp <= 0) break;
      }
      if (move.status) applyStatuses(combat, move.status);
      if (move.kind === 'drain') foe.hp = Math.min(foe.maxHp, foe.hp + 8);
    } else if (move.kind === 'block') {
      foe.block += move.block;
      logLine(combat, `${foe.name} guards (${move.block} Block).`);
    } else if (move.kind === 'buff') {
      applyStatuses(foe, move.status);
      logLine(combat, `${foe.name}: ${move.name}.`);
    } else if (move.kind === 'hex') {
      applyStatuses(combat, move.status);
      const labels = Object.entries(move.status).map(([s, n]) => `${STATUS_INFO[s].name} ${n}`).join(', ');
      logLine(combat, `${foe.name} hexes you: ${labels}.`);
    } else if (move.kind === 'summon') {
      if (aliveFoes(combat).length < 3) {
        const minion = makeFoe(FOE_BY_ID[move.summon], run.rng, combat.node.lane, 0.8);
        combat.foes.push(minion);
        logLine(combat, `${foe.name} calls a ${minion.name}!`);
      }
    }
    if (run.hp <= 0) break;
  }
  checkCombatEnd(run, combat);
  if (!combat.over) beginTurn(run, combat);
}

export function checkCombatEnd(run, combat) {
  if (combat.over) return;
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    run.over = true;
    return;
  }
  if (!aliveFoes(combat).length) {
    combat.over = true;
    combat.won = true;
    if (combat.damageTaken === 0) run.badges.add('spotless');
    if (combat.node.type === 'elite') run.elitesBeaten++;
    if (combat.node.type === 'boss') {
      run.won = true;
      run.over = true;
    }
    checkBadges(run);
  }
}

export function combatRewards(run, combat) {
  const rng = run.rng;
  const lane = combat.node.lane;
  let gold = combat.node.type === 'boss' ? 0
    : combat.node.type === 'elite' ? rng.int(55, 75) + relicHook(run, 'eliteGold')
    : rng.int(18, 32) + lane * 2;
  gold = Math.round(gold * (1 + relicHook(run, 'goldPct') / 100));
  run.gold += gold;
  const heal = relicHook(run, 'healAfter');
  if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
  checkBadges(run);
  return { gold, heal };
}
