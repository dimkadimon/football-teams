/* Rivalry pairs harvested from the site's first version, Football Rivalries
 * (https://dimkadimon.github.io/football-rivalries/ - src/data/*.js): every link in its
 * nine datasets plus each team's named rivals outside the list, best (highest intensity)
 * first. Keyed by normKey(team name); values are [opponent name, derby name].
 * Unioned into each team's rival candidates by tools/build-teams.js. */
module.exports = {
 "clubs": {
  "manchester united": [
   [
    "Liverpool",
    "North West derby"
   ],
   [
    "Manchester City",
    "Manchester derby"
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Leeds United",
    "Roses rivalry"
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Tottenham Hotspur",
    ""
   ],
   [
    "Newcastle United",
    ""
   ],
   [
    "Aston Villa",
    ""
   ]
  ],
  "liverpool": [
   [
    "Manchester United",
    "North West derby"
   ],
   [
    "Everton",
    "Merseyside derby"
   ],
   [
    "Manchester City",
    "M62 derby"
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Leeds United",
    "Roses rivalry"
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Newcastle United",
    ""
   ],
   [
    "Nottingham Forest",
    ""
   ]
  ],
  "manchester city": [
   [
    "Manchester United",
    "Manchester derby"
   ],
   [
    "Liverpool",
    "M62 derby"
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Real Madrid",
    ""
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Tottenham Hotspur",
    ""
   ],
   [
    "Bayern Munich",
    ""
   ],
   [
    "Newcastle United",
    ""
   ]
  ],
  "arsenal": [
   [
    "Tottenham Hotspur",
    "North London derby"
   ],
   [
    "Manchester United",
    ""
   ],
   [
    "Manchester City",
    ""
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Liverpool",
    ""
   ],
   [
    "Leeds United",
    ""
   ],
   [
    "Newcastle United",
    ""
   ],
   [
    "Aston Villa",
    ""
   ]
  ],
  "tottenham hotspur": [
   [
    "Arsenal",
    "North London derby"
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Manchester United",
    ""
   ],
   [
    "Manchester City",
    ""
   ],
   [
    "Liverpool",
    ""
   ],
   [
    "Newcastle United",
    ""
   ],
   [
    "Crystal Palace",
    ""
   ],
   [
    "Fulham",
    ""
   ]
  ],
  "everton": [
   [
    "Liverpool",
    "Merseyside derby"
   ],
   [
    "Manchester United",
    ""
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Tranmere Rovers",
    ""
   ]
  ],
  "newcastle united": [
   [
    "Sunderland",
    "Tyne–Wear derby"
   ],
   [
    "Liverpool",
    ""
   ],
   [
    "Manchester United",
    ""
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Manchester City",
    ""
   ],
   [
    "Tottenham Hotspur",
    ""
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Nottingham Forest",
    ""
   ]
  ],
  "sunderland": [
   [
    "Newcastle United",
    "Tyne–Wear derby"
   ],
   [
    "Coventry",
    ""
   ],
   [
    "Middlesbrough",
    ""
   ],
   [
    "Hartlepool United",
    ""
   ],
   [
    "Carlisle United",
    ""
   ]
  ],
  "leeds united": [
   [
    "Manchester United",
    "Roses rivalry"
   ],
   [
    "Liverpool",
    "Roses rivalry"
   ],
   [
    "Hull City",
    "Yorkshire derby"
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Sheffield Wednesday",
    ""
   ],
   [
    "Sheffield United",
    ""
   ],
   [
    "Bradford City",
    ""
   ]
  ],
  "chelsea": [
   [
    "Tottenham Hotspur",
    ""
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Manchester United",
    ""
   ],
   [
    "Fulham",
    "West London derby"
   ],
   [
    "Leeds United",
    ""
   ],
   [
    "Liverpool",
    ""
   ],
   [
    "Manchester City",
    ""
   ],
   [
    "Newcastle United",
    ""
   ]
  ],
  "brighton hove albion": [
   [
    "Crystal Palace",
    "M23 / A23 derby"
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Southampton",
    ""
   ],
   [
    "Leicester City",
    ""
   ],
   [
    "Portsmouth",
    ""
   ]
  ],
  "crystal palace": [
   [
    "Brighton & Hove Albion",
    "M23 / A23 derby"
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Tottenham Hotspur",
    ""
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Fulham",
    ""
   ],
   [
    "Millwall",
    ""
   ],
   [
    "Charlton Athletic",
    ""
   ]
  ],
  "fulham": [
   [
    "Chelsea",
    "West London derby"
   ],
   [
    "Brentford",
    "West London derby"
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Tottenham Hotspur",
    ""
   ],
   [
    "Crystal Palace",
    ""
   ],
   [
    "Queens Park Rangers",
    ""
   ]
  ],
  "brentford": [
   [
    "Fulham",
    "West London derby"
   ],
   [
    "Chelsea",
    "West London derby"
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Tottenham Hotspur",
    ""
   ],
   [
    "Queens Park Rangers",
    ""
   ]
  ],
  "aston villa": [
   [
    "Coventry",
    "West Midlands derby"
   ],
   [
    "Manchester United",
    ""
   ],
   [
    "Liverpool",
    ""
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Chelsea",
    ""
   ],
   [
    "Tottenham Hotspur",
    ""
   ],
   [
    "Manchester City",
    ""
   ],
   [
    "Nottingham Forest",
    ""
   ]
  ],
  "nottingham forest": [
   [
    "Liverpool",
    ""
   ],
   [
    "Arsenal",
    ""
   ],
   [
    "Manchester United",
    ""
   ],
   [
    "Newcastle United",
    ""
   ],
   [
    "Aston Villa",
    ""
   ],
   [
    "Derby County",
    ""
   ],
   [
    "Leicester City",
    ""
   ],
   [
    "Notts County",
    ""
   ]
  ],
  "afc bournemouth": [
   [
    "Southampton",
    ""
   ],
   [
    "Portsmouth",
    ""
   ],
   [
    "Reading",
    ""
   ]
  ],
  "ipswich town": [
   [
    "Norwich City",
    ""
   ],
   [
    "Colchester United",
    ""
   ],
   [
    "Southend United",
    ""
   ],
   [
    "Cambridge United",
    ""
   ]
  ],
  "real madrid": [
   [
    "Barcelona",
    "El Clásico"
   ],
   [
    "Atlético Madrid",
    "El Derbi de Madrid"
   ],
   [
    "Athletic Club",
    "El Viejo Clásico"
   ],
   [
    "Bayern Munich",
    ""
   ],
   [
    "Manchester City",
    ""
   ],
   [
    "Liverpool",
    ""
   ],
   [
    "Sevilla",
    ""
   ],
   [
    "Valencia",
    ""
   ]
  ],
  "barcelona": [
   [
    "Real Madrid",
    "El Clásico"
   ],
   [
    "Espanyol",
    "Derbi barceloní"
   ],
   [
    "Atlético Madrid",
    "El Otro Clásico"
   ],
   [
    "Sevilla",
    ""
   ],
   [
    "Athletic Club",
    ""
   ],
   [
    "Bayern Munich",
    ""
   ],
   [
    "Paris Saint-Germain",
    ""
   ],
   [
    "Valencia",
    ""
   ]
  ],
  "sevilla": [
   [
    "Real Betis",
    "El Gran Derbi"
   ],
   [
    "Atlético Madrid",
    ""
   ],
   [
    "Barcelona",
    ""
   ],
   [
    "Real Madrid",
    ""
   ],
   [
    "Valencia",
    ""
   ],
   [
    "Málaga",
    ""
   ]
  ],
  "real betis": [
   [
    "Sevilla",
    "El Gran Derbi"
   ],
   [
    "Valencia",
    ""
   ],
   [
    "Málaga",
    ""
   ],
   [
    "Cádiz",
    ""
   ],
   [
    "Córdoba",
    ""
   ]
  ],
  "atletico madrid": [
   [
    "Real Madrid",
    "El Derbi de Madrid"
   ],
   [
    "Barcelona",
    "El Otro Clásico"
   ],
   [
    "Sevilla",
    ""
   ],
   [
    "Athletic Club",
    ""
   ],
   [
    "Rayo",
    ""
   ],
   [
    "Getafe",
    ""
   ]
  ],
  "espanyol": [
   [
    "Barcelona",
    "Derbi barceloní"
   ],
   [
    "Girona",
    ""
   ],
   [
    "Gimnàstic de Tarragona",
    ""
   ]
  ],
  "athletic club": [
   [
    "Real Sociedad",
    "Euskal derbia"
   ],
   [
    "Real Madrid",
    "El Viejo Clásico"
   ],
   [
    "Alavés",
    "Basque derby"
   ],
   [
    "Barcelona",
    ""
   ],
   [
    "Osasuna",
    ""
   ],
   [
    "Atlético Madrid",
    ""
   ],
   [
    "Racing",
    "Derbi del Cantábrico"
   ],
   [
    "Eibar",
    ""
   ]
  ],
  "real sociedad": [
   [
    "Athletic Club",
    "Euskal derbia"
   ],
   [
    "Alavés",
    "Basque derby"
   ],
   [
    "Osasuna",
    ""
   ],
   [
    "Eibar",
    ""
   ]
  ],
  "celta vigo": [
   [
    "Deportivo",
    "O noso derbi"
   ],
   [
    "Racing",
    ""
   ],
   [
    "Pontevedra",
    ""
   ]
  ],
  "valencia": [
   [
    "Levante",
    "Derbi de València"
   ],
   [
    "Barcelona",
    ""
   ],
   [
    "Real Madrid",
    ""
   ],
   [
    "Real Betis",
    ""
   ],
   [
    "Sevilla",
    ""
   ],
   [
    "Elche",
    "Derbi de la Comunitat"
   ],
   [
    "Villarreal",
    "Derbi de la Comunitat"
   ]
  ],
  "villarreal": [
   [
    "Valencia",
    "Derbi de la Comunitat"
   ],
   [
    "Elche",
    ""
   ]
  ],
  "paris saint germain": [
   [
    "Olympique de Marseille",
    "Le Classique"
   ],
   [
    "Paris FC",
    "Derby de Paris"
   ],
   [
    "Lyon",
    ""
   ],
   [
    "Barcelona",
    ""
   ],
   [
    "Bayern Munich",
    ""
   ],
   [
    "Lille",
    ""
   ],
   [
    "Manchester City",
    ""
   ],
   [
    "Arsenal",
    ""
   ]
  ],
  "olympique de marseille": [
   [
    "Paris Saint-Germain",
    "Le Classique"
   ],
   [
    "Lyon",
    "Choc de la Ligue"
   ],
   [
    "Nice",
    "Derby de la Provence"
   ],
   [
    "Saint-Étienne",
    ""
   ],
   [
    "Bordeaux",
    ""
   ]
  ],
  "lyon": [
   [
    "Olympique de Marseille",
    "Choc de la Ligue"
   ],
   [
    "Paris Saint-Germain",
    ""
   ],
   [
    "AS Monaco",
    ""
   ],
   [
    "Saint-Étienne",
    ""
   ],
   [
    "Grenoble",
    ""
   ]
  ],
  "lens": [
   [
    "Lille",
    "Derby du Nord"
   ],
   [
    "Arras",
    ""
   ],
   [
    "Valenciennes",
    ""
   ]
  ],
  "lille": [
   [
    "Lens",
    "Derby du Nord"
   ],
   [
    "Paris Saint-Germain",
    ""
   ],
   [
    "Valenciennes",
    ""
   ],
   [
    "Amiens",
    ""
   ]
  ],
  "as monaco": [
   [
    "Nice",
    "Derby de la Côte d’Azur"
   ],
   [
    "Lyon",
    ""
   ],
   [
    "Paris Saint-Germain",
    ""
   ]
  ],
  "nice": [
   [
    "AS Monaco",
    "Derby de la Côte d’Azur"
   ],
   [
    "Olympique de Marseille",
    "Derby de la Provence"
   ]
  ],
  "stade rennais": [
   [
    "Lorient",
    "Derby breton"
   ],
   [
    "Brest",
    "Derby breton"
   ],
   [
    "Angers",
    ""
   ],
   [
    "Nantes",
    ""
   ],
   [
    "Guingamp",
    ""
   ]
  ],
  "bayern munich": [
   [
    "Borussia Dortmund",
    "Der Klassiker"
   ],
   [
    "Hamburger SV",
    "Nord-Süd-Gipfel"
   ],
   [
    "Werder",
    "Nord-Süd Klassiker"
   ],
   [
    "Real Madrid",
    ""
   ],
   [
    "VfB Stuttgart",
    "Südderby"
   ],
   [
    "Schalke 04",
    ""
   ],
   [
    "Barcelona",
    ""
   ],
   [
    "Paris Saint-Germain",
    ""
   ]
  ],
  "borussia dortmund": [
   [
    "Bayern Munich",
    "Der Klassiker"
   ],
   [
    "Schalke 04",
    "Revierderby"
   ],
   [
    "Borussia Mönchengladbach",
    "Borussen-Derby"
   ],
   [
    "RB Leipzig",
    ""
   ],
   [
    "Bayer Leverkusen",
    ""
   ],
   [
    "Bochum",
    ""
   ],
   [
    "Duisburg",
    ""
   ]
  ],
  "schalke 04": [
   [
    "Borussia Dortmund",
    "Revierderby"
   ],
   [
    "Bayern Munich",
    ""
   ],
   [
    "Bochum",
    ""
   ],
   [
    "Rot-Weiss Essen",
    ""
   ]
  ],
  "hamburger sv": [
   [
    "Werder",
    "Nordderby"
   ],
   [
    "Bayern Munich",
    "Nord-Süd-Gipfel"
   ],
   [
    "FC St. Pauli",
    ""
   ]
  ],
  "borussia monchengladbach": [
   [
    "Köln",
    "Rheinderby"
   ],
   [
    "Borussia Dortmund",
    "Borussen-Derby"
   ],
   [
    "Bayer Leverkusen",
    "Rheinland-Derby"
   ],
   [
    "Fortuna Düsseldorf",
    ""
   ]
  ],
  "eintracht frankfurt": [
   [
    "Mainz 05",
    "Rhein-Main-Derby"
   ],
   [
    "Kickers Offenbach",
    ""
   ],
   [
    "1. FC Kaiserslautern",
    ""
   ]
  ],
  "vfb stuttgart": [
   [
    "Bayern Munich",
    "Südderby"
   ],
   [
    "SC Freiburg",
    "Baden-Schwaben-Derby"
   ],
   [
    "Hoffenheim",
    ""
   ],
   [
    "Augsburg",
    "Schwabenderby"
   ],
   [
    "Karlsruher SC",
    ""
   ],
   [
    "Stuttgarter Kickers",
    ""
   ]
  ],
  "bayer leverkusen": [
   [
    "Köln",
    "Rheinderby"
   ],
   [
    "Bayern Munich",
    ""
   ],
   [
    "Borussia Mönchengladbach",
    "Rheinland-Derby"
   ],
   [
    "Borussia Dortmund",
    ""
   ],
   [
    "Fortuna Düsseldorf",
    ""
   ]
  ],
  "sc freiburg": [
   [
    "VfB Stuttgart",
    "Baden-Schwaben-Derby"
   ],
   [
    "Hoffenheim",
    ""
   ],
   [
    "Karlsruher SC",
    ""
   ]
  ],
  "rb leipzig": [
   [
    "Borussia Dortmund",
    ""
   ],
   [
    "Bayern Munich",
    ""
   ],
   [
    "Dynamo Dresden",
    ""
   ],
   [
    "Lokomotive Leipzig",
    ""
   ]
  ],
  "inter milan": [
   [
    "AC Milan",
    "Derby della Madonnina"
   ],
   [
    "Juventus",
    "Derby d’Italia"
   ],
   [
    "Napoli",
    ""
   ],
   [
    "Barcelona",
    ""
   ],
   [
    "Real Madrid",
    ""
   ],
   [
    "Bayern Munich",
    ""
   ]
  ],
  "ac milan": [
   [
    "Inter Milan",
    "Derby della Madonnina"
   ],
   [
    "Juventus",
    ""
   ],
   [
    "Napoli",
    ""
   ],
   [
    "Como",
    ""
   ],
   [
    "Monza",
    ""
   ]
  ],
  "roma": [
   [
    "Lazio",
    "Derby della Capitale"
   ],
   [
    "Napoli",
    "Derby del Sole"
   ],
   [
    "Juventus",
    ""
   ],
   [
    "Barcelona",
    ""
   ]
  ],
  "lazio": [
   [
    "Roma",
    "Derby della Capitale"
   ],
   [
    "Juventus",
    ""
   ]
  ],
  "juventus": [
   [
    "Torino",
    "Derby della Mole"
   ],
   [
    "Inter Milan",
    "Derby d’Italia"
   ],
   [
    "AC Milan",
    ""
   ],
   [
    "Napoli",
    ""
   ],
   [
    "Fiorentina",
    ""
   ],
   [
    "Roma",
    ""
   ],
   [
    "Lazio",
    ""
   ]
  ],
  "torino": [
   [
    "Juventus",
    "Derby della Mole"
   ]
  ],
  "napoli": [
   [
    "Roma",
    "Derby del Sole"
   ],
   [
    "Juventus",
    ""
   ],
   [
    "Inter Milan",
    ""
   ],
   [
    "AC Milan",
    ""
   ],
   [
    "Salernitana",
    ""
   ],
   [
    "Avellino",
    ""
   ]
  ],
  "fiorentina": [
   [
    "Juventus",
    ""
   ],
   [
    "Bologna",
    "Derby dell’Appennino"
   ],
   [
    "Siena",
    ""
   ],
   [
    "Empoli",
    ""
   ],
   [
    "Pisa",
    ""
   ]
  ],
  "bologna": [
   [
    "Parma",
    "Derby dell’Emilia"
   ],
   [
    "Fiorentina",
    "Derby dell’Appennino"
   ],
   [
    "Atalanta",
    ""
   ],
   [
    "Sassuolo",
    ""
   ],
   [
    "Modena",
    ""
   ],
   [
    "SPAL",
    ""
   ]
  ],
  "atalanta": [
   [
    "Bologna",
    ""
   ],
   [
    "Como",
    ""
   ],
   [
    "Monza",
    ""
   ],
   [
    "Brescia",
    ""
   ]
  ],
  "genoa": [
   [
    "Sampdoria",
    ""
   ]
  ],
  "corinthians": [
   [
    "Palmeiras",
    "Derby Paulista"
   ],
   [
    "São Paulo",
    "Clássico Majestoso"
   ],
   [
    "Santos FC",
    "Clássico Alvinegro"
   ],
   [
    "Flamengo",
    ""
   ],
   [
    "Guarani",
    ""
   ],
   [
    "Ponte Preta",
    ""
   ]
  ],
  "palmeiras": [
   [
    "Corinthians",
    "Derby Paulista"
   ],
   [
    "São Paulo",
    "Choque-Rei"
   ],
   [
    "Flamengo",
    ""
   ],
   [
    "Santos FC",
    "Clássico da Saudade"
   ],
   [
    "Vasco da Gama",
    ""
   ],
   [
    "Atlético Mineiro",
    ""
   ],
   [
    "Cruzeiro",
    ""
   ],
   [
    "Botafogo",
    ""
   ]
  ],
  "flamengo": [
   [
    "Fluminense",
    "Fla-Flu"
   ],
   [
    "Vasco da Gama",
    "Clássico dos Milhões"
   ],
   [
    "Botafogo",
    "Clássico da Rivalidade"
   ],
   [
    "Palmeiras",
    ""
   ],
   [
    "Corinthians",
    ""
   ]
  ],
  "fluminense": [
   [
    "Flamengo",
    "Fla-Flu"
   ],
   [
    "Vasco da Gama",
    "Clássico das Laranjeiras"
   ],
   [
    "Botafogo",
    "Clássico Vovô"
   ]
  ],
  "vasco da gama": [
   [
    "Flamengo",
    "Clássico dos Milhões"
   ],
   [
    "Fluminense",
    "Clássico das Laranjeiras"
   ],
   [
    "Botafogo",
    "Clássico da Colina"
   ],
   [
    "Palmeiras",
    ""
   ]
  ],
  "botafogo": [
   [
    "Flamengo",
    "Clássico da Rivalidade"
   ],
   [
    "Vasco da Gama",
    "Clássico da Colina"
   ],
   [
    "Fluminense",
    "Clássico Vovô"
   ],
   [
    "Palmeiras",
    ""
   ]
  ],
  "gremio": [
   [
    "Internacional",
    "Gre-Nal"
   ],
   [
    "Juventude",
    ""
   ],
   [
    "Caxias",
    ""
   ]
  ],
  "internacional": [
   [
    "Grêmio",
    "Gre-Nal"
   ],
   [
    "Juventude",
    ""
   ],
   [
    "Caxias",
    ""
   ]
  ],
  "atletico mineiro": [
   [
    "Cruzeiro",
    "Clássico Mineiro"
   ],
   [
    "Palmeiras",
    ""
   ],
   [
    "América Mineiro",
    ""
   ],
   [
    "Villa Nova",
    ""
   ]
  ],
  "cruzeiro": [
   [
    "Atlético Mineiro",
    "Clássico Mineiro"
   ],
   [
    "Palmeiras",
    ""
   ],
   [
    "América Mineiro",
    ""
   ]
  ],
  "sao paulo": [
   [
    "Corinthians",
    "Clássico Majestoso"
   ],
   [
    "Palmeiras",
    "Choque-Rei"
   ],
   [
    "Santos FC",
    "Clássico San-São"
   ],
   [
    "Guarani",
    ""
   ],
   [
    "Ponte Preta",
    ""
   ]
  ],
  "santos fc": [
   [
    "Corinthians",
    "Clássico Alvinegro"
   ],
   [
    "Palmeiras",
    "Clássico da Saudade"
   ],
   [
    "São Paulo",
    "Clássico San-São"
   ],
   [
    "Jabaquara",
    ""
   ],
   [
    "Portuguesa",
    ""
   ]
  ],
  "boca juniors": [
   [
    "River Plate",
    "Superclásico"
   ],
   [
    "Racing Club",
    ""
   ],
   [
    "Independiente",
    "Clásico de la fecha"
   ],
   [
    "San Lorenzo",
    ""
   ],
   [
    "Lanús",
    ""
   ]
  ],
  "river plate": [
   [
    "Boca Juniors",
    "Superclásico"
   ],
   [
    "Racing Club",
    ""
   ],
   [
    "Independiente",
    ""
   ],
   [
    "San Lorenzo",
    ""
   ],
   [
    "Vélez Sarsfield",
    ""
   ]
  ],
  "independiente": [
   [
    "Racing Club",
    "Clásico de Avellaneda"
   ],
   [
    "Boca Juniors",
    "Clásico de la fecha"
   ],
   [
    "River Plate",
    ""
   ],
   [
    "San Lorenzo",
    ""
   ]
  ],
  "racing club": [
   [
    "Independiente",
    "Clásico de Avellaneda"
   ],
   [
    "Boca Juniors",
    ""
   ],
   [
    "River Plate",
    ""
   ],
   [
    "San Lorenzo",
    ""
   ]
  ],
  "rosario central": [
   [
    "Newell's Old Boys",
    "Clásico rosarino"
   ]
  ],
  "newell s old boys": [
   [
    "Rosario Central",
    "Clásico rosarino"
   ]
  ],
  "estudiantes": [
   [
    "Gimnasia LP",
    "Clásico platense"
   ]
  ],
  "san lorenzo": [
   [
    "Huracán",
    "Clásico porteño"
   ],
   [
    "Independiente",
    ""
   ],
   [
    "Boca Juniors",
    ""
   ],
   [
    "River Plate",
    ""
   ],
   [
    "Racing Club",
    ""
   ]
  ],
  "velez sarsfield": [
   [
    "Argentinos Jrs",
    ""
   ],
   [
    "River Plate",
    ""
   ],
   [
    "Ferro Carril Oeste",
    ""
   ],
   [
    "Chacarita Juniors",
    ""
   ]
  ],
  "benfica": [
   [
    "Sporting CP",
    "O Clássico de Lisboa"
   ],
   [
    "Porto",
    "O Clássico"
   ]
  ],
  "sporting cp": [
   [
    "Benfica",
    "O Clássico de Lisboa"
   ],
   [
    "Porto",
    ""
   ]
  ],
  "porto": [
   [
    "Benfica",
    "O Clássico"
   ],
   [
    "Sporting CP",
    ""
   ]
  ],
  "club brugge": [
   [
    "Anderlecht",
    ""
   ],
   [
    "Standard Liège",
    ""
   ]
  ],
  "union saint gilloise": [
   [
    "Anderlecht",
    ""
   ]
  ]
 },
 "men": {
  "argentina": [
   [
    "Brazil",
    "Superclásico de las Américas"
   ],
   [
    "Uruguay",
    "Río de la Plata derby"
   ],
   [
    "England",
    ""
   ],
   [
    "France",
    ""
   ],
   [
    "Germany",
    ""
   ],
   [
    "Netherlands",
    ""
   ],
   [
    "Colombia",
    ""
   ],
   [
    "Mexico",
    ""
   ]
  ],
  "brazil": [
   [
    "Argentina",
    "Superclásico de las Américas"
   ],
   [
    "Uruguay",
    ""
   ],
   [
    "Germany",
    ""
   ],
   [
    "France",
    ""
   ],
   [
    "Portugal",
    ""
   ],
   [
    "Croatia",
    ""
   ]
  ],
  "united states of america": [
   [
    "Mexico",
    "CONCACAF Clásico"
   ],
   [
    "England",
    ""
   ],
   [
    "Netherlands",
    ""
   ],
   [
    "Canada",
    ""
   ],
   [
    "IR Iran",
    ""
   ]
  ],
  "mexico": [
   [
    "United States of America",
    "CONCACAF Clásico"
   ],
   [
    "Argentina",
    ""
   ],
   [
    "Canada",
    ""
   ],
   [
    "Costa Rica",
    ""
   ],
   [
    "Honduras",
    ""
   ]
  ],
  "spain": [
   [
    "Portugal",
    "Iberian derby"
   ],
   [
    "France",
    ""
   ],
   [
    "Italy",
    ""
   ],
   [
    "Germany",
    ""
   ],
   [
    "England",
    ""
   ],
   [
    "Morocco",
    ""
   ]
  ],
  "portugal": [
   [
    "Spain",
    "Iberian derby"
   ],
   [
    "France",
    ""
   ],
   [
    "Brazil",
    ""
   ],
   [
    "Germany",
    ""
   ],
   [
    "Netherlands",
    ""
   ],
   [
    "Uruguay",
    ""
   ]
  ],
  "uruguay": [
   [
    "Argentina",
    "Río de la Plata derby"
   ],
   [
    "Brazil",
    ""
   ],
   [
    "Portugal",
    ""
   ],
   [
    "Colombia",
    ""
   ],
   [
    "Paraguay",
    ""
   ],
   [
    "Chile",
    ""
   ]
  ],
  "germany": [
   [
    "Netherlands",
    ""
   ],
   [
    "England",
    ""
   ],
   [
    "Brazil",
    ""
   ],
   [
    "Spain",
    ""
   ],
   [
    "France",
    ""
   ],
   [
    "Italy",
    ""
   ],
   [
    "Argentina",
    ""
   ],
   [
    "Austria",
    ""
   ]
  ],
  "netherlands": [
   [
    "Germany",
    ""
   ],
   [
    "Belgium",
    "Low Countries derby"
   ],
   [
    "Argentina",
    ""
   ],
   [
    "Portugal",
    ""
   ],
   [
    "United States of America",
    ""
   ]
  ],
  "england": [
   [
    "Germany",
    ""
   ],
   [
    "Argentina",
    ""
   ],
   [
    "Spain",
    ""
   ],
   [
    "Italy",
    ""
   ],
   [
    "France",
    ""
   ],
   [
    "Croatia",
    ""
   ],
   [
    "United States of America",
    ""
   ],
   [
    "Scotland",
    ""
   ]
  ],
  "japan": [
   [
    "Korea Republic",
    ""
   ],
   [
    "Australia",
    ""
   ],
   [
    "IR Iran",
    ""
   ],
   [
    "China PR",
    ""
   ]
  ],
  "korea republic": [
   [
    "Japan",
    ""
   ],
   [
    "Australia",
    ""
   ],
   [
    "IR Iran",
    ""
   ],
   [
    "North Korea",
    ""
   ]
  ],
  "belgium": [
   [
    "Netherlands",
    "Low Countries derby"
   ],
   [
    "France",
    ""
   ]
  ],
  "france": [
   [
    "Spain",
    ""
   ],
   [
    "Argentina",
    ""
   ],
   [
    "Germany",
    ""
   ],
   [
    "Portugal",
    ""
   ],
   [
    "Brazil",
    ""
   ],
   [
    "Italy",
    ""
   ],
   [
    "Belgium",
    ""
   ],
   [
    "Morocco",
    ""
   ]
  ],
  "italy": [
   [
    "Spain",
    ""
   ],
   [
    "Germany",
    ""
   ],
   [
    "Croatia",
    ""
   ],
   [
    "France",
    ""
   ],
   [
    "England",
    ""
   ],
   [
    "Switzerland",
    ""
   ]
  ],
  "morocco": [
   [
    "Spain",
    ""
   ],
   [
    "France",
    ""
   ],
   [
    "Egypt",
    ""
   ],
   [
    "Senegal",
    ""
   ],
   [
    "Croatia",
    ""
   ],
   [
    "Algeria",
    ""
   ],
   [
    "Tunisia",
    ""
   ]
  ],
  "croatia": [
   [
    "Italy",
    ""
   ],
   [
    "Germany",
    ""
   ],
   [
    "France",
    ""
   ],
   [
    "England",
    ""
   ],
   [
    "Brazil",
    ""
   ],
   [
    "Argentina",
    ""
   ],
   [
    "Morocco",
    ""
   ],
   [
    "Serbia",
    ""
   ]
  ],
  "austria": [
   [
    "Germany",
    ""
   ]
  ],
  "egypt": [
   [
    "Morocco",
    ""
   ],
   [
    "Senegal",
    ""
   ],
   [
    "Algeria",
    ""
   ]
  ],
  "australia": [
   [
    "Japan",
    ""
   ],
   [
    "Korea Republic",
    ""
   ],
   [
    "New Zealand",
    ""
   ]
  ],
  "colombia": [
   [
    "Argentina",
    ""
   ],
   [
    "Uruguay",
    ""
   ],
   [
    "Ecuador",
    ""
   ],
   [
    "Venezuela",
    ""
   ],
   [
    "Peru",
    ""
   ]
  ],
  "senegal": [
   [
    "Morocco",
    ""
   ],
   [
    "Egypt",
    ""
   ]
  ],
  "nigeria": [
   [
    "Ivory Coast",
    ""
   ],
   [
    "Ghana",
    ""
   ],
   [
    "Cameroon",
    ""
   ]
  ],
  "ivory coast": [
   [
    "Nigeria",
    ""
   ],
   [
    "Ghana",
    ""
   ],
   [
    "Cameroon",
    ""
   ]
  ],
  "ir iran": [
   [
    "Korea Republic",
    ""
   ],
   [
    "Japan",
    ""
   ],
   [
    "United States of America",
    ""
   ],
   [
    "Iraq",
    ""
   ],
   [
    "Saudi Arabia",
    ""
   ]
  ],
  "canada": [
   [
    "United States of America",
    ""
   ],
   [
    "Mexico",
    ""
   ]
  ],
  "norway": [
   [
    "Denmark",
    ""
   ],
   [
    "Sweden",
    ""
   ]
  ],
  "denmark": [
   [
    "Norway",
    ""
   ],
   [
    "Sweden",
    ""
   ]
  ],
  "switzerland": [
   [
    "Italy",
    ""
   ]
  ],
  "ecuador": [
   [
    "Colombia",
    ""
   ],
   [
    "Peru",
    ""
   ],
   [
    "Chile",
    ""
   ]
  ]
 }
};
