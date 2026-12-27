/*
 * Flags of the national teams, drawn as inline SVG so the page stays self-contained.
 * Every flag is 40 units high; w is its width (3:2 unless the real flag is square).
 * Emblems that are intricate in real life (Spain, Mexico, Ecuador, Iran, Egypt, the Soviet Union, Wales, …) are simplified.
 * The first 30 come from the football-rivalries site; the rest were added for this one.
 */
const svg = (w, body) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' 40" aria-hidden="true" focusable="false">' + body + '</svg>';
const R = (x, y, w, h, fill) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"/>';
const C = (cx, cy, r, fill) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"/>';
const P = (d, attrs) => '<path d="' + d + '" ' + attrs + '/>';
const h3 = (top, mid, bot) => svg(60, R(0, 0, 60, 40, mid) + R(0, 0, 60, 13.34, top) + R(0, 26.66, 60, 13.34, bot));
const v3body = (left, mid, right) => R(0, 0, 60, 40, mid) + R(0, 0, 20, 40, left) + R(40, 0, 20, 40, right);
const v3 = (left, mid, right) => svg(60, v3body(left, mid, right));

// a sun: a disc with a ring of short rays
const sun = (cx, cy, r, fill) => C(cx, cy, r, fill) +
  '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 1.62).toFixed(2) + '" fill="none" stroke="' + fill + '" stroke-width="' + (r * 0.5).toFixed(2) + '" stroke-dasharray="' + (r * 0.46).toFixed(2) + ' ' + (r * 0.558).toFixed(2) + '"/>';

// a five-pointed star drawn as a continuous line (the Moroccan pentagram) or filled
const star5 = (cx, cy, r, attrs) => {
  const pts = [0, 2, 4, 1, 3].map(i => {
    const a = (-90 + i * 72) * Math.PI / 180;
    return (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2);
  });
  return P('M' + pts.join('L') + 'Z', attrs);
};

// Union Jack, used in the canton of the Australian flag
const unionJack = R(0, 0, 60, 40, '#012169') +
  P('M0 0L60 40M60 0L0 40', 'stroke="#fff" stroke-width="7"') +
  P('M0 0L60 40M60 0L0 40', 'stroke="#c8102e" stroke-width="3"') +
  R(25, 0, 10, 40, '#fff') + R(0, 15, 60, 10, '#fff') + R(27.5, 0, 5, 40, '#c8102e') + R(0, 17.5, 60, 5, '#c8102e');

// one trigram of the South Korean flag: three bars, each whole or split in two
const trigram = (cx, cy, deg, bars) => {
  const bar = (y, whole) => whole ? R(-4.2, y, 8.4, 1.5, '#111') : R(-4.2, y, 3.6, 1.5, '#111') + R(0.6, y, 3.6, 1.5, '#111');
  return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + deg + ')">' + bars.map((whole, i) => bar(-3.55 + i * 2.8, whole)).join('') + '</g>';
};

module.exports = {
  // Spain: red, yellow, red with a simplified coat of arms
  ESP: svg(60, R(0, 0, 60, 40, '#aa151b') + R(0, 10, 60, 20, '#f1bf00') +
    R(12, 16.5, 2.2, 8, '#c9c9c9') + R(25.8, 16.5, 2.2, 8, '#c9c9c9') + R(15.2, 13.4, 9.6, 14, '#aa151b') + R(16.6, 15, 6.8, 10.8, '#f1bf00') + R(17.6, 10.8, 4.8, 2.2, '#aa151b')),
  // Argentina: light blue, white, light blue with the Sun of May
  ARG: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 0, 60, 13.34, '#74acdf') + R(0, 26.66, 60, 13.34, '#74acdf') + sun(30, 20, 3.1, '#f6b40e')),
  FRA: v3('#002395', '#fff', '#ed2939'),
  // England: St George's Cross
  ENG: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 16, 60, 8, '#ce1124') + R(26, 0, 8, 40, '#ce1124')),
  // Morocco: red with the green pentagram
  MAR: svg(60, R(0, 0, 60, 40, '#c1272d') + star5(30, 20.6, 9.6, 'fill="none" stroke="#006233" stroke-width="1.8"')),
  // Portugal: green and red with the armillary sphere and shield
  POR: svg(60, R(0, 0, 60, 40, '#da291c') + R(0, 0, 24, 40, '#046a38') +
    '<circle cx="24" cy="20" r="7.8" fill="none" stroke="#ffe900" stroke-width="1.7"/>' +
    R(20.4, 15.8, 7.2, 8.4, '#fff') + R(21.3, 16.7, 5.4, 2.4, '#da291c') + R(21.3, 20.9, 5.4, 2.4, '#da291c')),
  // Brazil: green, yellow diamond, blue globe with the white band
  BRA: svg(60, R(0, 0, 60, 40, '#009c3b') + P('M30 4.5L55.5 20L30 35.5L4.5 20Z', 'fill="#ffdf00"') + C(30, 20, 7.6, '#002776') +
    P('M22.7 18.1Q30 15.2 37.3 20.9', 'fill="none" stroke="#fff" stroke-width="1.7"')),
  BEL: v3('#000', '#fdda24', '#ef3340'),
  NED: h3('#ae1c28', '#fff', '#21468b'),
  COL: svg(60, R(0, 0, 60, 40, '#fcd116') + R(0, 20, 60, 10, '#003893') + R(0, 30, 60, 10, '#ce1126')),
  GER: h3('#000', '#dd0000', '#ffce00'),
  // Switzerland: square, red with the white cross
  SUI: svg(40, R(0, 0, 40, 40, '#d52b1e') + R(16.5, 8, 7, 24, '#fff') + R(8, 16.5, 24, 7, '#fff')),
  // Mexico: green, white, red with a simplified eagle
  MEX: svg(60, v3body('#006847', '#fff', '#ce1126') + C(30, 19.2, 3.3, '#8a5a2b') + P('M26 22Q30 26.6 34 22', 'fill="none" stroke="#006847" stroke-width="1.6" stroke-linecap="round"')),
  ITA: v3('#009246', '#fff', '#ce2b37'),
  // Croatia: red, white, blue with the chequered shield
  CRO: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 0, 60, 13.34, '#ff0000') + R(0, 26.66, 60, 13.34, '#171796') +
    P('M25 14h2v2h-2zM29 14h2v2h-2zM33 14h2v2h-2zM27 16h2v2h-2zM31 16h2v2h-2zM25 18h2v2h-2zM29 18h2v2h-2zM33 18h2v2h-2zM27 20h2v2h-2zM31 20h2v2h-2zM25 22h2v2h-2zM29 22h2v2h-2zM33 22h2v2h-2z', 'fill="#ff0000"') +
    P('M25 13.6Q30 8.8 35 13.6Z', 'fill="#171796"')),
  // United States: thirteen stripes and a canton of stars
  USA: svg(60, R(0, 0, 60, 40, '#fff') + [0, 6.154, 12.308, 18.462, 24.615, 30.769, 36.923].map(y => R(0, y, 60, 3.077, '#b22234')).join('') +
    R(0, 0, 24, 21.54, '#3c3b6e') +
    [3.2, 8.4, 13.6, 18.8].map(y => [3.6, 7.8, 12, 16.2, 20.4].map(x => C(x, y, 0.95, '#fff')).join('')).join('')),
  JPN: svg(60, R(0, 0, 60, 40, '#fff') + C(30, 20, 12, '#bc002d')),
  // Senegal: green, yellow, red with the green star
  SEN: svg(60, R(0, 0, 60, 40, '#fdef42') + R(0, 0, 20, 40, '#00853f') + R(40, 0, 20, 40, '#e31b23') + star5(30, 20.4, 6.4, 'fill="#00853f"')),
  // Norway: red with the blue Nordic cross outlined in white
  NOR: svg(60, R(0, 0, 60, 40, '#ba0c2f') + R(16.36, 0, 10.91, 40, '#fff') + R(0, 15, 60, 10, '#fff') + R(19.09, 0, 5.45, 40, '#00205b') + R(0, 17.5, 60, 5, '#00205b')),
  // Uruguay: nine stripes with a sun in the canton
  URU: svg(60, R(0, 0, 60, 40, '#fff') + [4.444, 13.333, 22.222, 31.111].map(y => R(0, y, 60, 4.444, '#0038a8')).join('') + R(0, 0, 22, 17.78, '#fff') + sun(11, 8.9, 2.9, '#f6b40e')),
  // Denmark: red with the white Nordic cross
  DEN: svg(60, R(0, 0, 60, 40, '#c8102e') + R(19.46, 0, 6.49, 40, '#fff') + R(0, 17.14, 60, 5.71, '#fff')),
  AUT: h3('#ed2939', '#fff', '#ed2939'),
  // Iran: green, white, red with a simplified emblem
  IRN: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 0, 60, 13.34, '#239f40') + R(0, 26.66, 60, 13.34, '#da0000') +
    P('M30 14v11M26.4 17q-1.8 5 3.6 8M33.6 17q1.8 5-3.6 8', 'fill="none" stroke="#da0000" stroke-width="1.8" stroke-linecap="round"')),
  // Ecuador: yellow, blue, red with a simplified coat of arms
  ECU: svg(60, R(0, 0, 60, 40, '#ffd100') + R(0, 20, 60, 10, '#0072ce') + R(0, 30, 60, 10, '#ef3340') +
    '<ellipse cx="30" cy="20.4" rx="3.7" ry="4.7" fill="#8b6b3a"/>' + P('M26.2 20Q30 26 33.8 20', 'fill="none" stroke="#2e7d32" stroke-width="1.5"') + C(30, 15.6, 1.4, '#c8a23a')),
  // Canada: red bands and the maple leaf
  CAN: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 0, 15, 40, '#d80621') + R(45, 0, 15, 40, '#d80621') +
    '<g transform="translate(30 19.4)" fill="#d80621"><path d="M0-13.6L3.1-7.3L7.6-9.9L6-3L12.4-4.8L9.6 1.4L11 4.4L2 3.4L1.2 3.4L1.2 12.6L-1.2 12.6L-1.2 3.4L-2 3.4L-11 4.4L-9.6 1.4L-12.4-4.8L-6-3L-7.6-9.9L-3.1-7.3Z"/></g>'),
  // Egypt: red, white, black with a simplified golden eagle
  EGY: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 0, 60, 13.34, '#ce1126') + R(0, 26.66, 60, 13.34, '#000') + P('M26.2 17.4Q30 12.4 33.8 17.4V22.8H26.2Z', 'fill="#c09300"')),
  // Australia: blue with the Union Jack and the stars
  AUS: svg(60, R(0, 0, 60, 40, '#00008b') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' +
    sun(15, 30, 2.4, '#fff') + [[45, 7, 1.5], [52.5, 13, 1.3], [41.5, 15.5, 1.3], [47.5, 22.5, 1.3], [45.5, 33, 1.5]].map(s => C(s[0], s[1], s[2], '#fff')).join('')),
  CIV: v3('#f77f00', '#fff', '#009e60'),
  NGA: v3('#008751', '#fff', '#008751'),
  // South Korea: white with the taegeuk and the four trigrams
  KOR: svg(60, R(0, 0, 60, 40, '#fff') +
    '<g transform="rotate(33.7 30 20)"><path d="M21 20A9 9 0 0 1 39 20A4.5 4.5 0 0 0 30 20A4.5 4.5 0 0 1 21 20Z" fill="#cd2e3a"/>' +
    '<path d="M21 20A9 9 0 0 0 39 20A4.5 4.5 0 0 0 30 20A4.5 4.5 0 0 1 21 20Z" fill="#0047a0"/></g>' +
    trigram(11, 8.5, -45, [true, true, true]) + trigram(49, 8.5, 45, [true, false, true]) +
    trigram(11, 31.5, 45, [false, true, false]) + trigram(49, 31.5, -45, [false, false, false])),
  // ---- more national teams ----
  // Hungary
  HUN: h3('#ce2939', '#fff', '#477050'),
  // Sweden: blue with the yellow Nordic cross
  SWE: svg(60, R(0, 0, 60, 40, '#006aa7') + R(17.5, 0, 8, 40, '#fecc02') + R(0, 16, 60, 8, '#fecc02')),
  // Poland
  POL: svg(60, R(0, 0, 60, 40, '#dc143c') + R(0, 0, 60, 20, '#fff')),
  // Cameroon: green, red, yellow with the yellow star
  CMR: svg(60, v3body('#007a5e', '#ce1126', '#fcd116') + star5(30, 20.4, 6.2, 'fill="#fcd116"')),
  // Liberia: red and white stripes with the blue canton and the white star
  LBR: svg(60, R(0, 0, 60, 40, '#fff') + [0, 7.273, 14.545, 21.818, 29.091, 36.364].map(y => R(0, y, 60, 3.636, '#bf0a30')).join('') +
    R(0, 0, 14.5, 14.545, '#002868') + star5(7.25, 7.3, 4.6, 'fill="#fff"')),
  // Northern Ireland: white with the red cross
  NIR: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 16, 60, 8, '#ce1124') + R(26, 0, 8, 40, '#ce1124')),
  // Scotland: blue with the white saltire
  SCO: svg(60, R(0, 0, 60, 40, '#005eb8') + P('M0 0L60 40M60 0L0 40', 'stroke="#fff" stroke-width="8"')),
  // Wales: white over green with the red dragon (simplified)
  WAL: svg(60, R(0, 0, 60, 40, '#00ab39') + R(0, 0, 60, 20, '#fff') +
    P('M17 13c3-5 9-5 12-1 3-1 7 0 9 3-3 0-5 1-6 3 2 2 3 5 2 8-2-3-4-4-7-4 0 3-2 6-5 7l-3 5-2-5c-3 0-5-2-6-5l4-1c-1-2-1-4 0-6l-3-1 3-2c0-1 1-2 3-2z', 'fill="#c8102e"')),
  // Bulgaria
  BUL: h3('#fff', '#00966e', '#d62612'),
  // Ukraine
  UKR: svg(60, R(0, 0, 60, 40, '#ffd700') + R(0, 0, 60, 20, '#0057b7')),
  // Soviet Union: red with the gold hammer and sickle and star (simplified)
  URS: svg(60, R(0, 0, 60, 40, '#cc0000') + star5(10, 6.2, 3.4, 'fill="#ffd700"') +
    P('M7.5 20.5c3.2 2.6 7.6.9 7.6-3.6M8.6 14.4l5.6 5.6', 'fill="none" stroke="#ffd700" stroke-width="1.7" stroke-linecap="round"') + R(7.2, 13.2, 3.4, 1.9, '#ffd700')),
  // Czech Republic: white over red with the blue triangle
  CZE: svg(60, R(0, 0, 60, 40, '#d7141a') + R(0, 0, 60, 20, '#fff') + P('M0 0L30 20L0 40Z', 'fill="#11457e"')),
  IRL: v3('#169b62', '#fff', '#ff883e'),
  ROU: v3('#002b7f', '#fcd116', '#ce1126'),
  // Serbia: red, blue, red with the white shield
  SRB: svg(60, R(0, 0, 60, 40, '#0c4076') + R(0, 0, 60, 13.34, '#c6363c') + R(0, 26.66, 60, 13.34, '#c6363c') +
    P('M14 12.5h10v8.5q0 5-5 7q-5-2-5-7z', 'fill="#fff"') + P('M19 13.6v13M15 19.4h8', 'stroke="#c6363c" stroke-width="1.7" fill="none"')),
  // Turkey: red with the white crescent and star
  TUR: svg(60, R(0, 0, 60, 40, '#e30a17') + C(24, 20, 8, '#fff') + C(26.6, 20, 6.4, '#e30a17') + star5(33.6, 20, 3.6, 'fill="#fff"')),
  // Ghana: red, yellow, green with the black star
  GHA: svg(60, R(0, 0, 60, 40, '#fcd116') + R(0, 0, 60, 13.34, '#ce1126') + R(0, 26.66, 60, 13.34, '#006b3f') + star5(30, 20.4, 6.4, 'fill="#000"')),
  // Algeria: green and white with the red crescent and star
  ALG: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 0, 30, 40, '#006233') +
    P('M37.6 20a8 8 0 1 1-16 0a8 8 0 1 1 16 0ZM35.2 20a6.4 6.4 0 1 0-12.8 0a6.4 6.4 0 1 0 12.8 0Z', 'fill="#d21034" fill-rule="evenodd"') + star5(32.8, 20, 3.2, 'fill="#d21034"')),
  // Slovenia: white, blue, red with the blue shield
  SVN: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 0, 60, 13.34, '#005da4') + R(0, 26.66, 60, 13.34, '#ed1c24') +
    P('M13 8h9v6.5q0 4-4.5 5.5q-4.5-1.5-4.5-5.5z', 'fill="#005da4"') + P('M14.6 16.6l2.9-4.8 2.9 4.8z', 'fill="#fff"')),
  // Costa Rica: blue, white, red, white, blue with a simplified coat of arms
  CRC: svg(60, R(0, 0, 60, 40, '#002b7f') + R(0, 6.67, 60, 26.67, '#fff') + R(0, 13.33, 60, 13.33, '#ce1126') + C(21, 20, 4.2, '#fff') + C(21, 20, 2.6, '#002b7f')),
  // Paraguay: red, white, blue with the state emblem (simplified)
  PAR: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 0, 60, 13.34, '#d52b1e') + R(0, 26.66, 60, 13.34, '#0038a8') +
    C(30, 20, 3.8, '#fff') + '<circle cx="30" cy="20" r="2.9" fill="none" stroke="#007a3d" stroke-width="0.9"/>' + star5(30, 20.3, 1.9, 'fill="#fcd116"')),
  // Bosnia and Herzegovina: blue with the yellow triangle and the white stars
  BIH: svg(60, R(0, 0, 60, 40, '#002395') + P('M13 0L43 40H13Z', 'fill="#fecb00"') +
    [[17.5, 3.4], [21.6, 9.4], [25.7, 15.4], [29.8, 21.4], [33.9, 27.4], [38, 33.4]].map(s => C(s[0], s[1], 1.25, '#fff')).join('')),
  // Russia
  RUS: h3('#fff', '#0039a6', '#d52b1e'),
  // ---- national teams added with the players of December 2026 ----
  // Georgia: white with the big red cross and four small ones
  GEO: svg(60, R(0, 0, 60, 40, '#fff') + R(26, 0, 8, 40, '#ff0000') + R(0, 16, 60, 8, '#ff0000') +
    [[13, 8.5], [47, 8.5], [13, 31.5], [47, 31.5]].map(s => R(s[0] - 1.1, s[1] - 3.6, 2.2, 7.2, '#ff0000') + R(s[0] - 3.6, s[1] - 1.1, 7.2, 2.2, '#ff0000')).join('')),
  // Guinea
  GUI: v3('#ce1126', '#fcd116', '#009460'),
  // Chile: white over red with the blue canton and the white star
  CHI: svg(60, R(0, 0, 60, 40, '#d52b1e') + R(0, 0, 60, 20, '#fff') + R(0, 0, 20, 20, '#0039a6') + star5(10, 10.3, 5.8, 'fill="#fff"')),
  // Peru
  PER: v3('#d91023', '#fff', '#d91023'),
  // North Macedonia: red with the yellow sun and its eight rays
  MKD: svg(60, R(0, 0, 60, 40, '#d20000') + R(0, 17.2, 60, 5.6, '#ffe600') + R(27.2, 0, 5.6, 40, '#ffe600') + P('M0 0L60 40M60 0L0 40', 'stroke="#ffe600" stroke-width="4.6"') +
    C(30, 20, 8.2, '#d20000') + C(30, 20, 6.4, '#ffe600')),
  // Iceland: blue with a red Nordic cross outlined in white
  ISL: svg(60, R(0, 0, 60, 40, '#02529c') + R(16.36, 0, 10.91, 40, '#fff') + R(0, 15, 60, 10, '#fff') + R(19.09, 0, 5.45, 40, '#dc1e35') + R(0, 17.5, 60, 5, '#dc1e35')),
  // Venezuela: yellow, blue, red with an arc of eight white stars
  VEN: svg(60, R(0, 0, 60, 40, '#cf142b') + R(0, 0, 60, 13.34, '#ffcc00') + R(0, 13.33, 60, 13.34, '#00247d') +
    [-60, -42.86, -25.71, -8.57, 8.57, 25.71, 42.86, 60].map(a => star5(+(30 + 12 * Math.sin(a * Math.PI / 180)).toFixed(2), +(27 - 12 * Math.cos(a * Math.PI / 180)).toFixed(2), 1.7, 'fill="#fff"')).join('')),
  // Armenia
  ARM: h3('#d90012', '#0033a0', '#f2a800'),
  // Finland: white with the blue Nordic cross
  FIN: svg(60, R(0, 0, 60, 40, '#fff') + R(11.7, 0, 10, 40, '#003580') + R(0, 14.55, 60, 10.9, '#003580')),
  // Slovakia: white, blue, red with the red shield and the white double cross
  SVK: svg(60, R(0, 0, 60, 40, '#0b4ea2') + R(0, 0, 60, 13.34, '#fff') + R(0, 26.66, 60, 13.34, '#ee1c25') +
    P('M13.5 13h11v8.5q0 5-5.5 7q-5.5-2-5.5-7z', 'fill="#ee1c25"') + P('M19 14.6v11.6M15.4 18h7.2M16.2 21.8h5.6', 'stroke="#fff" stroke-width="1.6" fill="none"')),
  // Montenegro: red with a gold border and the golden double-headed eagle (simplified)
  MNE: svg(60, R(0, 0, 60, 40, '#c40308') + P('M2.6 2.6h54.8v34.8H2.6z', 'fill="none" stroke="#d4af37" stroke-width="2.2"') +
    P('M30 8.5l3.2 3.4 5.8-1.6-1.6 5 3.4 2.6-4.6 1.8 1.2 5.2-4.8-.8L30 29.5l-2.6-5.4-4.8.8 1.2-5.2-4.6-1.8 3.4-2.6-1.6-5 5.8 1.6z', 'fill="#d4af37"') + R(27.3, 17.6, 5.4, 6.2, '#1c3f94')),
  // Burkina Faso: red over green with the yellow star
  BFA: svg(60, R(0, 0, 60, 40, '#009e49') + R(0, 0, 60, 20, '#ef2b2d') + star5(30, 20.4, 6.2, 'fill="#fcd116"')),
  // Greece: nine stripes, with the white cross on blue in the canton
  GRE: svg(60, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => R(0, (i * 40 / 9).toFixed(2), 60, (40 / 9 + 0.06).toFixed(2), i % 2 ? '#fff' : '#0d5eaf')).join('') +
    R(0, 0, 20, 22.22, '#0d5eaf') + R(8, 0, 4, 22.22, '#fff') + R(0, 9.11, 20, 4, '#fff')),
  // South Africa: red over blue, the green Y with its white edges, the black triangle with its gold edge
  RSA: svg(60, R(0, 0, 60, 20, '#e03c31') + R(0, 20, 60, 20, '#001489') +
    P('M0 20H27L66 -3.4M27 20L66 43.4', 'fill="none" stroke="#fff" stroke-width="17.33"') +
    P('M0 20H27L66 -3.4M27 20L66 43.4', 'fill="none" stroke="#007749" stroke-width="12"') +
    P('M0 0L23.8 20L0 40Z', 'fill="#ffb81c"') + P('M0 2.67L20 20L0 37.33Z', 'fill="#000"')),
  // Panama: four quarters, a blue star in the white one at the hoist and a red star in the other
  PAN: svg(60, R(0, 0, 60, 40, '#fff') + R(30, 0, 30, 20, '#da121a') + R(0, 20, 30, 20, '#072357') +
    star5(15, 10.3, 5.6, 'fill="#072357"') + star5(45, 30.3, 5.6, 'fill="#da121a"')),
  // DR Congo: sky blue with the red diagonal band edged in yellow, and the yellow star
  COD: svg(60, R(0, 0, 60, 40, '#007fff') + P('M-6 44L66 -4', 'stroke="#f7d618" stroke-width="13.33"') +
    P('M-6 44L66 -4', 'stroke="#ce1021" stroke-width="8"') + star5(11, 9, 6, 'fill="#f7d618"')),
  // Saudi Arabia: green with the shahada in white (simplified) and the sword under it
  KSA: svg(60, R(0, 0, 60, 40, '#006c35') +
    P('M13 15h34M16 10v7M22 10.5v7M28 10v7M34 10.5v7M40 10v7M46 10.5v7', 'stroke="#fff" stroke-width="1.7" fill="none"') +
    P('M17 28.5h24', 'stroke="#fff" stroke-width="2"') + P('M41 28.5l5 -2.2v4.4z', 'fill="#fff"')),
  // Uzbekistan: blue, white and green bands with red edges, the white crescent and twelve stars
  UZB: svg(60, R(0, 0, 60, 40, '#1eb53a') + R(0, 0, 60, 13, '#0099b5') + R(0, 13, 60, 14, '#fff') + R(0, 13, 60, 1.6, '#ce1126') + R(0, 25.4, 60, 1.6, '#ce1126') +
    C(9.5, 6.5, 4.6, '#fff') + C(11.2, 6.5, 3.9, '#0099b5') +
    [[17, 4.2], [20, 4.2], [23, 4.2], [17, 6.5], [20, 6.5], [23, 6.5], [26, 6.5], [17, 8.8], [20, 8.8], [23, 8.8], [26, 8.8], [29, 8.8]].map(x => C(x[0], x[1], 0.85, '#fff')).join('')),
  // Mali: green, yellow, red
  MLI: v3('#14b53a', '#fcd116', '#ce1126'),
  // ---- the remaining FIFA and confederation codes, simplified in the same style ----
  AFG: svg(60, R(0, 0, 20, 40, '#000') + R(20, 0, 20, 40, '#a71930') + R(40, 0, 20, 40, '#007a3d') + C(30, 20, 5, '#fff') + star5(30, 20.3, 3.2, 'fill="#007a3d"')),
  AIA: svg(60, R(0, 0, 60, 40, '#00247d') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + star5(39, 20.4, 6, 'fill="#f70d0d"')),
  ALB: svg(60, R(0, 0, 60, 40, '#e41e20') + P('M30 8l3 6 6-2-4 5 5 3-6 1 1 6-5-3-5 3 1-6-6-1 5-3-4-5 6 2z', 'fill="#000"')),
  AND: v3('#001489', '#fedf00', '#c8102e'),
  ANG: svg(60, R(0, 0, 60, 20, '#cc092f') + R(0, 20, 60, 20, '#000') + star5(21, 19, 7, 'fill="none" stroke="#ffcb00" stroke-width="1.6"') + P('M21 26l5 4M26 30l4 3', 'stroke="#ffcb00" stroke-width="1.8" fill="none"')),
  ARU: svg(60, R(0, 0, 60, 40, '#00a9ce') + R(0, 15.4, 60, 9.3, '#ffec00') + star5(38, 20.4, 7, 'fill="#ef3340"')),
  ASA: svg(60, R(0, 0, 60, 40, '#00247d') + P('M0 40L60 0L60 40Z', 'fill="#de2839"') + P('M0 40L34 6L48 11L14 40Z', 'fill="#fff"') + star5(30, 25, 4, 'fill="#00247d"')),
  ATG: svg(60, R(0, 0, 60, 13.34, '#000') + R(0, 13.34, 60, 13.33, '#0072ce') + R(0, 26.66, 60, 13.34, '#fff') + P('M0 0H60L30 40Z', 'fill="#ce1126"') + sun(30, 6.7, 2.6, '#fcd116')),
  AZE: svg(60, R(0, 0, 60, 13.34, '#00a4d6') + R(0, 13.34, 60, 13.33, '#e6002e') + R(0, 26.66, 60, 13.34, '#009a44') + C(27, 20, 4.6, '#fff') + C(28.6, 20, 3.8, '#e6002e') + star5(33.4, 20.3, 2.6, 'fill="#fff"')),
  BAH: svg(60, R(0, 0, 60, 13.34, '#00a9ce') + R(0, 13.34, 60, 13.33, '#ffc72c') + R(0, 26.66, 60, 13.34, '#00a9ce') + P('M0 0L26 20L0 40Z', 'fill="#000"')),
  BAN: svg(60, R(0, 0, 60, 40, '#006a4e') + C(28, 20, 9, '#f42a41')),
  BDI: svg(60, R(0, 0, 60, 40, '#ce1126') + P('M0 0L30 20L0 40Z', 'fill="#009639"') + P('M60 0L30 20L60 40Z', 'fill="#009639"') + P('M0 0L60 40M60 0L0 40', 'stroke="#fff" stroke-width="8"') + C(30, 20, 7, '#fff') + star5(30, 16.5, 2.2, 'fill="#009639"') + star5(26.4, 22.5, 2.2, 'fill="#009639"') + star5(33.6, 22.5, 2.2, 'fill="#009639"')),
  BEN: svg(60, R(0, 0, 24, 40, '#008751') + R(24, 0, 36, 20, '#fcd116') + R(24, 20, 36, 20, '#e8112d')),
  BER: svg(60, R(0, 0, 60, 40, '#c8102e') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + C(42, 22, 4.4, '#fff')),
  BES: svg(60, R(0, 0, 60, 40, '#fff') + P('M0 40L60 0H60V17L17 40Z', 'fill="#002654"') + P('M0 40L60 0L60 9L9 40Z', 'fill="#ffcc00"') + star5(11, 30, 4, 'fill="#fff"')),
  BHR: svg(60, R(0, 0, 60, 40, '#fff') + P('M15 0H60V40H15Z', 'fill="#ce2b37"') + [0, 8, 16, 24, 32].map(y => P('M15 ' + y + 'L22 ' + (y + 4) + 'L15 ' + (y + 8) + 'Z', 'fill="#ce2b37"')).join('')),
  BHU: svg(60, P('M0 0H60L0 40Z', 'fill="#ffcc33"') + P('M60 0L0 40H60Z', 'fill="#ff671f"') + C(30, 20, 5, '#fff')),
  BLR: svg(60, R(0, 0, 60, 26.66, '#c8102e') + R(0, 26.66, 60, 13.34, '#009a44') + R(0, 0, 9, 40, '#fff') + [4, 12, 20, 28, 36].map(y => R(3.4, y, 2.2, 2.2, '#c8102e')).join('')),
  BLZ: svg(60, R(0, 0, 60, 40, '#003f87') + R(0, 0, 60, 4, '#ce1126') + R(0, 36, 60, 4, '#ce1126') + C(30, 20, 6, '#fff') + star5(30, 20.3, 3.4, 'fill="#003f87"')),
  BOL: h3('#d52b1e', '#f9e814', '#007934'),
  BOT: svg(60, R(0, 0, 60, 40, '#75aadb') + R(0, 17.5, 60, 5, '#fff') + R(0, 18.6, 60, 2.8, '#000') + R(0, 22.5, 60, 5, '#fff')),
  BRB: svg(60, R(0, 0, 20, 40, '#00267f') + R(20, 0, 20, 40, '#fcb712') + R(40, 0, 20, 40, '#00267f') + P('M28.4 11h1.5v6h2.9v-6h1.5l.9 8-2.1 2v9h-2.2v-9l-2.1-2z', 'fill="#000"')),
  BRU: svg(60, R(0, 0, 60, 40, '#f9e814') + P('M13 40L45 0L53 0L21 40Z', 'fill="#000"') + P('M21 40L53 0L60 0L28 40Z', 'fill="#fff"') + star5(30, 20.4, 4.4, 'fill="#ce1126"')),
  CAM: svg(60, R(0, 0, 60, 10, '#032ea1') + R(0, 10, 60, 20, '#e5002d') + R(0, 30, 60, 10, '#032ea1') + P('M24 27V17h2.4v-3h2.4v3H31V27Z', 'fill="#fff"')),
  CAY: svg(60, R(0, 0, 60, 40, '#00247d') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + C(41, 23, 4.6, '#ffcb00')),
  CGO: svg(60, P('M0 0H60L0 40Z', 'fill="#009739"') + P('M60 0L0 40H60Z', 'fill="#fcd116"') + P('M-4 44L64 -4', 'stroke="#dc241f" stroke-width="11" fill="none"') + star5(13, 9, 5, 'fill="#fcd116"')),
  CHA: v3('#002654', '#fecb00', '#c60c30'),
  CHN: svg(60, R(0, 0, 60, 40, '#de2910') + star5(12, 9.5, 5, 'fill="#ffde00"') + [[20, 4.5], [22.8, 8.2], [22.8, 13.8], [20, 17.5]].map(p => star5(p[0], p[1] + 0.4, 1.9, 'fill="#ffde00"')).join('')),
  COK: svg(60, R(0, 0, 60, 40, '#00247d') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + '<circle cx="44" cy="20" r="6" fill="none" stroke="#fff" stroke-width="1.6"/>' + [[44, 13.2], [50.2, 17], [48.4, 24.6], [39.6, 24.6], [37.8, 17]].map(p => C(p[0], p[1], 1.7, '#fff')).join('')),
  COM: svg(60, R(0, 0, 60, 10, '#ffce00') + R(0, 10, 60, 10, '#fff') + R(0, 20, 60, 10, '#ce1126') + R(0, 30, 60, 10, '#007a3d') + P('M0 0L24 20L0 40Z', 'fill="#007a3d"') + C(9, 20, 3.6, '#fff') + C(10.4, 20, 3, '#007a3d')),
  CPV: svg(60, R(0, 0, 60, 40, '#003893') + R(0, 20, 60, 4, '#fff') + R(0, 24, 60, 3, '#c8102e') + R(0, 27, 60, 3, '#f4b41a') + R(0, 30, 60, 4, '#fff') + [[16, 13.4], [21.4, 15.4], [23.4, 21.4], [21.4, 27.4], [16, 29.4], [10.6, 27.4], [8.6, 21.4], [10.6, 15.4]].map(p => star5(p[0], p[1] + 0.3, 2, 'fill="#f4b41a"')).join('')),
  CTA: svg(60, R(0, 0, 60, 8, '#003082') + R(0, 8, 60, 8, '#fff') + R(0, 16, 60, 8, '#009a44') + R(0, 24, 60, 8, '#fcd116') + R(0, 32, 60, 8, '#d21034') + star5(30, 4.4, 3, 'fill="#fcd116"')),
  CUB: svg(60, [0, 1, 2, 3, 4].map(i => R(0, i * 8, 60, 8, i % 2 ? '#fff' : '#002a86')).join('') + P('M0 0L24 20L0 40Z', 'fill="#cf142b"') + star5(10, 20.4, 5, 'fill="#fff"')),
  CUW: svg(60, R(0, 0, 60, 40, '#002654') + R(0, 16, 60, 8, '#ffcc00') + star5(12, 7, 3.2, 'fill="#fff"') + star5(16, 33, 3.2, 'fill="#fff"')),
  CYP: svg(60, R(0, 0, 60, 40, '#fff') + P('M18 12q12-4 24 1l-2 8q-9 3-19 0zM22 21q10 5 16 12l-3 3q-8-6-16-9z', 'fill="#d57800"')),
  DJI: svg(60, R(0, 0, 60, 20, '#6ab2f6') + R(0, 20, 60, 20, '#00a551') + P('M0 0L24 20L0 40Z', 'fill="#fff"') + star5(10, 20.4, 4.6, 'fill="#d21034"')),
  DMA: svg(60, R(0, 0, 60, 40, '#009a44') + R(25, 0, 10, 40, '#fcdd09') + R(0, 15, 60, 10, '#fcdd09') + R(27, 0, 6, 40, '#000') + R(0, 17, 60, 6, '#000') + C(30, 20, 6, '#009a44') + C(30, 20, 3.6, '#f70d0d')),
  DOM: svg(60, R(0, 0, 30, 20, '#002d62') + R(30, 0, 30, 20, '#ce1126') + R(0, 20, 30, 20, '#ce1126') + R(30, 20, 30, 20, '#002d62') + R(26, 0, 8, 40, '#fff') + R(0, 16, 60, 8, '#fff')),
  EQG: svg(60, R(0, 0, 60, 13.34, '#009a44') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#db1f26') + P('M0 0L22 20L0 40Z', 'fill="#0033a0"')),
  ERI: svg(60, R(0, 0, 60, 40, '#009739') + P('M0 0L60 20L0 40Z', 'fill="#ce1126"') + P('M0 8L30 20L0 32Z', 'fill="#4189dd"') + C(15, 20, 4, '#f2c500')),
  EST: h3('#0072ce', '#000', '#fff'),
  ETH: svg(60, R(0, 0, 60, 13.34, '#009a44') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#db1f26') + C(30, 20, 6, '#2b4c9b') + star5(30, 20.3, 3.4, 'fill="#fcdd09"')),
  FIJ: svg(60, R(0, 0, 60, 40, '#6db3e8') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + R(40, 12, 12, 16, '#fff') + C(46, 20, 3.4, '#c8102e')),
  FRO: svg(60, R(0, 0, 60, 40, '#fff') + R(18, 0, 8, 40, '#ce1126') + R(0, 16, 60, 8, '#ce1126') + R(19.8, 0, 4.4, 40, '#002c8f') + R(0, 17.8, 60, 4.4, '#002c8f')),
  GAB: h3('#009543', '#fcd116', '#3a75c3'),
  GAM: svg(60, R(0, 0, 60, 10, '#ce1126') + R(0, 10, 60, 3, '#fff') + R(0, 13, 60, 14, '#1a4f9c') + R(0, 27, 60, 3, '#fff') + R(0, 30, 60, 10, '#009a44')),
  GIB: svg(60, R(0, 0, 60, 20, '#fff') + R(0, 20, 60, 20, '#c8102e') + R(16, 12, 28, 10, '#c8102e') + R(19, 15, 3, 4, '#fff') + R(25, 15, 3, 4, '#fff') + R(31, 15, 3, 4, '#fff') + R(28.5, 8, 3, 4, '#c8102e')),
  GLP: svg(60, P('M0 0H60L0 40Z', 'fill="#00853f"') + P('M60 0L0 40H60Z', 'fill="#002654"') + C(43, 11, 7, '#ffed49')),
  GNB: svg(60, R(0, 0, 20, 40, '#ce1126') + R(20, 0, 40, 20, '#fcd116') + R(20, 20, 40, 20, '#009a44') + star5(10, 20.4, 6, 'fill="#000"')),
  GRN: svg(60, R(0, 0, 60, 40, '#ce1126') + R(3, 3, 54, 34, '#007a3d') + P('M3 3H57L30 19Z', 'fill="#fcd116"') + P('M3 37H57L30 21Z', 'fill="#fcd116"') + star5(30, 10, 2.6, 'fill="#ce1126"') + star5(30, 30, 2.6, 'fill="#ce1126"') + star5(10, 20, 2.6, 'fill="#fcd116"') + star5(50, 20, 2.6, 'fill="#fcd116"')),
  GUA: svg(60, R(0, 0, 20, 40, '#79bde8') + R(20, 0, 20, 40, '#fff') + R(40, 0, 20, 40, '#79bde8') + C(30, 20, 3, '#8a5a2b')),
  GUF: svg(60, R(0, 0, 60, 20, '#009a44') + R(0, 20, 60, 20, '#f77f00') + P('M0 26L60 8L60 18L0 36Z', 'fill="#ffed49"') + star5(30, 20.4, 5, 'fill="#d21034"')),
  GUM: svg(60, R(0, 0, 60, 40, '#8ec8e8') + R(0, 0, 60, 3, '#de2839') + R(0, 37, 60, 3, '#de2839') + R(0, 0, 3, 40, '#de2839') + R(57, 0, 3, 40, '#de2839') + C(30, 20, 6, '#fff') + C(30, 20, 3.4, '#f77f00')),
  GUY: svg(60, R(0, 0, 60, 40, '#009739') + P('M0 0L34 20L0 40Z', 'fill="#fff"') + P('M0 3L29 20L0 37Z', 'fill="#fcd116"') + P('M0 7L24 20L0 33Z', 'fill="#ce1126"') + P('M0 12L19 20L0 28Z', 'fill="#000"')),
  HAI: svg(60, R(0, 0, 60, 20, '#00209f') + R(0, 20, 60, 20, '#d21034') + R(23, 13, 14, 14, '#fff')),
  HKG: svg(60, R(0, 0, 60, 40, '#de2910') + star5(30, 20.4, 9, 'fill="#fff"')),
  HON: svg(60, R(0, 0, 60, 13.34, '#0073ce') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#0073ce') + [[22, 18.5], [26.5, 15.8], [30, 17.4], [33.5, 15.8], [38, 18.5]].map(p => star5(p[0], p[1] + 0.3, 2.2, 'fill="#0073ce"')).join('')),
  IDN: svg(60, R(0, 0, 60, 20, '#e70011') + R(0, 20, 60, 20, '#fff')),
  IND: svg(60, R(0, 0, 60, 13.34, '#ff9933') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#138808') + '<circle cx="30" cy="20" r="5" fill="none" stroke="#000080" stroke-width="1.6"/>' + C(30, 20, 1.4, '#000080')),
  IRQ: svg(60, R(0, 0, 60, 13.34, '#ce1126') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#000') + P('M20 20h20M23 17v6M28 17v6M33 17v6M38 17v6', 'stroke="#007a3d" stroke-width="1.6" fill="none"')),
  ISR: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 7, 60, 5, '#0038b8') + R(0, 28, 60, 5, '#0038b8') + P('M30 13l5 8.7h-10zM30 27l-5-8.7h10z', 'fill="none" stroke="#0038b8" stroke-width="1.4"')),
  JAM: svg(60, R(0, 0, 60, 40, '#000') + P('M0 0L30 20L0 40Z', 'fill="#009b3a"') + P('M60 0L30 20L60 40Z', 'fill="#009b3a"') + P('M0 0L60 40M60 0L0 40', 'stroke="#fed100" stroke-width="8" fill="none"')),
  JOR: svg(60, R(0, 0, 60, 13.34, '#000') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#007a3d') + P('M0 0L26 20L0 40Z', 'fill="#ce1126"') + star5(10, 20.4, 4.6, 'fill="#fff"')),
  KAZ: svg(60, R(0, 0, 60, 40, '#00afca') + R(0, 0, 8, 40, '#fcd116') + sun(32, 20, 5, '#fcd116')),
  KEN: svg(60, R(0, 0, 60, 10, '#000') + R(0, 10, 60, 3, '#fff') + R(0, 13, 60, 14, '#bb0000') + R(0, 27, 60, 3, '#fff') + R(0, 30, 60, 10, '#009739') + '<ellipse cx="30" cy="20" rx="4" ry="8" fill="#c8102e" stroke="#fff" stroke-width="1.4"/>'),
  KGZ: svg(60, R(0, 0, 60, 40, '#e8112d') + sun(30, 20, 6, '#ffec42')),
  KIR: svg(60, R(0, 0, 60, 20, '#dd0000') + R(0, 20, 60, 20, '#0033a0') + P('M0 26q7-4 15 0t15 0 15 0 15 0M0 32q7-4 15 0t15 0 15 0 15 0', 'fill="none" stroke="#fff" stroke-width="2"') + sun(30, 9.5, 4, '#ffcf00')),
  KOS: svg(60, R(0, 0, 60, 40, '#244aa5') + P('M17 17L24 12h12l8 5-2 6-6 1-2 8-7 2-3-7-7-3z', 'fill="#fcd116"') + [[20, 8], [25, 5.5], [30, 4.8], [35, 5.5], [40, 8]].map(p => star5(p[0], p[1] + 0.3, 1.9, 'fill="#fff"')).join('')),
  KUW: svg(60, R(0, 0, 60, 13.34, '#007a3d') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#ce1126') + P('M0 0H16L9 20L16 40H0Z', 'fill="#000"')),
  LAO: svg(60, R(0, 0, 60, 10, '#ce1126') + R(0, 10, 60, 20, '#002d62') + R(0, 30, 60, 10, '#ce1126') + C(30, 20, 7, '#fff')),
  LBN: svg(60, R(0, 0, 60, 10, '#ed1c24') + R(0, 10, 60, 20, '#fff') + R(0, 30, 60, 10, '#ed1c24') + P('M30 12l2 4 4-1-3 3 1 4-4-2-4 2 1-4-3-3 4 1z', 'fill="#009639"')),
  LBY: svg(60, R(0, 0, 60, 10, '#e70013') + R(0, 10, 60, 20, '#000') + R(0, 30, 60, 10, '#239f40') + C(27, 20, 4.6, '#fff') + C(28.6, 20, 3.8, '#000') + star5(34, 20.3, 2.6, 'fill="#fff"')),
  LCA: svg(60, R(0, 0, 60, 40, '#00a3dd') + P('M18 40L30 12L42 40Z', 'fill="#fff"') + P('M23 40L30 21L37 40Z', 'fill="#000"') + P('M26.5 40L30 30L33.5 40Z', 'fill="#fcdd09"')),
  LES: svg(60, R(0, 0, 60, 13.34, '#1e4f9c') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#009739') + P('M24 24h12l-2-6h-8zM28 18h4l1 3h-6z', 'fill="#000"')),
  LTU: h3('#fcd116', '#046a38', '#bf0a30'),
  LUX: h3('#ef3340', '#fff', '#00a2e0'),
  LVA: svg(60, R(0, 0, 60, 16, '#9e3039') + R(0, 16, 60, 8, '#fff') + R(0, 24, 60, 16, '#9e3039')),
  MAC: svg(60, R(0, 0, 60, 40, '#009a44') + P('M22 24q8-8 16 0l-2 5H24z', 'fill="#fff"') + star5(30, 13, 3, 'fill="#fff"')),
  MAD: svg(60, R(0, 0, 20, 40, '#fff') + R(20, 0, 40, 20, '#fc3d32') + R(20, 20, 40, 20, '#007e39')),
  MAF: v3('#002654', '#fff', '#ed2939'),
  MAS: svg(60, [0, 1, 2, 3, 4, 5, 6, 7].map(i => R(0, i * 5, 60, 5, i % 2 ? '#fff' : '#cc0001')).join('') + R(0, 0, 26, 20, '#010066') + C(9, 10, 4.4, '#fff') + C(11, 10, 3.7, '#010066') + star5(18, 10.4, 2.8, 'fill="#ffcc00"')),
  MCO: svg(60, R(0, 0, 60, 20, '#ce1126') + R(0, 20, 60, 20, '#ffffff')),
  MDA: svg(60, R(0, 0, 20, 40, '#003da5') + R(20, 0, 20, 40, '#fc0') + R(40, 0, 20, 40, '#ce1126') + C(30, 20, 3, '#7a4a21')),
  MDV: svg(60, R(0, 0, 60, 40, '#d21034') + R(7, 5, 49, 30, '#007e39') + C(28, 20, 5, '#fff') + C(30, 20, 4.2, '#007e39')),
  MLT: svg(60, R(0, 0, 30, 40, '#fff') + R(30, 0, 30, 40, '#cf142b') + P('M6 3h3v3h3v3h-3v3H6V9H3V6h3z', 'fill="#989898"')),
  MNG: svg(60, R(0, 0, 20, 40, '#da2032') + R(20, 0, 20, 40, '#0066b3') + R(40, 0, 20, 40, '#da2032') + star5(10, 8, 3.4, 'fill="#fcdd09"') + C(10, 16, 2.4, '#fcdd09')),
  MNP: svg(60, R(0, 0, 60, 40, '#00a9ce') + C(30, 27, 7, '#fff') + P('M24 18h12l-2 6h-8z', 'fill="#8a5a2b"') + star5(30, 12, 3.4, 'fill="#ffed49"')),
  MOZ: svg(60, R(0, 0, 60, 10, '#009739') + R(0, 10, 60, 3, '#fff') + R(0, 13, 60, 14, '#000') + R(0, 27, 60, 3, '#fff') + R(0, 30, 60, 10, '#fcd116') + P('M0 0L20 20L0 40Z', 'fill="#d21034"') + star5(8, 20.4, 3.6, 'fill="#fff"')),
  MRI: svg(60, R(0, 0, 60, 10, '#ea2839') + R(0, 10, 60, 10, '#1a206d') + R(0, 20, 60, 10, '#fcdd09') + R(0, 30, 60, 10, '#009739')),
  MSR: svg(60, R(0, 0, 60, 40, '#00247d') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + C(41, 23, 5, '#e8c872')),
  MTN: svg(60, R(0, 0, 60, 40, '#009739') + R(0, 7, 60, 3.4, '#d21034') + R(0, 29.6, 60, 3.4, '#d21034') + C(27, 20, 4.6, '#fcdd09') + C(28.6, 20, 3.8, '#009739') + star5(34, 20.3, 2.6, 'fill="#fcdd09"')),
  MTQ: svg(60, R(0, 0, 60, 40, '#fff') + R(24, 0, 12, 40, '#0055a4') + R(0, 14, 60, 12, '#0055a4')),
  MWI: svg(60, R(0, 0, 60, 13.34, '#000') + R(0, 13.34, 60, 13.33, '#d21034') + R(0, 26.66, 60, 13.34, '#009739') + sun(30, 6.7, 3, '#d21034')),
  MYA: svg(60, R(0, 0, 60, 13.34, '#fecb00') + R(0, 13.34, 60, 13.33, '#009a44') + R(0, 26.66, 60, 13.34, '#ea2839') + star5(30, 20.4, 8, 'fill="#fff"')),
  NAM: svg(60, R(0, 0, 60, 40, '#003580') + P('M0 40L60 0H60V13L13 40Z', 'fill="#fff"') + P('M0 40L60 8V21L26 40Z', 'fill="#d21034"') + P('M0 40H26L60 21V40Z', 'fill="#009739"') + sun(12, 10, 3.4, '#fcdd09')),
  NCA: svg(60, R(0, 0, 20, 40, '#0067c6') + R(20, 0, 20, 40, '#fff') + R(40, 0, 20, 40, '#0067c6') + P('M24 23h12l-6-6z', 'fill="#8a5a2b"')),
  NCL: svg(60, R(0, 0, 60, 13.34, '#0055a4') + R(0, 13.34, 60, 13.33, '#d21034') + R(0, 26.66, 60, 13.34, '#009739') + C(44, 20, 5, '#fcdd09')),
  NEP: svg(60, P('M8 4h30l-4 14h8L16 36V24H6z', 'fill="#fff"') + P('M9.5 6h26l-3 11h7L18 32v-9H8z', 'fill="#dc143c"') + C(20, 13, 2.6, '#002d62') + P('M19 21l3 4-6 0z', 'fill="#fff"')),
  NIG: svg(60, R(0, 0, 60, 13.34, '#e66100') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#009739') + C(30, 20, 5, '#e66100')),
  NZL: svg(60, R(0, 0, 60, 40, '#00247d') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + [[42, 8], [50, 12], [44, 17], [52, 24]].map(p => star5(p[0], p[1] + 0.3, 2, 'fill="none" stroke="#cc142b" stroke-width="1.4"')).join('')),
  OMA: svg(60, R(0, 0, 60, 13.34, '#fff') + R(0, 13.34, 60, 13.33, '#d21034') + R(0, 26.66, 60, 13.34, '#009739') + R(0, 0, 14, 40, '#d21034') + C(7, 13, 3.4, '#fff')),
  PAK: svg(60, R(0, 0, 12, 40, '#fff') + R(12, 0, 48, 40, '#01411c') + C(34, 20, 7, '#fff') + C(36.6, 18.6, 6, '#01411c') + star5(42, 13.3, 2.8, 'fill="#fff"')),
  PHI: svg(60, R(0, 0, 60, 20, '#0038a8') + R(0, 20, 60, 20, '#ce1126') + P('M0 0L26 20L0 40Z', 'fill="#fff"') + sun(11, 20, 3.4, '#fcdd09')),
  PLE: svg(60, R(0, 0, 60, 13.34, '#000') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#009739') + P('M0 0L26 20L0 40Z', 'fill="#ee1c25"')),
  PNG: svg(60, P('M0 0H60L0 40Z', 'fill="#de201f"') + P('M60 0L0 40H60Z', 'fill="#000"') + star5(46, 29.4, 5, 'fill="#fcdd09"') + [[10, 9], [18, 6], [14, 14]].map(p => C(p[0], p[1], 1.6, '#fff')).join('')),
  PRK: svg(60, R(0, 0, 60, 40, '#fff') + R(0, 4, 60, 7, '#22409a') + R(0, 11, 60, 18, '#ed1c39') + R(0, 29, 60, 7, '#22409a') + C(30, 20, 6, '#fff') + star5(30, 20.3, 3.6, 'fill="#ed1c39"')),
  PUR: svg(60, R(0, 0, 60, 8, '#ef3340') + R(0, 8, 60, 8, '#fff') + R(0, 16, 60, 8, '#ef3340') + R(0, 24, 60, 8, '#fff') + R(0, 32, 60, 8, '#ef3340') + P('M0 0L24 20L0 40Z', 'fill="#0050a4"') + star5(10, 20.4, 4.6, 'fill="#fff"')),
  QAT: svg(60, R(0, 0, 60, 40, '#8a1538') + P('M0 0H16V40H0Z', 'fill="#fff"') + [0, 8, 16, 24, 32].map(y => P('M16 ' + y + 'L9 ' + (y + 4) + 'L16 ' + (y + 8) + 'Z', 'fill="#8a1538"')).join('')),
  REU: svg(60, R(0, 0, 60, 40, '#0055a4') + P('M0 40L60 8M0 40L60 20M0 40L60 32', 'stroke="#ffed49" stroke-width="4" fill="none"') + P('M0 40L22 22L22 40Z', 'fill="#d21034"')),
  RWA: svg(60, R(0, 0, 60, 20, '#00a1de') + R(0, 20, 60, 10, '#fad201') + R(0, 30, 60, 10, '#009739') + sun(48, 10, 4, '#fad201')),
  SAM: svg(60, R(0, 0, 60, 40, '#de2839') + R(0, 0, 30, 20, '#00247d') + star5(15, 10.4, 4, 'fill="#fff"') + star5(21, 8, 1.8, 'fill="#fff"')),
  SDN: svg(60, R(0, 0, 60, 13.34, '#d21034') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#000') + P('M0 0L24 20L0 40Z', 'fill="#007739"')),
  SEY: svg(60, P('M0 0H24L0 40Z', 'fill="#003f87"') + P('M24 0H36L8 40H0Z', 'fill="#fcdd09"') + P('M36 0H46L18 40H8Z', 'fill="#d21034"') + P('M46 0H54L28 40H18Z', 'fill="#fff"') + P('M54 0H60L38 40H28Z', 'fill="#007739"')),
  SGP: svg(60, R(0, 0, 60, 20, '#ef3340') + R(0, 20, 60, 20, '#fff') + C(11, 10, 4.6, '#fff') + C(12.6, 10, 3.9, '#ef3340') + [[17, 7], [19.5, 10], [17, 13]].map(p => star5(p[0], p[1] + 0.3, 1.7, 'fill="#fff"')).join('')),
  SKN: svg(60, R(0, 0, 60, 20, '#009739') + R(0, 20, 60, 20, '#d21034') + P('M0 40L60 0', 'stroke="#fcdd09" stroke-width="11" fill="none"') + P('M0 40L60 0', 'stroke="#000" stroke-width="6" fill="none"') + star5(24, 13.3, 3, 'fill="#fff"') + star5(36, 27.3, 3, 'fill="#fff"')),
  SLE: h3('#009739', '#fff', '#0072ce'),
  SLV: svg(60, R(0, 0, 20, 40, '#0047ab') + R(20, 0, 20, 40, '#fff') + R(40, 0, 20, 40, '#0047ab') + C(30, 20, 3, '#8a5a2b')),
  SMR: svg(60, R(0, 0, 60, 13.34, '#6ecaf2') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#6ecaf2') + R(26, 13, 8, 14, '#8a5a2b')),
  SOL: svg(60, R(0, 0, 60, 20, '#009739') + R(0, 20, 60, 20, '#0055a4') + P('M0 40L60 0', 'stroke="#fcdd09" stroke-width="9" fill="none"') + [[12, 8], [20, 5], [16, 13]].map(p => C(p[0], p[1], 1.7, '#fff')).join('')),
  SOM: svg(60, R(0, 0, 60, 40, '#4189dd') + star5(30, 20.4, 8, 'fill="#fff"')),
  SRI: svg(60, R(0, 0, 60, 40, '#e8b830') + R(4, 4, 52, 32, '#8d153a') + star5(30, 20.4, 7, 'fill="#e8b830"')),
  SSD: svg(60, R(0, 0, 60, 10, '#000') + R(0, 10, 60, 3, '#fff') + R(0, 13, 60, 14, '#d21034') + R(0, 27, 60, 3, '#fff') + R(0, 30, 60, 10, '#009739') + P('M0 0L24 20L0 40Z', 'fill="#0033a0"') + star5(9, 20.4, 4, 'fill="#fcdd09"')),
  STP: svg(60, R(0, 0, 60, 10, '#009739') + R(0, 10, 60, 3, '#fff') + R(0, 13, 60, 14, '#fcdd09') + R(0, 27, 60, 3, '#fff') + R(0, 30, 60, 10, '#009739') + star5(24, 20.4, 3.4, 'fill="#000"') + star5(36, 20.4, 3.4, 'fill="#000"')),
  SUR: svg(60, R(0, 0, 60, 10, '#009739') + R(0, 10, 60, 4, '#fff') + R(0, 14, 60, 12, '#d21034') + R(0, 26, 60, 4, '#fff') + R(0, 30, 60, 10, '#009739') + star5(30, 20.4, 5, 'fill="#fcdd09"')),
  SWZ: svg(60, R(0, 0, 60, 11, '#3e5eb9') + R(0, 11, 60, 3, '#fcdd09') + R(0, 14, 60, 12, '#d21034') + R(0, 26, 60, 3, '#fcdd09') + R(0, 29, 60, 11, '#3e5eb9') + '<ellipse cx="30" cy="20" rx="4.4" ry="6" fill="#3e5eb9" stroke="#fcdd09" stroke-width="1.4"/>'),
  SXM: svg(60, R(0, 0, 60, 40, '#fff') + P('M0 0L30 0L0 20Z', 'fill="#92278f"') + P('M0 40H30L0 20Z', 'fill="#002654"') + P('M0 20L60 13L60 27L0 20Z', 'fill="#f77f00"')),
  SYR: svg(60, R(0, 0, 60, 13.34, '#007a3d') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#000') + [[24, 20], [30, 20], [36, 20]].map(p => star5(p[0], p[1] + 0.3, 2.4, 'fill="#ce1126"')).join('')),
  TAH: svg(60, R(0, 0, 20, 40, '#d21034') + R(20, 0, 20, 40, '#fff') + R(40, 0, 20, 40, '#d21034') + C(30, 20, 5, '#f77f00') + C(30, 20, 2.4, '#fff')),
  TAN: svg(60, P('M0 0H60L0 40Z', 'fill="#009739"') + P('M60 0L0 40H60Z', 'fill="#00a3dd"') + P('M-4 44L64 -4', 'stroke="#fcdd09" stroke-width="11" fill="none"') + P('M-4 44L64 -4', 'stroke="#000" stroke-width="6" fill="none"')),
  TCA: svg(60, R(0, 0, 60, 40, '#00247d') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + star5(39, 22, 5, 'fill="#fcdd09"')),
  TGA: svg(60, R(0, 0, 60, 40, '#c8102e') + R(0, 0, 24, 20, '#fff') + R(10, 5, 4, 10, '#c8102e') + R(7, 8, 10, 4, '#c8102e')),
  THA: svg(60, R(0, 0, 60, 6.67, '#d21034') + R(0, 6.67, 60, 6.67, '#fff') + R(0, 13.33, 60, 13.33, '#002d62') + R(0, 26.66, 60, 6.67, '#fff') + R(0, 33.33, 60, 6.67, '#d21034')),
  TJK: svg(60, R(0, 0, 60, 13.34, '#cc0000') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#009739') + C(30, 20, 3, '#fcd116')),
  TKM: svg(60, R(0, 0, 60, 40, '#00843d') + R(0, 0, 10, 40, '#8a1538') + C(24, 20, 4.6, '#fff') + C(25.6, 20, 3.8, '#00843d') + [[32, 16], [35, 20], [32, 24]].map(p => star5(p[0], p[1] + 0.3, 1.8, 'fill="#fff"')).join('')),
  TLS: svg(60, R(0, 0, 60, 40, '#d21034') + P('M0 0L30 20L0 40Z', 'fill="#fcdd09"') + P('M0 4L22 20L0 36Z', 'fill="#000"') + star5(8, 20.4, 4, 'fill="#fff"')),
  TOG: svg(60, [0, 1, 2, 3, 4].map(i => R(0, i * 8, 60, 8, i % 2 ? '#fcdd09' : '#006a4e')).join('') + R(0, 0, 24, 20, '#006a4e') + star5(12, 10.4, 5, 'fill="#fff"')),
  TPE: svg(60, R(0, 0, 60, 40, '#de2910') + R(0, 0, 26, 20, '#000080') + C(13, 10, 4, '#fff')),
  TRI: svg(60, R(0, 0, 60, 40, '#da291c') + P('M-4 44L64 -4', 'stroke="#fff" stroke-width="11" fill="none"') + P('M-4 44L64 -4', 'stroke="#000" stroke-width="7" fill="none"')),
  TUN: svg(60, R(0, 0, 60, 40, '#e70013') + C(30, 20, 7, '#fff') + C(31.8, 20, 5.6, '#e70013') + star5(34, 20.3, 2.8, 'fill="#e70013"')),
  TUV: svg(60, R(0, 0, 60, 40, '#add8e6') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + [[38, 10], [46, 16], [40, 24], [50, 28], [34, 20]].map(p => C(p[0], p[1], 1.7, '#fcdd09')).join('')),
  UAE: svg(60, R(0, 0, 60, 13.34, '#00732f') + R(0, 13.34, 60, 13.33, '#fff') + R(0, 26.66, 60, 13.34, '#000') + R(0, 0, 14, 40, '#ff0000')),
  UGA: svg(60, [0, 1, 2, 3, 4, 5].map(i => R(0, i * 6.67, 60, 6.67, ['#000', '#fcdd09', '#d21034', '#fcdd09', '#d21034', '#fcdd09'][i])).join('') + C(30, 20, 6, '#fff') + C(30, 20, 3.6, '#8a8d8f')),
  VAN: svg(60, R(0, 0, 60, 13.34, '#d21034') + R(0, 13.34, 60, 13.33, '#009739') + R(0, 26.66, 60, 13.34, '#000') + P('M0 0L24 20L0 40Z', 'fill="#000"') + P('M6 14q6 6 12 0', 'stroke="#fcdd09" stroke-width="2" fill="none"')),
  VGB: svg(60, R(0, 0, 60, 40, '#fff') + '<svg x="0" y="0" width="30" height="20" viewBox="0 0 60 40">' + unionJack + '</svg>' + [[36, 14], [44, 20], [38, 26]].map(p => C(p[0], p[1], 2.2, '#c8a23a')).join('')),
  VIE: svg(60, R(0, 0, 60, 40, '#da251d') + star5(30, 20.4, 9, 'fill="#fcdd09"')),
  VIN: svg(60, R(0, 0, 60, 13.34, '#002f6c') + R(0, 13.34, 60, 13.33, '#fcdd09') + R(0, 26.66, 60, 13.34, '#009739') + [[24, 16], [30, 20], [36, 16]].map(p => P('M' + p[0] + ' ' + (p[1] - 3) + 'l2.4 4.8h-4.8z', 'fill="#009739"')).join('')),
  VIR: svg(60, R(0, 0, 60, 40, '#fff') + P('M18 30q12-14 24 0l-4 4q-8-8-16 0z', 'fill="#78be20"') + P('M22 12h16v4H22z', 'fill="#002654"') + P('M26 18h8l-4 6z', 'fill="#f77f00"')),
  YEM: h3('#e70013', '#fff', '#000'),
  ZAM: svg(60, R(0, 0, 60, 40, '#198a00') + R(42, 0, 6, 40, '#de201f') + R(48, 0, 6, 40, '#000') + R(54, 0, 6, 40, '#f77f00') + C(30, 11, 4, '#f77f00')),
  ZAN: svg(60, R(0, 0, 60, 13.34, '#009739') + R(0, 13.34, 60, 13.33, '#000') + R(0, 26.66, 60, 13.34, '#0067b9') + R(0, 0, 14, 40, '#fff')),
  ZIM: svg(60, [0, 1, 2, 3, 4, 5, 6].map(i => R(0, i * 5.72, 60, 5.72, ['#009739', '#fcdd09', '#d21034', '#000', '#d21034', '#fcdd09', '#009739'][i])).join('') + P('M0 0L22 20L0 40Z', 'fill="#fff"') + star5(8, 20.4, 4.4, 'fill="#d21034"'))
,
  LIE: svg(60, R(0, 0, 60, 20, '#00219e') + R(0, 20, 60, 20, '#da291c') + P('M24 13.4l3-6 3 4 3-4 3 6z', 'fill="#fcdd09"'))
};
