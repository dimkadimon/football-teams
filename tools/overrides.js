// Hand-checked facts for the best-known teams, keyed by Wikipedia article title.
// The articles state some records only in passing sentences that no parser should be
// trusted with, so the club/national records, greatest players, main rivalries and
// biggest wins for these teams are written down here from the same articles (and the
// linked records-and-statistics articles they point to).
//   greatest:  players widely regarded as the team's greats, best first
//   recApps / recGoals: the record appearance-maker / goalscorer with the total
//   rivals:    the main opponent team names, best first (notes optional)
//   bigWin / bigLoss: {gf, ga, opp, year, text}
module.exports = {
  // Prose fragments were parsed as these teams' record holders; hand-checked records instead.
  'Arsenal F.C.': {
    recApps: { n: "David O'Leary", v: 722 }, recGoals: { n: 'Thierry Henry', v: 228 },
    appsTop: [{ n: "David O'Leary", v: 722 }, { n: 'Tony Adams', v: 669 }, { n: 'George Armstrong', v: 621 }, { n: 'Lee Dixon', v: 619 }, { n: 'Nigel Winterburn', v: 584 }],
    goalsTop: [{ n: 'Thierry Henry', v: 228 }, { n: 'Ian Wright', v: 185 }, { n: 'Cliff Bastin', v: 178 }, { n: 'John Radford', v: 149 }, { n: 'Jimmy Brain', v: 139 }]
  },
  'FC Dynamo Kyiv': { recGoals: { n: 'Oleg Blokhin', v: 266 } },
  // Derby's records are stated in prose ("Kevin Hector holds the record ... appearing
  // 589 times"; "all-time top goalscorer is Steve Bloomer, who netted 332 goals") in a
  // form the sentence parser mis-reads as names.
  'Derby County F.C.': { recApps: { n: 'Kevin Hector', v: 589 }, recGoals: { n: 'Steve Bloomer', v: 332 } },
  // Banfield's records table header row ("Player | Apps") was read as a holder name.
  'Club Atlético Banfield': { recApps: { n: 'Javier Sanguinetti', v: 423 }, recGoals: { n: 'Gustavo Albella', v: 136 } },
  // Leagues their infoboxes pull from per-country "football updater" templates (empty in
  // wikitext), hand-checked from those templates and leads.
  'Blackburn Rovers F.C.': { league: 'EFL Championship' },
  'Bristol City F.C.': { league: 'EFL Championship' },
  'Stoke City F.C.': { league: 'EFL Championship' },
  'Stade Brestois 29': { league: 'Ligue 1' },
  'UC Sampdoria': { league: 'Serie B' },
  '1. FC Köln': { league: 'Bundesliga' },
  'TSG 1899 Hoffenheim': { league: 'Bundesliga' },
  '1. FC Union Berlin': { league: 'Bundesliga' },
  'RCD Mallorca': { league: 'Segunda División' },
  'Fortaleza Esporte Clube': { league: 'Campeonato Brasileiro Série A' },
  'Ceará Sporting Club': { league: 'Campeonato Brasileiro Série B' },
  'NAC Breda': { league: 'Eerste Divisie' },
  // Honours written as bullet lists / position tables the honours parser does not read.
  'FC Rubin Kazan': {
    trophies: [
      { n: 'Russian Premier League', c: 2, k: 'league', y: ['2008', '2009'] },
      { n: 'Russian Cup', c: 1, k: 'domestic', y: ['2011-12'] },
      { n: 'Russian Super Cup', c: 2, k: 'domestic', y: ['2010', '2012'] }
    ]
  },
  'FC Akhmat Grozny': { trophies: [{ n: 'Russian Cup', c: 1, k: 'domestic', y: ['2003-04'] }] },
  'PEC Zwolle': {
    trophies: [
      { n: 'KNVB Cup', c: 1, k: 'domestic', y: ['2013-14'] },
      { n: 'Johan Cruijff Shield', c: 1, k: 'domestic', y: ['2014'] }
    ]
  },
  'Middlesbrough F.C.': {
    trophies: [
      { n: 'League Cup', c: 1, k: 'domestic', y: ['2003-04'] },
      { n: 'Anglo-Scottish Cup', c: 1, k: 'domestic', y: ['1975-76'] }
    ]
  },
  'Melbourne Victory FC': { recGoals: { n: 'Archie Thompson', v: 97 } },
  'Melbourne City FC': { recGoals: { n: 'Jamie Maclaren', v: 95 } },
  'Esteghlal F.C.': { recGoals: { n: 'Arash Borhani', v: 108 } },
  'Real Madrid CF': {
    greatest: ['Cristiano Ronaldo', 'Raúl', 'Alfredo Di Stéfano', 'Zinédine Zidane', 'Ferenc Puskás', 'Sergio Ramos', 'Iker Casillas', 'Karim Benzema'],
    recApps: { n: 'Raúl', v: 741 }, recGoals: { n: 'Cristiano Ronaldo', v: 450 },
    appsTop: [{ n: 'Raúl', v: 741 }, { n: 'Iker Casillas', v: 725 }, { n: 'Manolo Sanchís', v: 710 }, { n: 'Sergio Ramos', v: 671 }, { n: 'Karim Benzema', v: 648 }],
    goalsTop: [{ n: 'Cristiano Ronaldo', v: 450 }, { n: 'Karim Benzema', v: 354 }, { n: 'Raúl', v: 323 }, { n: 'Alfredo Di Stéfano', v: 308 }, { n: 'Santillana', v: 290 }],
    rivals: [{ n: 'FC Barcelona', note: 'El Clásico' }, { n: 'Atlético Madrid', note: 'El Derbi Madrileño' }]
  },
  'FC Barcelona': {
    greatest: ['Lionel Messi', 'Xavi Hernández', 'Andrés Iniesta', 'Johan Cruyff', 'Carles Puyol', 'Sergio Busquets', 'Ronaldinho', 'Gerard Piqué'],
    recApps: { n: 'Lionel Messi', v: 778 }, recGoals: { n: 'Lionel Messi', v: 672 },
    appsTop: [{ n: 'Lionel Messi', v: 778 }, { n: 'Xavi Hernández', v: 767 }, { n: 'Sergio Busquets', v: 722 }, { n: 'Andrés Iniesta', v: 674 }, { n: 'Gerard Piqué', v: 616 }],
    goalsTop: [{ n: 'Lionel Messi', v: 672 }, { n: 'César Rodríguez', v: 232 }, { n: 'Luis Suárez', v: 198 }, { n: 'László Kubala', v: 194 }, { n: 'Samuel Eto\u2019o', v: 130 }],
    rivals: [{ n: 'Real Madrid CF', note: 'El Clásico' }, { n: 'RCD Espanyol', note: 'El Derbi Barceloní' }]
  },
  'AS Roma': {
    league: 'Serie A',
    recApps: { n: 'Francesco Totti', v: 786 }, recGoals: { n: 'Francesco Totti', v: 307 }
  },
  'Inter Milan': { league: 'Serie A' },
  'Galatasaray S.K. (football)': { league: 'Süper Lig' },
  // Australia's real rivals are New Zealand (Trans-Tasman), Japan and South Korea.
  // Uruguay and Brazil are mentioned in the article only as past World Cup/qualifier
  // opponents; a club (Rangers) and a supporters' link also crept into its rivals list.
  "Australia men's national soccer team": {
    rivals: [{ n: 'New Zealand', note: 'Trans-Tasman' }, { n: 'Japan' }, { n: 'Korea Republic' }]
  },
  // Argentina's defining rivalries only: England, Germany and Brazil.
  "Argentina national football team": {
    rivals: [{ n: 'England' }, { n: 'Germany' }, { n: 'Brazil', note: 'Superclásico de las Américas' }]
  },
  // Hand-checked from the club's records article / official site: Barreto is the all-time
  // top scorer (228). The "Notable players" section lists the 1911 shield team in prose,
  // which the parser mis-read as competitions ("IFA Shield", "Pyramid", ...).
  // The revived club's article has no honours section; 2010-11 A-League champions,
  // and Shane Smeltz is its all-time top scorer (28) per the article's own table.
  'Gold Coast United FC': {
    trophies: [{ n: 'A-League Championship', c: 1, k: 'league', y: ['2010-11'] }],
    recGoals: { n: 'Shane Smeltz', v: 28 },
    goalsTop: [{ n: 'Shane Smeltz', v: 28 }, { n: 'Bruce Djite', v: 10 }, { n: 'James Brown', v: 9 }]
  },
  'Mohun Bagan Super Giant': {
    greatest: ['Jose Ramirez Barreto', 'Chuni Goswami', 'Sailen Manna', 'Bhaichung Bhutia', 'Mohammed Salim', 'P. K. Banerjee', 'Tulsidas Balaram', 'Syed Nayeemuddin', 'Shibdas Bhaduri', 'Sudhir Kumar Chatterjee'],
    recGoals: { n: 'Jose Ramirez Barreto', v: 228 },
    rivals: [{ n: 'East Bengal FC', note: 'Kolkata Derby' }]
  }
};
