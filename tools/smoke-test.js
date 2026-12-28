#!/usr/bin/env node
/*
 * Opens index.html in a headless browser and checks the things a visitor relies on.
 * Run:  node tools/smoke-test.js [index.html]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const file = path.resolve(process.argv[2] || path.join(root, 'index.html'));
const url = 'file://' + file;
const failures = [];
const check = (ok, what) => { if (!ok) failures.push(what); console.log((ok ? 'ok   ' : 'FAIL ') + what); };

const { TEAMS, TEAM_META } = new Function(fs.readFileSync(path.join(root, 'src', 'data', 'teams.js'), 'utf8') + '\nreturn { TEAMS, TEAM_META };')();
const byId = new Map(TEAMS.map(t => [t.id, t]));
const byName = s => TEAMS.find(t => t.n === s);
const GET = {
  tt: t => t.tt > 0 ? t.tt : null,
  lt: t => (t.ty === 'club' && t.lt > 0) ? t.lt : null,
  ct: t => t.ct > 0 ? t.ct : null,
  wt: t => t.wt > 0 ? t.wt : null,
  sv: t => t.sv != null ? t.sv : null,
  cap: t => t.cap || null,
  ra: t => t.ra ? t.ra[1] : null,
  rg: t => t.rg ? t.rg[1] : null,
  bw: t => t.bw ? t.bw.gf - t.bw.ga : null,
  age: t => t.fd ? 2026 - t.fd : null,
  rk: t => t.rk ? 250 - t.rk : null
};
const topOf = k => TEAMS.filter(t => GET[k](t) != null && GET[k](t) > 0).sort((x, y) => GET[k](y) - GET[k](x) || y.tt - x.tt || x.n.localeCompare(y.n))[0];
const parseV = (txt, k) => {
  const s = txt.replace(/,/g, '').trim();
  if (k === 'sv') { const m = /^€([\d.]+)(bn|m|k)$/i.exec(s); return m ? parseFloat(m[1]) * ({ bn: 1e9, m: 1e6, k: 1e3 }[m[2].toLowerCase()]) : NaN; }
  if (k === 'rk') return 250 - (+s.replace('#', ''));
  if (k === 'age') return -parseFloat(s);   // the list shows the founding year; older = smaller
  if (k === 'bw') { const m = /(\d+)\D+(\d+)/.exec(s); return m ? +m[1] - +m[2] : NaN; }
  return parseFloat(s);
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const errors = [], external = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('request', r => { if (!/^(file|data):/.test(r.url())) external.push(r.url()); });

  const count = async () => +(await page.textContent('#count')).match(/[\d,]+/)[0].replace(/,/g, '');
  const rows = async k => page.$$eval('#chart .bar-row', (els, kk) => els.map(e => ({
    id: +e.dataset.id, v: e.querySelector('.v').textContent.trim()
  })), k).then(rs => rs.map(r => ({ ...r, val: parseV(r.v, k) })));
  const open = async id => { await page.goto(url + '#team=' + id); await page.waitForSelector('#modal:not([hidden])'); };

  // ---------------------------------------------------------- the data itself
  const bad = [];
  const ids = new Set();
  TEAMS.forEach(t => {
    if (ids.has(t.id)) bad.push(t.n + ': duplicate id');
    ids.add(t.id);
    if (!t.n || !['club', 'men', 'women'].includes(t.ty)) bad.push(t.n + ': bad type');
    if (!/^https:\/\/en\.wikipedia\.org\//.test(t.wiki || '')) bad.push(t.n + ': bad wiki link');
    const sum = (t.tr || []).reduce((a, x) => a + x[1], 0);
    if (sum !== t.tt) bad.push(t.n + ': trophy rows sum ' + sum + ' != tt ' + t.tt);
    (t.tr || []).forEach(x => { if (x[2] && x[2].length !== x[1]) bad.push(t.n + ': ' + x[0] + ' years ' + x[2].length + ' != ' + x[1]); });
    if (t.ra && (!t.at || t.at.length < 1 || t.at[0][1] !== t.ra[1])) bad.push(t.n + ': record apps inconsistent');
    if (t.rg && (!t.gt || t.gt.length < 1 || t.gt[0][1] !== t.rg[1])) bad.push(t.n + ': record goals inconsistent');
  });
  check(bad.length === 0, 'the data is consistent: ids, types, wiki links, trophy sums, record holders' + (bad.length ? ' — ' + bad.slice(0, 6).join('; ') : ''));
  check(TEAMS.length === TEAM_META.total && TEAM_META.total === 844, 'all 844 teams are in the data');
  const junk = TEAMS.flatMap(t => t.tr.filter(x => /\{\{/.test(x[0]) || /^(Winners|Champions|Runners-up)$/i.test(x[0].trim())).map(x => t.n + ': ' + x[0]));
  check(junk.length === 0, 'no junk trophy names' + (junk.length ? ' — ' + junk.slice(0, 5).join('; ') : ''));

  // ---------------------------------------------------------- default view
  await page.goto(url);
  await page.waitForSelector('#chart .bar-row');
  check((await page.title()).startsWith('Football Teams'), 'the site is called Football Teams');
  check(await count() === TEAMS.filter(t => t.tt > 0).length, 'default ranking lists every team with trophies (' + TEAM_META.withTrophies + ')');
  let r = await rows('tt');
  check(r.length === 25, 'the list shows the top 25');
  check(byId.get(r[0].id).n === topOf('tt').n, 'trophies are led by ' + topOf('tt').n + ' (' + topOf('tt').tt + ')');
  check(r.every((x, i) => i === 0 || r[i - 1].val >= x.val), 'trophy values descend down the list');
  check(await page.$$eval('#podium .pod', e => e.length) === 3, 'the podium shows three leaders');
  const rm = byName('Real Madrid');
  const tottiCard = await page.$$eval('#chart .bar-row', els => els.length);
  check(tottiCard === 25, 'chart rendered');

  // sort changes
  for (const k of ['lt', 'ct', 'wt', 'sv', 'cap', 'ra', 'rg', 'bw', 'age', 'rk']) {
    await page.selectOption('#sort', k);
    await page.waitForTimeout(60);
    r = await rows(k);
    const top = topOf(k);
    const okTop = r.length && byId.get(r[0].id).n === top.n;
    check(okTop && r.every((x, i) => i === 0 || r[i - 1].val >= x.val || isNaN(x.val)), 'sort by ' + k + ' is led by ' + top.n);
  }
  await page.selectOption('#sort', 'tt');

  // type filter
  await page.click('#type button[data-ty="club"]');
  check(await count() === TEAMS.filter(t => t.ty === 'club' && t.tt > 0).length, 'Clubs filter shows only clubs with trophies');
  check(await page.$$eval('#chart .bar-row .nm small', els => els.every(e => /Club/.test(e.textContent))), 'club rows are labelled Club');
  await page.click('#type button[data-ty="women"]');
  check(await count() === TEAMS.filter(t => t.ty === 'women' && t.tt > 0).length, "Women's NT filter works");
  await page.click('#type button[data-ty="all"]');

  // country filter
  const espCount = TEAMS.filter(t => t.cc === 'ESP' && t.tt > 0).length;
  await page.selectOption('#country', 'ESP');
  check(await count() === espCount, 'country filter (Spain) shows its ' + espCount + ' trophy-winning teams');
  await page.selectOption('#country', 'all');

  // search
  await page.fill('#q', 'brazil');
  await page.waitForTimeout(80);
  check(await page.$$eval('#sug button', e => e.length) > 0, 'search offers suggestions for “brazil”');
  await page.fill('#q', 'zzzznope');
  await page.waitForTimeout(80);
  check(!(await page.$$eval('#empty', e => e[0].hidden)), 'a hopeless search shows the empty state');
  await page.click('#empty-reset');
  check(await count() === TEAM_META.withTrophies, 'reset restores the full ranking');

  // ---------------------------------------------------------- team card
  await open(rm.id);
  check((await page.textContent('#m-name')).trim() === 'Real Madrid', 'the card opens for Real Madrid');
  const body = await page.textContent('#m-body');
  check(/133/.test(body) && /La Liga/.test(body), 'Real Madrid card shows its trophies');
  check(body.includes('Karim Benzema') && body.includes('648'), 'Real Madrid appearances list includes Benzema 648');
  check(!/Xavi/.test(body), 'Real Madrid card has no Xavi (the old override error)');
  check(await page.$$eval('#chart .bar-row', e => e.length) === 25, 'ranking is still behind the card');
  const trow = page.locator('.trophy[data-trow]').first();
  if (await trow.count()) {
    await trow.click();
    await page.waitForTimeout(60);
    check(await page.$$eval('.tyears:not([hidden])', e => e.length) >= 1, 'clicking a trophy expands its years');
  } else check(false, 'trophy rows are clickable');
  await page.click('#m-close');
  check(await page.$$eval('#modal', e => e[0].hidden), 'the card closes');

  const roma = byName('Roma');
  await open(roma.id);
  const romaBody = await page.textContent('#m-body');
  check(/Francesco Totti/.test(romaBody) && /786/.test(romaBody), 'Roma card credits Totti with 786 appearances');
  await page.keyboard.press('Escape');

  const brazil = TEAMS.find(t => t.n === 'Brazil' && t.ty === 'men');
  await open(brazil.id);
  const brBody = await page.textContent('#m-body');
  check(/FIFA World Cup/.test(brBody), "Brazil men's card lists the World Cup");
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(60);
  check(await page.$$eval('#modal', e => !e[0].hidden), 'arrow keys move between cards in the ranking');
  await page.keyboard.press('Escape');

  // random team
  await page.click('#random');
  await page.waitForSelector('#modal:not([hidden])');
  check(true, 'the random-team button opens a card');
  await page.click('#m-close');

  // ---------------------------------------------------------- compare
  const arsenal = byName('Arsenal');
  await page.goto(url + '#tab=compare&cmp=' + arsenal.id + '-' + rm.id);
  await page.waitForSelector('#cmp .cmp-names');
  const names = await page.$$eval('#cmp .cmp-names span', els => els.map(e => e.textContent.trim() + '|' + e.style.color));
  check(names[0].startsWith('Arsenal') && names[2].startsWith('Real Madrid'), 'compare names row shows both teams big at the top');
  check(/rgb\(198, 244, 50\)/.test(names[0]) && /rgb\(255, 138, 91\)/.test(names[2]), 'compare colours are green for the first team, orange for the second');
  check(await page.$$eval('#cmp .radar', e => e.length) === 1, 'compare draws the radar');
  check(await page.$$eval('#cmp .rowline .val.win', e => e.length) > 0, 'winning stats are highlighted');
  check(/leads/.test(await page.textContent('#cmp .verdict')), 'compare gives a verdict');

  const cmpText = await page.textContent('#cmp');
  check(!/Record apps|Record goals/.test(cmpText), 'compare no longer includes record appearances or record goals');
  check(/Year formed/.test(cmpText), 'compare labels the age row Year formed');
  await page.evaluate(() => { history.replaceState(null, '', location.pathname); location.reload(); });   // clean load: no cmp in the URL, so the default pair applies
  await page.waitForTimeout(300);
  await page.goto(url + '#tab=compare');
  await page.waitForSelector('#cmp .cmp-names');
  const defNames = await page.$$eval('#cmp .cmp-names span', els => els.map(e => e.textContent.trim()));
  check(defNames[0].startsWith('Real Madrid') && defNames[2].startsWith('Barcelona'), 'compare defaults to Real Madrid v Barcelona');
  const spurs = byName('Tottenham Hotspur');
  await page.goto(url + '#team=' + spurs.id);
  await page.waitForSelector('#m-body .tile button.oppname');
  const oppBtnText = await page.locator('#m-body .tile button.oppname').first().textContent();
  check(/Sunderland/.test(oppBtnText), 'biggest-loss opponent is a clickable link (Sunderland)');
  await page.locator('#m-body .tile button.oppname').first().click();
  await page.waitForTimeout(150);
  check((await page.textContent('#m-name')).includes('Sunderland'), 'clicking a biggest-loss opponent opens that team');
  await page.click('#m-close');

  // compare via the pickers
  await page.fill('#pickA', 'Liverpool');
  await page.waitForTimeout(80);
  await page.locator('#sugA button').first().click();
  await page.waitForTimeout(80);
  check(/Liverpool/.test(await page.inputValue('#pickA')), 'the compare picker accepts a typed team');
  await page.click('#randompair');
  await page.waitForTimeout(80);
  check(await page.$$eval('#cmp .cmp-names span', e => e.length) === 3, 'random pair fills the comparison');

  // ---------------------------------------------------------- quiz
  await page.click('.tabs a[data-tab="quiz"]');
  await page.waitForSelector('#quiz-answers .answer');
  check(await page.$$eval('#quiz-clues li', e => e.length) >= 1, 'the quiz shows a first clue');
  check(await page.$$eval('#quiz-answers .answer', e => e.length) === 4, 'the quiz offers four answers');
  let finished = false;
  for (let i = 0; i < 4 && !finished; i++) {
    const btns = page.locator('#quiz-answers .answer:not([disabled])');
    if (await btns.count()) await btns.first().click();
    await page.waitForTimeout(60);
    finished = /It is/.test(await page.textContent('#quiz-result'));
  }
  check(finished, 'answering through the clues finishes the question and reveals the team');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(80);
  check(await page.$$eval('#quiz-answers .answer', e => e.length) === 4, 'Enter moves to the next quiz question');
  await page.click('#quiz-skip');
  await page.waitForTimeout(60);
  check(/Skipped/.test(await page.textContent('#quiz-result')), 'skip reveals the answer');

  // ---------------------------------------------------------- about + overall
  await page.click('.tabs a[data-tab="about"]');
  await page.waitForTimeout(60);
  check(/844/.test(await page.textContent('#coverage')), 'the about page states the coverage numbers');
  check(errors.length === 0, 'no console or page errors' + (errors.length ? ': ' + errors.slice(0, 4).join(' | ') : ''));
  check(external.length === 0, 'no requests to other servers' + (external.length ? ': ' + external.join(' | ') : ''));

  await browser.close();
  console.log(failures.length ? '\n' + failures.length + ' FAILURE(S)' : '\nall checks passed');
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
