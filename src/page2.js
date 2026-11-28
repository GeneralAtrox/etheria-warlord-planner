// ---- second half: play styles, retinue, what you will face, compare, open a Warlord file -------------
const STYLE_NAMES = { balanced: 'balanced', caster: 'spellcaster', war: 'army', economy: 'economy' };
function recPicks() {
  const s = $('style').value;
  return s === 'balanced' ? D.rec.builds[S.cls].picks : [...D.rec.styles[s][S.cls]].map(dec);
}
const viewK = () => S.view == null ? S.picks.length : Math.min(S.view, S.picks.length);

// The state of any build after its first k picks. Picks that break a rule are skipped.
function stateOf(b, k) {
  const c = D.classes[b.cls], st = startState(c);
  b.picks.slice(0, k).forEach(p => { if (!check(c, st, p)) apply(st, p); });
  return st;
}
function nums(c, st) {
  const sums = buildingTotals(c, st);
  const of = (name, key) => {
    const L = lv(st, name), a = D.skills.find(x => x.name === name).per;
    return L < 1 || !a || !Array.isArray(a[key]) ? 0 : a[key][Math.min(L, a[key].length) - 1];
  };
  return {
    morale: lv(st, 'Morale') + bsum(sums, 'Morale') + 1,
    enemy: of('Chaos', 'enemyMorale') + bsum(sums, 'Enemy Morale'),
    regen: 1 + of('Archmage', 'manaRegenBonus') + bsum(sums, 'Mana Regeneration'),
    maxMana: 20 + lv(st, 'Archmage') + bsum(sums, 'Maximum Mana'),
    move: of('Crusader', 'moveBonus') + bsum(sums, 'Unit Movement'),
    income: bsum(sums, 'Income'),
  };
}

// ---- retinue -----------------------------------------------------------------------------------
const TIER = [1, 1, 2, 2, 3, 4]; // added to the joining turn, by unit type; a hero is 4
const joins = r => Math.floor((r[2] + 1) / 2) + TIER[r[1]];
S.retx = [null, null, null]; // details read from a Warlord file; used only while the slot still holds that unit
const ITEM_SLOT = ['Head', 'Weapon', 'Armor', 'Accessory'], ITEM_TIER = ['minor', 'major', 'artifact'];
const abName = id => D.abn[id] || 'ability ' + id;
function retDetail(r, i) {
  const u = D.units[r[0]][r[1]], x = S.retx[i], hero = r[1] === 5, name = D.races[r[0]].units[r[1]];
  if (!x || x.k !== r.join('-')) {
    let h = `A level 1 ${esc(name)} has Combat ${u[0]}, Life ${u[1]}${u[3] ? ', ' + abName(u[3]) + ' ' + u[4] : ''}.`;
    if (u[5]) h += ` It can learn ${esc(abName(u[5]))} ${u[6]} from level ${Math.max(2, u[7])}.`;
    if (hero) h += ' A hero also has one ability from its race.';
    if (r[2] > 1) h += ` By level ${r[2]} it has had ${r[2] - 1} level-ups.`;
    return h + ` Upkeep ${u[2]} gold a turn.`;
  }
  const own = x.ab.filter(a => a[0] && a[1]), its = x.items.map((id, s) => [s, D.items[id]]).filter(p => p[1]);
  let h = `<b>${esc(x.name || name)}</b>: Combat ${x.combat}, Life ${x.life}` +
    own.map(a => `, ${esc(abName(a[0]))} ${a[1]}`).join('') + `. ${x.xp} XP.`;
  if (its.length) {
    h += '<br>Items: ' + its.map(([s, it]) => `${ITEM_SLOT[s]}: ${esc(it[0])} (${esc(abName(it[3]))} +${it[4]}, ${ITEM_TIER[it[1]]})`).join('; ') + '.';
    if (!hero) h += ' Items do nothing on a unit that is not a hero.';
  } else if (hero) h += ' No items.';
  return h;
}
function renderRetinue() {
  $('retinue').innerHTML = S.ret.map((r, i) => {
    const races = D.wheel.map(id => `<option value="${id}" ${r && r[0] === id ? 'selected' : ''}>${esc(D.races[id].name)}</option>`).join('');
    const units = r ? D.races[r[0]].units.map((u, t) => `<option value="${t}" ${r[1] === t ? 'selected' : ''}>${esc(u)}</option>`).join('') : '';
    return `<div class="ret"><span class="tag">Slot ${i + 1}</span>
      <select data-ret="${i}" data-f="0" aria-label="Slot ${i + 1} race"><option value="">Empty</option>${races}</select>
      <select data-ret="${i}" data-f="1" aria-label="Slot ${i + 1} unit" ${r ? '' : 'disabled'}>${units}</select>
      <input type="number" min="1" max="99" data-ret="${i}" data-f="2" aria-label="Slot ${i + 1} unit level" value="${r ? r[2] : ''}" ${r ? '' : 'disabled'}>
      <span class="when">${r ? 'Level ' + r[2] + ', joins on turn ' + joins(r) + '.<br>' + retDetail(r, i) : ''}</span></div>`;
  }).join('');
}
function setRetinue(el) {
  const i = +el.dataset.ret, f = +el.dataset.f, v = el.value;
  if (f === 0) S.ret[i] = v === '' ? null : [+v, S.ret[i] ? S.ret[i][1] : 5, S.ret[i] ? S.ret[i][2] : 1];
  else if (S.ret[i]) S.ret[i][f] = f === 2 ? Math.max(1, Math.min(99, Math.floor(+v) || 1)) : +v;
  render();
}

// ---- what you will face (difficulty.md: AI Warlord and retinue generation) ---------------------------
function renderFaced() {
  const H = viewK() + 1, q = Math.floor(H / 4), lo = Math.max(3, H - q), hi = Math.max(3, H + q);
  const units = S.ret.filter(Boolean).map(r => r[2]);
  const A = Math.max(3, units.length ? Math.floor(units.reduce((a, b) => a + b, 0) / units.length) : 0);
  const M = Math.max(3, ...units), uber = Math.max(10, M + 1);
  const rows = [['Knight', -1, -1, 49], ['Prince', 1, 3, 64], ['King', 1, 7, 74], ['Emperor', 1, 11, 100]].map(([name, a, b, hero]) =>
    `<tr><td>${name}</td><td class="n">${lo + a === hi + b ? lo + a : (lo + a) + ' to ' + (hi + b)}</td><td class="n">${hero}%</td></tr>`).join('');
  $('faced').innerHTML = `<p class="hint">Computer Warlords are built from your level, so levelling up does not put you
    ahead of them. Your edge is a planned build: many of their picks are random. With several human players the game
    uses the average of their levels.</p>
    <div class="scroll"><table class="spells"><tr><th>Difficulty</th><th>Their Warlord level, with yours at ${H}</th>
    <th>Chance each of their retinue slots is a hero</th></tr>${rows}</table></div>
    <ul class="plain">
      <li>Their ordinary retinue units are level ${A === M ? A : A + ' to ' + M}, set by your retinue's average and
        best unit level${units.length ? '' : ' (3 when you have none)'}. Now and then one is up to 3 levels higher.</li>
      <li>Their ordinary heroes are always level 8, carry no items and join on turn 8.</li>
      <li>Emperor with Uber Retinue: three heroes at level ${uber}, joining on turn ${Math.floor((uber + 1) / 2) + 4}.
        Their items get better as your own retinue carries better items.</li>
    </ul>`;
}

// ---- compare with another build ------------------------------------------------------------
function renderCompare() {
  const text = $('other').value.trim(), box = $('compare');
  if (!text) { box.innerHTML = '<p class="hint">Paste a build code above to set it beside your build, level for level.</p>'; return; }
  const o = parseCode(text);
  if (!o) { box.innerHTML = '<p class="hint">That is not a build code.</p>'; return; }
  const k = viewK(), ko = Math.min(k, o.picks.length);
  const side = (b, kk) => { const c = D.classes[b.cls], st = stateOf(b, kk); return { c, st, n: nums(c, st), sp: D.rec.spell[b.cls] }; };
  const a = side(S, k), b = side(o, ko);
  // dir: 1 higher is better, -1 lower is better, 0 no winner
  const row = (label, x, y, dir = 1, show = v => v) => {
    const win = dir && x !== y ? ((x > y) === (dir > 0) ? 1 : 2) : 0;
    return `<tr><td>${label}</td><td class="n">${win === 1 ? '<b>' + show(x) + '</b>' : show(x)}</td><td class="n">${win === 2 ? '<b>' + show(y) + '</b>' : show(y)}</td></tr>`;
  };
  const plus = v => (v > 0 ? '+' : '') + v;
  let h = `<tr><th></th><th>${esc(S.name || 'Your build')}</th><th>${esc(o.name || 'Other build')}</th></tr>` +
    row('Class', esc(a.c.name), esc(b.c.name), 0) +
    row('Level shown', k + 1, ko + 1, 0) +
    row('Class rank, of 36', a.sp.rank, b.sp.rank, -1) +
    row('Spell score', a.sp.score, b.sp.score) +
    row('Your Morale', a.n.morale, b.n.morale, 1, plus) +
    row('Enemy Morale', a.n.enemy, b.n.enemy, -1) +
    row('Mana each turn', a.n.regen, b.n.regen) +
    row('Maximum mana', a.n.maxMana, b.n.maxMana) +
    row('Movement', a.n.move, b.n.move, 1, plus) +
    row('Gold a turn from buildings', a.n.income, b.n.income, 1, plus) +
    row('Capital buildings', a.st.built.size, b.st.built.size);
  for (const s of D.skills) {
    const x = a.st.skills[s.id], y = b.st.skills[s.id];
    if (x == null && y == null) continue;
    h += row(esc(s.name), x == null ? -1 : x, y == null ? -1 : y, 1, v => v < 0 ? 'none' : '+' + v);
  }
  box.innerHTML = `<div class="scroll"><table class="spells cmp">${h}</table></div>
    <p class="hint">Both builds are shown at the level on the slider${ko < k ? `. The other build stops at level ${ko + 1}` : ''}.
    The better number in each row is in bold.</p>
    <div class="btnrow"><button type="button" class="ghost" data-act="swap">Open the other build, keep mine to compare</button></div>`;
}
// ---- summon stats by Gate skill (summons.json, rebuilt from the game's summon builder) -------------
const GATE = D.skills.find(s => s.name === 'Gate').id;
function summonCell(x, gate) {
  if (!x.g) return '';
  let rows = '', from = 0;
  for (let i = 1; i <= 11; i++) {
    if (i < 11 && x.g[i] === x.g[from]) continue;
    const label = from === i - 1 ? '+' + from : `+${from} to +${i - 1}`;
    rows += `<tr class="${gate >= from && gate < i ? 'now' : ''}"><td class="n">${label}</td><td>${esc(x.g[from])}</td></tr>`;
    from = i;
  }
  return `<tr class="sumrow"><td colspan="5"><div class="summon">With your Gate +${gate}: <b>${esc(x.g[gate])}</b>
    <details><summary>Every Gate level</summary><table class="gates"><tr><th>Gate</th><th>You get</th></tr>${rows}</table></details></div></td></tr>`;
}

// A summon's rating is set for Gate +6. It is scaled by what arrives at your Gate: units x Combat x Life.
const sumPower = s => [...s.matchAll(/(\d+) [^:;]*: Combat (\d+), Life (\d+)/g)].reduce((a, m) => a + m[1] * m[2] * m[3], 0);
const rateOf = (x, gate) => !x.g ? x.r : Math.min(100, Math.round(x.r * sumPower(x.g[gate]) / sumPower(x.g[6])));

// ---- levelling forecast (xp_merchant_coop.md: Warlord XP at the end of a game, 0x50cac0) -------------
function renderForecast() {
  const d = +$('fc-d').value, en = +$('fc-e').value, al = +$('fc-a').value;
  const turns = Math.max(1, Math.floor(+$('fc-t').value) || 1), cur = viewK() + 1;
  const goal = Math.max(2, Math.floor(+$('fc-l').value) || 30);
  const E = 3 + en * [1, 2, 3, 4][d], A = al * [1, 1, 2, 3][d];
  const full = Math.max(1, 8 + Math.floor(E / 2) + Math.floor(A / 2)), cap = Math.floor(turns / 3);
  const win = Math.min(full, cap), loss = Math.min(4, cap), need = Math.max(0, (goal - cur) * 10);
  const games = x => x > 0 ? Math.ceil(need / x) : 'never';
  $('forecast').innerHTML = `<ul class="plain">
    <li>A win pays <b>${win} XP</b>${win < full ? `: the game is worth ${full}, but a game of ${turns} turns pays at most ${cap}.
      It needs to last ${full * 3} turns to pay in full` : ` (the full award; reached from turn ${full * 3})`}. A loss pays ${loss}.</li>
    <li>${need ? `From level ${cur} to level ${goal} is ${need} XP: <b>${games(win)} wins</b>${win > 0 ? `, about ${games(win) * turns} turns of play` : ''}.`
      : `You are already level ${goal} or higher at this point on the slider.`}</li>
    <li>The award never passes one XP for every 3 turns played. Uber Retinue pays the same as Emperor.
      Computer allies add a little XP rather than taking it away.</li></ul>`;
}

// ---- offers each turn (dragonliches.md: purchase events at the start of a turn) -----------------------
function renderOffers() {
  const st = stateOf(S, viewK()), fame = lv(st, 'Fame'), glory = lv(st, 'Glory'), mer = lv(st, 'Merchant');
  const pct = v => Math.max(0, Math.min(100, v)) + '%';
  $('offers').innerHTML = `<div class="scroll"><table class="spells">
    <tr><th>Offer</th><th>Chance each turn</th><th>Price</th></tr>
    <tr><td>Hero</td><td class="n">${pct(20 + 4 * glory)} with no hero, 1% less for each hero you own</td><td class="n">${glory ? '-' + 5 * glory + '%' : 'full'}</td></tr>
    <tr><td>Allied units</td><td class="n">${pct(20 + 4 * fame)}, never on turn 1</td><td class="n">${fame ? '-' + 5 * fame + '%' : 'full'}</td></tr>
    <tr><td>Merchant item</td><td class="n">${pct(16 + 3 * mer)} with 1,000 gold, ${pct(20 + 3 * mer)} with 5,000</td><td class="n">${mer ? '-' + 2 * mer + '%' : 'full'}</td></tr>
    </table></div>
    <ul class="plain">
      <li>Only one of these can happen in a turn. The game checks a retinue arrival first, then the hero, then allies,
        then the merchant, and stops at the first that comes up.</li>
      <li>Hero: certain on turn 1 if you have none, and 20% more on turns 2 to 5 while you still have none.
        Each Inn you hold adds 5%.</li>
      <li>Allies: you get no offer if you cannot pay for it. 4 offers in 10 are top units.</li>
      <li>Merchant: needs a hero and at least 500 gold. Every 1,000 gold you hold adds 1%.</li>
      <li>Numbers follow Glory +${glory}, Fame +${fame} and Merchant +${mer} at the level on the slider. Capital buildings are not counted.</li>
    </ul>`;
}

function renderExtras() { renderRetinue(); renderFaced(); renderForecast(); renderOffers(); renderCompare(); }

// ---- open a Warlord file (.war): every byte is flipped; premade files carry a 12-byte header ------
function readWar(buf) {
  const raw = new Uint8Array(buf);
  if (raw.length !== 692 && raw.length !== 684) return null;
  const h = raw.length === 692 ? 12 : 0, r = raw.slice(h, h + 0x2a8).map(x => x ^ 0xff), dv = new DataView(r.buffer);
  const d = o => dv.getInt32(o, true);
  let name = '';
  for (let i = 0; i < 32 && r[i]; i++) name += String.fromCharCode(r[i]);
  const major = d(0x44), minor = d(0x48), race = d(0x4c);
  if (major < 0 || major > 5 || minor < 0 || minor > 5 || race < 0 || race > 9) return null;
  const skills = {}, buildings = [], ret = [], retx = [];
  for (let i = 0; i < 17; i++) skills[i] = d(0x68 + 4 * i);
  for (let s = 0; s < 23; s++) if (d(0xac + 4 * s) === 1) buildings.push(s);
  for (let k = 0; k < 3; k++) {
    const q = 0x1f4 + k * 0x38, level = dv.getUint16(q + 0x0e, true);
    const one = level >= 1 && r[q] < 10 && r[q + 1] < 6 ? [r[q], r[q + 1], Math.min(level, 99)] : null;
    let uname = '';
    for (let j = 0; j < 32 && r[q + 0x10 + j]; j++) uname += String.fromCharCode(r[q + 0x10 + j]);
    ret.push(one);
    retx.push(one && { k: one.join('-'), name: uname, life: r[q + 2], combat: r[q + 3], xp: dv.getUint16(q + 0x0c, true),
      ab: [[r[q + 7], r[q + 8]], [r[q + 9], r[q + 10]]], items: [...r.slice(q + 0x30, q + 0x34)] });
  }
  return { name, cls: major * 6 + minor, race, level: d(0x58), skills, buildings, ret, retx };
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="swap"]');
  if (!b) return;
  const mine = toCode();
  if (fromCode($('other').value)) { $('other').value = mine; $('wl-name').value = S.name; $('wl-race').value = S.race; note(''); render(); }
});
$('retinue').addEventListener('change', e => { if (e.target.dataset.ret != null) setRetinue(e.target); });
$('other').addEventListener('input', renderCompare);
$('fc').addEventListener('input', renderForecast);
$('warfile').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0], msg = $('warmsg');
  if (!f) return;
  const fr = new FileReader();
  fr.onload = () => {
    const p = readWar(fr.result);
    if (!p) { msg.textContent = 'That is not a Warlords IV Warlord file.'; return; }
    openPremade(p);
    const spent = S.picks.length;
    msg.textContent = `Opened ${p.name}.` + (spent !== p.level - 1 ? ` The file says level ${p.level}, but it holds ${spent} picks.` : '');
    $('wl-name').value = S.name; $('wl-race').value = S.race;
    render();
  };
  fr.readAsArrayBuffer(f);
});

boot();
