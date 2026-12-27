# Football Teams

A single-file website of football **team** statistics. Rank 844 teams — 411 clubs and 433 men's and women's national teams — by trophies, league titles, continental titles, squad value, stadium capacity, record appearances or goals, biggest win, age or FIFA ranking. Open any team for its founding year, trophy cabinet with the years, record players, greatest players, biggest rivalries, biggest wins, managers and current squad. Put any two teams side by side, or guess a team from its clues (the continent always comes last).

**Live site: <https://dimkadimon.github.io/football-teams/>**

**Or open `index.html` in a browser.** The data, the styles and the code are all inside that one file, so it works offline and needs no server.

## What you can do

- **Sort by** total trophies, league titles, continental titles, world titles, squad value, stadium capacity, record appearances, record goals, biggest win, team age or FIFA ranking. The page shows the top 25 of the chosen statistic and a podium for the three leaders; teams level on a value share a rank. Teams with no recorded value for the chosen statistic are left out of that ranking — the count at the top says how many are left. A search also lists every matching team, value or not.
- **Filter** by type (clubs, men's national teams, women's national teams), by country and by continent, and search on the team name, its country, its league or confederation, its stadium, its manager, or the names of its record players, greatest players and rivals. Typing a country name — "Brazil", "Spain", "USA" — filters to that country.
- **Open a team** for the headline numbers, the trophy cabinet (click a competition to see the years it was won), the greatest players, the appearance and goal record lists, the biggest rivalries (clicking one jumps to that team's card), the managers list, the biggest win and loss, and the current squad. The arrow keys move through the ranking.
- **Compare** any two teams: the names in big green and orange at the top, a bar per statistic with the winner's value in the winner's colour, and a radar chart.
- **Quiz**: five clues, four names, up to three points. The first clue says the type of team and its continent; the others are the founding decade, the stadium, a trophy and the year it was won, the record goalscorer, the nickname, and more.
- The address bar always reflects the filters, the ranking and the open team, so a link shows exactly what you were looking at.

The *How it works* page of the site explains where every number comes from, what the coverage is, and what is missing.

## Statistics and sources

| Statistic | Source | Notes |
|---|---|---|
| Founded year, stadium, capacity, manager, league or confederation, nickname, colours | Wikipedia infoboxes | For national teams the "founded" year is the year of the first international, as the infobox gives it. |
| Trophies won | Wikipedia honours lists | Major honours only: league titles, national cups, super cups and continental and world titles, as listed in each article (wikitables and bullet lists are both parsed). Lower-division, youth, reserve and friendly-tournament titles are left out, as are individual awards. The years won are shown where the article lists them. |
| Record appearances and goals; greatest players | Wikipedia records sections and infoboxes | National teams nearly all have both, from their infoboxes. For clubs whose own article does not publish the lists, the all-time tables are distilled from their "records and statistics" articles into `tools/club-records.js` (17 major clubs, including Liverpool's Ian Callaghan, 857 appearances, and Ian Rush, 346 goals). A handful of the best-known clubs' headline figures (Real Madrid, Barcelona, Roma) are hand-checked in `tools/overrides.js`. |
| Biggest wins and losses | Wikipedia infoboxes | The largest margin recorded there, with the opponent and year. |
| Rivalries | The rivals section of each article | Resolved to the other team's card where that team is on the site. |
| Managers list, current squad | Wikipedia managers tables and squad templates | The squad is the one named in the article at download time. |
| FIFA ranking | The FIFA World Ranking data modules published on Wikipedia | Men's list of 25 November 2026, women's list of 7 December 2026. |
| Squad value | Transfermarkt squad pages | The total market value of the current squad, with the snapshot date on the card, and a link to the Transfermarkt page. Transfermarkt lists no total for many smaller teams, and none for women's national teams, so those teams are left out of the squad-value ranking. |

Coverage (27 December 2026): honours lists parsed for 553 of the 844 teams (12,369 major titles in all — the rest won no major honour, or the article does not give the list in readable form), founding years for 843, biggest wins for 438 (only where the opponent is named), record appearance-makers for 429 and record goalscorers for 482, rivals sections for 327, current squads for 829, recent managers lists for 188, stadium capacities for 396 and home stadiums for 674. National teams also carry their best World Cup result (128 teams that have qualified) and highest-ever FIFA ranking (412). The site's *How it works* page states the live numbers, computed from the data itself.

## Rebuilding

The site is generated. `index.html` is built from `src/`, and `src/data/teams.js` is built from the downloaded sources.

```
npm install                                  # Playwright, used for Transfermarkt and for testing
node tools/fetch-teams.js data/src wiki      # Wikipedia articles and the FIFA ranking modules
node tools/fetch-tm-teams.js data/src club,men   # squad values from Transfermarkt (resumable)
node tools/build-teams.js data/src           # parse, check, write src/data/teams.js
node tools/build.js                          # write index.html
npm test                                     # open the page in a headless browser and check it
```

`build-teams.js` writes a report of everything it could not parse (teams with no honours list, no founding year) to `data/src/report.txt`. The raw downloads in `data/` are large and are not kept in the repository — `src/data/teams.js` is.

## Layout

```
index.html              the site, generated
src/template.html       the page structure and the "How it works" text
src/style.css           the stylesheet
src/app.js              the application code
src/flags.js            the national flags, drawn as inline SVG
src/data/teams.js       the team data, generated
tools/teams-list.js     the list of clubs (national teams come from the confederation member lists)
tools/fetch-teams.js    downloads the Wikipedia sources
tools/fetch-tm-teams.js downloads the Transfermarkt squad values
tools/build-teams.js    parses and checks the sources
tools/overrides.js      hand-checked facts for a few famous teams
tools/countries.js      country names to FIFA codes
tools/build.js          writes index.html
tools/smoke-test.js     opens the site in a headless browser and checks it
```
## Automatic monthly updates

A GitHub Actions workflow (`.github/workflows/monthly-refresh.yml`) re-downloads the Wikipedia sources on the 1st of each month, rebuilds the data and the page, runs the smoke test, and commits only if something changed. Transfermarkt squad values are refreshed on the same run, but if Transfermarkt blocks the GitHub runner the previous values are kept. The workflow can also be run on demand from the repository's Actions tab.


## Licence

MIT — see [LICENSE](LICENSE). The facts come from Wikipedia (CC BY-SA 4.0; every team card links to its article), the FIFA ranking modules on Wikipedia, and Transfermarkt squad pages.
