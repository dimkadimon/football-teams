#!/usr/bin/env node
/*
 * Downloads each team's squad market value from Transfermarkt (the total on the
 * club/national-team squad page) into <dir>/tm.json, keyed by Wikipedia article title.
 *
 *   node tools/fetch-tm-teams.js <dir> [kinds: club,men,women] [titles separated by |]
 *
 * Teams are found through Transfermarkt's own quick search; national teams are
 * searched by their German country name as well, because that is how Transfermarkt
 * lists them. A team whose squad page shows no total gets no value, not a guess.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// German country names as Transfermarkt spells its national-team pages (only the ones that differ from English)
const DE = {
  'Brazil': 'Brasilien', 'France': 'Frankreich', 'Argentina': 'Argentinien', 'Spain': 'Spanien', 'Italy': 'Italien',
  'Germany': 'Deutschland', 'Netherlands': 'Niederlande', 'Belgium': 'Belgien', 'Switzerland': 'Schweiz', 'Austria': 'Österreich',
  'Denmark': 'Dänemark', 'Sweden': 'Schweden', 'Norway': 'Norwegen', 'Finland': 'Finnland', 'Poland': 'Polen',
  'Czech Republic': 'Tschechien', 'Slovakia': 'Slowakei', 'Hungary': 'Ungarn', 'Romania': 'Rumänien', 'Bulgaria': 'Bulgarien',
  'Greece': 'Griechenland', 'Croatia': 'Kroatien', 'Serbia': 'Serbien', 'Ukraine': 'Ukraine', 'Russia': 'Russland',
  'Mexico': 'Mexiko', 'Canada': 'Kanada', 'South Korea': 'Südkorea', 'North Korea': 'Nordkorea', 'Australia': 'Australien',
  'New Zealand': 'Neuseeland', 'Egypt': 'Ägypten', 'Morocco': 'Marokko', 'Algeria': 'Algerien', 'Tunisia': 'Tunesien',
  'Senegal': 'Senegal', 'Cameroon': 'Kamerun', 'Ivory Coast': 'Elfenbeinküste', 'South Africa': 'Südafrika',
  'Colombia': 'Kolumbien', 'Chile': 'Chile', 'Peru': 'Peru', 'Ecuador': 'Ecuador', 'Paraguay': 'Paraguay', 'Bolivia': 'Bolivien',
  'Venezuela': 'Venezuela', 'Jamaica': 'Jamaika', 'Haiti': 'Haiti', 'Panama': 'Panama', 'Costa Rica': 'Costa Rica',
  'Honduras': 'Honduras', 'Guatemala': 'Guatemala', 'El Salvador': 'El Salvador', 'Cuba': 'Kuba',
  'Iceland': 'Island', 'Ireland': 'Irland', 'Republic of Ireland': 'Irland', 'Wales': 'Wales', 'Scotland': 'Schottland',
  'Estonia': 'Estland', 'Latvia': 'Lettland', 'Lithuania': 'Litauen', 'Slovenia': 'Slowenien', 'Montenegro': 'Montenegro',
  'Bosnia and Herzegovina': 'Bosnien-Herzegowina', 'North Macedonia': 'Nordmazedonien', 'Albania': 'Albanien',
  'Turkey': 'Türkei', 'Israel': 'Israel', 'Iran': 'Iran', 'Iraq': 'Irak', 'Saudi Arabia': 'Saudi-Arabien',
  'Qatar': 'Katar', 'Japan': 'Japan', 'China': 'China', 'India': 'Indien', 'Indonesia': 'Indonesien',
  'Thailand': 'Thailand', 'Vietnam': 'Vietnam', 'Philippines': 'Philippinen', 'Malaysia': 'Malaysia',
  'Uzbekistan': 'Usbekistan', 'Kazakhstan': 'Kasachstan', 'Nigeria': 'Nigeria', 'Ghana': 'Ghana', 'Mali': 'Mali',
  'DR Congo': 'DR Kongo', 'Angola': 'Angola', 'Zambia': 'Sambia', 'Zimbabwe': 'Simbabwe', 'Kenya': 'Kenia',
  'Ethiopia': 'Äthiopien', 'Uganda': 'Uganda', 'Tanzania': 'Tansania', 'Mozambique': 'Mosambik', 'Madagascar': 'Madagaskar',
  'United States': 'USA', 'England': 'England', 'Portugal': 'Portugal', 'Uruguay': 'Uruguay'
};

function queriesFor(job) {
  if (job.kind === 'club') {
    // Transfermarkt's quick search returns no club links for queries ending in "FC"
    // (e.g. "Tottenham Hotspur FC"), so try the bare name first, then the suffixed one.
    const base = job.title.replace(/\s*\([^)]*\)\s*$/, '');
    const bare = base.replace(/\s+(?:F\.C\.|C\.F\.|S\.C\.|A\.F\.C\.|FC|CF|SC|AFC)\.?$/i, '').trim();
    const suffixed = base.replace(/\bF\.C\./g, 'FC').replace(/\bC\.F\./g, 'CF').replace(/\bS\.C\./g, 'SC').replace(/\bA\.F\.C\./g, 'AFC');
    return [...new Set([bare, suffixed])];
  }
  const c = job.countryName;
  const de = DE[c] || DE[job.base] || '';
  if (job.kind === 'women') return [de ? de + ' Frauen' : null, c + ' Women', c + ' women', de, c].filter(Boolean);
  return [de, c, c + ' national team'].filter(Boolean);
}

const STOP = new Set(['fc','cf','sc','afc','club','de','futbol','football','the','and','calcio','sk','fk','if','ac','as','ss','us','cd','ca','rc','red','star']);
const NAME_ALIAS = {
  'united states': ['usa', 'united states'], 'czech republic': ['czechia', 'czech republic'],
  "cote d ivoire": ['ivory coast'], 'ivory coast': ['cote d ivoire', 'ivory coast'],
  'iran': ['iran', 'ir iran'], 'south korea': ['south korea', 'korea republic'],
  'north korea': ['north korea', 'korea dpr'], 'china': ['china', 'china pr'],
  'turkey': ['turkey', 'turkiye'], 'netherlands': ['netherlands', 'holland'],
  'russia': ['russia'], 'republic of ireland': ['republic of ireland', 'ireland']
};
function nameTokens(job) {
  if (job.kind === 'club') {
    const q = job.title.replace(/\s*\([^)]*\)\s*$/, '');
    return norm(q).split(' ').filter(w => w.length >= 4 && !STOP.has(w));
  }
  const c = norm(job.countryName);
  return [c, ...(NAME_ALIAS[c] || [])];
}
function linkOk(job, link) {
  const slug = link.href, text = norm(link.text);
  if (/u\d{2}\b|-u\d{2}\//.test(slug) || /-ii\//.test(slug) || /jugend|youth/.test(slug)) return false;
  const isWomen = /women|frauen/i.test(text + ' ' + slug);
  const toks = nameTokens(job);
  if (job.kind === 'club') {
    if (/women|frauen/i.test(slug)) return false;
    return toks.some(t => text.includes(t));
  }
  const wanted = toks;
  const matches = wanted.some(w => text === w || text.startsWith(w + ' ') || text.includes(' ' + w + ' ')) || wanted.some(w => text.split(' ')[0] === w);
  if (job.kind === 'women') return isWomen && matches;
  return !isWomen && matches;
}

async function main() {
  const dir = process.argv[2];
  const kinds = process.argv[3] ? process.argv[3].split(',') : ['club', 'men', 'women'];
  const only = process.argv[4] ? process.argv[4].split('|') : null;
  if (!dir) { console.log('usage: node tools/fetch-tm-teams.js <dir> [kinds] [titles separated by |]'); process.exit(1); }
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { throw new Error('Playwright is not installed: npm install --no-save playwright && npx playwright install chromium'); }
  const raw = JSON.parse(fs.readFileSync(path.join(dir, 'wiki.json'), 'utf8'));
  const pages = raw.pages || raw;
  const jobs = Object.entries(pages)
    .filter(([t, pg]) => kinds.includes(pg.kind) && (!only || only.includes(t)))
    .map(([t, pg]) => ({ title: t, kind: pg.kind, base: pg.base || pg.country || '', countryName: pg.base || pg.country || '' }));
  const file = path.join(dir, 'tm.json');
  const out = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const todo = jobs.filter(j => !(out[j.title] && out[j.title].value != null));
  console.log('Transfermarkt squad values: ' + todo.length + ' to fetch (' + jobs.length + ' jobs, ' + (jobs.length - todo.length) + ' already have a value)');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36', locale: 'en-US' });
  const page = await ctx.newPage();
  let done = 0, found = 0, missed = [];
  for (const job of todo) {
    let rec = null;
    try {
      for (const q of queriesFor(job)) {
        await page.goto('https://www.transfermarkt.com/schnellsuche/ergebnis/schnellsuche?query=' + encodeURIComponent(q), { waitUntil: 'domcontentloaded', timeout: 60000 });
        await page.waitForTimeout(2200);
        const links = await page.evaluate(() => Array.from(document.querySelectorAll('a[href*="/startseite/verein/"]'))
          .map(a => ({ href: a.getAttribute('href'), text: (a.textContent || '').trim() })));
        const hit = links.find(l => linkOk(job, l));
        if (!hit) continue;
        const squadUrl = 'https://www.transfermarkt.com' + hit.href.replace('/startseite/', '/kader/');
        await page.goto(squadUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await page.waitForTimeout(2500);
        const val = await page.evaluate(() => {
          const b = (document.body ? document.body.innerText : '').replace(/\s+/g, ' ');
          const m = /€\s*([\d.]+)\s*(bn|b|m|k)\b[^€]{0,12}Total market value/i.exec(b);
          return m ? { num: parseFloat(m[1]), unit: m[2].toLowerCase() } : null;
        });
        if (val) {
          const mult = val.unit.startsWith('b') ? 1e9 : val.unit === 'm' ? 1e6 : 1e3;
          rec = { value: Math.round(val.num * mult), url: hit.href.startsWith('http') ? hit.href : 'https://www.transfermarkt.com' + hit.href, date: new Date().toISOString().slice(0, 10) };
          break;
        }
      }
    } catch (e) { /* one team's failure must not stop the run */ }
    if (rec) { out[job.title] = rec; found++; } else missed.push(job.title);
    done++;
    if (done % 10 === 0) fs.writeFileSync(file, JSON.stringify(out));
    if (done % 25 === 0 || done === todo.length) console.log('  ' + done + ' of ' + todo.length + ' (' + found + ' found, ' + missed.length + ' without)');
    await sleep(700);
  }
  fs.writeFileSync(file, JSON.stringify(out));
  await browser.close();
  console.log('done: ' + found + ' values in ' + todo.length + ' tries');
  console.log('without a value (' + missed.length + '): ' + missed.slice(0, 40).join(', '));
}
main().catch(e => { console.error(e.message); process.exit(1); });
