// The clubs on the site: [Wikipedia article title, country].
// The national teams (all 211 FIFA men's teams and all 211 FIFA women's teams)
// are read from Wikipedia's own lists by tools/fetch-teams.js, so this file only
// has to carry the clubs, for which no single complete list exists.
const CLUBS = [
  // England and Scotland
  ['Arsenal F.C.', 'England'], ['Aston Villa F.C.', 'England'], ['AFC Bournemouth', 'England'],
  ['Brentford F.C.', 'England'], ['Brighton & Hove Albion F.C.', 'England'], ['Chelsea F.C.', 'England'],
  ['Crystal Palace F.C.', 'England'], ['Everton F.C.', 'England'], ['Fulham F.C.', 'England'],
  ['Ipswich Town F.C.', 'England'], ['Leeds United', 'England'], ['Leicester City F.C.', 'England'],
  ['Liverpool F.C.', 'England'], ['Manchester City F.C.', 'England'], ['Manchester United F.C.', 'England'],
  ['Newcastle United F.C.', 'England'], ['Nottingham Forest F.C.', 'England'], ['Sheffield United F.C.', 'England'],
  ['Southampton F.C.', 'England'], ['Sunderland A.F.C.', 'England'], ['Tottenham Hotspur F.C.', 'England'],
  ['West Bromwich Albion F.C.', 'England'], ['West Ham United F.C.', 'England'], ['Wolverhampton Wanderers F.C.', 'England'],
  ['Celtic F.C.', 'Scotland'], ['Rangers F.C.', 'Scotland'], ['Heart of Midlothian F.C.', 'Scotland'],
  ['Aberdeen F.C.', 'Scotland'], ['Hibernian F.C.', 'Scotland'],
  // Spain
  ['Real Madrid CF', 'Spain'], ['FC Barcelona', 'Spain'], ['Atlético Madrid', 'Spain'], ['Sevilla FC', 'Spain'],
  ['Valencia CF', 'Spain'], ['Villarreal CF', 'Spain'], ['Real Betis', 'Spain'], ['Real Sociedad', 'Spain'],
  ['Athletic Bilbao', 'Spain'], ['RC Celta de Vigo', 'Spain'], ['RCD Espanyol', 'Spain'],
  // Italy
  ['Inter Milan', 'Italy'], ['AC Milan', 'Italy'], ['Juventus FC', 'Italy'], ['SSC Napoli', 'Italy'],
  ['AS Roma', 'Italy'], ['SS Lazio', 'Italy'], ['Atalanta B.C.', 'Italy'], ['ACF Fiorentina', 'Italy'],
  ['Bologna FC 1909', 'Italy'], ['Torino FC', 'Italy'], ['Genoa CFC', 'Italy'],
  // Germany
  ['FC Bayern Munich', 'Germany'], ['Borussia Dortmund', 'Germany'], ['Bayer 04 Leverkusen', 'Germany'],
  ['RB Leipzig', 'Germany'], ['VfB Stuttgart', 'Germany'], ['Eintracht Frankfurt', 'Germany'],
  ['Borussia Mönchengladbach', 'Germany'], ['VfL Wolfsburg', 'Germany'], ['SC Freiburg', 'Germany'],
  ['Hamburger SV', 'Germany'], ['FC Schalke 04', 'Germany'], ['Werder Bremen', 'Germany'],
  // France and Monaco
  ['Paris Saint-Germain FC', 'France'], ['Olympique Marseille', 'France'], ['AS Monaco FC', 'Monaco'],
  ['Olympique Lyonnais', 'France'], ['Lille OSC', 'France'], ['OGC Nice', 'France'],
  ['Stade Rennais FC', 'France'], ['RC Lens', 'France'], ['AS Saint-Étienne', 'France'],
  // Netherlands, Belgium, Portugal
  ['AFC Ajax', 'Netherlands'], ['PSV Eindhoven', 'Netherlands'], ['Feyenoord', 'Netherlands'],
  ['AZ Alkmaar', 'Netherlands'], ['FC Utrecht', 'Netherlands'], ['FC Twente', 'Netherlands'],
  ['R.S.C. Anderlecht', 'Belgium'], ['Club Brugge KV', 'Belgium'], ['KRC Genk', 'Belgium'],
  ['KAA Gent', 'Belgium'], ['Royale Union Saint-Gilloise', 'Belgium'],
  ['S.L. Benfica', 'Portugal'], ['FC Porto', 'Portugal'], ['Sporting CP', 'Portugal'],
  ['S.C. Braga', 'Portugal'], ['Vitória S.C.', 'Portugal'],
  // Turkey, Greece, Austria, Switzerland
  ['Galatasaray S.K. (football)', 'Turkey'], ['Fenerbahçe S.K. (football)', 'Turkey'], ['Beşiktaş J.K.', 'Turkey'], ['Trabzonspor', 'Turkey'],
  ['Olympiacos F.C.', 'Greece'], ['Panathinaikos F.C.', 'Greece'], ['AEK Athens F.C.', 'Greece'], ['PAOK FC', 'Greece'],
  ['SK Rapid Wien', 'Austria'], ['FK Austria Wien', 'Austria'], ['FC Red Bull Salzburg', 'Austria'], ['SK Sturm Graz', 'Austria'],
  ['BSC Young Boys', 'Switzerland'], ['FC Basel', 'Switzerland'], ['Servette FC', 'Switzerland'], ['FC Zürich', 'Switzerland'],
  // Scandinavia and Finland
  ['FC Copenhagen', 'Denmark'], ['FC Midtjylland', 'Denmark'], ['Brøndby IF', 'Denmark'], ['Aarhus Gymnastikforening', 'Denmark'],
  ['Malmö FF', 'Sweden'], ['AIK Fotboll', 'Sweden'], ['IFK Göteborg', 'Sweden'], ['Djurgårdens IF', 'Sweden'],
  ['Rosenborg BK', 'Norway'], ['FK Bodø/Glimt', 'Norway'], ['Viking FK', 'Norway'], ['SK Brann', 'Norway'], ['Molde FK', 'Norway'],
  ['Helsingin Jalkapalloklubi', 'Finland'], ['Kuopion Palloseura', 'Finland'],
  // Central and Eastern Europe
  ['Legia Warsaw', 'Poland'], ['Lech Poznań', 'Poland'], ['Wisła Kraków', 'Poland'], ['Górnik Zabrze', 'Poland'], ['Raków Częstochowa', 'Poland'],
  ['AC Sparta Prague', 'Czech Republic'], ['SK Slavia Prague', 'Czech Republic'], ['FC Viktoria Plzeň', 'Czech Republic'],
  ['Dynamo Kyiv', 'Ukraine'], ['Shakhtar Donetsk', 'Ukraine'],
  ['FCSB', 'Romania'], ['CFR Cluj', 'Romania'], ['FC Dinamo București', 'Romania'],
  ['Ferencvárosi TC', 'Hungary'], ['Újpest FC', 'Hungary'],
  ['Red Star Belgrade', 'Serbia'], ['FK Partizan', 'Serbia'],
  ['GNK Dinamo Zagreb', 'Croatia'], ['HNK Hajduk Split', 'Croatia'], ['HNK Rijeka', 'Croatia'],
  ['PFC Ludogorets Razgrad', 'Bulgaria'], ['PFC CSKA Sofia', 'Bulgaria'], ['PFC Levski Sofia', 'Bulgaria'],
  ['FC Zenit Saint Petersburg', 'Russia'], ['FC Spartak Moscow', 'Russia'], ['PFC CSKA Moscow', 'Russia'],
  ['FC Krasnodar', 'Russia'], ['FC Lokomotiv Moscow', 'Russia'],
  ['FC Dinamo Tbilisi', 'Georgia'], ['NK Maribor', 'Slovenia'], ['NK Olimpija Ljubljana', 'Slovenia'],
  ['ŠK Slovan Bratislava', 'Slovakia'], ['Maccabi Tel Aviv F.C.', 'Israel'], ['Maccabi Haifa F.C.', 'Israel'],
  ['APOEL FC', 'Cyprus'],
  // North and Central America
  ['Inter Miami CF', 'United States'], ['LA Galaxy', 'United States'], ['Los Angeles FC', 'United States'],
  ['New York City FC', 'United States'], ['Atlanta United FC', 'United States'], ['Seattle Sounders FC', 'United States'],
  ['Toronto FC', 'Canada'], ['Columbus Crew', 'United States'], ['FC Cincinnati', 'United States'],
  ['Club América', 'Mexico'], ['C.D. Guadalajara', 'Mexico'], ['Cruz Azul', 'Mexico'], ['C.F. Monterrey', 'Mexico'],
  ['Tigres UANL', 'Mexico'], ['Pumas UNAM', 'Mexico'], ['Deportivo Toluca F.C.', 'Mexico'],
  ['Saprissa', 'Costa Rica'], ['Alajuelense', 'Costa Rica'], ['C.S. Herediano', 'Costa Rica'],
  ['Club Deportivo Olimpia', 'Honduras'], ['F.C. Motagua', 'Honduras'],
  ['Comunicaciones F.C.', 'Guatemala'], ['C.S.D. Municipal', 'Guatemala'],
  ['Tauro F.C.', 'Panama'],
  // South America
  ['CR Flamengo', 'Brazil'], ['SC Corinthians', 'Brazil'], ['SE Palmeiras', 'Brazil'], ['São Paulo FC', 'Brazil'],
  ['Santos FC', 'Brazil'], ['Grêmio FBPA', 'Brazil'], ['SC Internacional', 'Brazil'], ['Clube Atlético Mineiro', 'Brazil'],
  ['Fluminense FC', 'Brazil'], ['Botafogo FR', 'Brazil'], ['Cruzeiro EC', 'Brazil'], ['CR Vasco da Gama', 'Brazil'],
  ['Boca Juniors', 'Argentina'], ['Club Atlético River Plate', 'Argentina'], ['Racing Club de Avellaneda', 'Argentina'], ['CA Independiente', 'Argentina'],
  ['Club Atlético San Lorenzo de Almagro', 'Argentina'], ['Club Atlético Vélez Sarsfield', 'Argentina'], ['Estudiantes LP', 'Argentina'],
  ['Rosario Central', 'Argentina'], ["Newell's Old Boys", 'Argentina'],
  ['Peñarol', 'Uruguay'], ['Club Nacional de Football', 'Uruguay'],
  ['Olimpia Asunción', 'Paraguay'], ['Cerro Porteño', 'Paraguay'],
  ['Colo-Colo', 'Chile'], ['Universidad de Chile', 'Chile'], ['Club Deportivo Universidad Católica', 'Chile'],
  ['Atlético Nacional', 'Colombia'], ['Millonarios F.C.', 'Colombia'], ['América de Cali', 'Colombia'],
  ['Junior Barranquilla', 'Colombia'], ['Independiente Santa Fe', 'Colombia'],
  ['Barcelona S.C.', 'Ecuador'], ['Club Sport Emelec', 'Ecuador'], ['L.D.U. Quito', 'Ecuador'], ['Independiente del Valle', 'Ecuador'],
  ['Alianza Lima', 'Peru'], ['Universitario de Deportes', 'Peru'], ['Sporting Cristal', 'Peru'],
  ['Club Bolívar', 'Bolivia'], ['The Strongest', 'Bolivia'],
  ['Caracas FC', 'Venezuela'],
  // Asia and Oceania
  ['Vissel Kobe', 'Japan'], ['Kashima Antlers', 'Japan'], ['Urawa Red Diamonds', 'Japan'],
  ['Yokohama F. Marinos', 'Japan'], ['Kawasaki Frontale', 'Japan'], ['Sanfrecce Hiroshima', 'Japan'],
  ['Gamba Osaka', 'Japan'], ['Cerezo Osaka', 'Japan'], ['Machida Zelvia', 'Japan'],
  ['Jeonbuk Hyundai Motors', 'South Korea'], ['Ulsan HD FC', 'South Korea'], ['Pohang Steelers', 'South Korea'],
  ['FC Seoul', 'South Korea'], ['Gangwon FC', 'South Korea'],
  ['Shanghai Port F.C.', 'China'], ['Beijing Guoan F.C.', 'China'], ['Shandong Taishan F.C.', 'China'],
  ['Shanghai Shenhua F.C.', 'China'],
  ['Sydney FC', 'Australia'], ['Melbourne Victory FC', 'Australia'], ['Central Coast Mariners', 'Australia'],
  ['Brisbane Roar FC', 'Australia'], ['Adelaide United FC', 'Australia'], ['Perth Glory FC', 'Australia'],
  ['Western Sydney Wanderers FC', 'Australia'], ['Melbourne City FC', 'Australia'],
  ['Auckland City FC', 'New Zealand'], ['Wellington Phoenix FC', 'New Zealand'],
  ['Mohun Bagan Super Giant', 'India'], ['East Bengal FC', 'India'], ['Kerala Blasters FC', 'India'],
  ['Al-Hilal SFC', 'Saudi Arabia'], ['Al-Nassr FC', 'Saudi Arabia'], ['Al-Ittihad Club (Jeddah)', 'Saudi Arabia'], ['Al-Ahli Saudi FC', 'Saudi Arabia'],
  ['Al-Sadd SC', 'Qatar'], ['Al-Duhail SC', 'Qatar'], ['Al-Rayyan SC', 'Qatar'],
  ['Al-Ain FC', 'United Arab Emirates'], ['Shabab Al-Ahli Club', 'United Arab Emirates'],
  ['Persepolis F.C.', 'Iran'], ['Esteghlal F.C.', 'Iran'], ['Sepahan S.C.', 'Iran'],
  ['Pakhtakor Tashkent FK', 'Uzbekistan'], ['FC Nasaf', 'Uzbekistan'],
  ['Buriram United F.C.', 'Thailand'], ['Bangkok United F.C.', 'Thailand'],
  ["Johor Darul Ta'zim F.C.", 'Malaysia'],
  ['Persib Bandung', 'Indonesia'], ['Persija Jakarta', 'Indonesia'],
  ['Hanoi FC', 'Vietnam'],
  // Africa
  ['Al Ahly SC', 'Egypt'], ['Zamalek SC', 'Egypt'], ['Pyramids FC', 'Egypt'],
  ['Raja CA', 'Morocco'], ['Wydad AC', 'Morocco'], ['AS FAR', 'Morocco'],
  ['Espérance de Tunis', 'Tunisia'], ['Club Africain', 'Tunisia'], ['Étoile du Sahel', 'Tunisia'],
  ['MC Alger', 'Algeria'], ['USM Alger', 'Algeria'], ['CR Belouizdad', 'Algeria'], ['JS Kabylie', 'Algeria'],
  ['Enyimba F.C.', 'Nigeria'],
  ['Asante Kotoko S.C.', 'Ghana'], ['Accra Hearts of Oak S.C.', 'Ghana'],
  ['Mamelodi Sundowns F.C.', 'South Africa'], ['Orlando Pirates', 'South Africa'], ['Kaizer Chiefs', 'South Africa'],
  ['Gor Mahia F.C.', 'Kenya'], ['Simba S.C.', 'Tanzania'], ['Young Africans S.C.', 'Tanzania'],
  ['TP Mazembe', 'DR Congo'], ['ASEC Mimosas', 'Ivory Coast'],
  ['Petro Atlético', 'Angola'], ['ZESCO United F.C.', 'Zambia'],
  ['Al-Hilal Club (Omdurman)', 'Sudan'], ['Al-Merrikh SC', 'Sudan'], ['Gold Coast United FC', 'Australia'],
  // More clubs from the major leagues (added Dec 2026): the rest of each top flight, plus
  // England's best-known Championship clubs.
  // England
  ['Burnley F.C.', 'England'], ['Blackburn Rovers F.C.', 'England'], ['Bolton Wanderers F.C.', 'England'],
  ['Bristol City F.C.', 'England'], ['Charlton Athletic F.C.', 'England'], ['Coventry City F.C.', 'England'],
  ['Derby County F.C.', 'England'], ['Hull City A.F.C.', 'England'], ['Middlesbrough F.C.', 'England'],
  ['Norwich City F.C.', 'England'], ['Queens Park Rangers F.C.', 'England'], ['Sheffield Wednesday F.C.', 'England'],
  ['Stoke City F.C.', 'England'], ['Swansea City A.F.C.', 'England'], ['Watford F.C.', 'England'],
  // France (Ligue 1)
  ['FC Nantes', 'France'], ['Toulouse FC', 'France'], ['RC Strasbourg Alsace', 'France'],
  ['Stade Brestois 29', 'France'], ['AJ Auxerre', 'France'], ['Angers SCO', 'France'],
  ['Le Havre AC', 'France'], ['FC Lorient', 'France'], ['FC Metz', 'France'], ['Paris FC', 'France'],
  // Italy (Serie A, plus Sampdoria)
  ['Cagliari Calcio', 'Italy'], ['Como 1907', 'Italy'], ['Hellas Verona FC', 'Italy'],
  ['US Cremonese', 'Italy'], ['Parma Calcio 1913', 'Italy'], ['Pisa SC', 'Italy'],
  ['US Sassuolo Calcio', 'Italy'], ['Udinese Calcio', 'Italy'], ['US Lecce', 'Italy'], ['UC Sampdoria', 'Italy'],
  // Germany (Bundesliga)
  ['FC Augsburg', 'Germany'], ['1. FC Heidenheim', 'Germany'], ['1. FC Köln', 'Germany'],
  ['1. FSV Mainz 05', 'Germany'], ['FC St. Pauli', 'Germany'], ['TSG 1899 Hoffenheim', 'Germany'],
  ['1. FC Union Berlin', 'Germany'], ['VfL Bochum', 'Germany'],
  // Spain (La Liga, plus Deportivo La Coruña)
  ['Deportivo Alavés', 'Spain'], ['Elche CF', 'Spain'], ['Getafe CF', 'Spain'],
  ['Girona FC', 'Spain'], ['Levante UD', 'Spain'], ['RCD Mallorca', 'Spain'],
  ['CA Osasuna', 'Spain'], ['Real Oviedo', 'Spain'], ['Rayo Vallecano', 'Spain'],
  ['Deportivo de A Coruña', 'Spain'],
  // Netherlands (Eredivisie)
  ['FC Groningen', 'Netherlands'], ['SC Heerenveen', 'Netherlands'], ['Heracles Almelo', 'Netherlands'],
  ['NAC Breda', 'Netherlands'], ['NEC Nijmegen', 'Netherlands'], ['PEC Zwolle', 'Netherlands'],
  ['Sparta Rotterdam', 'Netherlands'], ['SC Telstar', 'Netherlands'], ['FC Volendam', 'Netherlands'],
  ['Fortuna Sittard', 'Netherlands'], ['Go Ahead Eagles', 'Netherlands'], ['Excelsior Rotterdam', 'Netherlands'],
  // Portugal (Primeira Liga)
  ['F.C. Arouca', 'Portugal'], ['Casa Pia A.C.', 'Portugal'], ['G.D. Estoril Praia', 'Portugal'],
  ['F.C. Famalicão', 'Portugal'], ['Gil Vicente F.C.', 'Portugal'], ['Moreirense F.C.', 'Portugal'],
  ['C.D. Nacional', 'Portugal'], ['Rio Ave F.C.', 'Portugal'], ['C.D. Santa Clara', 'Portugal'],
  // Russia (Premier League)
  ['FC Dynamo Moscow', 'Russia'], ['FC Rostov', 'Russia'], ['FC Rubin Kazan', 'Russia'],
  ['FC Akhmat Grozny', 'Russia'], ['PFC Krylia Sovetov Samara', 'Russia'], ['FC Baltika Kaliningrad', 'Russia'],
  // Argentina (Liga Profesional)
  ['Argentinos Juniors', 'Argentina'], ['Club Atlético Belgrano', 'Argentina'],
  ['Club de Gimnasia y Esgrima La Plata', 'Argentina'], ['Club Atlético Huracán', 'Argentina'],
  ['Club Atlético Lanús', 'Argentina'], ['Talleres de Córdoba', 'Argentina'],
  ['Club Atlético Tigre', 'Argentina'], ['Club Atlético Banfield', 'Argentina'],
  // Brazil (Série A)
  ['Esporte Clube Bahia', 'Brazil'], ['Fortaleza Esporte Clube', 'Brazil'],
  ['Red Bull Bragantino', 'Brazil'], ['Ceará Sporting Club', 'Brazil'],
  ['Esporte Clube Juventude', 'Brazil'], ['Mirassol Futebol Clube', 'Brazil'], ['Sport Club do Recife', 'Brazil'],
  // Chile (Primera División)
  ['Audax Italiano', 'Chile'], ['Coquimbo Unido', 'Chile'], ['Everton de Viña del Mar', 'Chile'],
  ['Huachipato FC', 'Chile'], ["O'Higgins F.C.", 'Chile'], ['Club Deportivo Palestino', 'Chile'],
  ['Unión Española', 'Chile'], ['Ñublense', 'Chile'],
  // Mexico (Liga MX)
  ['Club León', 'Mexico'], ['C.F. Pachuca', 'Mexico'], ['Santos Laguna', 'Mexico'],
  ['Atlas F.C.', 'Mexico'], ['Club Necaxa', 'Mexico'], ['Club Tijuana', 'Mexico'], ['Atlético San Luis', 'Mexico']
];

module.exports = { CLUBS };
