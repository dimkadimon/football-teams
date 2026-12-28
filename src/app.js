/* Football Teams — application code. No dependencies, no network. */
'use strict';
(function () {

/* ------------------------------------------------------------------ helpers */
const TEAMS = window.TEAMS;
const META = window.TEAM_META;
const FLAGS = window.FLAGS || {};
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nfmt = new Intl.NumberFormat('en-GB');
const nf = n => nfmt.format(n);
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const key = s => norm(s).replace(/[^a-z0-9]+/g, ' ').trim();
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const byId = new Map(TEAMS.map(t => [t.id, t]));
const NOW_YEAR = META && META.built ? +META.built.slice(0, 4) : 2026;
const searchKeyOf = t => t._s || (t._s = key([t.n, t.fn || '', t.co, t.lg || '', t.conf || '', t.nick || '', t.stad || '', t.wcb || '', t.mgr || '',
  (t.gr || []).join(' '), t.ra ? t.ra[0] : '', t.rg ? t.rg[0] : '', t.rv.map(r => r.n).join(' ')].join(' ')));
const initials = name => {
  const parts = name.replace(/[^\p{L}\s'-]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
const flag = code => {
  const f = FLAGS[code];
  if (!f) return '';
  const w = +(/viewBox="0 0 (\d+) 40"/.exec(f) || [0, 60])[1];
  return '<span class="flag" style="width:calc(var(--f,14px) * ' + (w / 40).toFixed(3) + ')" aria-hidden="true">' + f + '</span>';
};
const flagName = t => flag(t.cc) + ' ' + esc(t.co);

/* Cross-links to the sister sites: player names open their Football Stars profile,
 * rivalry rows deep-link into Football Rivalries. Maps are generated (tools/gen-links.js). */
const STARS_BY_NAME = window.STARS_BY_NAME || {};
const RIVALLINK = window.RIVALLINK || { pairs: {}, teams: {} };
const plink = name => {
  const id = STARS_BY_NAME[key(name)];
  return id != null ? '<a class="plink" href="https://dimkadimon.github.io/Football-Stars/#player=' + id + '" target="_blank" rel="noopener" title="View on Football Stars">' + esc(name) + '</a>' : esc(name);
};
const TEAM_BY_NAME = new Map();
const nameVariants = t => {
  const strip = s => s.replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+(?:men's|women's)?\s*national football team$/i, '').replace(/\s+PR$/, '').trim();
  return [t.n, t.fn, t.ty === 'club' ? null : t.co].flatMap(s => s ? [s, strip(s)] : []);
};
TEAMS.filter(t => t.ty === 'club').concat(TEAMS).forEach(t => nameVariants(t).forEach(nm => { const k = nm && key(nm); if (k && !TEAM_BY_NAME.has(k)) TEAM_BY_NAME.set(k, t.id); }));
const TEAM_BY_CODE = new Map(TEAMS.filter(t => t.code).map(t => [String(t.code).toUpperCase(), t.id]));
TEAMS.forEach(t => { if (t.ty !== 'club' && t.cc && !TEAM_BY_CODE.has(t.cc)) TEAM_BY_CODE.set(t.cc, t.id); });
/* Biggest-result opponent: link the opponent name to its team card where we have the team. */
const oppText = bw => {
  if (!bw) return '';
  const txt = esc(bw.text);
  const id = TEAM_BY_NAME.get(key(bw.opp)) ?? TEAM_BY_CODE.get(String(bw.opp).toUpperCase());
  if (id == null) return txt;
  const btn = '<button type="button" class="linkish oppname" style="font-size:inherit" data-open="' + id + '">' + esc(bw.opp) + '</button>';
  const needle = esc(bw.opp), at = txt.indexOf(needle);
  return at < 0 ? txt : txt.slice(0, at) + btn + txt.slice(at + needle.length);
};
const clubLink = name => {
  if (!name) return '';
  const id = TEAM_BY_NAME.get(key(name));
  return id != null ? '<button type="button" class="linkish club-link" data-open="' + id + '">' + esc(name) + '</button>' : esc(name);
};
const rivalUrl = (aName, bName) => {
  const frag = RIVALLINK.pairs[key(aName) + '|' + key(bName)] || RIVALLINK.pairs[key(bName) + '|' + key(aName)] || RIVALLINK.teams[key(bName)] || RIVALLINK.teams[key(aName)];
  return frag ? 'https://dimkadimon.github.io/football-rivalries/#' + frag : null;
};
const fmtMoney = v => (v == null ? '–' : '€' + (v >= 1e9 ? (v / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'bn' : v >= 1e6 ? (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'm' : v >= 1e3 ? (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(v)));
const textOn = hex => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return '#0b1a10';
  const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 0.55 ? '#0b1a10' : '#eef5ef';
};

/* ------------------------------------------------------------------ vocabulary */
const TYPE = {
  club: { one: 'Club', many: 'Clubs', short: 'Club', color: '#c6f432' },
  men: { one: "Men's national team", many: "Men's national teams", short: "Men's NT", color: '#5ad1ff' },
  women: { one: "Women's national team", many: "Women's national teams", short: "Women's NT", color: '#ff9ecb' }
};
const teamColor = t => (t.col && t.col[0]) || TYPE[t.ty].color;
const avatarLabel = t => (t.code && /^[A-Z]{2,4}$/.test(t.code)) ? t.code : initials(t.n);
const avatar = (t, cls, extraStyle) => {
  const c = teamColor(t);
  const style = '--c:' + c + ';color:' + textOn(c) + (extraStyle ? ';' + extraStyle : '');
  return '<span class="avatar ' + (cls || '') + '" style="' + style + '">' + esc(avatarLabel(t)) + '</span>';
};
const typeChip = t => '<span class="tchip" style="--c:' + TYPE[t.ty].color + '">' + esc(TYPE[t.ty].short) + '</span>';

const STATS = [
  { k: 'tt', label: 'Total trophies', long: 'Trophies won (major honours)', unit: 'trophies', get: t => t.tt > 0 ? t.tt : null, vfmt: v => nf(v), tfmt: t => nf(t.tt) },
  { k: 'lt', label: 'League titles', long: 'League titles', unit: 'league titles', get: t => (t.ty === 'club' && t.lt > 0) ? t.lt : null, vfmt: v => nf(v), tfmt: t => nf(t.lt) },
  { k: 'ct', label: 'Continental titles', long: 'Continental / international titles', unit: 'titles', get: t => t.ct > 0 ? t.ct : null, vfmt: v => nf(v), tfmt: t => nf(t.ct) },
  { k: 'wt', label: 'World titles', long: 'World titles', unit: 'titles', get: t => t.wt > 0 ? t.wt : null, vfmt: v => nf(v), tfmt: t => nf(t.wt) },
  { k: 'sv', label: 'Squad value', long: 'Squad value', unit: '', get: t => t.sv != null ? t.sv : null, vfmt: fmtMoney, tfmt: t => fmtMoney(t.sv) },
  { k: 'cap', label: 'Stadium capacity', long: 'Stadium capacity', unit: 'seats', get: t => t.cap || null, vfmt: v => nf(v), tfmt: t => nf(t.cap) },
  { k: 'ra', label: 'Record appearances', long: 'Most appearances by a player', unit: 'appearances', get: t => t.ra ? t.ra[1] : null, vfmt: v => nf(v), tfmt: t => nf(t.ra[1]) },
  { k: 'rg', label: 'Record goals', long: 'Most goals by a player', unit: 'goals', get: t => t.rg ? t.rg[1] : null, vfmt: v => nf(v), tfmt: t => nf(t.rg[1]) },
  { k: 'bw', label: 'Biggest win', long: 'Biggest win (by margin)', unit: 'margin', get: t => t.bw ? t.bw.gf - t.bw.ga : null, vfmt: v => nf(v), tfmt: t => t.bw ? t.bw.text : '–', pfmt: (t, v) => nf(v) },
  { k: 'age', label: 'Team age', long: 'Team age (oldest first)', unit: 'years old', get: t => t.fd ? NOW_YEAR - t.fd : null, vfmt: v => nf(v), tfmt: t => t.fd ? String(t.fd) : '–' },
  { k: 'rk', label: 'FIFA ranking', long: 'FIFA ranking', unit: '', get: t => t.rk ? 250 - t.rk : null, vfmt: v => nf(v), tfmt: t => t.rk ? '#' + t.rk : '–', pfmt: t => '#' + t.rk }
];
const STAT = Object.fromEntries(STATS.map(s => [s.k, s]));

/* ------------------------------------------------------------------ state */
const state = {
  tab: 'teams', ty: 'all', country: 'all', cont: 'all', q: '',
  sort: 'tt', team: null, cmp: [null, null]
};
const COUNTRY_NAME = {}, COUNTRY_COUNT = {};
TEAMS.forEach(t => { if (t.cc) { COUNTRY_NAME[t.cc] = t.co; COUNTRY_COUNT[t.cc] = (COUNTRY_COUNT[t.cc] || 0) + 1; } });
const COUNTRIES = Object.keys(COUNTRY_NAME).sort((a, b) => COUNTRY_NAME[a].localeCompare(COUNTRY_NAME[b]));
const CONTINENTS = [...new Set(TEAMS.map(t => t.cont).filter(Boolean))].sort();
const byRelevance = q => (a, b) => {
  const an = key(a.n), bn = key(b.n);
  const score = t => {
    const n = key(t.n);
    if (n === q) return 0;
    if (n.startsWith(q)) return 1;
    if (n.includes(q)) return 2;
    if (searchKeyOf(t).includes(q)) return 3;
    return 4;
  };
  return score(a) - score(b) || (b.tt || 0) - (a.tt || 0) || a.n.localeCompare(b.n);
};
function countryQuery(q) {
  if (!q || q.length < 3) return null;
  const named = COUNTRIES.filter(c => key(COUNTRY_NAME[c]) === q || c.toLowerCase() === q);
  if (named.length === 1) return named[0];
  const pre = COUNTRIES.filter(c => key(COUNTRY_NAME[c]).startsWith(q));
  if (pre.length === 1) {
    const anyTeamStarts = TEAMS.some(t => key(t.n).startsWith(q));
    if (!anyTeamStarts) return pre[0];
  }
  return null;
}
const activeCountry = () => countryQuery(key(state.q)) || state.country;

function writeHash() {
  const q = new URLSearchParams();
  if (state.tab !== 'teams') q.set('tab', state.tab);
  if (state.ty !== 'all') q.set('type', state.ty);
  if (state.country !== 'all') q.set('c', state.country);
  if (state.cont !== 'all') q.set('cont', state.cont);
  if (state.q) q.set('q', state.q);
  if (state.sort !== 'tt') q.set('sort', state.sort);
  if (state.team != null) q.set('team', state.team);
  if (state.cmp[0] != null || state.cmp[1] != null) q.set('cmp', (state.cmp[0] ?? '') + '-' + (state.cmp[1] ?? ''));
  const s = q.toString();
  history.replaceState(null, '', s ? '#' + s : location.pathname + location.search);
}
function readHash() {
  const h = location.hash.replace(/^#/, '');
  if (!h) return;
  const q = new URLSearchParams(h);
  if (['teams', 'compare', 'quiz', 'about'].includes(q.get('tab'))) state.tab = q.get('tab');
  if (['all', 'club', 'men', 'women'].includes(q.get('type'))) state.ty = q.get('type');
  if (q.get('c') && COUNTRY_NAME[q.get('c')]) state.country = q.get('c');
  if (q.get('cont') && CONTINENTS.includes(q.get('cont'))) state.cont = q.get('cont');
  if (q.get('q')) state.q = q.get('q');
  if (STAT[q.get('sort')]) state.sort = q.get('sort');
  if (q.get('team') != null && byId.has(+q.get('team'))) state.team = +q.get('team');
  const cmp = /^(\d*)-(\d*)$/.exec(q.get('cmp') || '');
  if (cmp) {
    state.cmp = [cmp[1] && byId.has(+cmp[1]) ? +cmp[1] : null, cmp[2] && byId.has(+cmp[2]) ? +cmp[2] : null];
  }
}

/* ------------------------------------------------------------------ filtering + ranking */
let _list = null;
function currentList() {
  if (_list) return _list;
  const s = STAT[state.sort];
  const country = activeCountry();
  const cq = countryQuery(key(state.q));
  const qk = cq ? '' : key(state.q);
  let list = TEAMS.filter(t => {
    if (state.ty !== 'all' && t.ty !== state.ty) return false;
    if (country !== 'all' && t.cc !== country) return false;
    if (state.cont !== 'all' && t.cont !== state.cont) return false;
    if (qk && !searchKeyOf(t).includes(qk)) return false;
    return true;
  });
  list.sort((a, b) => {
    const va = s.get(a), vb = s.get(b);
    if (va == null && vb == null) return (b.tt || 0) - (a.tt || 0) || a.n.localeCompare(b.n);
    if (va == null) return 1;
    if (vb == null) return -1;
    return vb - va || (b.tt || 0) - (a.tt || 0) || a.n.localeCompare(b.n);
  });
  if (!qk) list = list.filter(t => { const v = s.get(t); return v != null && v > 0; });
  else list.sort(byRelevance(qk));
  _list = list;
  return list;
}
const invalidate = () => { _list = null; };

function teamSub(t) {
  const bits = [flagName(t), TYPE[t.ty].one];
  const lg = t.ty === 'club' ? t.lg : (t.conf ? t.conf + ' member' : null);
  if (lg) bits.push(lg);
  if (t.fd) bits.push('est. ' + t.fd);
  return bits.join(' · ');
}

function renderLeaders() {
  const list = currentList();
  const s = STAT[state.sort];
  const max = list.length ? s.get(list[0]) || 1 : 1;
  $('#count').innerHTML = '<b>' + nf(list.length) + '</b> ' + (key(state.q) && !activeCountry() || state.q ? 'teams match' : 'teams ranked');
  const hasQ = key(state.q) && !countryQuery(key(state.q));
  $('#chart-title').textContent = hasQ ? nf(list.length) + ' results' : 'Top 25';
  $('#chart-sub').textContent = hasQ ? 'for “' + state.q + '”' : 'by ' + s.label.toLowerCase();
  $('#podium-title').textContent = s.label + ' leaders';
  $('#empty').hidden = list.length > 0;
  $('#leaders').hidden = list.length === 0;
  if (!list.length) {
    $('#empty-title').textContent = 'No team matches these filters.';
    $('#empty-hint').textContent = 'For ' + s.label.toLowerCase() + ', teams without a recorded value are left out — try another statistic.';
    return;
  }
  const pod = list.slice(0, 3);
  $('#podium').innerHTML = pod.map((t, i) => {
    const v = s.get(t);
    const big = s.pfmt ? s.pfmt(t, v) : s.vfmt(v);
    return '<button type="button" class="pod' + (i === 0 ? ' first' : '') + '" data-id="' + t.id + '">' +
      '<span class="medal m' + (i + 1) + '">' + (i + 1) + '</span>' +
      '<span class="who"><span class="nm">' + esc(t.n) + '</span><span class="sub">' + esc(teamSubPlain(t)) + '</span></span>' +
      '<span><span class="val">' + esc(big) + '</span><span class="unit">' + esc(s.unit) + '</span></span></button>';
  }).join('');
  let lastV = null, lastRk = 0;
  const rows = (hasQ ? list : list.slice(0, 25)).map((t, i) => {
    const v = s.get(t);
    if (v !== lastV) { lastRk = i + 1; lastV = v; }
    const w = v == null ? 0 : Math.max(2, 100 * v / max);
    return '<button type="button" class="bar-row" data-id="' + t.id + '">' +
      '<span class="rk">' + lastRk + '</span>' +
      '<span class="nm">' + esc(t.n) + '<small>' + esc(t.co) + ' · ' + esc(TYPE[t.ty].short) + '</small></span>' +
      '<span class="track"><i style="width:' + w.toFixed(1) + '%"></i></span>' +
      '<span class="v">' + esc(s.tfmt(t)) + '</span></button>';
  }).join('');
  $('#chart').innerHTML = rows;
}
const teamSubPlain = t => [t.co, TYPE[t.ty].one, t.ty === 'club' ? t.lg : t.conf, t.fd ? 'est. ' + t.fd : null].filter(Boolean).join(' · ');

/* ------------------------------------------------------------------ team card */
const tile = (k, v, small, hl) => '<div class="tile' + (hl ? ' hl' : '') + '"><div class="k">' + esc(k) + '</div><div class="v">' + v + (small ? '<br><small>' + esc(small) + '</small>' : '') + '</div></div>';

function teamCard(t) {
  const tiles = [];
  tiles.push(tile('Total trophies', nf(t.tt), t.tt ? 'major honours' : 'none recorded', t.tt > 0));
  if (t.ty === 'club') {
    if (t.lt > 0) tiles.push(tile('League titles', nf(t.lt)));
    if (t.ct > 0) tiles.push(tile('Continental titles', nf(t.ct)));
    if (t.wt > 0) tiles.push(tile('World titles', nf(t.wt)));
  } else {
    if (t.ct > 0) tiles.push(tile('Continental titles', nf(t.ct)));
    if (t.wt > 0) tiles.push(tile('World titles', nf(t.wt)));
    if (t.rk) tiles.push(tile('FIFA ranking', '#' + t.rk));
    if (t.wcb) tiles.push(tile('Best World Cup result', '<span style="font-size:16px">' + esc(t.wcb) + '</span>'));
    if (t.rkh) tiles.push(tile('Highest FIFA ranking', '#' + t.rkh, t.rkhd || ''));
  }
  if (t.sv != null) tiles.push(tile('Squad value', fmtMoney(t.sv), t.svd ? 'Transfermarkt, ' + t.svd : 'Transfermarkt'));
  if (t.ra) tiles.push(tile('Most appearances', nf(t.ra[1]), t.ra[0]));
  if (t.rg) tiles.push(tile('Most goals', nf(t.rg[1]), t.rg[0]));
  if (t.bw) tiles.push(tile('Biggest win', '<span style="font-size:16px">' + oppText(t.bw) + '</span>'));
  if (t.bl) tiles.push(tile('Biggest loss', '<span style="font-size:16px">' + oppText(t.bl) + '</span>'));
  if (t.cap) tiles.push(tile('Stadium capacity', nf(t.cap), t.stad || ''));
  else if (t.stad) tiles.push(tile('Stadium', '<span style="font-size:16px">' + esc(t.stad) + '</span>'));
  if (t.mgr) tiles.push(tile(t.ty === 'club' ? 'Head coach' : 'Head coach', '<span style="font-size:16px">' + plink(t.mgr) + '</span>'));
  if (t.fd) tiles.push(tile(t.ty === 'club' ? 'Founded' : 'First played', String(t.fd), t.fd && NOW_YEAR - t.fd > 1 ? (NOW_YEAR - t.fd) + ' years ago' : ''));

  let html = '<div class="tiles">' + tiles.join('') + '</div>';
  if (t.fgt && t.ty !== 'club') html += '<p class="note info">First international: ' + esc(t.fgt) + '</p>';
  if (t.nick && !t.nick.includes('{{')) html += '<p class="note">Nicknamed <b>' + esc(t.nick) + '</b>.</p>';

  if (t.tr.length) {
    const rowHtml = (x, i) => {
      const name = esc(x[0]), c = esc(nf(x[1]));
      if (x[2] && x[2].length) {
        return '<div class="trow"><button type="button" class="trophy" data-trow="' + i + '" aria-expanded="false"><b>' + c + '</b><span>' + name + '</span><i class="chev">▸</i></button>' +
          '<div class="tyears" id="ty-' + i + '" hidden>' + x[2].map(y => '<span>' + esc(y) + '</span>').join('') + '</div></div>';
      }
      return '<div class="trow"><div class="trophy"><b>' + c + '</b><span>' + name + '</span></div></div>';
    };
    const SECS = t.ty === 'club'
      ? [['d', 'Country titles'], ['c', 'Continental titles'], ['w', 'World titles']]
      : [['d', 'Other titles'], ['c', 'Continental titles'], ['w', 'World titles']];
    let thtml = '<h3>Trophy cabinet <span class="h3sub">' + nf(t.tt) + ' major honours — click a competition for the years</span></h3>';
    for (const [code, label] of SECS) {
      const rows = t.tr.map((x, i) => [x, i]).filter(([x]) => (x[3] || 'd') === code);
      if (!rows.length) continue;
      const sub = rows.reduce((a, [x]) => a + x[1], 0);
      thtml += '<div class="tsec-h">' + label + ' <span class="h3sub">' + nf(sub) + '</span></div><div class="trophies">' + rows.map(([x, i]) => rowHtml(x, i)).join('') + '</div>';
    }
    html += thtml;
  } else {
    html += '<h3>Trophy cabinet</h3><p class="count" style="margin:0">No major honours are listed for this team in its article.</p>';
  }

  if (t.gr && t.gr.length) {
    html += '<h3>Greatest players</h3><div class="tags">' + t.gr.map(g => '<span class="tag">' + plink(g) + '</span>').join('') + '</div>';
  }

  const recList = (title, arr) => arr && arr.length
    ? '<div><h3>' + title + '</h3>' + arr.slice(0, 10).map((x, i) =>
        '<div class="prow"><span class="rk2">' + (i + 1) + '</span><span class="pn">' + plink(x[0]) + '</span><span class="v">' + nf(x[1]) + '</span></div>').join('') + '</div>'
    : '';
  const atHtml = recList('Most appearances', t.at), gtHtml = recList('Most goals', t.gt);
  if (atHtml || gtHtml) html += '<div class="twocol">' + atHtml + gtHtml + '</div>';

  if (t.rv && t.rv.length) {
    html += '<h3>Greatest rivalries</h3>' + t.rv.map(r => {
      const other = r.id != null ? byId.get(r.id) : null;
      const showNote = r.note && !(other && other.ty !== 'club' && r.note.trim().toLowerCase() === other.n.trim().toLowerCase());
      const fcc = other ? (other.cc || '') : (r.cc || '');
      const inner = '<span class="rk2">' + flag(fcc) + '</span><span class="pn' + (other ? ' tname' : '') + '">' + esc(other ? other.n : r.n) + '</span>' +
        (showNote ? '<span class="v" style="color:var(--muted);font-size:12px">' + esc(r.note) + '</span>' : '');
      const rurl = rivalUrl(t.n, other ? other.n : r.n);
      const ext = rurl ? '<a class="extlink" href="' + rurl + '" target="_blank" rel="noopener" title="Open this rivalry on Football Rivalries">↗</a>' : '';
      if (other) return ext
        ? '<div class="prow-wrap"><button type="button" class="prow" data-open="' + other.id + '">' + inner + '</button>' + ext + '</div>'
        : '<button type="button" class="prow" data-open="' + other.id + '">' + inner + '</button>';
      return '<div class="prow">' + inner + ext + '</div>';
    }).join('');
  }

  if (t.mg && t.mg.length) {
    html += '<h3>Recent managers</h3>' + (t.mg.length > 12 ? t.mg.slice(-12) : t.mg).map(m =>
      '<div class="prow"><span class="pn">' + esc(m.n) + '</span><span class="v" style="color:var(--muted);font-weight:650;font-size:13px">' + esc(m.y) + '</span></div>').join('');
  }

  if (t.sq && t.sq.length) {
    const natl = t.ty !== 'club';
    const hasCaps = t.sq.some(p => p.caps != null), hasClub = t.sq.some(p => p.club), hasNat = t.sq.some(p => p.nat);
    html += '<h3>Current squad <span class="h3sub">' + t.sq.length + ' players</span></h3><div style="overflow-x:auto"><table class="sqtable"><thead><tr>' +
      '<th style="width:34px">#</th><th>Player</th><th>Pos</th>' +
      (hasCaps ? '<th class="num">Caps</th>' : '') + (t.sq.some(p => p.gl != null) ? '<th class="num">Goals</th>' : '') +
      (hasClub ? '<th>Club</th>' : '') + (hasNat ? '<th>Nat</th>' : '') + '</tr></thead><tbody>' +
      t.sq.map(p => '<tr><td>' + (p.no != null ? p.no : '') + '</td><td>' + plink(p.n) + '</td><td>' + esc(p.p || '–') + '</td>' +
        (hasCaps ? '<td class="num">' + (p.caps != null ? nf(p.caps) : '–') + '</td>' : '') +
        (t.sq.some(x => x.gl != null) ? '<td class="num">' + (p.gl != null ? nf(p.gl) : '–') + '</td>' : '') +
        (hasClub ? '<td class="sub2">' + clubLink(p.club || '') + '</td>' : '') +
        (hasNat ? '<td>' + esc(p.nat || '') + '</td>' : '') + '</tr>').join('') +
      '</tbody></table></div>';
  }
  return html;
}

function openTeam(id, push) {
  const t = byId.get(id);
  if (!t) return;
  state.team = id;
  $('#m-avatar').outerHTML = avatar(t, 'lg').replace('class="avatar ', 'class="avatar lg ').replace('<span ', '<span id="m-avatar" ');
  $('#m-name').textContent = t.n;
  const metaBits = [
    '<span class="tchip" style="--c:' + TYPE[t.ty].color + '">' + esc(TYPE[t.ty].one) + '</span>',
    '<span class="who">' + flagName(t) + '</span>'
  ];
  if (t.ty === 'club' && t.lg) metaBits.push('<span>' + esc(t.lg) + '</span>');
  if (t.ty !== 'club' && t.conf) metaBits.push('<span>' + esc(t.conf) + '</span>');
  if (t.fd) metaBits.push('<span>' + (t.ty === 'club' ? 'Founded ' : 'First played ') + t.fd + '</span>');
  if (t.rk) metaBits.push('<span>FIFA #' + t.rk + '</span>');
  $('#m-meta').innerHTML = metaBits.join('');
  $('#m-body').innerHTML = teamCard(t);
  $('#m-wiki').href = t.wiki;
  const tmBtn = $('#m-tm');
  if (t.tm) { tmBtn.href = t.tm; tmBtn.hidden = false; } else tmBtn.hidden = true;
  const list = currentList();
  const idx = list.findIndex(x => x.id === id);
  $('#m-prev').disabled = idx < 0;
  $('#m-next').disabled = idx < 0;
  $('#modal').hidden = false;
  document.body.style.overflow = 'hidden';
  if (push !== false) writeHash();
  $('#m-close').focus();
}
function closeTeam() {
  $('#modal').hidden = true;
  document.body.style.overflow = '';
  state.team = null;
  writeHash();
}
function stepTeam(d) {
  const list = currentList();
  const idx = list.findIndex(x => x.id === state.team);
  if (idx < 0) return;
  const nx = list[(idx + d + list.length) % list.length];
  if (nx) openTeam(nx.id);
}

/* ------------------------------------------------------------------ compare */
const CMP_A = '#c6f432', CMP_B = '#ff8a5b';
function radar(a, b) {
  const axes = [
    { label: 'Trophies', va: a.tt || 0, vb: b.tt || 0, ok: true },
    { label: 'Continental', va: a.ct || 0, vb: b.ct || 0, ok: a.ct != null && b.ct != null },
    { label: 'Squad value', va: a.sv || 0, vb: b.sv || 0, ok: a.sv != null && b.sv != null },
    { label: 'Stadium', va: a.cap || 0, vb: b.cap || 0, ok: !!a.cap && !!b.cap }
  ].filter(x => x.ok);
  if (axes.length < 3) return '';
  const W = 520, H = 396, cx = 260, cy = 178, R = 112, n = axes.length;
  const pt = (i, r) => { const an = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + r * Math.cos(an), cy + r * Math.sin(an)]; };
  const P = xy => xy.map(v => v.toFixed(1)).join(',');
  let svg = '<svg class="radar" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Radar chart of ' + esc(a.n) + ' and ' + esc(b.n) + '">' +
    '<g transform="translate(' + (cx - 150) + ' ' + (H - 14) + ')" class="radar-key">' +
    '<rect x="0" y="-9" width="12" height="12" rx="3" fill="' + CMP_A + '"/><text x="18" y="1">' + esc(a.n) + '</text>' +
    '<rect x="150" y="-9" width="12" height="12" rx="3" fill="' + CMP_B + '"/><text x="168" y="1">' + esc(b.n) + '</text></g>';
  [0.25, 0.5, 0.75, 1].forEach(f => { svg += '<polygon points="' + axes.map((_, i) => P(pt(i, R * f))).join(' ') + '" fill="none" stroke="rgba(255,255,255,.13)"/>'; });
  axes.forEach((ax, i) => {
    const [x, y] = pt(i, R), [lx, ly] = pt(i, R + 24);
    const anchor = i === 0 || i === n / 2 ? 'middle' : (i < n / 2 ? 'start' : 'end');
    svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(255,255,255,.13)"/>' +
      '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + anchor + '" dominant-baseline="middle" class="rl">' + ax.label + '</text>';
  });
  const poly = (keyName, color) => '<polygon points="' + axes.map((ax, i) => { const m = Math.max(ax.va, ax.vb) || 1; return P(pt(i, R * Math.max(0, ax[keyName]) / m)); }).join(' ') + '" fill="' + color + '" fill-opacity=".2" stroke="' + color + '" stroke-width="2.2" stroke-linejoin="round"/>';
  svg += poly('vb', CMP_B) + poly('va', CMP_A);
  axes.forEach((ax, i) => {
    const m = Math.max(ax.va, ax.vb) || 1;
    const [xa, ya] = pt(i, R * Math.max(0, ax.va) / m), [xb, yb] = pt(i, R * Math.max(0, ax.vb) / m);
    svg += '<circle cx="' + xa.toFixed(1) + '" cy="' + ya.toFixed(1) + '" r="3.5" fill="' + CMP_A + '"/><circle cx="' + xb.toFixed(1) + '" cy="' + yb.toFixed(1) + '" r="3.5" fill="' + CMP_B + '"/>';
  });
  return svg + '</svg>';
}

const cmpCat = t => t.ty; // 'club' | 'men' | 'women' — only like-with-like, never men's vs women's
function renderCompare() {
  const a = byId.get(state.cmp[0]), b = byId.get(state.cmp[1]);
  $('#pickA').value = a ? a.n + (a.ty !== 'club' ? ' (' + TYPE[a.ty].short + ')' : '') : '';
  $('#pickB').value = b ? b.n + (b.ty !== 'club' ? ' (' + TYPE[b.ty].short + ')' : '') : '';
  if (!a || !b) {
    $('#cmp').innerHTML = '<div class="card"><p class="count" style="margin:0">Choose two teams above to see the comparison.</p></div>';
    return;
  }
  if (cmpCat(a) !== cmpCat(b)) {
    const want = a.ty === 'club' ? 'club' : (a.ty === 'men' ? 'men’s national team' : 'women’s national team');
    $('#cmp').innerHTML = '<div class="card"><p class="count" style="margin:0">Compare two clubs, or two men’s national teams, or two women’s national teams — pick a ' + want + ' to compare with ' + esc(a.n) + '.</p></div>';
    return;
  }
  let wa = 0, wb = 0;
  const rows = STATS.map(s => ({ s, va: s.get(a), vb: s.get(b) })).filter(r => r.va != null && r.vb != null && r.s.k !== 'ra' && r.s.k !== 'rg');
  rows.forEach(r => { if (r.va != null && r.vb != null && r.va !== r.vb) { if (r.va > r.vb) wa++; else wb++; } });
  const side = (t, cls, color) => '<div class="cmp-side ' + cls + '"><span class="avatar lg" style="--c:' + color + ';color:' + textOn(color) + '">' + esc(avatarLabel(t)) + '</span><div><h3 style="color:' + color + '"><button type="button" class="linkish name" data-id="' + t.id + '">' + esc(t.n) + '</button></h3>' +
    '<div class="sub">' + flagName(t) + ' · ' + esc(TYPE[t.ty].one) + (t.fd ? ' · est. ' + t.fd : '') + '</div></div></div>';
  const names = '<div class="cmp-names"><span style="color:' + CMP_A + '">' + esc(a.n) + '</span><span class="mid">vs</span><span style="color:' + CMP_B + '">' + esc(b.n) + '</span></div>';
  const verdict = wa === wb
    ? 'Evenly matched: each leads in <b>' + wa + '</b> statistics.'
    : '<b>' + wa + ' – ' + wb + '</b> · ' + esc(wa > wb ? a.n : b.n) + ' leads in ' + Math.max(wa, wb) + ' of ' + (wa + wb) + ' statistics.';
  $('#cmp').innerHTML =
    '<div class="card"><div class="cmp-head">' + side(a, 'a', CMP_A) + '<div class="vs">vs</div>' + side(b, 'b', CMP_B) + '</div>' +
    '<div class="verdict">' + verdict + '</div>' + radar(a, b) + names +
    '<div class="cmp-grid">' + rows.map(r => {
      const max = Math.max(r.va || 0, r.vb || 0) || 1;
      const ca = r.va == null ? '' : (r.vb == null || r.va > r.vb ? ' win wa' : (r.va < r.vb ? ' lose' : ''));
      const cb = r.vb == null ? '' : (r.va == null || r.vb > r.va ? ' win wb' : (r.vb < r.va ? ' lose' : ''));
      return '<div class="rowline"><div class="val a' + ca + '">' + (r.va == null ? '–' : esc(r.s.tfmt(a))) + '</div><div class="mid">' + esc(r.s.k === 'age' ? 'Year formed' : r.s.label) + '</div><div class="val' + cb + '">' + (r.vb == null ? '–' : esc(r.s.tfmt(b))) + '</div></div>' +
        '<div class="rowline"><div class="bar a"><i style="width:' + (r.va == null ? 0 : 100 * r.va / max).toFixed(1) + '%;background:' + CMP_A + '"></i></div><div></div><div class="bar"><i style="width:' + (r.vb == null ? 0 : 100 * r.vb / max).toFixed(1) + '%;background:' + CMP_B + '"></i></div></div>';
    }).join('') + '</div>' +
    '<p class="count" style="margin:14px 0 0">Each row is scaled to the larger of the two values, and the winning value is shown in the winning team’s colour. Only statistics that both teams have available are compared.</p></div>';
}

function setupCompare() {
  const setup = (inputId, sugId, slot) => {
    const input = $('#' + inputId), sug = $('#' + sugId);
    let active = -1;
    const items = () => $$('button', sug);
    const draw = () => {
      const q = key(input.value.replace(/\s*\((Men's|Women's) NT\)\s*$/, ''));
      const cur = byId.get(state.cmp[slot]);
      const other = byId.get(state.cmp[1 - slot]);
      const list = (q ? TEAMS.filter(t => searchKeyOf(t).includes(q)).sort(byRelevance(q)) : TEAMS.slice().sort((x, y) => y.tt - x.tt).slice(0, 8))
        .filter(t => !other || cmpCat(t) === cmpCat(other))
        .filter(t => !cur || t.id !== cur.id || q).slice(0, 8);
      active = -1;
      const tone = slot === 0 ? CMP_A : CMP_B;
      sug.innerHTML = list.map(t => '<button type="button" role="option" data-id="' + t.id + '"><span class="avatar" style="--c:' + tone + ';color:' + textOn(tone) + '">' + esc(avatarLabel(t)) + '</span><span><b>' + esc(t.n) + '</b><br><small>' + esc(teamSubPlain(t)) + '</small></span></button>').join('');
      sug.hidden = !list.length;
    };
    const choose = id => {
      const other = byId.get(state.cmp[1 - slot]);
      const picked = byId.get(id);
      if (!picked || (other && cmpCat(picked) !== cmpCat(other))) { sug.hidden = true; return; }
      state.cmp[slot] = id; sug.hidden = true; renderCompare(); writeHash();
    };
    input.addEventListener('focus', () => { input.select(); draw(); });
    input.addEventListener('input', draw);
    input.addEventListener('keydown', e => {
      const its = items();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!its.length) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length;
        its.forEach((b, i) => b.classList.toggle('active', i === active));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (active >= 0 && its[active]) choose(+its[active].dataset.id);
        else if (its.length === 1) choose(+its[0].dataset.id);
      } else if (e.key === 'Escape') sug.hidden = true;
    });
    input.addEventListener('blur', () => setTimeout(() => { sug.hidden = true; }, 150));
    sug.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); choose(+b.dataset.id); } });
  };
  setup('pickA', 'sugA', 0);
  setup('pickB', 'sugB', 1);
  $('#swap').addEventListener('click', () => { [state.cmp[0], state.cmp[1]] = [state.cmp[1], state.cmp[0]]; renderCompare(); writeHash(); });
  $('#randompair').addEventListener('click', () => {
    const pool = TEAMS.filter(t => t.tt > 0);
    const first = pool[Math.floor(Math.random() * pool.length)];
    const mates = pool.filter(t => t.id !== first.id && cmpCat(t) === cmpCat(first));
    const second = mates[Math.floor(Math.random() * mates.length)];
    if (first && second) { state.cmp = [first.id, second.id]; renderCompare(); writeHash(); }
  });
  $('#copycmp').addEventListener('click', async () => {
    writeHash();
    try { await navigator.clipboard.writeText(location.href); $('#copy-msg').textContent = 'Link copied.'; }
    catch (e) { $('#copy-msg').textContent = location.href; }
  });
}

/* ------------------------------------------------------------------ quiz */
const CONFED_NAME = { AFC: 'the Asian Football Confederation (AFC)', CAF: 'the Confederation of African Football (CAF)', CONCACAF: 'CONCACAF', CONMEBOL: 'CONMEBOL', OFC: 'the Oceania Football Confederation (OFC)', UEFA: 'UEFA' };
function quizCluesFor(t) {
  const pool = [];
  if (t.fd) { const d = Math.floor(t.fd / 10) * 10; pool.push('Founded in the ' + d + 's.'); }
  if (t.stad) pool.push('Plays its home matches at ' + t.stad + '.');
  const withYears = t.tr.filter(x => x[2] && x[2].length);
  if (withYears.length) {
    const x = withYears[Math.floor(Math.random() * withYears.length)];
    const y = x[2][Math.floor(Math.random() * x[2].length)];
    pool.push('Won the ' + x[0] + ' in ' + y + '.');
  }
  if (t.ty === 'club') {
    const INTL = /(european cup|champions league|europa league|conference league|copa libertadores|copa sudamericana|afc champions|caf champions|club world cup|intercontinental)/i;
    const intl = t.tr.filter(x => x[2] && x[2].length && INTL.test(x[0]));
    if (intl.length) {
      const x = intl[Math.floor(Math.random() * intl.length)];
      const y = x[2][Math.floor(Math.random() * x[2].length)];
      pool.push('Won the ' + x[0] + ' final in ' + y + '.');
    }
  }
  if (t.rg) pool.push(t.rg[0] + ' is its record goalscorer, with ' + nf(t.rg[1]) + ' goals.');
  if (t.ra && (!t.rg || t.ra[0] !== t.rg[0])) pool.push(t.ra[0] + ' has made the most appearances for the team (' + nf(t.ra[1]) + ').');
  if (t.mgr) pool.push('Its current head coach is ' + t.mgr + '.');
  if (t.bw) pool.push('Its biggest win was ' + t.bw.text + '.');
  if (t.nick) { const n0 = t.nick.split(',')[0].replace(/\s*\(.*$/, '').trim(); if (n0.length > 1 && !n0.includes('{{')) pool.push('Nicknamed “' + n0 + '”.'); }
  if (t.ty !== 'club' && t.conf) pool.push('Is a member of ' + (CONFED_NAME[t.conf] || t.conf) + '.');
  if (t.rk && t.rk <= 30) pool.push('Currently ranked #' + t.rk + ' in the world.');
  if (t.cap) pool.push('Its stadium holds ' + nf(t.cap) + ' spectators.');
  return pool;
}
const quizEligible = t => quizCluesFor(t).length >= 4;

const qz = { team: null, options: [], clues: [], shown: 1, done: false, score: 0, max: 0, n: 0, streak: 0, best: 0, tried: new Set() };
function quizNew() {
  const pool = TEAMS.filter(quizEligible).filter(t => !qz.tried.has(t.id));
  const t = pool.length ? pool[Math.floor(Math.random() * pool.length)] : TEAMS.filter(quizEligible)[Math.floor(Math.random() * TEAMS.filter(quizEligible).length)];
  qz.tried.add(t.id);
  qz.team = t;
  const pool2 = quizCluesFor(t);
  const contClue = t.cont ? 'From ' + t.cont + '.' : null;
  if (t.ty === 'club') {
    // No location clues for clubs (too easy) - lead with the top-scorer / won-a-final clues.
    const themed = pool2.filter(c => /record goalscorer|final in/.test(c));
    const rest = pool2.filter(c => !/record goalscorer|final in/.test(c));
    qz.clues = [...shuffle(themed), ...shuffle(rest)].slice(0, contClue ? 3 : 5);
  } else {
    qz.clues = shuffle(pool2).slice(0, contClue ? 3 : 5);
  }
  if (contClue) qz.clues.push(contClue); // the continent is always the very last clue
  if (!qz.clues.length) qz.clues = ['This team.'];
  qz.shown = 1; qz.done = false;
  const sameType = TEAMS.filter(x => x.ty === t.ty && x.id !== t.id);
  const sameCont = shuffle(sameType.filter(x => x.cont === t.cont));
  const others = shuffle(sameType.filter(x => x.cont !== t.cont));
  const ds = [...sameCont.slice(0, 2), ...others].filter(x => x.id !== t.id);
  const picks = [];
  for (const d of [...ds]) { if (picks.length >= 3) break; if (!picks.some(p => p.id === d.id)) picks.push(d); }
  qz.options = shuffle([t, ...picks.slice(0, 3)]);
  renderQuiz();
}
function renderQuiz() {
  $('#quiz-score').textContent = qz.score;
  $('#quiz-max').textContent = qz.max;
  $('#quiz-n').textContent = qz.n;
  $('#quiz-streak').textContent = qz.streak;
  $('#quiz-best').textContent = qz.best;
  $('#quiz-clues').innerHTML = qz.clues.slice(0, qz.shown).map(c => '<li>' + esc(c) + '</li>').join('');
  $('#quiz-answers').innerHTML = qz.options.map((o, i) =>
    '<button type="button" class="btn answer" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd><span>' + esc(o.n) + '<small>' + esc(TYPE[o.ty].one) + ' · ' + esc(o.co) + '</small></span></button>').join('');
  $('#quiz-result').innerHTML = '';
  $$('#quiz-answers .answer').forEach(b => b.addEventListener('click', () => quizAnswer(+b.dataset.i, b)));
}
function quizFinish(points, msg, good) {
  qz.done = true;
  qz.score += points; qz.max += 3; qz.n++;
  if (points > 0) { qz.streak++; qz.best = Math.max(qz.best, qz.streak); } else qz.streak = 0;
  const t = qz.team;
  $('#quiz-clues').innerHTML = qz.clues.slice(0, qz.shown).map(c => '<li>' + esc(c) + '</li>').join('');
  $$('#quiz-answers .answer').forEach(b => {
    b.disabled = true;
    const o = qz.options[+b.dataset.i];
    if (o.id === t.id) b.classList.add('right');
  });
  $('#quiz-result').innerHTML = '<span class="' + (good ? 'ok' : 'bad') + '">' + esc(msg) + '</span> ' +
    'It is <b>' + esc(t.n) + '</b> (' + esc(TYPE[t.ty].one) + ', ' + esc(t.co) + (t.fd ? ', founded ' + t.fd : '') + '). ' +
    '<button type="button" class="btn primary" id="quiz-next">Next <kbd>↵</kbd></button>';
  $('#quiz-score').textContent = qz.score; $('#quiz-max').textContent = qz.max; $('#quiz-n').textContent = qz.n;
  $('#quiz-streak').textContent = qz.streak; $('#quiz-best').textContent = qz.best;
  $('#quiz-next').addEventListener('click', quizNew);
  $('#quiz-next').focus();
}
function quizAnswer(i, btn) {
  if (qz.done) return;
  const o = qz.options[i];
  if (o.id === qz.team.id) {
    const pts = Math.max(1, 3 - (qz.shown - 1));
    quizFinish(pts, pts === 3 ? 'Correct — full marks.' : 'Correct — +' + pts + '.', true);
  } else {
    btn.classList.add('wrong'); btn.disabled = true;
    if (qz.shown >= qz.clues.length) {
      quizFinish(0, 'No.', false);
    } else {
      qz.shown++;
      $('#quiz-clues').innerHTML = qz.clues.slice(0, qz.shown).map(c => '<li>' + esc(c) + '</li>').join('');
      $('#quiz-result').innerHTML = '<span class="bad">No</span>';
    }
  }
}
function setupQuiz() {
  $('#quiz-skip').addEventListener('click', () => { if (!qz.done) quizFinish(0, 'Skipped.', false); });
  $('#quiz-reset').addEventListener('click', () => {
    qz.score = 0; qz.max = 0; qz.n = 0; qz.streak = 0; qz.best = 0; qz.tried.clear();
    quizNew();
  });
  quizNew();
}

/* ------------------------------------------------------------------ search box */
function setupSearch() {
  const input = $('#q'), sug = $('#sug'), box = $('#searchbox');
  let active = -1;
  const items = () => $$('button', sug);
  const draw = () => {
    const q = key(input.value);
    box.classList.toggle('has', !!input.value);
    let list, head = '';
    if (q) {
      list = TEAMS.filter(t => searchKeyOf(t).includes(q)).sort(byRelevance(q)).slice(0, 8);
      head = list.length ? '<div class="sug-head">' + nf(TEAMS.filter(t => searchKeyOf(t).includes(q)).length) + ' teams match</div>' : '';
    } else {
      list = TEAMS.slice().sort((a, b) => b.tt - a.tt).slice(0, 8);
      head = '<div class="sug-head">Most trophies</div>';
    }
    active = -1;
    sug.innerHTML = head + list.map(t =>
      '<button type="button" role="option" data-id="' + t.id + '">' + avatar(t) +
      '<span><b>' + esc(t.n) + '</b><br><small>' + esc(teamSubPlain(t)) + '</small></span></button>').join('');
    sug.hidden = !list.length;
  };
  const choose = id => { sug.hidden = true; openTeam(id); };
  input.addEventListener('focus', () => { draw(); });
  input.addEventListener('input', () => { state.q = input.value; invalidate(); renderLeaders(); writeHash(); draw(); });
  input.addEventListener('keydown', e => {
    const its = items();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!its.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length;
      its.forEach((b, i) => b.classList.toggle('active', i === active));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0 && its[active]) choose(+its[active].dataset.id);
      else if (its.length === 1) choose(+its[0].dataset.id);
    } else if (e.key === 'Escape') sug.hidden = true;
  });
  input.addEventListener('blur', () => setTimeout(() => { sug.hidden = true; }, 150));
  sug.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); choose(+b.dataset.id); } });
  $('#qclear').addEventListener('click', () => {
    input.value = ''; state.q = ''; box.classList.remove('has');
    invalidate(); renderLeaders(); writeHash(); input.focus();
  });
}

/* ------------------------------------------------------------------ tabs, filters, modal events */
function setTab(tab) {
  state.tab = tab;
  $$('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  ['teams', 'compare', 'quiz', 'about'].forEach(v => { $('#view-' + v).hidden = v !== tab; });
  if (tab === 'compare') renderCompare();
  writeHash();
}
function resetFilters() {
  state.ty = 'all'; state.country = 'all'; state.cont = 'all'; state.q = ''; state.sort = 'tt';
  $('#q').value = ''; $('#searchbox').classList.remove('has');
  $('#sort').value = 'tt'; $('#country').value = 'all'; $('#cont').value = 'all';
  $$('#type button').forEach(b => b.classList.toggle('on', b.dataset.ty === 'all'));
  invalidate(); renderLeaders(); writeHash();
}

function setup() {
  // facts + footer + coverage + sources
  $('#facts').innerHTML =
    '<span class="fact"><b>' + nf(META.total) + '</b> teams</span>' +
    '<span class="fact"><b>' + nf(META.clubs) + '</b> clubs</span>' +
    '<span class="fact"><b>' + nf(META.men) + '</b> men’s national teams</span>' +
    '<span class="fact"><b>' + nf(META.women) + '</b> women’s national teams</span>' +
    '<span class="fact"><b>' + nf(META.countries) + '</b> countries</span>' +
    '<span class="fact"><b>' + nf(META.trophyTotal) + '</b> major trophies counted</span>';
  $('#foot-meta').textContent = META.built + ' · ' + nf(META.total) + ' teams';

  const cov = [
    '<b>' + nf(META.total) + ' teams</b> — ' + nf(META.clubs) + ' clubs, ' + nf(META.men) + " men's national teams and " + nf(META.women) + " women's national teams, from " + nf(META.countries) + ' countries.',
    '<b>Founded</b> — a founding (or first-played) year for ' + nf(META.withFounded) + ' of ' + nf(META.total) + ' teams.',
    '<b>Honours lists</b> — parsed for ' + nf(META.withTrophies) + ' teams (' + nf(META.trophyTotal) + ' major titles in all). Teams not listed won no major honour, or their article does not give the list in a readable form.',
    '<b>Rivalries</b> — a rivals section was found for ' + nf(META.withRivals) + ' teams.',
    '<b>Biggest wins and losses</b> — recorded for ' + nf(META.withBigWin) + ' teams (wins) and ' + nf(META.withBigLoss) + ' (losses).',
    '<b>Record players</b> — most appearances for ' + nf(META.withApps) + ' teams, most goals for ' + nf(META.withGoals) + '. National teams nearly all have both, from their infoboxes; for clubs the records are only as complete as the club\u2019s records section.',
    '<b>Current squads</b> — listed for ' + nf(META.withSquad) + ' teams; <b>recent managers lists</b> for ' + nf(META.withMgrList) + '.',
    '<b>Stadium capacity</b> — for ' + nf(META.withCap) + ' teams, nearly all of them clubs.',
    '<b>Squad values</b> — a Transfermarkt total for ' + nf(META.withValue) + ' teams' + (META.svDate ? ' (snapshot of ' + META.svDate + ')' : '') + '. Transfermarkt lists no total for many smaller teams and for most women\u2019s national teams.',
    '<b>FIFA rankings</b> — for ' + nf(META.withRank) + ' national teams (men\u2019s list of ' + (META.rankMenDate || '–') + ', women\u2019s list of ' + (META.rankWomenDate || '–') + '). Highest-ever FIFA rankings are shown for ' + nf(META.withRankHigh || 0) + ' national teams, and best World Cup results for ' + nf(META.withWcBest || 0) + '.'
  ];
  $('#coverage').innerHTML = cov.map(c => '<li>' + c + '</li>').join('');
  $('#srcs').innerHTML =
    '<div class="card"><h3>Wikipedia</h3><p>Team articles, honours lists, records sections and infoboxes — <b>' + nf(META.total) + ' articles</b>, reused under CC BY-SA 4.0. Every team card links to its article.</p></div>' +
    '<div class="card"><h3>Transfermarkt</h3><p>Squad market values from the teams\u2019 squad pages, with a link from each card that has one.</p></div>' +
    '<div class="card"><h3>FIFA rankings</h3><p>The men\u2019s and women\u2019s World Ranking data modules published on Wikipedia (FIFA\u2019s own ranking).</p></div>';

  // sort + country + continent selects
  $('#sort').innerHTML = STATS.map(s => '<option value="' + s.k + '">' + esc(s.label) + '</option>').join('');
  $('#country').innerHTML = '<option value="all">All countries</option>' + COUNTRIES.map(c => '<option value="' + c + '">' + esc(COUNTRY_NAME[c]) + ' (' + COUNTRY_COUNT[c] + ')</option>').join('');
  $('#cont').innerHTML = '<option value="all">All continents</option>' + CONTINENTS.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; invalidate(); renderLeaders(); writeHash(); });
  $('#country').addEventListener('change', e => { state.country = e.target.value; invalidate(); renderLeaders(); writeHash(); });
  $('#cont').addEventListener('change', e => { state.cont = e.target.value; invalidate(); renderLeaders(); writeHash(); });
  $('#reset').addEventListener('click', resetFilters);
  $('#empty-reset').addEventListener('click', resetFilters);

  // type segmented control
  const typeBtns = [['all', 'All teams'], ['club', 'Clubs'], ['men', "Men's NT"], ['women', "Women's NT"]];
  $('#type').innerHTML = typeBtns.map(([k, label]) =>
    '<button type="button" data-ty="' + k + '"' + (k === 'all' ? ' class="on"' : '') + '>' +
    (k !== 'all' ? '<span class="dot" style="--c:' + TYPE[k].color + '"></span>' : '') + label + '</button>').join('');
  $$('#type button').forEach(b => b.addEventListener('click', () => {
    state.ty = b.dataset.ty;
    $$('#type button').forEach(x => x.classList.toggle('on', x === b));
    invalidate(); renderLeaders(); writeHash();
  }));

  // tabs
  $$('.tabs a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); setTab(a.dataset.tab); }));
  $$('.brand').forEach(a => a.addEventListener('click', e => { e.preventDefault(); setTab('teams'); }));

  // ranking row + podium clicks (event delegation)
  document.addEventListener('click', e => {
    const pod = e.target.closest('.pod[data-id], .bar-row[data-id]');
    if (pod) { openTeam(+pod.dataset.id); return; }
    const nm = e.target.closest('.linkish.name[data-id]');
    if (nm) { openTeam(+nm.dataset.id, false); return; }
    const op = e.target.closest('[data-open]');
    if (op) { openTeam(+op.dataset.open); return; }
    const tr = e.target.closest('.trophy[data-trow]');
    if (tr) {
      const years = $('#ty-' + tr.dataset.trow);
      const open = tr.getAttribute('aria-expanded') === 'true';
      tr.setAttribute('aria-expanded', String(!open));
      if (years) years.hidden = open;
      const chev = tr.querySelector('.chev');
      if (chev) chev.textContent = open ? '▸' : '▾';
    }
  });

  // modal buttons
  $('#m-close').addEventListener('click', closeTeam);
  $('#m-prev').addEventListener('click', () => stepTeam(-1));
  $('#m-next').addEventListener('click', () => stepTeam(1));
  $('#m-compare').addEventListener('click', () => {
    if (state.team != null) {
      state.cmp = [state.team, state.cmp[0] === state.team ? state.cmp[1] : null];
      closeTeam();
      setTab('compare');
      const other = $('#pickB');
      if (!state.cmp[1]) { other.focus(); other.select(); }
    }
  });
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeTeam(); });
  $('#modal').addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      const f = $$('button, a[href], [tabindex]:not([tabindex="-1"])', $('#sheet')).filter(x => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  $('#random').addEventListener('click', () => {
    // Truly random over every team, ignoring the current filter/sort (picking from the
    // filtered list made it only ever return e.g. national teams when so filtered).
    let t = TEAMS[Math.floor(Math.random() * TEAMS.length)];
    for (let guard = 0; t && t.id === state.team && guard < 8; guard++) t = TEAMS[Math.floor(Math.random() * TEAMS.length)];
    if (t) openTeam(t.id);
  });

  setupSearch();
  setupCompare();
  setupQuiz();

  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'select' || tag === 'textarea';
    if (e.key === 'Escape' && !$('#modal').hidden) { closeTeam(); return; }
    if (!$('#modal').hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { stepTeam(e.key === 'ArrowLeft' ? -1 : 1); return; }
    if (typing) return;
    if (e.key === '/' && state.tab === 'teams') { e.preventDefault(); $('#q').focus(); }
    else if (e.key === 'r' || e.key === 'R') { $('#random').click(); }
    else if (state.tab === 'quiz' && ['1', '2', '3', '4'].includes(e.key)) {
      const b = $('#quiz-answers .answer[data-i="' + (+e.key - 1) + '"]');
      if (b && !b.disabled) quizAnswer(+e.key - 1, b);
    } else if (state.tab === 'quiz' && e.key === 'Enter' && qz.done) quizNew();
  });

  window.addEventListener('hashchange', () => {
    const keep = state.team;
    readHash();
    syncFromState();
    if (state.team != null && state.team !== keep) openTeam(state.team, false);
    else if (state.team == null && keep != null && !$('#modal').hidden) { $('#modal').hidden = true; document.body.style.overflow = ''; }
  });
}

function syncFromState() {
  setTab(state.tab);
  $('#q').value = state.q || '';
  $('#searchbox').classList.toggle('has', !!state.q);
  $('#sort').value = state.sort;
  $('#country').value = state.country;
  if ($('#cont')) $('#cont').value = state.cont;
  $$('#type button').forEach(b => b.classList.toggle('on', b.dataset.ty === state.ty));
  invalidate();
  renderLeaders();
  renderCompare();
}

/* ------------------------------------------------------------------ init */
readHash();
if (state.cmp[0] == null && state.cmp[1] == null) {
  const dflA = TEAMS.find(t => t.n === 'Real Madrid'), dflB = TEAMS.find(t => t.n === 'Barcelona');
  if (dflA && dflB) state.cmp = [dflA.id, dflB.id];
}
setup();
syncFromState();
if (state.team != null) openTeam(state.team, false);

})();
