#!/usr/bin/env node
/*
 * Turns the downloaded articles into src/data/teams.js.
 *   node tools/build-teams.js <source directory>
 *
 * What comes from where
 *   Wikipedia (CC BY-SA 4.0): founded year, stadium and capacity, manager, league or
 *     confederation, the honours list, the record appearances and goals, the biggest
 *     wins and losses, the rivalries section, the current squad and the managers table.
 *   FIFA ranking data modules on Wikipedia: the men's and women's ranking and points.
 *   Transfermarkt (optional tm.json next to wiki.json): the squad market value.
 *   tools/overrides.js: hand-checked record holders, greatest players, rivalries and
 *     biggest wins for the best-known teams, where the articles state them only in prose.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const COUNTRIES = require('./countries.js');
const NAMES = COUNTRIES.NAMES || {};
const OVERRIDES = require('./overrides.js');
let NTPLAYERS = {}; try { NTPLAYERS = require('./nt-players.js'); } catch (e) { NTPLAYERS = {}; }
let CLUBREC = {}; try { CLUBREC = require('./club-records.js'); } catch (e) { CLUBREC = {}; }
let RIVALPAIRS = null; try { RIVALPAIRS = require('./rival-pairs.js'); } catch (e) { RIVALPAIRS = null; }

const NOW = new Date().toISOString().slice(0, 10);
const CODE2NAME = {};
Object.keys(COUNTRIES).forEach(name => { const c = COUNTRIES[name]; if (!CODE2NAME[c] || NAMES[c]) CODE2NAME[c] = NAMES[c] || name; });
Object.keys(NAMES).forEach(c => { CODE2NAME[c] = NAMES[c]; });

const CONTINENT_OF_COUNTRY = {};
[['Europe', ['England','Scotland','Spain','Italy','Germany','France','Monaco','Netherlands','Belgium','Portugal','Turkey','Greece','Austria','Switzerland','Denmark','Sweden','Norway','Finland','Poland','Czech Republic','Ukraine','Romania','Hungary','Serbia','Croatia','Bulgaria','Russia','Georgia','Slovenia','Slovakia','Israel','Cyprus','Wales','Northern Ireland','ireland','Republic of Ireland']],
 ['North America', ['United States','Canada','Mexico','Costa Rica','Honduras','Guatemala','Panama','Jamaica','Haiti','Trinidad and Tobago','El Salvador','Cuba']],
 ['South America', ['Brazil','Argentina','Uruguay','Paraguay','Chile','Colombia','Ecuador','Peru','Bolivia','Venezuela']],
 ['Asia', ['Japan','South Korea','China','India','Saudi Arabia','Qatar','United Arab Emirates','Iran','Iraq','Uzbekistan','Thailand','Malaysia','Indonesia','Vietnam','Kazakhstan','Kyrgyzstan','Tajikistan','Turkmenistan']],
 ['Africa', ['Egypt','Morocco','Tunisia','Algeria','Nigeria','Ghana','South Africa','Kenya','Tanzania','DR Congo','Ivory Coast','Angola','Zambia','Sudan','Senegal','Cameroon','Mali','Guinea','Burkina Faso','Ethiopia','Uganda','Zimbabwe','Mozambique']],
 ['Oceania', ['Australia','New Zealand','Fiji','Papua New Guinea','Solomon Islands','Vanuatu','New Caledonia']]]
 .forEach(([cont, list]) => list.forEach(c => { CONTINENT_OF_COUNTRY[c.toLowerCase()] = cont; }));
const CONTINENT_OF_CONFED = { AFC: 'Asia', CAF: 'Africa', CONCACAF: 'North America', CONMEBOL: 'South America', OFC: 'Oceania', UEFA: 'Europe' };

/* ---------------- wikitext helpers (adapted from Football Stars) ---------------- */
function splitTopPipes(str) {
  const parts = []; let cur = '', td = 0, ld = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str[i], d = str[i + 1];
    if (c === '{' && d === '{') { td++; cur += c + d; i++; }
    else if (c === '}' && d === '}') { td--; cur += c + d; i++; }
    else if (c === '[' && d === '[') { ld++; cur += c + d; i++; }
    else if (c === ']' && d === ']') { ld--; cur += c + d; i++; }
    else if (c === '|' && td === 0 && ld === 0) { parts.push(cur); cur = ''; }
    else cur += c;
  }
  parts.push(cur);
  return parts;
}
// unwrap templates that wrap visible text (nowrap, ubl, lang, sort...), keeping the text instead of deleting the template
function unwrapWrappers(s) {
  const re = /\{\{\s*(nowrap|ubl|hlist|plainlist|unbulleted list|flatlist|bulleted list|lang|sortname|sort)\b[^}]*?\|/i;
  const m = re.exec(s);
  if (!m) return s;
  const tpl = templateAt(s, m.index);
  const inner = tpl.slice(m[0].length, tpl.endsWith('}}') ? tpl.length - 2 : tpl.length);
  const parts = splitTopPipes(inner);
  const name = m[1].toLowerCase();
  let rep;
  if (name === 'lang') rep = parts[1] !== undefined ? parts[1] : parts[0];
  else if (name === 'sort') rep = parts.length > 1 ? parts[1] : parts[0];
  else if (name === 'sortname') rep = parts[2] || ((parts[0] || '') + ' ' + (parts[1] || ''));
  else if (name === 'nowrap') rep = parts.filter(x => !/^\s*\w+=/.test(x)).join(' ');
  else rep = parts.join(', ');
  return s.slice(0, m.index) + unwrapWrappers(rep) + unwrapWrappers(s.slice(m.index + tpl.length));
}
function protectTpl(s) {
  let out = '', i = 0;
  while (i < s.length) {
    const j = s.indexOf('{{', i);
    if (j < 0) { out += s.slice(i); break; }
    out += s.slice(i, j);
    const tpl = templateAt(s, j);
    out += tpl.replace(/\|/g, '\u0001');
    i = j + tpl.length;
  }
  return out;
}
function clean(s) {
  s = unwrapWrappers(String(s));
  return String(s)
    .replace(/<ref[^>]*\/>/gi, '')
    .replace(/<ref[\s\S]*?<\/ref>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<onlyinclude>|<\/onlyinclude>/gi, ' ')
    .replace(/\{\{interlanguage link\|([^|{}]*)\|([^{}]*)\}\}/gi, (m, article, rest) => { const lt = /(?:^|\|)lt=([^|]*)/.exec(rest); return lt ? lt[1] : article; })
    .replace(/\{\{ill\b\|([^{}|]*)\|([^{}|]*)(?:\|([^{}]*))?\}\}/gi, (m, a, second, third) => { if (/^wikidata$/i.test(second)) return a; if (/^lt=/i.test(second)) return second.slice(3).split('|')[0]; if (third !== undefined && /^[a-z]{2,3}(-[a-z]+)?$/i.test(second)) return third.split('|')[0]; return third !== undefined ? second : (/^[a-z]{2,3}(-[a-z]+)?$/i.test(second) ? a : second); })
    .replace(/\{\{(?:efn|sfn|cite|citation|efn-ua|efn-lr|NFT|MedalSport|MedalCountry|MedalCompetition|Medal|refn|ref label|Cref2?|note|r|gold1|silver2|bronze3|gold|silver|bronze)\b[^{}]*\}\}/gi, '')
    .replace(/\{\{sortname\s*\|([^{}|]+)\|([^{}|]+)(?:\|([^{}|]+))?\}\}/gi, (m, a, b, c) => (c || (a + ' ' + b)).trim())
    .replace(/\{\{sort\s*\|[^}|]+\|([^{}]+)\}\}/gi, '$1')
    .replace(/\{\{sort\s*\|([^{}|]+)\}\}/gi, '$1')
    .replace(/\{\{\s*(ubl|hlist|plainlist|unbulleted list|flatlist|bulleted list|nowrap|small)\s*\|/gi, '{{$1|')
    .replace(/\{\{lang\|[^{}|]+\|([^{}|]+)(?:\|[^{}]*)?\}\}/gi, '$1')
    .replace(/\{\{(?:nowrap|small|nts|resize|columns|bigger)\b\|([^{}]*)(\|([^{}]*)?)?\}\}/gi, (m, a, _x, b) => b && !/^\w+=/.test(b) ? a + ' ' + b : a)
    .replace(/\{\{(?:hlist|plainlist|ubl|unbulleted list|flatlist|bulleted list)\b\|([^{}]*)\}\}/gi, function (m, inner) { return inner.replace(/\s*\|\s*/g, ', '); })
    .replace(/\[\[(?:File|Image):[^\]]*\]\]/gi, '')
    .replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, '$2')
    .replace(/\[\[([^\]]*)\]\]/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/'{2,}/g, '')
    .replace(/&(ndash|mdash|minus);/g, '-')
    .replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&(nbsp|emsp|ensp|thinsp);/g, ' ')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/[–—−]/g, '-')
    .trim();
}
// strip any remaining simple templates, repeatedly (nested ones collapse from the inside out)
function stripTemplates(s) {
  let out = String(s), prev;
  do { prev = out; out = out.replace(/\{\{[^{}]*\}\}/g, ' '); } while (out !== prev);
  return out;
}
const cleanFull = s => stripTemplates(clean(s)).replace(/\s*\}\}\s*$/, '').replace(/\s+/g, ' ').replace(/\s+,/g, ',').replace(/\(\s+/g, '(').trim();
// {{fb|BRA|1889}} and {{fb-rt|GER}} -> the country name, so scores read "Brazil 10-1 Bolivia"
function fbNames(s) {
  return String(s).replace(/\{\{(?:fb|fbw|fb2|fba|fbg|fbwc|fb-rt|fbw-rt)\|([A-Z]{3})\b[^{}]*\}\}/gi, (m, code) => ' ' + (CODE2NAME[code.toUpperCase()] || code.toUpperCase()) + ' ')
    .replace(/\{\{(?:fb|fbw|fb2|fba|fbg|fbwc|fb-rt|fbw-rt)\|([^}|]+)(?:\|name=([^}|]+))?[^{}]*\}\}/gi, (m, a, name) => ' ' + (name || a).trim() + ' ');
}
const num = s => {
  const raw = String(s).replace(/\{\{(?:sort|nts|formatnum|number)\s*\|([^{}]*)\}\}/gi, ' $1 ').replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, ' $1 ').replace(/\[\[([^\]]*)\]\]/g, ' $1 ').replace(/\{\{[^{}]*\}\}/g, ' ');
  const m = /^\s*(\d[\d,]*\+?)\s*$/.exec(raw);
  return m ? parseInt(m[1].replace(/[,+]/g, ''), 10) : null;
};
const firstNum = s => { const m = /(\d[\d,]*)/.exec(cleanFull(s)); return m ? parseInt(m[1].replace(/,/g, ''), 10) : null; };
const yearIn = s => { const m = /\b(1[6789]\d\d|20[0-2]\d)\b/.exec(cleanFull(s)); return m ? +m[1] : null; };
function cells(row) {
  const s = protectTpl(row.replace(/\[\[[^\]]*\]\]/g, m => m.replace(/\|/g, '\u0001')));
  const out = [];
  s.split('\n').forEach(line => {
    const t = line.trim();
    if (!t || t[0] !== '|' && t[0] !== '!') return;
    t.slice(1).split(/\|\||!!/).forEach(part => {
      let c = part;
      const m = /^([^|]*)\|(.*)$/.exec(c);
      if (m && (m[1].trim() === '' || /=/.test(m[1]))) c = m[2];
      out.push(cleanFull(c.replace(/\u0001/g, '|')));
    });
  });
  return out;
}
const tables = text => { const out = []; const re = /\{\|[\s\S]*?\|\}/g; let m; while ((m = re.exec(text))) out.push(m[0]); return out; };
// the rows of a wikitable: {cells, head} for every row after the caption
function tableRows(t) {
  const parts = t.split(/\n\|-/);
  const out = [];
  if (/\n!/.test(parts[0]) || /^\s*!/.test(parts[0].replace(/^[\s\S]*?\n/, ''))) {
    const hc = cells(parts[0]).filter(c => c && !/^\+/.test(c));
    if (hc.length) out.push({ cells: hc, head: true });
  }
  parts.slice(1).forEach(row => {
    const cs = cells(row);
    if (cs.length) out.push({ cells: cs, head: /^\s*!/.test(row) });
  });
  return out;
}
function section(text, titleRe) {
  const m = new RegExp('^==+\\s*' + titleRe + '\\s*==+\\s*$', 'mi').exec(text);
  if (!m) return null;
  const rest = text.slice(m.index + m[0].length);
  const next = /^==[^=]/m.exec(rest);
  return next ? rest.slice(0, next.index) : rest;
}
function templateAt(text, start) {
  let depth = 0;
  for (let i = start; i < text.length - 1; i++) {
    if (text[i] === '{' && text[i + 1] === '{') { depth++; i++; }
    else if (text[i] === '}' && text[i + 1] === '}') { depth--; i++; if (!depth) return text.slice(start, i + 1); }
  }
  return text.slice(start);
}
function parseTemplate(tpl) {
  tpl = tpl.replace(/<!--[\s\S]*?-->/g, '');
  let out = '', t = 0, l = 0;
  for (let i = 0; i < tpl.length; i++) {
    const c = tpl[i], d = tpl[i + 1];
    if (c === '{' && d === '{') { t++; out += c + d; i++; }
    else if (c === '}' && d === '}') { t = Math.max(0, t - 1); out += c + d; i++; }
    else if (c === '[' && d === '[') { l++; out += c + d; i++; }
    else if (c === ']' && d === ']') { l = Math.max(0, l - 1); out += c + d; i++; }
    else out += c === '|' && (t > 1 || l > 0) ? '\u0001' : c;
  }
  const fields = {};
  out.split('|').forEach(part => {
    const m = /^\s*([\w\s-]+?)\s*=\s*([\s\S]*)$/.exec(part);
    if (!m) return;
    fields[m[1].trim().toLowerCase().replace(/\s+/g, '_')] = m[2].replace(/\u0001/g, '|').trim();
  });
  return fields;
}
function infobox(text) {
  let best = null;
  const re = /\{\{\s*Infobox/gi; let m;
  while ((m = re.exec(text))) {
    const f = parseTemplate(templateAt(text, m.index));
    const has = k => k in f;
    if (has('founded') && (has('stadium') || has('league') || has('manager'))) return { f, kind: 'club' };
    if (has('fifa_trigramme') || has('most_caps') || (has('confederation') && (has('coach') || has('most_caps')))) return { f, kind: 'national' };
    if (!best && has('name')) best = { f, kind: '?' };
  }
  return best || { f: {}, kind: '?' };
}
const fld = (f, ...names) => { for (const n of names) if (f[n] != null && String(f[n]).trim() !== '') return f[n]; return null; };
const tidyName = s => { let t = cleanFull(s).replace(/"/g, '').replace(/\s*\}\}\s*$/, '').replace(/\s+/g, ' ').trim(); while (/\s*\([^)]*\)\s*$/.test(t)) t = t.replace(/\s*\([^)]*\)\s*$/, '').trim(); return t; };
const normKey = s => String(s).toLowerCase().replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/ð/g, 'd').replace(/þ/g, 'th').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ŋ/g, 'n').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

// Person-name matching for merging player lists from different sources (Wikipedia tables vs
// Football-Stars): "Sir Bobby Charlton" vs "Bobby Charlton", "Andi Herzog" vs "Andreas Herzog",
// "Georgios Karagounis" vs "Giorgos Karagounis" are the same person. samePerson is name-only
// (honorifics and "(footballer)" dropped, one name a subset of the other); samePersonTop also
// treats same-surname + same first initial + same stat total as the same person (the totals
// only collide that way for the two spellings of one player in a merged top-10 list).
const personTokens = s => normKey(s).replace(/^(sir|dame|lord|lady|dr)\s+/, '').split(' ').filter(w => w && w !== 'footballer' && w !== 'soccer' && w !== 'player');
const levDist = (a, b) => {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
};
const samePerson = (a, b) => {
  const A = personTokens(a), B = personTokens(b);
  if (!A.length || !B.length) return false;
  const ca = A.filter(w => w.length > 1), cb = B.filter(w => w.length > 1);
  if (ca.join(' ') === cb.join(' ')) return true;
  const surnA = A[A.length - 1], surnB = B[B.length - 1];
  const surnameClose = surnA === surnB
    || (Math.min(surnA.length, surnB.length) >= 5 && levDist(surnA, surnB) <= 1 && levDist(A[0], B[0]) <= 1)
    || (Math.min(surnA.length, surnB.length) >= 8 && levDist(surnA, surnB) <= 2 && A[0] === B[0]);
  if (!surnameClose) return false;
  const sub = (small, big) => { const c = new Map(); big.forEach(w => c.set(w, (c.get(w) || 0) + 1)); for (const w of small) { const n = c.get(w) || 0; if (!n) return false; c.set(w, n - 1); } return true; };
  if ((sub(ca, cb) || sub(cb, ca)) && (ca[0] === cb[0] || ca.slice(-cb.length).join(' ') === cb.join(' ') || cb.slice(-ca.length).join(' ') === ca.join(' '))) return true;
  // Spelling variants of the same full name (Mohammad/Mohamed Al-Deayea, Meschak/Meschack Elia,
  // Odil Akhmedov/Ahmedov, Aleksandr/Alexander Geynrikh): identical except exactly one
  // token is a spelling variant of the other (small edit distance, or equal once
  // transliteration skeletons are compared: x~ks, ph~f, doubled letters collapsed).
  // Everything else must match, which keeps distinct players apart (Pak Nam-chol/
  // Pak Song-chol, Chen Hao-wei/Chen Yi-wei, Elvin Mammadov/Emin Mahmudov).
  if (A.length === B.length) {
    const di = [];
    for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) di.push(i);
    if (di.length === 1) {
      const skel = w => w.replace(/ph/g, 'f').replace(/x/g, 'ks').replace(/ck/g, 'k').replace(/(.)\1+/g, '$1');
      const x = A[di[0]], y = B[di[0]];
      if ((Math.min(x.length, y.length) >= 5 && levDist(x, y) <= 2) || levDist(skel(x), skel(y)) <= 1) return true;
    }
  }
  return false;
};
const samePersonTop = (a, va, b, vb) => {
  if (samePerson(a, b)) return true;
  if (va !== vb) return false;
  const A = personTokens(a), B = personTokens(b);
  if (!A.length || !B.length) return false;
  const surnA = A[A.length - 1], surnB = B[B.length - 1];
  if (surnA === surnB) {
    if (A[0][0] === B[0][0]) return true;
    // Diminutives with the same tally (Fanis/Theofanis Gekas): first name is a
    // shared prefix/suffix of the other.
    const fa = A[0], fb = B[0];
    const share = (x, y, suf) => { const n = Math.min(x.length, y.length); for (let k = Math.min(n, suf ? 6 : 4); k >= (suf ? 4 : 3); k--) if ((suf ? x.slice(-k) : x.slice(0, k)) === (suf ? y.slice(-k) : y.slice(0, k))) return true; return false; };
    return share(fa, fb, false) || share(fa, fb, true);
  }
  // Transliterated surnames with the same tally (Kasymov/Qosimov; Oleg Gusev/Oleh Husiev).
  if (Math.min(surnA.length, surnB.length) >= 6 && levDist(surnA, surnB) <= 3
    && A[0][0] === B[0][0] && levDist(A[0], B[0]) <= 3) return true;
  return Math.min(surnA.length, surnB.length) >= 5 && levDist(surnA, surnB) <= 2
    && levDist(A[0], B[0]) <= 1;
};
const dedupeTop = list => {
  const out = [];
  for (const x of [...(list || [])].sort((p2, q2) => q2.v - p2.v)) {
    if (!out.some(y => samePersonTop(y.n, y.v, x.n, x.v))) out.push(x);
  }
  return out.sort((p2, q2) => q2.v - p2.v);
};

// Prose fragments sometimes parse as a record-holder name ("is Arsenal's record goalscorer,"): reject them.
const badRecName = n => !n || n.length > 40 || n.split(/\s+/).length > 5 || /^[a-z]/.test(n) || !/^\p{Lu}/u.test(n) || n.includes('*') || n.includes(',') || n.includes('{{') || /record goalscorer|leading goalscorer|top goalscorer|top scorer|Including all competitions|all-time leading/i.test(n);
function parsePlayerNums(raw) {           // "[[Cafu]] (142)" cleaned -> {n:'Cafu', v:142}
  if (!raw) return null;
  const t = cleanFull(fbNames(raw));
  const m = /^(.+?)\s*\(([\d,]+)\)\s*$/.exec(t) || /^(.+?)\s*[-–]\s*([\d,]+)\s*$/.exec(t);
  if (m) { const nm2 = tidyName(m[1]); return badRecName(nm2) ? null : { n: nm2, v: parseInt(m[2].replace(/,/g, ''), 10) }; }
  const v = firstNum(t);
  const nm = tidyName(t);
  return (t && !badRecName(nm)) ? { n: nm, v } : null;
}

function parseMatchField(raw, teamWords, isWin) {
  if (!raw) return null;
  const t = cleanFull(fbNames(raw));
  const m = /(?<!\d)(\d{1,2})\s*[-–—]\s*(\d{1,2})(?!\d)/.exec(t);
  if (!m) return null;
  const a = +m[1], b = +m[2];
  if (a > 40 || b > 40) return null;
  const before = t.slice(0, m.index).trim().split(/\s+/).filter(Boolean);
  const leftName = before.slice(-3).join(' ');
  const after = t.slice(m.index + m[0].length);
  const rightName = (after.replace(/^\s*(?:versus|against|vs\.?|v)\s+/i, '').split('(')[0].split(',')[0].split(';')[0].trim().split(/\s+/).filter(Boolean).slice(0, 4)).join(' ');
  const ourLeft = teamWords.some(w => leftName.toLowerCase().includes(w));
  const gf = ourLeft ? a : b, ga = ourLeft ? b : a;
  const opp = ourLeft ? rightName : leftName.replace(new RegExp('^.*\\b(' + teamWords.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b\\s*', 'i'), '').trim() || leftName;
  const seg = t.slice(m.index, m.index + 200);
  const year = yearIn(seg.slice(seg.search(/\(/) >= 0 ? seg.search(/\(/) : 0)) || yearIn(seg);
  if (isWin && gf < ga) return null;
  if (!isWin && gf > ga) return null;
  const o = tidyName(opp).replace(/^(v|vs\.?|against)\s+/i, '').replace(/^(.+?)\.\s+(?:The|A|An|In|On|It|They|This|That|Their|His|Her|After|Before|During|Following|However|With|For)\b\b.*$/, '$1').replace(/\.+$/, '').trim();
  return { gf, ga, opp: o, year, text: gf + '-' + ga + ' v ' + o + (year ? ' (' + year + ')' : '') };
}

function seasonTokens(s) {
  return cleanFull(s).split(',').map(x => x.trim()).filter(x => /^\d{4}(-\d{2,4})?$/.test(x));
}

/* ---------------- trophy classification ---------------- */
const isLeagueCupComp = c => /league cup|copa de la liga|efl cup|coppa.*league|ligapokal/i.test(c);
function isLeagueComp(c) {
  if (isLeagueCupComp(c)) return false;
  if (/super\s*cup|supercup/i.test(c)) return false;   // super cups are not league titles (e.g. Football League Super Cup)
  if (/^(?:the\s+)?(second|third)\s+(?:division|tier)/i.test(c)) return false;
  return /\bleague\b|first division|la liga|primera|bundesliga|serie a|eredivisie|primeira|premiership|superliga|super league|allsvenskan|eliteserien|veikkausliiga|ekstraklasa|liga mx|brasileir|major league soccer|\bmls\b|a-league|j1 league|k league|super lig|ligue 1|pro league/i.test(c);
}
function clubTrophyKind(c) {
  if (/youth|reserve|under-\d|\bu-?\d{1,2}\b|juvenil|infantil|b team|primeira divisão regional|second[- ](?:division|tier)|third[- ](?:division|tier)|fourth[- ](?:division|tier)|segunda|serie b|ligue 2|championship play|efl trophy|^\d\.\s*(?:bundesliga|division|liga|tier)/i.test(c)) return 'skip';
  if (/lancashire league|southern (?:football )?league|western league division|northern league$|japanese regional football champions league/i.test(c)) return 'skip';   // minor leagues don't count as major honours
  if (/world cup|intercontinental/i.test(c) && /club|intercontinental/i.test(c)) return 'world';
  if (/champions league|european cup|copa libertadores|europa league|uefa cup|cup winners|copa sudamericana|recopa|caf champions|caf cup|caf confederation|afc champions|asian club|afc cup|concacaf champions|concacaf league|ofc champions|uefa conference|fairs cup|uefa super cup|caf super cup|latin cup|ibero-?american cup/i.test(c)) return 'continental';
  if (isLeagueComp(c)) return 'league';
  return 'domestic';
}
function natTrophyKind(c) {
  if (/women'?s world cup|fifa world cup|world cup/i.test(c) && !/rugby|cricket/i.test(c)) return 'world';
  if (/confederations cup/i.test(c)) return 'world';
  if (/british home championship|home championship/i.test(c)) return 'other';
  if (/copa am[eé]rica|european championship|uefa euro|\beuro\b|africa cup of nations|african cup of nations|asian cup|gold cup|ofc nations|oceanian|nations cup|championship/i.test(c)) return 'continental';
  return 'other';
}

/* ---------------- honours ---------------- */
function clubHonours(text) {
  let sec = section(text, '(?:Honours|Honors|Trophies|Titles)');
  if (!sec) return [];
  { // an "Individual awards" tail (season top-scorer tables etc.) is not team honours
    const cut = sec.search(/^==+\s*(Individual\b.*|Team awards|Other awards|Awards|Top scorers?|Top goalscorers?|Quadruples?|Trebles?|Doubles?|Results|Season[- ]by[- ]season|League positions)\s*==+/mi);
    if (cut > 0) sec = sec.slice(0, cut);
  }
  { // a following "Participations" table (appearances by competition, e.g. "Portuguese Cup: 60") is not honours
    const cut = sec.search(/^==+\s*(Participations?|Appearances)\s*==+/mi);
    if (cut > 0) sec = sec.slice(0, cut);
  }
  const out = new Map();
  const add = (name, count, years) => {
    const n = cleanFull(name).replace(/\s*\{\{[\s\S]*$/, '').replace(/[:.]$/, '').trim();
    if (!n || !count || count < 1 || count > 300) return;
    const k = normKey(n);
    if (/^(type|competition|titles?|season|years?|honours?|trophy|domestic|international|continental|world)$/i.test(n)) return;
    if (/runners[- ]up/i.test(n)) return;
    if (/^(league title\b.*\b(and|,)|domestic treble|treble|double|quadruple)\b/i.test(n)) return;   // aggregate rows ("League Title and Scottish Cup: 14") would double-count the titles above
    if (/\b(team award|team of the year|fair play award|fan award|sports personality)\b/i.test(n)) return;   // awards, not honours
    if (/^doubles?$|^trebles?$|^quadruples?$/i.test(n)) return;
    if (!/[A-Za-zÀ-ÿ]/.test(n) || /^(champions|winners|runners-up|play-off winners)$/i.test(n) || /^[:.\s-]/.test(n)) return;
    const prev = out.get(k);
    if (!prev || (!prev.years && years)) out.set(k, { n, c: count, y: years && years.length === count ? years : (prev && prev.years) || null });
  };
  for (const t of tables(sec)) {
    for (const r of tableRows(t)) {
      const cs = r.cells;
      if (cs.length < 2 || r.head && /titles?/i.test(cs.join(' ')) && cs.some(c => /^titles?$/i.test(c))) continue;
      const wi = cs.findIndex(c => /^(?:Winners|Champions)\s*:/i.test(c));
      if (wi >= 1) {
        let comp = '';
        for (let j = wi - 1; j >= 0; j--) { if (!/^(domestic|international|continental|world|europe|type)$/i.test(cs[j])) { comp = cs[j]; break; } }
        const yrs = seasonTokens(cs[wi].replace(/^[^:]+:\s*/, ''));
        if (comp && yrs.length) { add(comp, yrs.length, yrs); continue; }
      }
      let ti = cs.findIndex(c => num(c) !== null && num(c) >= 1 && num(c) <= 300);
      if (ti < 1) continue;
      const comp = cs[ti - 1];
      if (/^(domestic|international|continental|world|type)$/i.test(comp)) continue;
      let years = null;
      for (let j = ti + 1; j < cs.length; j++) { const tok = seasonTokens(cs[j]); if (tok.length) { years = tok; break; } }
      add(comp, num(cs[ti]), years);
    }
  }
  { // the WikiProject Football honours list the English and German clubs use:
    // "* [[FA Cup]]" then "** Winners: 1909-10, 1923-24, ..." (lower-league levels and youth sections skipped)
    const lines = sec.split('\n');
    let skipGroup = false;
    for (let i = 0; i < lines.length; i++) {
      const h = /^==+\s*(.+?)\s*==+\s*$/.exec(lines[i]);
      if (h) { skipGroup = /youth|reserve|academy|women|futsal|beach soccer/i.test(h[1]); continue; }
      if (skipGroup || !/^\*(?!\*)\s*/.test(lines[i])) continue;
      if (/\(levels?\s*[2-9]/i.test(lines[i])) continue;
      const comp = cleanFull(lines[i].replace(/^\*+\s*/, '')).replace(/\s*\(levels?.*$/i, '').replace(/[:.]$/, '').trim();
      if (!comp || comp.length < 3 || /^(champions|winners|runners-up|play-off winners)$/i.test(comp) || /^\d\.\s/.test(comp)) continue;
      for (let j = i + 1; j < lines.length && /^\*\*/.test(lines[j]) && !/^\*\*\*/.test(lines[j]); j++) {
        const t = cleanFull(lines[j].replace(/^\*+\s*/, ''));
        const wm = /^(?:Champions|Winners)(?:\s*\(\d+\))?\s*:?\s+?(.*)$/i.exec(t) || /^(?:Champions|Winners)(?:\s*\(\d+\))?\s*:\s*(.*)$/i.exec(t);
        if (wm) { const yrs = seasonTokens(wm[1]); if (yrs.length) add(comp, yrs.length, yrs); break; }
        if (/^\*\s/.test(lines[j])) break;
      }
    }
  }
  { // Sporting-style: "* [[Primeira Liga]]: 21" then a ":" line of seasons
    const lines = sec.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (!/^\*(?!\*)\s*/.test(lines[i])) continue;
      const t = cleanFull(lines[i].replace(/^\*+\s*/, ''));
      const m = /^(.+?)\s*:\s*(\d{1,3})\s*$/.exec(t);
      if (!m) continue;
      let yrs = null;
      for (let j = i + 1; j < Math.min(i + 4, lines.length); j++) {
        if (/^\s*:\s*\S/.test(lines[j])) { yrs = seasonTokens(cleanFull(lines[j])); break; }
        if (/^\S/.test(lines[j]) && lines[j].trim()) break;
      }
      add(m[1], +m[2], yrs && yrs.length === +m[2] ? yrs : null);
    }
  }
  if (!out.size) {                       // bullet lists, as in "29 La Liga titles: 1929, ..."
    let cur = null;
    for (const line of sec.split('\n')) {
      const t = cleanFull(line.replace(/^\*+\s*/, ''));
      if (!t) continue;
      let m = /^(\d+)\s+(.+?)\s+(?:titles?|trophies|championships?)\b[:.-]?\s*(.*)$/i.exec(t);
      if (m) { cur = normKey(m[2]); add(m[2], +m[1], seasonTokens(m[3])); continue; }
      m = /^(.+?)\s*\((\d+)\)\s*[:.-]?\s*(.*)$/.exec(t);
      if (m && !/^\d/.test(m[1])) { cur = normKey(m[1]); add(m[1], +m[2], seasonTokens(m[3])); continue; }
    }
  }
  return [...out.values()].filter(x => clubTrophyKind(x.n) !== 'skip').map(x => ({ n: x.n, c: x.c, y: x.y, k: clubTrophyKind(x.n) }));
}

function natHonours(text, f) {
  const out = new Map();
  const add = (name, count, years) => {
    const n = cleanFull(name).replace(/[:.]$/, '').trim();
    if (!n || !count || count < 1 || count > 60) return;
    const k = normKey(n);
    const yy = years && years.length === count ? years : null;
    const core = x => new Set(normKey(x).split(' ').filter(w => w.length > 2 && !/^(the|and|fifa|championship|championships|cup|trophy|of|de|la|el)$/.test(w)));
    for (const ex of out.values()) {
      if (ex.c !== count) continue;   // the same titles under another name (infobox vs honours list)
      if (yy && ex.y) {
        const overlap = yy.filter(y => ex.y.includes(y)).length;
        if (overlap >= Math.ceil(Math.min(yy.length, ex.y.length) / 2)) return;
        continue;
      }
      const a = core(n), b = core(ex.n);
      const inter = [...a].filter(w => b.has(w)).length;
      if (inter >= 2 || (inter === 1 && a.size <= 2 && b.size <= 2)) {
        if (!ex.y && yy) ex.y = yy;
        if (n.length > ex.n.length) ex.n = n;
        return;
      }
    }
    if (!out.has(k)) out.set(k, { n, c: count, y: yy });
    else if (!out.get(k).y && yy) out.get(k).y = yy;
  };
  let sec = section(text, 'Honours');
  if (sec) {
    // global and continental honours count; an "Awards" or "Summary" tail after them does not
    const cut = sec.search(/^=+\s*(Awards|Summary|Chronology of titles)\s*=+/mi);
    if (cut > 0) sec = sec.slice(0, cut);
    const hasSub = /^==+/m.test(sec);
    let inFriendly = false;
    const lines = sec.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const h = /^==+\s*(.+?)\s*==+\s*$/.exec(lines[i]);
      if (h) { inFriendly = /friendly/i.test(h[1]); continue; }
      if (inFriendly && hasSub) continue;
      if (!/^\*(?!\*)\s/.test(lines[i])) continue;
      const comp = cleanFull(lines[i].replace(/^\*\s*/, ''));
      const look = cleanFull(lines.slice(i + 1, i + 4).join(' '));
      const joined = comp + ' ' + look;
      const m = /Champions\s*\((\d+)\)\s*:?\s*([0-9,\s-]*)/i.exec(joined) || /Champions\s*\((\d+)\)/i.exec(joined);
      if (m) {
        const yrs = (m[2] || '').match(/\b(1[89]\d\d|20[0-2]\d)\b/g);
        add(comp.replace(/\s+/g, ' '), +m[1], yrs ? yrs.map(Number).map(String) : null);
      }
    }
  }
  const champYears = raw => {
    if (!raw || !/champions/i.test(cleanFull(raw))) return null;
    const yrs = (cleanFull(raw).match(/\b(1[89]\d\d|20[0-2]\d)\b/g) || []).map(String);
    const uniq = [...new Set(yrs)];
    return uniq.length ? uniq : null;
  };
  const wc = champYears(fld(f, 'world_cup_best'));
  if (wc) add('FIFA World Cup', wc.length, wc);
  const wwc = champYears(fld(f, 'women\'s_world_cup_best', 'womens_world_cup_best'));
  if (wwc) add("FIFA Women's World Cup", wwc.length, wwc);
  for (const [nameF, bestF] of [['regional_name', 'regional_cup_best'], ['2ndregional_name', '2ndregional_cup_best'], ['3rdregional_name', '3rdregional_cup_best']]) {
    const yrs = champYears(fld(f, bestF));
    const nm = fld(f, nameF);
    if (yrs && nm) add(cleanFull(nm), yrs.length, yrs);
  }
  return [...out.values()].map(x => ({ n: x.n, c: x.c, y: x.y, k: natTrophyKind(x.n) }));
}

/* ---------------- records: appearances and goals ---------------- */
function recordLists(text) {
  const apps = new Map(), goals = new Map();
  const put = (map, name, v) => {
    const n = tidyName(cleanFull(String(name || '')));
    if (!n || !v || v < 1 || v > 1500 || n.length < 3 || /\d/.test(n) || /[=<>]/.test(n) || /^(player|name|total|club|team|season|year)$/i.test(n) || /^(top|most|record)\s+(goalscorers?|scorers?|appearances|apps|matches)\b/i.test(n)) return;
    const k = normKey(n);
    if (!map.has(k) || v > map.get(k).v) map.set(k, { n, v });
  };
  const sec = section(text, '(?:.*[Rr]ecords.*|.*[Ss]tatistics.*)') || text;
  // tables whose caption or heading promises all-time leaders
  const pros = sec.slice(0, 30000);
  for (const t of tables(pros)) {
    const rows = tableRows(t);
    if (rows.length < 2) continue;
    const head = rows[0].cells.map(normKey);
    const pi = head.findIndex(h => /\b(player|name)\b/.test(h));
    const ai = head.findIndex(h => /appear|apps|caps/.test(h) || (/match/.test(h) && !/last/.test(h)));
    const gi = head.findIndex(h => /goals/.test(h) && !/per season/.test(h));
    if (pi < 0 || (ai < 0 && gi < 0)) continue;
    for (const r of rows.slice(1)) {
      if (/total/i.test(r.cells.join(' '))) continue;
      if (ai >= 0) put(apps, r.cells[pi], num(r.cells[ai]));
      if (gi >= 0) put(goals, r.cells[pi], num(r.cells[gi]));
    }
  }
  // bullet lists: "* Most appearances: X (123)"
  for (const line of sec.split('\n')) {
    if (!/^\*+\s/.test(line)) continue;
    const t = cleanFull(line.replace(/^\*+\s*/, ''));
    let m = /^(?:most appearances|most matches|highest appearances|record appearances|all-time appearances|most caps by (?:a|one) player)\b[^:.-]*[:.-]\s*(.+?)\s*\(([\d,]+)\)/i.exec(t);
    if (m) put(apps, m[1], parseInt(m[2].replace(/,/g, ''), 10));
    m = /^(?:player with )?most appearances\b[^:.-]*[:.-]\s*(.+?)\s*[:.-]\s*([\d,]+)/i.exec(t);
    if (m) put(apps, m[1], parseInt(m[2].replace(/,/g, ''), 10));
    m = /^(?:top goalscorer|top scorer|most goals|all-time top (?:goalscorer|scorer)|leading goalscorer|record goalscorer|highest goalscorer)\b[^:.-]*[:.-]\s*(.+?)\s*\(([\d,]+)\)/i.exec(t);
    if (m) put(goals, m[1], parseInt(m[2].replace(/,/g, ''), 10));
    m = /^(?:top goalscorer|top scorer|most goals|all-time top (?:goalscorer|scorer)|leading goalscorer|record goalscorer|highest goalscorer)\b[^:.-]*[:.-]\s*(.+?)\s*[:.-]\s*([\d,]+)/i.exec(t);
    if (m) put(goals, m[1], parseInt(m[2].replace(/,/g, ''), 10));
    // number-first bullets: "Most club appearances: 593–Stelios Manolas"
    m = /^(?:most (?:club )?(?:appearances|matches)|record appearances|all-time appearances)\b[^:.-]*[:.-]\s*([\d,]+)\s*[-–—]\s*(.+)$/i.exec(t);
    if (m) put(apps, m[2], parseInt(m[1].replace(/,/g, ''), 10));
    m = /^(?:most (?:club )?goals|top goalscorer|top scorer|all-time top (?:goalscorer|scorer)|leading goalscorer|record goalscorer|highest goalscorer)\b[^:.-]*[:.-]\s*([\d,]+)\s*[-–—]\s*(.+)$/i.exec(t);
    if (m) put(goals, m[2], parseInt(m[1].replace(/,/g, ''), 10));
  }
  // prose templates: "X holds the record for most appearances, with 741 appearances" / "X is the all-time top goalscorer, with 450 goals"
  const sentences = cleanFull(pros).split(/(?<=[.!?])\s+/);
  const leadName = s => {
    const m = /^(.+?)\s+(?:holds|is|has|made|with|scored|overtook|surpassed)\b/.exec(s);
    if (!m) return null;
    const toks = m[1].split(/\s+/).filter(Boolean);
    return toks.length && toks.length <= 5 ? m[1] : null;
  };
  for (const s of sentences) {
    if (/most appearances|all-time appearance|record for appearances/i.test(s)) {
      const vm = /([\d,]+)\s+(?:appearances|matches|caps|games)/i.exec(s);
      const nm = leadName(s);
      if (vm && nm) put(apps, nm, parseInt(vm[1].replace(/,/g, ''), 10));
    }
    if (/all-time (?:top|leading|record|highest) goalscorer|top goalscorer of all time|record goalscorer/i.test(s)) {
      const vm = /([\d,]+)\s+goals/i.exec(s);
      const nm = leadName(s);
      if (vm && nm) put(goals, nm, parseInt(vm[1].replace(/,/g, ''), 10));
    }
    if (/highest goalscorer in official competitions is/i.test(s)) {
      const vm = /is\s+(.+?)\s+with\s+([\d,]+)\s+goals/i.exec(s);
      if (vm) put(goals, vm[1], parseInt(vm[2].replace(/,/g, ''), 10));
    }
  }
  const sorted = map => dedupeTop([...map.values()]).slice(0, 10);
  return { apps: sorted(apps), goals: sorted(goals) };
}

function biggestFromRecords(text) {
  const sec = section(text, '(?:.*[Rr]ecords.*)') || '';
  if (!sec) return {};
  const t = cleanFull(sec);
  const scoreRe = /(?<!\d)(\d{1,2})\s*[-–—]\s*(\d{1,2})(?!\d)/;
  const find = (re, isWin) => {
    const m = re.exec(t);
    if (!m) return null;
    const kw = /\b(win|victory|defeat|loss)\b/i.exec(m[0]);
    const start = kw ? kw.index + kw[0].length : 0;
    const sm = scoreRe.exec(m[0].slice(start));
    if (!sm) return null;
    const a = +sm[1], b = +sm[2];
    if (a > 40 || b > 40) return null;
    const scoreEnd = m.index + start + sm.index + sm[0].length;
    const after = t.slice(scoreEnd, scoreEnd + 180);
    const oppM = /(?:against|versus|v\.?|beat|defeated|lost to|by)\s+([A-Z][\wÀ-ÿ'’.-]+(?:\s+[A-Z][\wÀ-ÿ'’.-]+){0,3})/.exec(after);
    const year = yearIn(t.slice(m.index, scoreEnd + 120));
    const gf = isWin ? Math.max(a, b) : Math.min(a, b);
    const ga = isWin ? Math.min(a, b) : Math.max(a, b);
    if (isWin && gf <= ga) return null;
    if (!isWin && gf >= ga) return null;
    const opp = oppM ? oppM[1].trim().replace(/^(.+?)\.\s+(?:The|A|An|In|On|It|They|This|That|Their|His|Her|After|Before|During|Following|However|With|For)\b\b.*$/, '$1').replace(/\.+$/, '').trim() : '';
    return { gf, ga, opp, year, text: gf + '-' + ga + (opp ? ' v ' + opp : '') + (year ? ' (' + year + ')' : '') };
  };
  const win = find(/(?:biggest|record|largest|highest|heaviest)\s+(?:home\s+|away\s+|league\s+)?(?:win|victory)\b[^.]{0,60}/i, true)
    || find(/(?:record|biggest|largest)\b[^.]{0,30}\b(?:win|victory)\b[^.]{0,60}/i, true)
    || find(/\bwon\s+by\s+(?:a\s+)?(?:club\s+)?record[^.]{0,40}/i, true);
  const loss = find(/(?:biggest|record|largest|heaviest|worst)\s+(?:home\s+|away\s+|league\s+)?(?:defeat|loss)\b[^.]{0,60}/i, false);
  return { win, loss };
}

/* ---------------- squad, managers, rivalries, notable players ---------------- */
function cleanPlayerName(raw) {
  let s = String(raw || '');
  s = s.replace(/\{\{\s*sortname\s*\|([^}]*)\}\}/gi, (m, inner) => {
    const parts = inner.split('|').map(x => cleanFull(x)).filter(x => x && !x.includes('='));
    return parts.length >= 2 ? parts[0] + ' ' + parts[1] : (parts[0] || '');
  });
  s = tidyName(cleanFull(s));
  return s.includes('=') ? '' : s;
}


// Drop the same player listed twice in one squad (an article's first-team and reserve/loans
// subsections both naming him, or a duplicated line). National-team squads are only deduped
// when the club also matches: a common name at two different clubs is usually two players.
function dedupeSquad(arr, isClub) {
  const out = [];
  for (const o of arr || []) {
    const dup = out.some(y => {
      if (!samePerson(y.n, o.n)) return false;
      if (isClub) return true;
      const yc = y.club ? normKey(y.club) : '', oc = o.club ? normKey(o.club) : '';
      return !!(yc && oc && yc === oc);
    });
    if (!dup) out.push(o);
  }
  return out;
}

function squadOf(text, isClub) {
  // Locate a squad section by heading. Headings vary ("Current squad",
  // "First-team squad", "First-team", "Current roster", ...) and may carry
  // anchor spans, HTML comments or templates, so match whole heading lines
  // (equal '=' runs either side) and test the cleaned title. Every candidate
  // heading is tried in document order (an article may have an earlier
  // historic "Squad" subsection that is not the current squad); the first
  // section that yields a real squad wins. The section ends at the next
  // heading of the same or higher level.
  const heads = [];
  const hre = /^(=+)([^\n]*?)\1[^\n]*$/gm; let hm;
  while ((hm = hre.exec(text))) {
    const ttl = cleanFull(hm[2].replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' '));
    heads.push({ at: hm.index, end: hm.index + hm[0].length, lvl: hm[1].length, ttl });
  }
  const sectionText = hi => {
    let end = text.length;
    for (let i = hi + 1; i < heads.length; i++) if (heads[i].lvl <= heads[hi].lvl) { end = heads[i].at; break; }
    return text.slice(heads[hi].end, end);
  };
  const extract = rest => {
    const out = [];
    const re = /\{\{\s*(?:nat\s+fs(?:\s+g)?\s+player|fs2 player|fs player|football squad player)\b/gi; let mm;
    while ((mm = re.exec(rest))) {
      const tpl = templateAt(rest, mm.index);
      re.lastIndex = mm.index + tpl.length;
      const flds = parseTemplate(tpl);
      const n = cleanPlayerName(flds.name || ((flds.first || '') + ' ' + (flds.last || '')));
      if (!n || n.length < 3) continue;
      const pos = cleanFull(flds.pos || '').split(/[\s,]/)[0].toUpperCase().slice(0, 4) || null;
      const no = num(flds.no || '');
      const nat = cleanFull(flds.nat || '').slice(0, 3).toUpperCase() || null;
      const o = { n, p: pos && /^[A-Z]{2,4}$/.test(pos) ? pos : null, no: no != null ? no : null, nat: nat && /^[A-Z]+$/.test(nat) ? nat : null };
      const caps = num(flds.caps || ''), gl = num(flds.goals || '');
      if (caps != null) o.caps = caps;
      if (gl != null) o.gl = gl;
      const club = tidyName(cleanFull(flds.club || ''));
      if (club) o.club = club;
      if (o.nat && !/^[A-Z]+$/.test(o.nat)) delete o.nat;
      out.push(o);
    }
    if (out.length >= 5) return dedupeSquad(out, isClub).slice(0, 35);
    for (const t of tables(rest)) {
      const rows = tableRows(t);
      if (rows.length < 3) continue;
      const head = rows[0].cells.map(normKey);
      const pi = head.findIndex(h => /player|name/.test(h));
      const qi = head.findIndex(h => /pos/.test(h));
      const ci = head.findIndex(h => /caps/.test(h));
      const gi = head.findIndex(h => /goals/.test(h));
      if (pi < 0) continue;
      for (const r of rows.slice(1, 36)) {
        const n = cleanPlayerName(r.cells[pi] || '');
        if (!n || n.length < 3 || /^player$/i.test(n)) continue;
        const o = { n, p: qi >= 0 ? cleanFull(r.cells[qi] || '').split(/\s|,/)[0] : null, no: null };
        if (ci >= 0 && num(r.cells[ci]) !== null) o.caps = num(r.cells[ci]);
        if (gi >= 0 && num(r.cells[gi]) !== null) o.gl = num(r.cells[gi]);
        out.push(o);
      }
      if (out.length) break;
    }
    // A stub of a handful of names (e.g. an "other players under contract" list
    // while the real squad is transcluded) is worse than no squad at all.
    return out.length >= 5 ? dedupeSquad(out, isClub) : [];
  };
  const WANT = /(current squad|senior squad|current roster|first[- ]team(?: squad| roster)?$|^squad$)/i;
  let cands = heads.map((h, i) => WANT.test(h.ttl) ? i : -1).filter(i => i >= 0);
  if (!cands.length) cands = heads.map((h, i) => (/squad|roster/i.test(h.ttl) && !/statistic|number|salaries/i.test(h.ttl) && /fs player|fs2 player|nat\s+fs\s|football squad player/i.test(text.slice(h.end, h.end + 8000)) ? i : -1)).filter(i => i >= 0);
  if (!cands.length) {
    const fm = /fs player|fs2 player|nat\s+fs\s|football squad player/i.exec(text);
    if (fm) { for (let i = heads.length - 1; i >= 0; i--) if (heads[i].end <= fm.index) { cands = [i]; break; } }
  }
  for (const hi of cands) {
    const got = extract(sectionText(hi));
    if (got.length >= 5) return got;
  }
  return [];
}
function managersOf(text) {
  const out = [];
  const seen = new Set();
  const secs = [];
  const re = /^==+\s*([^\n=]+?)\s*==+\s*$/gmi; let m; const heads = [];
  while ((m = re.exec(text))) heads.push({ title: m[1], index: m.index, len: m[0].length, lvl: (m[0].match(/=/g) || []).length });
  for (let i = 0; i < heads.length; i++) {
    if (!/manager|head coach|coaching staff/i.test(heads[i].title)) continue;
    const start = heads[i].index + heads[i].len;
    let end = text.length;
    for (let j = i + 1; j < heads.length; j++) if (heads[j].lvl <= heads[i].lvl) { end = heads[j].index; break; }
    secs.push(text.slice(start, end));
  }
  for (const sec of secs) {
    for (const t of tables(sec)) {
      const rows = tableRows(t);
      if (rows.length < 2) continue;
      const head = rows[0].cells.map(normKey);
      const yi = head.findIndex(h => /year|period|tenure|from|date/.test(h));
      const ni = head.findIndex(h => /manager|coach|name/.test(h));
      if (yi < 0 || ni < 0) continue;
      if (head.some(h => /position|role/.test(h)) && !head.some(h => /year|period|tenure/.test(h))) continue;
      for (const r of rows.slice(1)) {
        const years = cleanFull(r.cells[yi] || '');
        const n = tidyName(r.cells[ni] || '');
        if (!n || n.length < 3 || !/\d{4}/.test(years) || /\d{3,}/.test(n)) continue;
        const k = personTokens(n).join(' ') + '|' + years;
        if (seen.has(k)) continue; seen.add(k);
        out.push({ n, y: years.replace(/\s*[-–—]\s*$/, '–present') });
      }
    }
  }
  return out.slice(0, 60);
}

const RIVAL_STOP = /league|cup|championship|world cup|euro|continental|fifa|uefa|caf\b|afc\b|concacaf|conmebol|footballer|manager|stadium|supporter|list of|records|history|season/i;
function rivalCandidates(text) {
  const sec = section(text, '(?:.*[Rr]ivalries.*|.*[Rr]ivalry.*)');
  if (!sec) return [];
  const out = [], seen = new Set();
  const linkRe = /\[\[([^|\]]+)(?:\|([^\]]*))?\]\]/g; let m;
  let note = '';
  const noteRe = /^===+\s*(.+?)\s*===+\s*$/gm;
  const notes = [];
  while ((m = noteRe.exec(sec))) notes.push({ at: m.index, n: cleanFull(m[1]) });
  const noteAt = idx => { let v = ''; for (const x of notes) if (x.at <= idx) v = x.n; return v; };
  while ((m = linkRe.exec(sec))) {
    const target = m[1].trim(), disp = cleanFull(m[2] || m[1]);
    if (!disp || disp.length < 3) continue;
    if (/^(file|image|category|list of|template):/i.test(target)) continue;
    if (/\((footballer|manager|.*born \d{4})\)/i.test(target)) continue;
    if (/nationalism|forces|regime|dictator|politic|propaganda/i.test(target + ' ' + disp)) continue;
    if (/rivalr|derby|bitter|supporters/i.test(disp)) continue;
    if (RIVAL_STOP.test(disp) && !/national/i.test(disp)) continue;
    const k = normKey(disp);
    if (seen.has(k)) continue; seen.add(k);
    const rawNote = noteAt(m.index);
    const dispToks = normKey(disp).split(' ').filter(w => w.length >= 4);
    const noteToks = new Set(normKey(rawNote).split(' ').filter(w => w.length >= 4));
    const note = !rawNote ? '' : (dispToks.some(w => noteToks.has(w)) || /(derby|clásico|clasico|derbi)/i.test(rawNote) ? rawNote : '');
    out.push({ n: disp, t: target, note });
  }
  return out.slice(0, 30);
}

const NONPERSON = /\b(cup|shield|league|championship|division|tournament|award|medals?|trophy|boot|soccer|football|academy|school|university|youth|goalkeeper|goalkeepers|defender|midfielder|forward|striker|half|final|winner|winners)\b/i;
function looksLikePerson(disp) {
  if (NONPERSON.test(disp)) return false;
  const toks = disp.split(/\s+/).filter(Boolean);
  if (toks.length < 2) return false;
  const particles = ['de', 'del', 'van', 'von', 'der', 'den', 'ter', 'di', 'da', 'do', 'dos', 'das', 'bin', 'al', 'le', 'la', 'du', 'zu', 'zum'];
  return toks.every(tok => particles.includes(tok.toLowerCase()) || /^[A-ZÀ-Þ]/.test(tok));
}

function notablePlayers(text) {
  const sec = section(text, '(?:Notable players|Club legends|Legendary players|Famous players|Notable former players)');
  if (!sec) return [];
  const out = [], seen = new Set();
  const re = /\[\[[^|\]]*(?:footballer)[^\]]*\]\]|\[\[([^|\]]+)\|([^\]]+)\]\]|\[\[([^\]]+)\]\]/gi; let m;
  while ((m = re.exec(sec)) && out.length < 14) {
    const disp = cleanFull(m[2] || m[3] || '');
    const target = m[1] || m[3] || '';
    if (!disp || disp.length < 3 || /\d/.test(disp)) continue;
    if (!looksLikePerson(disp)) continue;
    if (/national football team|league|cup|list of/i.test(target)) continue;
    const k = normKey(disp);
    if (seen.has(k)) continue; seen.add(k);
    out.push(disp);
  }
  return out;
}

/* ---------------- rankings ---------------- */
const RANK_ALIAS = { 'united states': 'USA', 'iran': 'IR Iran', 'south korea': 'Korea Republic', 'north korea': 'Korea DPR', 'czech republic': 'Czechia', 'china': 'China PR', "cote d ivoire": 'Ivory Coast', 'timor leste': 'Timor-Leste' };
function parseRanks(moduleText) {
  const byName = new Map();
  if (!moduleText) return { byName, date: null };
  const re = /\{\s*"([^"]+)"\s*,\s*(\d+)\s*,\s*(-?\d+)\s*,\s*([\d.]+)\s*\}/g; let m;
  while ((m = re.exec(moduleText))) byName.set(normKey(m[1]), { r: +m[2], pts: Math.round(parseFloat(m[4])) });
  const dm = /data\.updated\s*=\s*\{\s*day\s*=\s*(\d+).*?month\s*=\s*'([^']+)'.*?year\s*=\s*(\d+)/s.exec(moduleText);
  const months = { january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12 };
  const date = dm ? dm[3] + '-' + String(months[dm[2].toLowerCase()] || 1).padStart(2, '0') + '-' + String(+dm[1]).padStart(2, '0') : null;
  return { byName, date };
}
function lookupRank(ranks, names) {
  for (const n of names) {
    if (!n) continue;
    const hit = ranks.byName.get(normKey(n)) || ranks.byName.get(normKey(RANK_ALIAS[normKey(n)] || ''));
    if (hit) return hit;
  }
  return null;
}

/* ---------------- build ---------------- */
function main() {
  const dir = process.argv[2] || 'data/src';
  const raw = JSON.parse(fs.readFileSync(path.join(dir, 'wiki.json'), 'utf8'));
  const pages = raw.pages || raw;
  const tm = fs.existsSync(path.join(dir, 'tm.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'tm.json'), 'utf8')) : {};
  const rankMen = parseRanks(raw.ranks && raw.ranks.men);
  const rankWomen = parseRanks(raw.ranks && raw.ranks.women);
  const problems = [];
  const teams = [];
  const seenActual = new Map();

  const entries = Object.entries(pages);
  entries.forEach(([reqTitle, pg], idx) => {
    const text = pg.wikitext || '';
    const { f, kind: boxKind } = infobox(text);
    const isClub = pg.kind === 'club';
    const actual = pg.title || reqTitle;
    if (seenActual.has(actual)) { problems.push('duplicate article for ' + reqTitle + ' (same as ' + seenActual.get(actual) + ') - dropped'); return; }
    seenActual.set(actual, reqTitle);
    const ov = OVERRIDES[reqTitle] || OVERRIDES[actual] || {};

    let name, code = null, country, countryCode = null, confed = pg.confed || null, continent = null, fifa = pg.fifa !== false;
    let searchExtra = null;
    if (isClub) {
      name = tidyName(fld(f, 'name') || actual.replace(/\s*\(.*\)\s*$/, ''));
      const full = cleanFull(fld(f, 'full_name') || '');
      country = pg.country || '';
      countryCode = COUNTRIES[country] || null;
      code = cleanFull(fld(f, 'short_name') || '').slice(0, 6).toUpperCase() || null;
      continent = CONTINENT_OF_COUNTRY[normKey(country)] || null;
      if (full && normKey(full) !== normKey(name)) searchExtra = full;
    } else {
      const base = pg.base || reqTitle;
      code = cleanFull(fld(f, 'fifa_trigramme') || '').slice(0, 3).toUpperCase() || null;
      if (!code && /^[A-Z]{3}$/.test(base)) code = base;
      countryCode = code || COUNTRIES[base] || null;
      country = (countryCode && NAMES[countryCode]) || cleanFull(base);
      continent = CONTINENT_OF_CONFED[confed] || CONTINENT_OF_COUNTRY[normKey(country)] || null;
      name = tidyName(fld(f, 'name') || country).replace(/,\s*China$/i, '');
    }
    if (isClub && !countryCode) { const m = /\[\[([A-Za-zÀ-ÿ'’ -]+)\]\]\s*$/.exec(cleanFull(fld(f, 'location') || '')); if (m) countryCode = COUNTRIES[m[1].trim()] || null; }

    // founded: clubs from the infobox; national teams from their first recorded match (the infobox rarely
    // has a founding year for the team itself), falling back to a founding year named in the lead.
    let founded = null;
    const fraw = fld(f, 'founded');
    if (fraw) { const ym = /(?:start date(?: and age)?|birth date)[^}]*?(\d{4})/i.exec(fraw); founded = ym ? +ym[1] : yearIn(fraw); }
    let firstGame = null, firstGameYear = null;
    if (!isClub) {
      const fg = fld(f, 'first_game');
      if (fg) { firstGameYear = yearIn(fbNames(fg).split(/<br\s*\/?>/i).pop()) || yearIn(fbNames(fg)); const t = cleanFull(fbNames(fg)); firstGame = t.slice(0, 140); }
      if (!founded) founded = firstGameYear;
    }
    if (!founded) {
      const lead = cleanFull(text.slice(0, 6000));
      const lm = /founded in (\d{4})/i.exec(lead);
      if (lm) founded = +lm[1];
    }

    const nickRaw = fld(f, 'nickname');
    let nickname = null;
    if (nickRaw) {
      const rawN = String(nickRaw).replace(/\s*\n\s*/g, ' ').trim();
      const tib = rawN.indexOf('{{');
      if (tib >= 0) {
        // Template-led nicknames ({{Collapsible list|...}}, {{Plainlist|* ...}}): take the text before
        // the template, else the first list item after the template name, minus any nested templates.
        const head = rawN.slice(0, tib).trim();
        const seg = (head || rawN.slice(tib + 2).split('|')[1] || '').split('{{')[0].split('<br')[0].replace(/^\s*\*+\s*/, '').replace(/''/g, '').trim();
        nickname = seg || null;
      } else {
        nickname = cleanFull(rawN.split(/<br\s*\/?>/i)[0]);
      }
      if (nickname) nickname = cleanFull(nickname);
    }
    if (nickname && nickname.length > 80) { const cut = nickname.slice(0, 80); nickname = (cut.includes(', ') ? cut.slice(0, cut.lastIndexOf(', ')) : cut).trim(); }
    if (nickname && (!/[A-Za-zÀ-ÿ]/.test(nickname) || nickname.includes('{{'))) nickname = null;
    let stadium = cleanFull((fld(f, 'stadium', 'ground', 'home_stadium', 'home_ground') || '').split(/<br\s*\/?>/i)[0]).slice(0, 80) || null;
    if (stadium && (stadium.length < 3 || /^(various|multiple|tbc|tba)$/i.test(stadium))) stadium = null;
    const capacity = firstNum(fld(f, 'capacity') || '');
    let manager = tidyName(fld(f, 'manager', 'head_coach', 'coach') || '');
    manager = manager.replace(/\s*\((?:19|20)\d{2}.*$/, '').trim() || null;
    const chairman = tidyName(fld(f, 'chairman', 'president', 'owner') || '') || null;
    let league = null;
    if (isClub) {
      const lg = cleanFull(fld(f, 'league') || '');
      if (lg && lg.length >= 3 && !/updater/i.test(lg) && !/^\d+$/.test(lg)) league = lg.slice(0, 60);
      if (!league) {
        const boxAt = text.indexOf('{{Infobox');
        let leadStart = 0;
        if (boxAt >= 0) { const bt = templateAt(text, boxAt); leadStart = boxAt + bt.length; }
        const leadRaw = text.slice(leadStart, leadStart + 3000);
        const lm = /(?:competes|compete|plays|play|playing|currently plays) in (?:the )?\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/i.exec(leadRaw)
          || /(?:Competes|competes|Compete|compete|Plays|plays|Play|play|Playing|playing) in (?:the )?([A-Z][A-Za-zÀ-ÿ'’ -]+?)(?:,| and |\.)/.exec(cleanFull(leadRaw));
        if (lm) league = cleanFull(lm[2] || lm[1]).slice(0, 60);
        if (league && /^(the|a|an)$/i.test(league)) league = null;
        if (!league) {
          const sent = cleanFull(leadRaw).split(/(?<=[.!?])\s+/).find(x => /(competes|compete|plays|play|playing) in/i.test(x) && /top tier|top flight|top division|highest level|first tier/i.test(x));
          const TOP = { 'england': 'Premier League', 'scotland': 'Scottish Premiership', 'spain': 'La Liga', 'italy': 'Serie A', 'germany': 'Bundesliga', 'france': 'Ligue 1', 'monaco': 'Ligue 1', 'netherlands': 'Eredivisie', 'belgium': 'Belgian Pro League', 'portugal': 'Primeira Liga', 'turkey': 'Süper Lig', 'greece': 'Super League Greece', 'austria': 'Austrian Bundesliga', 'switzerland': 'Swiss Super League', 'denmark': 'Danish Superliga', 'sweden': 'Allsvenskan', 'norway': 'Eliteserien', 'finland': 'Veikkausliiga', 'poland': 'Ekstraklasa', 'czech republic': 'Czech First League', 'ukraine': 'Ukrainian Premier League', 'romania': 'Liga I', 'hungary': 'NB I', 'serbia': 'Serbian SuperLiga', 'croatia': 'Prva HNL', 'bulgaria': 'Bulgarian First League', 'russia': 'Russian Premier League', 'united states': 'Major League Soccer', 'canada': 'Major League Soccer', 'mexico': 'Liga MX', 'brazil': 'Campeonato Brasileiro Série A', 'argentina': 'Liga Profesional', 'japan': 'J1 League', 'south korea': 'K League 1', 'china': 'Chinese Super League', 'australia': 'A-League Men', 'india': 'Indian Super League', 'saudi arabia': 'Saudi Pro League', 'qatar': 'Qatar Stars League', 'egypt': 'Egyptian Premier League', 'morocco': 'Botola', 'south africa': 'Premier Soccer League' };
          if (sent && TOP[normKey(country)]) league = TOP[normKey(country)];
        }
      }
      if (ov.league) league = ov.league;

    } else if (!confed) {
      const cf = fld(f, 'confederation');
      if (cf) {
        const ms = [...cleanFull(cf).matchAll(/\b(AFC|CAF|CONCACAF|CONMEBOL|OFC|UEFA)\b/g)];
        const cur = ms.map(x => x[1]); const pres = /present/i.test(cleanFull(cf));
        confed = pres && cur.length ? cur[cur.length - 1] : cur[0];
      }
    }
    const colours = [];
    for (const k of ['body1', 'leftarm1', 'body2', 'leftarm2', 'body3']) {
      const v = String(f[k] || '').trim();
      if (/^[0-9a-fA-F]{6}$/.test(v) && !colours.includes('#' + v.toLowerCase())) colours.push('#' + v.toLowerCase());
    }

    const trophies = isClub ? clubHonours(text) : natHonours(text, f);
    if (ov.trophies) trophies.length = 0, ov.trophies.forEach(t => trophies.push(t));
    const sumKind = k => trophies.filter(t => t.k === k).reduce((a, t) => a + t.c, 0);
    const tt = trophies.reduce((a, t) => a + t.c, 0);

    const recs = recordLists(text);
    let appsTop = ov.appsTop || recs.apps, goalsTop = ov.goalsTop || recs.goals;
    if (!appsTop.length) { const p = parsePlayerNums(fld(f, 'most_caps', 'mostcaps', 'most_appearances', 'record_appearances')); if (p) appsTop = [p]; }
    if (!goalsTop.length) { const p = parsePlayerNums(fld(f, 'top_scorer', 'topscorer', 'top_goalscorer', 'record_goalscorer')); if (p) goalsTop = [p]; }
    if (ov.recApps) appsTop = [ov.recApps, ...appsTop.filter(x => !samePerson(x.n, ov.recApps.n))];
    if (ov.recGoals) goalsTop = [ov.recGoals, ...goalsTop.filter(x => !samePerson(x.n, ov.recGoals.n))];
    appsTop = dedupeTop(appsTop.filter(x => !badRecName(x.n))).slice(0, 10);
    goalsTop = dedupeTop(goalsTop.filter(x => !badRecName(x.n))).slice(0, 10);
    // Clubs whose own article does not publish all-time leaderboards: merge in the
    // lists distilled from their records-and-statistics articles (tools/club-records.js).
    if (isClub && CLUBREC) {
      const crec = CLUBREC[reqTitle] || CLUBREC[actual] || null;
      if (crec) {
        const mg = (list, extra) => {
          const map = new Map();
          const put = (n, v) => { const t2 = tidyName(String(n || '')); if (!t2 || !v || v < 1) return; const k = normKey(t2); const cur = map.get(k); if (!cur || v > cur.v) map.set(k, { n: cur ? cur.n : t2, v }); };
          (extra || []).forEach(x => put(x[0], x[1]));
          (list || []).forEach(x => put(x.n, x.v));
          return dedupeTop([...map.values()]).slice(0, 10);
        };
        if (crec.apps && crec.apps.length) appsTop = mg(appsTop, crec.apps);
        if (crec.goals && crec.goals.length) goalsTop = mg(goalsTop, crec.goals);
      }
    }
    // Men's national teams: top up the caps/goals leaderboards from Football-Stars
    // (player im/ig totals) where the article gives only the single record holder.
    let ntStars = [];
    if (!isClub && pg.kind === 'men' && countryCode && NTPLAYERS[countryCode]) {
      const d = NTPLAYERS[countryCode];
      ntStars = d.stars || [];
      const mergeTop = (wikiList, extraList) => {
        const map = new Map();
        const putE = (n, v) => { const t = tidyName(String(n || '')); if (!t || !v || v < 1) return; const k = normKey(t); const cur = map.get(k); if (!cur || v > cur.v) map.set(k, { n: cur ? cur.n : t, v }); };
        (extraList || []).forEach(x => putE(x[0], x[1]));
        (wikiList || []).forEach(x => putE(x.n, x.v));
        return dedupeTop([...map.values()]).slice(0, 10);
      };
      appsTop = mergeTop(appsTop, d.caps);
      goalsTop = mergeTop(goalsTop, d.goals);
    }

    const teamWords = [...normKey(name + ' ' + country).split(' ').filter(w => w.length > 2), (countryCode || '').toLowerCase(), normKey(name) === 'united states' ? 'us' : ''].filter(Boolean);
    let bigWin = null, bigLoss = null;
    if (!isClub) {
      bigWin = parseMatchField(fld(f, 'largest_win'), teamWords, true);
      bigLoss = parseMatchField(fld(f, 'largest_loss'), teamWords, false);
    }
    if (!bigWin || !bigLoss) {
      const b = biggestFromRecords(text);
      if (!bigWin && b.win) bigWin = b.win;
      if (!bigLoss && b.loss) bigLoss = b.loss;
    }
    if (ov.bigWin) bigWin = ov.bigWin;
    if (ov.bigLoss) bigLoss = ov.bigLoss;
    // A biggest win/loss with no opponent named is meaningless ("10-0 (1898)") - drop it.
    if (bigWin && !(bigWin.opp && String(bigWin.opp).trim())) bigWin = null;
    if (bigLoss && !(bigLoss.opp && String(bigLoss.opp).trim())) bigLoss = null;

    const greatest = [];
    const addGreat = n => { const t = tidyName(n || ''); if (t.length < 3 || /\d{4}/.test(t) || !/[A-ZÀ-Þ]/.test(t) || NONPERSON.test(t) || /[=<>]/.test(t) || /^(top|most|record)\b/i.test(t)) return; if (!greatest.some(x => samePerson(x, t))) greatest.push(t); };
    (ov.greatest || []).forEach(addGreat);
    appsTop.slice(0, 3).forEach(x => addGreat(x.n));
    goalsTop.slice(0, 3).forEach(x => addGreat(x.n));
    if (!ov.greatest) notablePlayers(text).forEach(addGreat);
    ntStars.forEach(addGreat);

    const managers = managersOf(text);
    const squad = squadOf(text, isClub);
    const rivalCands = rivalCandidates(text);

    let rank = null;
    if (!isClub) {
      const r = lookupRank(pg.kind === 'women' ? rankWomen : rankMen,
        [name, pg.base, country, CODE2NAME[countryCode] || '', Object.keys(COUNTRIES).find(n => COUNTRIES[n] === countryCode) || '']);
      if (r) rank = r.r;
    }

    // National teams: best World Cup result (infobox "World cup best") and highest-ever FIFA ranking ("FIFA max").
    let wcBest = null, rankHigh = null, rankHighDate = null;
    if (!isClub) {
      const wbClean = cleanFull((fld(f, 'world_cup_best', 'world_cup_best_result') || '').split(/\{\{/)[0].split('\n')[0]);
      const stageM = /(Champions|Runners-up|Runner-up|Second place|Third place|Fourth place|Semi-finals?|Quarter-finals?|Round of 16|Round of 32|Knockout stage|Group stage|First round|Second round|Did not qualify)/i.exec(wbClean);
      if (stageM) {
        const yrs = [...new Set([...wbClean.matchAll(/\b(?:19|20)\d{2}\b/g)].map(x => x[0]))];
        wcBest = yrs.length ? stageM[1] + ' (' + yrs.join(', ') + ')' : stageM[1];
      } else if (wbClean && wbClean.length >= 3 && !/^(none|n\/a|did not qualify)$/i.test(wbClean)) {
        wcBest = wbClean.slice(0, 80);
      }
      if (!wcBest && sumKind('world') > 0) {
        const wc = trophies.find(x => x.k === 'world' && /world cup/i.test(x.n));
        wcBest = wc ? ('Champions' + (wc.y && wc.y.length ? ' (' + wc.y.join(', ') + ')' : '')) : null;
      }
      const rhNum = firstNum(cleanFull(fld(f, 'fifa_max', 'fifa_ranking_highest', 'highest_fifa_ranking') || ''));
      if (rhNum && rhNum >= 1 && rhNum <= 250) rankHigh = rhNum;
      if (rankHigh) {
        const rd = cleanFull(fld(f, 'fifa_max_date', 'fifa_ranking_highest_date') || '');
        const dm = /([A-Z][a-z]+(?:\s*[-–—]\s*[A-Z][a-z]+)?\s+(?:19|20)\d{2}|(?:19|20)\d{2})/.exec(rd);
        if (dm) rankHighDate = dm[1].slice(0, 40);
      }
    }

    const tmv = tm[reqTitle] || tm[actual] || null;
    const squadValue = tmv ? (tmv.value != null ? tmv.value : null) : null;

    const t = {
      id: teams.length,
      n: name,
      fn: (typeof searchExtra !== 'undefined' && searchExtra) ? searchExtra.slice(0, 80) : null,
      ty: isClub ? 'club' : pg.kind,            // club | men | women
      co: country, cc: countryCode || '',       // country name / FIFA-ish code for the flag
      cont: continent || '', conf: isClub ? null : confed,
      fifa: isClub ? null : fifa,
      code: code || '',
      fd: founded,                              // founded year (national teams: first international year)
      fgt: firstGame,                           // first international, as the infobox tells it
      nick: nickname,
      stad: stadium, cap: capacity,
      mgr: manager || (ov.mgr || null),
      pres: chairman,
      lg: league,
      tt, lt: isClub ? sumKind('league') : null,
      ct: isClub ? sumKind('continental') : sumKind('continental'),
      wt: sumKind('world'),
      tr: trophies.map(x => [x.n, x.c, x.y || null, x.k === 'world' ? 'w' : x.k === 'continental' ? 'c' : 'd']),
      ra: appsTop[0] ? [appsTop[0].n, appsTop[0].v] : null,
      rg: appsTop.length || goalsTop.length ? (goalsTop[0] ? [goalsTop[0].n, goalsTop[0].v] : null) : null,
      at: appsTop.map(x => [x.n, x.v]),
      gt: goalsTop.map(x => [x.n, x.v]),
      gr: greatest.slice(0, 12),
      bw: bigWin, bl: bigLoss,
      rv: [],                                    // rivals, resolved below
      _rvCands: ov.rivals ? ov.rivals.map(n => ({ n: typeof n === 'string' ? n : n.n, note: typeof n === 'string' ? '' : (n.note || '') })).concat(rivalCands) : rivalCands,
      mg: managers,
      sq: squad,
      rk: rank, wcb: wcBest, rkh: rankHigh, rkhd: rankHighDate,
      sv: squadValue, svd: tmv && tmv.date ? tmv.date : null,
      col: colours.length ? colours : null,
      wiki: 'https://en.wikipedia.org/wiki/' + encodeURI(actual.replace(/ /g, '_')),
      tm: tmv && tmv.url ? tmv.url : (!isClub && tmv ? null : null)
    };
    if (!t.fn) delete t.fn;
    if (!t.nick) t.nick = null;
    delete t._rvCands;
    if (ov.rivals) {
      t._rv = ov.rivals.map(n => ({ n: typeof n === 'string' ? n : n.n, note: typeof n === 'string' ? '' : (n.note || ''), manual: true }));
    } else {
      // Union in the rivalry pairs harvested from Football Rivalries (the first site).
      const pairMap = RIVALPAIRS ? (t.ty === 'club' ? RIVALPAIRS.clubs : (t.ty === 'men' ? RIVALPAIRS.men : null)) : null;
      const pairCands = (pairMap && pairMap[normKey(t.n)] || []).map(x => ({ n: x[0], t: x[0], note: x[1] || '', extra: true }));
      t._rv = [...rivalCands, ...pairCands];
    }
    if (!t.col) delete t.col;
    if (!t.tm) delete t.tm;
    if (!t.svd) delete t.svd;
    if (!t.wcb) delete t.wcb;
    if (!t.rkh) delete t.rkh;
    if (!t.rkhd) delete t.rkhd;
    if (!t.sv && tmv && tmv.value != null) t.sv = tmv.value;
    teams.push(t);
    if (!founded) problems.push(name + ': no founding year');
    if (!trophies.length) problems.push(name + ': no honours parsed');
    if (!countryCode) problems.push(name + ': no country code (no flag)');
  });

  // resolve rivals to team ids
  const byNorm = new Map(), byNormTy = new Map(), byTitleNorm = new Map();
  teams.forEach(t => {
    const keys = [t.n, t.fn || ''];
    keys.forEach(k => { if (k && !byNorm.has(normKey(k))) byNorm.set(normKey(k), t); keys.forEach(k2 => { const kk = t.ty + '|' + normKey(k2); if (k2 && !byNormTy.has(kk)) byNormTy.set(kk, t); }); });
  });
  entries.forEach(([reqTitle, pg]) => {
    const t = teams.find(x => x.wiki.endsWith(encodeURI((pg.title || reqTitle).replace(/ /g, '_'))));
    if (t) byTitleNorm.set(normKey(pg.title || reqTitle), t);
  });
  // Country codes for well-known cross-border unresolved rivals (normKey -> code),
  // and linked phrases that are not teams at all and must never appear as rivals.
  const RIVAL_CC = { 'cambridge united': 'ENG', 'guangzhou evergrande': 'CHN', 'kairat': 'KAZ', 'alga': 'KGZ', 'oldham athletic': 'ENG', 'st gallen': 'SUI', 'st pauli': 'GER', 'wacker innsbruck': 'AUT' };
  const RIVAL_DROP = new Set(['athletic', 'cheerleaders', 'city of edinburgh council', 'city of light', 'english style', 'former usl team', 'ideal', 'leicester forest', 'main rival', 'most hated rivals', 'new york', 'paris fc women', 'prominence of agriculture in east anglia', 'spygate controversy', 'the athletic', 'the big blue', 'united']);
  const FIX = { 'barcelona': 'FC Barcelona', 'real madrid': 'Real Madrid CF', 'atlético madrid': 'Atlético Madrid', 'manchester united': 'Manchester United F.C.', 'manchester city': 'Manchester City F.C.', 'bayern munich': 'FC Bayern Munich', 'inter': 'Inter Milan', 'milan': 'AC Milan' };
  teams.forEach(t => {
    const out = [], seen = new Set();
    for (const c of (t._rv || [])) {
      let target = byTitleNorm.get(normKey(c.t || '')) || byNormTy.get(t.ty + '|' + normKey(c.n)) || byNorm.get(normKey(c.n));
      if (!target && FIX[normKey(c.n)]) target = byNormTy.get(t.ty + '|' + normKey(FIX[normKey(c.n)])) || byNorm.get(normKey(FIX[normKey(c.n)])) || teams.find(x => normKey(x.n) === normKey(FIX[normKey(c.n)]));
      if (!target) { const cand = teams.find(x => x.ty === t.ty && normKey(x.n) && normKey(c.n).includes(normKey(x.n))) || teams.find(x => normKey(x.n) && normKey(c.n).includes(normKey(x.n))); if (cand && normKey(cand.n).length >= 4) target = cand; }
      if (target && target.id !== t.id && target.ty === t.ty && !seen.has(target.id)) {
        seen.add(target.id);
        let rnote = c.note || '';
        if (target.ty !== 'club' && rnote) {
          const nk = normKey(rnote), tk = normKey(target.n);
          const ntoks = nk.split(' ').filter(Boolean), ttoks = tk.split(' ').filter(Boolean);
          if (nk === tk || (ntoks.length && ntoks.every(w => ttoks.includes(w)))) rnote = '';
        }
        out.push({ id: target.id, n: target.n, note: rnote });
      } else if (!target && t.ty === 'club' && normKey(c.n) !== normKey(t.n) && !/rivalr|derby|bitter|supporters/i.test(c.n) && !seen.has('x' + normKey(c.n)) && (c.manual || /national (?:football|soccer) team/i.test(c.t || '') || /\bF\.C\.|\bFC\b/.test(c.t || '') || /\b(Club|United|City|Rovers|Athletic)\b/.test(c.t || ''))) {
        seen.add('x' + normKey(c.n));
        // Unresolved rivals (real clubs outside the dataset) still show — but only
        // plausible team names, and always with a flag: cross-border ones get their
        // real country code, the rest share the source team's country.
        const nk = normKey(c.n);
        const junk = RIVAL_DROP.has(nk) || /^[a-zà-ÿ]/.test(c.n) || (/^\d/.test(c.n) && !/^1\.\s*fc/i.test(c.n)) || !/[A-Za-zÀ-Þ]/.test(c.n.replace(/FC|F\.C\./g, ''));
        const fcc = RIVAL_CC[nk] || t.cc || '';
        if (!junk && fcc && c.n && c.n.length >= 3 && !/^\d+$/.test(c.n)) out.push({ id: null, n: c.n.slice(0, 60), note: c.note || '', cc: fcc });
      }
      if (out.length >= 8) break;
    }
    t.rv = out;
    delete t._rv;
  });

  const meta = {
    built: NOW,
    total: teams.length,
    clubs: teams.filter(t => t.ty === 'club').length,
    men: teams.filter(t => t.ty === 'men').length,
    women: teams.filter(t => t.ty === 'women').length,
    countries: new Set(teams.map(t => t.cc || t.co)).size,
    withFounded: teams.filter(t => t.fd).length,
    withTrophies: teams.filter(t => t.tt > 0).length,
    trophyTotal: teams.reduce((a, t) => a + t.tt, 0),
    withRivals: teams.filter(t => t.rv.length).length,
    withBigWin: teams.filter(t => t.bw).length,
    withBigLoss: teams.filter(t => t.bl).length,
    withSquad: teams.filter(t => t.sq.length).length,
    withMgrList: teams.filter(t => t.mg.length).length,
    withApps: teams.filter(t => t.ra).length,
    withGoals: teams.filter(t => t.rg).length,
    withCap: teams.filter(t => t.cap).length,
    withValue: teams.filter(t => t.sv != null).length,
    svDate: (Object.values(tm).map(v => v && v.date).filter(Boolean).sort().pop()) || null,
    withRank: teams.filter(t => t.rk).length,
    withWcBest: teams.filter(t => t.wcb).length,
    withRankHigh: teams.filter(t => t.rkh).length,
    withStadium: teams.filter(t => t.stad).length,
    rankMenDate: rankMen.date, rankWomenDate: rankWomen.date,
    noHonours: teams.filter(t => t.tt === 0).map(t => t.n).slice(0, 80)
  };
  const outText = 'const TEAMS = ' + JSON.stringify(teams) + ';\nconst TEAM_META = ' + JSON.stringify(meta) + ';\n';
  fs.mkdirSync(path.join(__dirname, '..', 'src', 'data'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'teams.js'), outText);
  console.log('src/data/teams.js written: ' + Buffer.byteLength(outText) + ' bytes, ' + teams.length + ' teams (' + meta.clubs + ' clubs, ' + meta.men + ' men\u2019s, ' + meta.women + ' women\u2019s)');
  console.log('trophies parsed for ' + meta.withTrophies + ' teams; rivals for ' + meta.withRivals + ', biggest wins for ' + meta.withBigWin + ', squads for ' + meta.withSquad + ', manager lists for ' + meta.withMgrList + ', record apps ' + meta.withApps + ' / goals ' + meta.withGoals + ', FIFA ranks ' + meta.withRank);
  const report = ['problems (' + problems.length + '):', ...problems].join('\n');
  fs.writeFileSync(path.join(dir, 'report.txt'), report);
  console.log(report.split('\n').slice(0, 40).join('\n'));
  if (problems.length > 40) console.log('... ' + (problems.length - 40) + ' more in data/src/report.txt');
}

main();
