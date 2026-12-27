#!/usr/bin/env node
/*
 * Downloads the public data the site is built from (the raw files are not kept in the repository).
 *
 *   node tools/fetch-teams.js <dir>            everything
 *   node tools/fetch-teams.js <dir> wiki       the Wikipedia articles
 *   node tools/fetch-teams.js <dir> wiki <titles separated by |>   only these teams
 *
 * The national teams are read from Wikipedia's own member lists
 * ("List of men's national association football teams" and the women's list):
 * every {{fb|...}} / {{fbw|...}} entry in the first table of each confederation
 * section becomes a team, with its confederation. The clubs are the list in
 * tools/teams-list.js.
 *
 * <dir> receives wiki.json: { requested title: { title, kind, confed, fifa, wikitext } }
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { CLUBS } = require('./teams-list.js');

const UA = 'FootballTeamsBuild/1.0 (https://github.com/dimkadimon/football-teams; one-off dataset build)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function api(params) {
  const url = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams(params);
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
    if (r.ok) return r.json();
    if (r.status !== 429 && r.status < 500) throw new Error('HTTP ' + r.status + ' for ' + url);
    await sleep(3000 * (attempt + 1) + Math.floor(Math.random() * 1000));
  }
  throw new Error('no answer for ' + url);
}
const chunks = (arr, n) => { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; };

// article titles that do not follow the "<country> national football team" pattern
const MEN_EXCEPT = {
  'TLS': 'Timor-Leste national football team',
  'United States': "United States men's national soccer team",
  'Australia': "Australia men's national soccer team",
  'Canada': "Canada men's national soccer team",
  'Sweden': "Sweden men's national football team",
  'New Zealand': "New Zealand men's national football team",
  'Hong Kong, China': 'Hong Kong national football team'
};
const WOMEN_EXCEPT = {
  'TLS': "Timor-Leste women's national football team",
  'United States': "United States women's national soccer team",
  'Australia': "Australia women's national soccer team",
  'Canada': "Canada women's national soccer team",
  'Hong Kong, China': "Hong Kong women's national football team"
};

// the national teams of one confederation section of a member list: the first table
function membersOf(text, tpl, makeTitle) {
  const out = [];
  const re = /^===+\s*(AFC|CAF|CONCACAF|CONMEBOL|OFC|UEFA)\b[^\n]*$/gm;
  let m;
  while ((m = re.exec(text))) {
    const confed = m[1];
    const rest = text.slice(m.index + m[0].length);
    const table = /^\{\|[\s\S]*?\n\|\}/m.exec(rest);
    if (!table) continue;
    const tre = new RegExp("\\{\\{" + tpl + "\\|([^}|]+)(?:\\|name=([^}|]+))?\\}\\}('*)", 'g');
    let t;
    while ((t = tre.exec(table[0]))) {
      const base = t[1].trim();
      const italic = t[3] === "''";            // shown in italics in the list: a confederation member, not FIFA
      out.push({ title: makeTitle(base), confed, fifa: !italic, base });
    }
  }
  return out;
}

async function nationalTeams() {
  const jobs = [];
  for (const [listTitle, tpl, kind, ex] of [
    ["List of men's national association football teams", 'fb', 'men', MEN_EXCEPT],
    ["List of women's national association football teams", 'fbw', 'women', WOMEN_EXCEPT]
  ]) {
    const j = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: listTitle, format: 'json', formatversion: 2 });
    const text = j.query.pages[0].revisions[0].slots.main.content;
    const found = membersOf(text, tpl, base => ex[base] || (kind === 'women' ? base + " women's national football team" : base + ' national football team'));
    console.log(listTitle + ': ' + found.length + ' teams (' + found.filter(f => f.fifa).length + ' FIFA members)');
    found.forEach(f => jobs.push({ title: f.title, kind, confed: f.confed, fifa: f.fifa, base: f.base }));
    await sleep(600);
  }
  return jobs;
}

async function fetchWiki(dir, only) {
  const jobs = CLUBS.map(([title, country]) => ({ title, kind: 'club', country }));
  const nats = await nationalTeams();
  const seen = new Set(jobs.map(j => j.title));
  nats.forEach(j => { if (!seen.has(j.title)) { seen.add(j.title); jobs.push(j); } });
  const list = only ? jobs.filter(j => only.includes(j.title)) : jobs;
  console.log('teams to fetch: ' + list.length + ' (' + list.filter(j => j.kind === 'club').length + ' clubs, ' +
    list.filter(j => j.kind === 'men').length + ' men\u2019s national teams, ' + list.filter(j => j.kind === 'women').length + ' women\u2019s national teams)');

  const fetched = {};
  for (const part of chunks(list.map(j => j.title), 40)) {
    const j = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: 1, format: 'json', formatversion: 2, titles: part.join('|') });
    const norm = {}, redir = {};
    (j.query.normalized || []).forEach(n => { norm[n.to] = n.from; });
    (j.query.redirects || []).forEach(r => { redir[r.to] = r.from; });
    j.query.pages.forEach(p => {
      const asked = redir[p.title] ? redir[p.title] : norm[p.title] ? norm[p.title] : p.title;
      fetched[asked] = { title: p.title, missing: !!p.missing, wikitext: p.revisions ? p.revisions[0].slots.main.content : '' };
    });
    process.stdout.write('.');
    await sleep(700);
  }
  console.log('');
  const byTitle = {};
  list.forEach(j => { byTitle[j.title] = j; });
  const missing = list.filter(j => !fetched[j.title] || fetched[j.title].missing);
  if (missing.length) console.log('MISSING ' + missing.length + ': ' + missing.map(j => j.title).join(', '));

  // FIFA rankings: the data modules behind the "Sports rankings table" templates, keyed by FIFA trigramme
  const ranks = {};
  for (const [title, kind] of [['Module:SportsRankings/data/FIFA World Rankings', 'men'], ["Module:SportsRankings/data/FIFA Women's World Rankings", 'women']]) {
    try {
      const j = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: title, format: 'json', formatversion: 2 });
      ranks[kind] = j.query.pages[0].revisions ? j.query.pages[0].revisions[0].slots.main.content : '';
    } catch (e) { ranks[kind] = ''; console.log('rankings page failed: ' + e.message); }
    await sleep(600);
  }

  // Expand transcluded club squad templates ({{Audax Italiano squad|format=table}}): the
  // squad list lives on the template page as {{Fs2 player}} blocks, which the article
  // wikitext alone does not contain. Fetch those templates and inline the list as
  // {{Fs player}} blocks so tools/build-teams.js can read the squad.
  {
    const tplAt = (text, start) => {
      let depth = 0;
      for (let i = start; i < text.length - 1; i++) {
        if (text[i] === '{' && text[i + 1] === '{') { depth++; i++; }
        else if (text[i] === '}' && text[i + 1] === '}') { depth--; i++; if (!depth) return text.slice(start, i + 1); }
      }
      return text.slice(start);
    };
    const splitTop = str => {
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
    };
    const useRe = /\{\{\s*([A-Za-zÀ-ÿ'’0-9 -]+ squad)\s*(?:\|[^{}]*?)?\}\}/gi;
    const wanted = new Set();
    for (const j of list) {
      if (j.kind !== 'club') continue;
      const f = fetched[j.title];
      if (!f || f.missing || !f.wikitext) continue;
      let m; useRe.lastIndex = 0;
      while ((m = useRe.exec(f.wikitext))) wanted.add(m[1].trim());
    }
    const tplText = {};
    for (const part of chunks([...wanted], 40)) {
      try {
        const j = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: 1, format: 'json', formatversion: 2, titles: part.map(n => 'Template:' + n).join('|') });
        const norm = {}, redir = {};
        (j.query.normalized || []).forEach(n => { norm[n.to] = n.from; });
        (j.query.redirects || []).forEach(r => { redir[r.to] = r.from; });
        j.query.pages.forEach(pg => {
          const asked = redir[pg.title] ? redir[pg.title] : norm[pg.title] ? norm[pg.title] : pg.title;
          const key = asked.replace(/^Template:/i, '');
          if (wanted.has(key)) tplText[key] = pg && !pg.missing && pg.revisions ? pg.revisions[0].slots.main.content : null;
        });
      } catch (e) { part.forEach(n => { tplText[n] = null; }); }
      await sleep(700);
    }
    for (const j of list) {
      if (j.kind !== 'club') continue;
      const f = fetched[j.title];
      if (!f || f.missing || !f.wikitext) continue;
      useRe.lastIndex = 0;
      f.wikitext = f.wikitext.replace(useRe, (m, name) => {
        const tpl = tplText[name.trim()];
        if (!tpl) return m;
        const blocks = [];
        const re2 = /\{\{\s*Fs2 player\b/gi; let mm;
        while ((mm = re2.exec(tpl))) {
          const t = tplAt(tpl, mm.index);
          re2.lastIndex = mm.index + t.length;
          const fields = {};
          const inner = t.slice(t.indexOf('|') + 1, t.endsWith('}}') ? t.length - 2 : t.length);
          splitTop(inner).forEach(part => { const kv = /^\s*([\w-]+)\s*=\s*([\s\S]*)$/.exec(part); if (kv) fields[kv[1].toLowerCase()] = kv[2].trim(); });
          const nm = ((fields.first || '') + ' ' + (fields.last || '')).replace(/\s+/g, ' ').trim();
          if (!nm) continue;
          const keep = ['no', 'nat', 'pos'].filter(k => fields[k]).map(k => k + '=' + fields[k]);
          keep.push('name=' + nm);
          if (fields.other) keep.push('other=' + fields.other);
          blocks.push('{{Fs player|' + keep.join('|') + '}}');
        }
        return blocks.length ? '{{Fs start}}\n' + blocks.join('\n') + '\n{{Fs mid}}\n{{Fs end}}' : m;
      });
    }
    if (wanted.size) console.log('expanded squad templates: ' + [...wanted].join(', '));
  }

  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'wiki.json');
  const pages = {};
  if (fs.existsSync(file)) {                 // keep the articles fetched earlier, whatever nesting an earlier run left them at
    const collect = obj => { for (const v of Object.values(obj || {})) { if (v && typeof v === 'object' && 'wikitext' in v) pages[Object.keys(obj).find(k => obj[k] === v)] = v; else if (v && typeof v === 'object') collect(v); } };
    collect(JSON.parse(fs.readFileSync(file, 'utf8')));
  }
  list.forEach(j => {
    const f = fetched[j.title];
    if (!f || f.missing) return;               // keep any earlier copy of a page that has gone missing
    pages[j.title] = { title: f.title, kind: j.kind, confed: j.confed || null, fifa: j.fifa !== false, country: j.country || null, base: j.base || null, wikitext: f.wikitext };
  });
  fs.writeFileSync(file, JSON.stringify({ pages, ranks }));
  console.log('Wikipedia: ' + Object.keys(pages).length + ' articles in ' + file);
  if (missing.length) process.exitCode = 1;
}

(async () => {
  const dir = process.argv[2], what = process.argv[3] || 'all', only = process.argv[4] ? process.argv[4].split('|') : null;
  if (!dir) { console.log('usage: node tools/fetch-teams.js <dir> [wiki] [titles separated by |]'); process.exit(1); }
  if (what === 'wiki' || what === 'all') await fetchWiki(dir, only);
})().catch(e => { console.error(e.message); process.exit(1); });
