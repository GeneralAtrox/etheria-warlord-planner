const D = /*DATA*/null;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dot = i => `<span class="sph" style="background:var(--s${i})"></span>`;

// A build is only choices: name, class, race and the ordered picks ("s15" = skill 15, "b13" = building slot 13).
const EXAMPLE = { name: 'Example: Conjuror', cls: 26, race: 6,
  picks: ['b13', 'b14', 's1', 's1', 's1', 's1', 's1', 's13', 's13', 's13', 'b16', 'b19'] };
const S = { ...EXAMPLE, picks: D.rec.builds[EXAMPLE.cls].picks.slice(0, 19), view: null, ret: [null, null, null] };

const cls = () => D.classes[S.cls];
const tree = c => D.buildings[c.major];
const skill = id => D.skills[id];

function startState(c) {
  return { skills: { ...c.start }, built: new Set(tree(c).filter(b => b.start).map(b => b.slot)) };
}
function check(c, st, p) {
  const n = +p.slice(1);
  if (p[0] === 's') {
    if (!c.skills.includes(n)) return `${skill(n).name} is not a ${c.name} skill`;
    return st.skills[n] >= c.max[n] ? `${skill(n).name} is already at its cap of +${c.max[n]}` : '';
  }
  const b = tree(c)[n];
  if (!b) return 'That building is not in this tree';
  if (st.built.has(n)) return `${b.name} is already built`;
  return b.req != null && !st.built.has(b.req) ? `Needs ${tree(c)[b.req].name} first` : '';
}
function apply(st, p) {
  const n = +p.slice(1);
  if (p[0] === 's') st.skills[n]++; else st.built.add(n);
}
// Walk the picks in order. Returns a row per pick and the state after the first k picks.
function walk(k = S.picks.length) {
  const c = cls(), st = startState(c), rows = [];
  let at = null;
  S.picks.forEach((p, i) => {
    if (i === k) at = { skills: { ...st.skills }, built: new Set(st.built) };
    const err = check(c, st, p), n = +p.slice(1);
    if (!err) apply(st, p);
    const text = p[0] === 's' ? `${skill(n).name} +${st.skills[n] ?? ''}` : (tree(c)[n] ? tree(c)[n].name : 'Unknown building');
    const v = err ? null : valOf(c, p, st.skills[n]);
    rows.push({ p, err, text, sub: v ? v[1] : '', v });
  });
  return { rows, st: at || st };
}
const maxPicks = c => c.skills.reduce((t, id) => t + c.max[id] - c.start[id], 0) + tree(c).filter(b => !b.start).length;

// ---- skill effects -------------------------------------------------------------------------
const FX = {
  allyChancePct: ['Ally offer chance', '+', '%'], allyDiscountPct: ['Ally cost', '−', '%'],
  summonCombat: ['Summoned units: Combat', '+', ''], summonLife: ['Summoned units: Life', '+', ''],
  summonExtraLevels: ['Summoned units: extra levels', '+', ''],
  heroChancePct: ['Hero offer chance', '+', '%'], heroDiscountPct: ['Hero cost', '−', '%'],
  incomePct: ['Income', '+', '%'], itemOfferPct: ['Item offer chance', '+', '%'], itemPriceCutPct: ['Item prices', '−', '%'],
  unitLifeInCity: ['Unit Life when defending a city', '+', ''], towerDamage: ['Tower Damage', '+', ''],
  magicResistPct: ['Magic resistance', '+', '%'], suppressEnemySpellPctPerUnit: ['Chance per unit to stop an enemy spell', '', '%'],
  enemyMorale: ['Enemy Morale', '', ''], enemyMoraleFloor: ['Can push enemy Morale down to', '', ''],
  moveBonus: ['Movement', '+', ''], unitLifeWhenAttacking: ['Unit Life when attacking', '+', ''], siegePct: ['Siege', '+', '%'],
  stackXpPct: ['Battle XP', '+', '%'], newUnitStartXp: ['New units start with XP', '', ''], morale: ['Morale', '+', ''],
  fortifyDiscountPct: ['Fortify cost', '−', '%'], towerLife: ['Tower Life', '+', ''],
  startManaBonus: ['Starting mana', '+', ''], maxManaBonus: ['Maximum mana', '+', ''], manaRegenBonus: ['Mana each turn', '+', ''],
};
// ---- pick values (from builds.py) -------------------------------------------------------
function roleOf(c, id) {
  const s = skill(id);
  if (s.sphere == null) return s.name;
  return c.major === s.sphere && c.minor === s.sphere ? 'magic-same' : c.major === s.sphere ? 'magic-major' : 'magic-minor';
}
function valOf(c, p, levelAfter) {
  const n = +p.slice(1), R = D.rec;
  if (p[0] === 's') { const t = R.skillVal[roleOf(c, n)]; return t[levelAfter] || (t.odd && levelAfter % 2 ? t.odd : t['*']); }
  const e = tree(c)[n].effect, v = R.bldVal[e] || R.bldVal[e.replace(/\s\S+$/, '')];
  return [c.id === 0 ? v[1] : v[0], v[2]];
}
const badge = v => v[0] >= 65 ? ' <em class="rate good">Strong</em>' : v[0] < D.rec.weak ? ' <em class="rate weak">Weak</em>' : '';
function fxLines(id, L) {
  const s = skill(id), out = [];
  if (s.sphere != null) {
    out.push(`Research turns off: common ${Math.floor(L / 3)}, rare ${Math.floor(L / 2)}, arcane ${L}`);
    out.push(`Summons cast away from the capital cost up to ${L} less mana`);
    return out;
  }
  for (const [k, v] of Object.entries(s.per || {})) {
    if (FX[k] && Array.isArray(v) && L >= 1 && v[Math.min(L, v.length) - 1] !== 0) out.push(`${FX[k][0]} ${FX[k][1]}${v[Math.min(L, v.length) - 1]}${FX[k][2]}`);
  }
  if (s.per && s.per.siteUpgrades) {
    for (const [lv, what] of Object.entries(s.per.siteUpgrades)) if (L >= +lv) out.push(`Can upgrade: ${what}`);
  }
  return out;
}

// ---- totals --------------------------------------------------------------------------------
function buildingTotals(c, st) {
  const sums = new Map();
  for (const b of tree(c)) {
    if (!st.built.has(b.slot)) continue;
    const m = /^(.*?)\s*([+-]\d+)(%?)$/.exec(b.effect);
    const key = m ? m[1] + '|' + m[3] : b.effect + '|';
    sums.set(key, (sums.get(key) || 0) + (m ? +m[2] : 0));
  }
  return sums;
}
const bsum = (sums, name) => sums.get(name + '|') || 0;
const lv = (st, name) => { const s = D.skills.find(x => x.name === name); return s && st.skills[s.id] != null ? st.skills[s.id] : 0; };

function researchTurns(c, sphere, tier, L) {
  const base = [5, 10, 20][tier], off = [Math.floor(L / 3), Math.floor(L / 2), L][tier];
  const t = Math.max(2, base - (c.major === sphere ? 3 : 0) - off);
  return tier === 2 && t < 5 ? (L < 13 ? 7 : L < 15 ? 6 : 5) : t; // the game's floor on arcane research
}

// ---- rendering -----------------------------------------------------------------------------
function renderIdentity() {
  const c = cls(), r = D.races[S.race];
  $('raceinfo').innerHTML = `Beside ${r.nb.map(i => esc(D.races[i].name)).join(' and ')} on the race wheel, opposite
    ${esc(D.races[r.opp].name)}. A stack of four or more gets +2 Morale if it is all one race, +1 if its races sit
    side by side, and −1 if it mixes opposites. Its heroes roll one of: ${r.abil.map(esc).join(', ')}.`;
  let h = '<thead><tr><th>Major ↓ &nbsp; Minor →</th>' + D.trees.map((t, i) => `<th>${dot(i)}${esc(t)}</th>`).join('') + '</tr></thead><tbody>';
  D.trees.forEach((t, maj) => {
    h += `<tr><th>${dot(maj)}${esc(t)}</th>`;
    D.trees.forEach((_, min) => {
      const k = D.classes[maj * 6 + min];
      h += `<td><button type="button" data-act="class" data-id="${k.id}" aria-pressed="${k.id === S.cls}">${esc(k.name)}</button></td>`;
    });
    h += '</tr>';
  });
  $('matrix').innerHTML = h + '</tbody>';
  const names = c.skills.map(id => `${esc(skill(id).name)} (starts +${c.start[id]}, cap +${c.max[id]})`).join(', ');
  $('classline').innerHTML = `<b>${esc(c.name)}</b>: ${esc(D.trees[c.major])} major, ${esc(D.trees[c.minor])} minor.
    Skills: ${names}. Builds from the ${esc(D.trees[c.major])} tree. Picks run out at level ${maxPicks(c) + 1}.
    <br>Spell score ${D.rec.spell[c.id].score} of 100. With picks and spells together this class ranks ${D.rec.spell[c.id].rank} of 36.
    Its best spells: ${esc(D.rec.spell[c.id].top.join(', '))}.`;
}

function renderNext(w) {
  const c = cls(), st = walk().st, n = S.picks.length;
  if (n >= maxPicks(c)) { $('next').innerHTML = '<p class="hint">Nothing is left to buy. This Warlord has every skill point and building.</p>'; return; }
  let h = `<p class="hint">Level ${n + 2} pick. Choose a skill point or a building.</p><p class="tag">Skills</p><div class="picks">`;
  for (const id of c.skills) {
    const L = st.skills[id], cap = L >= c.max[id];
    const v = cap ? null : valOf(c, 's' + id, L + 1);
    h += `<button type="button" class="pick" data-act="add" data-p="s${id}" ${cap ? 'disabled' : ''}>
      <b>${esc(skill(id).name)} +${L}${cap ? '' : ' → +' + (L + 1)}${v ? badge(v) : ''}</b>
      <small>${v ? esc(v[1]) : 'At its cap'}</small></button>`;
  }
  h += `</div><p class="tag">${esc(D.trees[c.major])} capital buildings</p><div class="bgrid">`;
  for (const b of tree(c)) {
    const at = S.picks.indexOf('b' + b.slot);
    const built = st.built.has(b.slot), locked = !built && b.req != null && !st.built.has(b.req);
    const note = b.start ? 'Built at the start' : built ? `Picked at level ${at + 2}` : locked ? `Needs ${tree(c)[b.req].name}` : '';
    const v = valOf(c, 'b' + b.slot);
    h += `<button type="button" class="bld ${built ? 'built' : locked ? 'locked' : ''}" data-act="add" data-p="b${b.slot}"
      ${built || locked ? 'disabled' : ''}><span>${esc(b.name)}${built ? '' : badge(v)}</span>
      <small>${esc(b.effect + (note ? ' · ' + note : ''))}</small><small>${built ? '' : esc(v[1])}</small></button>`;
  }
  $('next').innerHTML = h + '</div>';
}

function renderOrder(w) {
  const shown = S.view == null ? S.picks.length : S.view;
  $('order').innerHTML = w.rows.length ? w.rows.map((r, i) => `<li class="${r.err ? 'err' : i >= shown ? 'off' : ''}">
      <span class="lv">Lv ${i + 2}</span>
      <span>${esc(r.text)}${r.v ? badge(r.v) : ''}<small>${esc(r.err || r.sub)}</small></span>
      <span class="mini">
        <button type="button" data-act="up" data-i="${i}" aria-label="Move ${esc(r.text)} earlier" ${i ? '' : 'disabled'}>↑</button>
        <button type="button" data-act="down" data-i="${i}" aria-label="Move ${esc(r.text)} later" ${i < w.rows.length - 1 ? '' : 'disabled'}>↓</button>
        <button type="button" data-act="del" data-i="${i}" aria-label="Remove ${esc(r.text)}">✕</button>
      </span></li>`).join('') : '<li><span></span><span class="hint">No picks yet. This is a level 1 Warlord.</span><span></span></li>';
}

function renderSummary() {
  const c = cls(), n = S.picks.length, k = S.view == null ? n : Math.min(S.view, n), st = walk(k).st;
  const v = $('view'); v.max = n + 1; v.value = k + 1; $('viewlvl').textContent = k + 1;
  const sums = buildingTotals(c, st);
  const { morale, regen, maxMana, enemy } = nums(c, st);
  const key = (num, label, how) => `<div class="key"><span>${label}</span><b>${num}</b><small>${how}</small></div>`;
  $('keys').innerHTML =
    key((k) * 10, 'Warlord XP needed', '10 XP a level') +
    key('+' + morale, 'Your Morale', 'skill, buildings, +1 for your capital') +
    key(enemy || '0', 'Enemy Morale', 'Chaos and buildings') +
    key(regen, 'Mana each turn', 'base 1, Archmage, buildings') +
    key(maxMana, 'Maximum mana', 'base 20, Archmage, buildings') +
    key(maxPicks(c) - k, 'Picks left', `of ${maxPicks(c)} for a ${esc(c.name)}`);

  $('skills').innerHTML = c.skills.map(id => {
    const L = st.skills[id], s = skill(id);
    return `<div class="skill"><div class="hd"><b>${esc(s.name)}</b><span>+${L} of ${c.max[id]}</span></div>
      <div class="bar"><i style="width:${100 * L / c.max[id]}%"></i></div>
      <ul>${fxLines(id, L).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${s.desc ? `<p class="hint">${esc(s.desc)}</p>` : ''}</div>`;
  }).join('');

  const list = [...sums].map(([key2, total]) => {
    const [name, pct] = key2.split('|');
    return `<li>${esc(name)} <b>${total ? (total > 0 ? '+' : '−') + Math.abs(total) + pct : ''}</b></li>`;
  }).join('');
  $('capital').innerHTML = `<p class="hint">${st.built.size} of ${tree(c).length} built. Unit Combat, Unit Life and Production
    Time reach only units produced in your capital. Tower effects cover the capital only. Everything else works wherever
    you are.</p><ul class="fx">${list}</ul>`;
  renderMagic(c, st);
  renderExtras();
}

function renderMagic(c, st) {
  const tiers = ['Common', 'Rare', 'Arcane'], gate = st.skills[GATE] || 0;
  const table = (sp, upTo) => `<details><summary>Show the spells</summary><div class="scroll"><table class="spells">
    <tr><th>Spell</th><th>Tier</th><th>Mana</th><th>Rating</th><th>What it does</th></tr>${D.spells.filter(x => x.s === sp && x.l <= upTo).map(x => ({ x, r: rateOf(x, gate) })).sort((a, b) => b.r - a.r).map(({ x, r }) =>
      `<tr><td>${esc(x.n)}</td><td>${tiers[x.l]}</td><td class="n">${x.c}${x.u ? ' +' + x.u + ' a turn' : ''}${x.x ? ' *' : ''}</td><td class="n">${r}${r >= 70 ? ' <em class="rate good">Strong</em>' : r < 35 ? ' <em class="rate weak">Weak</em>' : ''}</td><td>${esc(x.d)}${x.t ? ' (from the game text, not proven)' : ''}</td></tr>${summonCell(x, gate)}`).join('')}
    </table></div><p>* costs more when cast away from your capital. Summon stats and summon ratings follow your Gate skill and change as you move the level slider.</p></details>`;
  let h = '';
  for (const sph of D.spheres) {
    if (sph.classSphere == null) continue;
    const isMajor = c.major === sph.classSphere, isMinor = c.minor === sph.classSphere;
    if (!isMajor && !isMinor) continue;
    const L = st.skills[sph.magicSkillId] || 0, top = isMajor ? 2 : 1;
    const turns = tiers.slice(0, top + 1).map((t, i) => `${t.toLowerCase()} ${researchTurns(c, sph.classSphere, i, L)}`).join(', ');
    h += `<div class="sphere"><b>${dot(sph.classSphere)}${esc(sph.name)}</b> (${isMajor ? 'major: common, rare and arcane' : 'minor: common and rare'})
      <p class="hint">Turns to research one spell: ${turns}.</p>${table(sph.id, top)}</div>`;
  }
  const hero = D.spheres.find(x => x.classSphere == null);
  h += `<div class="sphere"><b>${esc(hero.name)}</b> (open to every class${c.id === 0 ? '; unsure for a Warrior' : ''})
    <p class="hint">3 turns each to research, 6 for Heroes Mount.</p>${table(hero.id, 2)}</div>`;
  if (c.major === 0 && c.minor === 0) h = '<p class="hint">A Warrior has no magic sphere.</p>' + h;
  $('magic').innerHTML = h;
}

// ---- build code, storage, actions ----------------------------------------------------------
const enc = p => String.fromCharCode((p[0] === 's' ? 97 : 65) + +p.slice(1));
const dec = ch => ch >= 'a' ? 's' + (ch.charCodeAt(0) - 97) : 'b' + (ch.charCodeAt(0) - 65);
// The retinue rides after the picks: ~race-type-level for each slot, joined by _ (an empty slot is empty).
const retCode = () => S.ret.some(Boolean) ? '~' + S.ret.map(r => r ? r.join('-') : '').join('_') : '';
const toCode = () => `W4.${S.cls}.${S.race}.${S.picks.map(enc).join('')}${retCode()}.${encodeURIComponent(S.name)}`;
function parseCode(text) {
  const m = /^W4\.(\d+)\.(\d+)\.([a-qA-W]*)(?:~([\d_-]*))?\.(.*)$/.exec(text.trim());
  if (!m || +m[1] > 35 || +m[2] > 9) return null;
  const slots = (m[4] || '').split('_');
  const ret = [0, 1, 2].map(i => {
    const r = (slots[i] || '').split('-').map(Number);
    return r.length === 3 && r[0] < 10 && r[1] < 6 && r[2] >= 1 ? [r[0], r[1], Math.min(r[2], 99)] : null;
  });
  let name = '';
  try { name = decodeURIComponent(m[5]).slice(0, 31); } catch (e) { /* keep the empty name */ }
  return { cls: +m[1], race: +m[2], picks: [...m[3]].map(dec), ret, name };
}
function fromCode(text) {
  const b = parseCode(text);
  if (b) Object.assign(S, b, { view: null });
  return !!b;
}
function note(msg) { const n = $('notice'); n.textContent = msg; n.hidden = !msg; }

function render() {
  const w = walk();
  renderIdentity(); renderNext(w); renderOrder(w); renderSummary();
  $('code').value = toCode();
  try { localStorage.setItem('w4plan', toCode()); } catch (e) { /* storage is optional */ }
}

function setClass(id) {
  const before = S.picks.length;
  S.cls = id;
  const c = cls(), st = startState(c);
  S.picks = S.picks.filter(p => { const ok = !check(c, st, p); if (ok) apply(st, p); return ok; });
  S.view = null;
  note(before > S.picks.length ? `${before - S.picks.length} picks did not fit a ${c.name} and were removed.` : '');
}
function openPremade(p) {
  const c = D.classes[p.cls], st = startState(c);
  S.ret = [0, 1, 2].map(i => (p.ret && p.ret[i]) ? [...p.ret[i]] : null);
  S.retx = p.retx || [null, null, null];
  S.name = p.name; S.cls = p.cls; S.race = p.race; S.view = null; S.picks = [];
  let todo = p.buildings.filter(s => !st.built.has(s)).map(s => 'b' + s), moved = true;
  for (const id of c.skills) for (let j = c.start[id]; j < (p.skills[id] || 0); j++) todo.push('s' + id);
  while (todo.length && moved) {
    moved = false;
    todo = todo.filter(x => { if (check(c, st, x)) return true; apply(st, x); S.picks.push(x); moved = true; return false; });
  }
  note(`Opened ${p.name}, a level ${p.level} ${c.name}. The file holds what the Warlord has, not the order it was picked in, so the order is ours.`);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act, i = +b.dataset.i;
  if (a === 'add') { S.picks.push(b.dataset.p); S.view = null; note(''); }
  else if (a === 'del') { S.picks.splice(i, 1); S.view = null; }
  else if (a === 'up' && i > 0) [S.picks[i - 1], S.picks[i]] = [S.picks[i], S.picks[i - 1]];
  else if (a === 'down' && i < S.picks.length - 1) [S.picks[i + 1], S.picks[i]] = [S.picks[i], S.picks[i + 1]];
  else if (a === 'clear') { S.picks = []; S.view = null; note(''); }
  else if (a === 'class') setClass(+b.dataset.id);
  else if (a === 'rec') {
    S.picks = recPicks().slice(0, +b.dataset.n); S.view = null;
    note(`Opened the recommended ${STYLE_NAMES[$('style').value]} ${cls().name} build to level ${S.picks.length + 1}.`);
  }
  else if (a === 'premade') { openPremade(D.premades[+$('premade').value]); $('wl-name').value = S.name; $('wl-race').value = S.race; }
  else if (a === 'load') {
    const ok = fromCode($('code').value);
    $('codemsg').textContent = ok ? 'Loaded.' : 'That is not a build code.';
    if (ok) { $('wl-name').value = S.name; $('wl-race').value = S.race; note(''); } else return;
  } else if (a === 'copy') {
    const done = () => { $('codemsg').textContent = 'Copied.'; };
    const fallback = () => { $('code').select(); $('codemsg').textContent = 'Select the code and copy it.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(toCode()).then(done, fallback); else fallback();
    return;
  }
  render();
});
$('view').addEventListener('input', e => { S.view = +e.target.value - 1; renderOrder(walk()); renderSummary(); });
$('wl-name').addEventListener('input', e => { S.name = e.target.value; $('code').value = toCode(); });
$('wl-race').addEventListener('change', e => { S.race = +e.target.value; render(); });

function boot() {
  $('wl-race').innerHTML = D.wheel.map(i => `<option value="${i}">${esc(D.races[i].name)}</option>`).join('');
  $('premade').innerHTML = D.premades.map((p, i) =>
    `<option value="${i}">${esc(p.name)} · level ${p.level} ${esc(D.classes[p.cls].name)}</option>`).join('');
  try { const saved = localStorage.getItem('w4plan'); if (saved) fromCode(saved); } catch (e) { /* storage is optional */ }
  $('wl-name').value = S.name; $('wl-race').value = S.race;
  render();
}
