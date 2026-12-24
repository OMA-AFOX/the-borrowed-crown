// The company, drawn as rows of letters: 16 wide, about 25 tall, seen from the front and from the side (facing left).
// Each person has their own colours, with three or four shades of everything. A dark outline is added for you.
export const INK = '#17101f';
const FOX = { k: INK, o: '#ee7d2b', O: '#b9481c', l: '#ffab57', B: '#5a2a22', c: '#fff0d8', C: '#d9ab85', e: '#2a6a52' };
const LEGS = { // rows 7 to 11 of the side view: two mid-walk frames, in trouser (n, N) and boot (m, M) colours
  a: ['....nnnnnnN.....', '...nnnN.nnNN....', '..mnnN...nNMm...', '..mMM.....MMm...', '..mm......mm....'],
  b: ['....nnnnnNN.....', '.....nnnNNN.....', '.....nnNNMMm....', '....mMM..mm.....', '...mmMM.........'],
};
const TAIL = { front: [14, 11, ['...oo', '..olo', '..oloO', '..oooO', '.ooooO', '.oOooc', '.OOocc', 'oOoccC', 'OOccC', '.OCC']], side: [11, 14, ['......oo', '.....oloo', '....ooooO', '.oooooOcc', 'oooOOOccC', 'OOO..cCC']] };
export const CAST = {
  tam: {
    colours: { ...FOX, t: '#35c4b4', T: '#147a7c', w: '#fdf6e6', W: '#b9b3c9', b: '#8f5836', y: '#ffd23f', Y: '#8a5a20', n: '#46559c', N: '#262c5c', m: '#74452c', M: '#3e2219' },
    front: [
      '..o..........o..', '..oO........Oo..', '..oBo......oBo..', '..oBBooooooBBo..', '..oBollooooOBo..', '...oolloooooO...', '..ooloooooooOo..', '..oOokooookoOO..', '..cooeooooeooc..', '..cccooooooccC..', '...cccckkcccC...', '....cCccccCC....', '.....CCCCCC.....',
      '....tttttttT....', '...wTttttttTw...', '..wWbTTTTTTbWw..', '..wWbbwWWwbBWw..', '..WWBbwwWwbBWW..', '..oOBbbwWbbBOo..', '..oOByyYYyyBOo..', '....nnnnnnNN....', '....nnNkkNnN....', '....nnN..nNN....', '...mmMM..mMMM...', '...mMM....MMM...'],
    side: [
      '......o...o.....', '.....oO..oO.....', '.....oBo.oBo....', '.....oBBooBBo...', '....olloooooOo..', '...olloooooooO..', '...oooooooooOO..', '...okooooooOoO..', '..ooeooooccoOO..', 'kocccoocccccO...', '.cccccccccCC....', '...CccccCC......', '......CCC.......',
      '.....ttttttT....', '....tTtttttTT...', '....TwbbbbBtTt..', '....wbwwwbB.tTT.', '....bbwwWWB..T..', '....bbwWWBB.....', '....yyooOYB.....', '....nnnnnNN.....', '.....nnnNN......', '.....nNnN.......', '....mMmMM.......', '...mmMMMM.......'],
    tail: TAIL,
  },
  corvin: {
    colours: { u: '#3a3f7d', U: '#6a74c4', d: '#22234f', a: '#a9b5f2', y: '#ffc53d', Y: '#c9781f', w: '#fffaf0', W: '#bcb4cc', e: '#17101f', r: '#e23b50', R: '#9a1c3f', q: '#ff7d77', g: '#ffd23f', n: '#3a3f7d', N: '#22234f', m: '#e09a2c', M: '#9c5c18' },
    front: [
      '.........U......', '......UuU.......', '.....uuUu.......', '....uUUUuuu.....', '...uUaUUuuuu....', '...uUUUuuuuud...', '...uUuuuuuuud...', '...uuwwuuwwud...', '...uuweuuewud...', '...uuweyyewud...', '....uuyyyYud....', '....duuyYuud....', '.....dduudd.....',
      '...wwwwwwwwWW...', '..rqwWwwWwwWrR..', '..rqrwwWWwWrrR..', '.rqrRuUUuudRrR..', '.rqrRuUuuudRrrR.', '.rrrRuUuuudRrrR.', '.rrRRuuuuddRrrR.', '.rrR.uuuudd.RrR.', '.rRR..uddd..RRR.', '.RR...m..M...RR.', '......m..M......', '....mmM.mMM.....'],
    side: [
      '........uU......', '......uUU.......', '.....uUUuuu.....', '....uUaUuuuu....', '....UaUUuuuud...', '....UUUuuuuud...', '...uUuuuuuuud...', '...uwweuuuudd...', '..yuweuuuuudd...', 'yyyyuuuuuuud....', '.YYYuuuuuudd....', '....uuuuudd.....', '.....duudd......',
      '....wwwwwwWW....', '....wWwwwWwWr...', '....uwwWwWrqrR..', '...uUuuurqrrrR..', '...uUuuurqrrRR..', '...uUuuurrrrRR..', '....uuudrrrrRRR.', '....duuurrrrRRR.', '.....dudrrrRRRR.', '......m.RRRRRR..', '......mM........', '....mmMMM.......'],
    // Both wings thrown up, for a bow or a big speech
    wings: [[-5, 5, ['uu......', 'Uuu.....', 'UUuu....', 'aUUuu...', '.aUUuuu.', '..aUUuuu', '..rqUuuu', '...rqrrr', '....rrrr']], [13, 5, ['......ud', '.....uud', '....uudd', '...uuudd', '.uuuudd.', 'uuuudd..', 'uuudRR..', 'rrrRR...', 'rrRR....']]],
    up: ['...wwwwwwwwWW...', '....wWwwWwwW....', '....uwWWwWud....', '....uUuuuudd....', '....uUuuuudd....', '....uUuuuudd....', '....uuuuuudd....', '....duuuuudd....', '.....duuudd.....', '......m..M......', '......m..M......', '....mmM.mMM.....'],
    walk: { a: ['....duuurrrrRRR.', '.....dudrrrRRRR.', '.....m..MRRRRR..', '....m....M......', '..mmM...mMM.....'], b: ['....duuurrrrRRR.', '.....dudrrrRRRR.', '......mMRRRRR...', '......m.MM......', '....mmM.........'] },
  },
  ottoline: {
    colours: { h: '#9a6640', H: '#5c3524', l: '#c48d5c', c: '#fbe6c8', C: '#cfa581', e: '#17101f', p: '#e88a94', y: '#ffd23f', Y: '#c9851f', r: '#e23b50', v: '#9a5bd0', V: '#5d3192', a: '#cb99ee', w: '#fffaf0', W: '#c5bdd4', n: '#8a4cc0', N: '#5d3192', m: '#7a4bb0', M: '#432069' },
    front: [
      '.......yy.......', '.....y.yy.y.....', '.....yyrryY.....', '....YYYYYYYY....', '...hllhhhhhhH...', '..hllhhhhhhhhH..', '.HhlhhhhhhhhhHH.', '..hhvvhhhhvvhH..', '..hheehhhheehH..', '..hhccchhccchH..', '...cccceecccC...', '...CccccccccC...', '....CCccccCC....',
      '....wwWwwWwW....', '...awwwWWwwwV...', '..avvwwyyWwvvV..', '..avVavvvvvVvV..', '..hvVavvvvVVvH..', '..hhVVavvvVVhH..', '..hh.avvvvV.hH..', '....avvvvvvV....', '...avvVvvVvvV...', '...avvVvvVvvV...', '..avvvVvvvVvvV..', '..aVVvVVvvVVvV..'],
    side: [
      '.......yy.......', '.....y.yy.y.....', '.....yyrryY.....', '....YYYYYYYY....', '....hllhhhhhH...', '...hllhhhhhhhH..', '...hlhhhhhHhhH..', '...hvvhhhhHHhH..', '..chehhhhhhhhH..', 'eccchhhhhhhhH...', '.cccccchhhhHH...', '..CcccccchH.....', '....CCccCC......',
      '....wwwWwwW.....', '....wwWwwWwV....', '....vwwwwvvV....', '...avvvavvvV....', '...avvvavVvV....', '...avvhhvVVV....', '....vvhHvvV.....', '....avvvvvV.....', '...avvvVvvvV....', '...avvvVvvvVV...', '..avvvVvvvvVVV..', '..aVVvVVvvVVVVV.'],
    skirt: true,
  },
  mortimer: {
    colours: { k: '#33313f', K: '#1d1b28', w: '#fdfaf0', W: '#c6c2cf', s: '#8f93a8', S: '#5c5f78', e: '#fffaf0', g: '#5cad5c', G: '#2f6e4a', l: '#93d47e', y: '#ffd23f', x: '#a9adbf', X: '#71758e', n: '#4b9653', N: '#2a6044', m: '#7a4a30', M: '#432719' },
    front: [
      '................', '...ss......ss...', '..sSSs....sSSs..', '..sSkkwwwwkkSs..', '...wkkwwwwkkw...', '..wwkkkwwkkkwW..', '..wwkkkwwkkkwW..', '..wwkekwwkekwW..', '..wwkkkwwkkkwW..', '..wwwkkwwkkwwW..', '...wwkkKKkkwW...', '...WwwwwwwwwW...', '....WWwwwwWW....',
      '...xxxXXXXxxX...', '..xxlgxxxxgGxX..', '.xxXlgxxxxgGXxX.', '.xxXlgggggGGXxX.', '.xxXgygggGyGXxX.', '.xxXlgggggGGXxX.', '.kkXlggggGGGXkK.', '.kK.gggggGGG.KK.', '....nnnNNnnN....', '....nnnNNnnN....', '...mmmM..mmMM...', '...mMMM..MMMM...'],
    side: [
      '................', '........ss......', '.......sSSs.....', '....wwwkkSSs....', '...wwwkkkkwww...', '..wwwkkkkkwwwW..', '..wwkkkkkkwwwW..', '..wkkekkkwwwwW..', '.wwkkkkkwwwwWW..', 'KwwwkkwwwwwwWW..', '.wwwwwwwwwWW....', '..WWwwwwWWW.....', '....WWWWW.......',
      '....xxxxxXX.....', '...xxlgxxxgX....', '...xlggxxxXG....', '...lgggxxXXG....', '...lgyggxxXG....', '...lgggkkXGG....', '...lgggkKGGG....', '....ggggGGG.....', '....nnnnNNN.....', '.....nnNNN......', '....mmMmMM......', '...mmMMMMM......'],
    tool: [15, 6, ['.xxxxx', 'XxxxxX', '.XXXX.', '..mM..', '..mM..', '..mM..', '..mM..', '..mM..', '..mM..', '.kmM..', '.KkM..', '..mM..', '..mM..']],
  },
  pim: {
    colours: { p: '#7d5238', P: '#4a2c20', a: '#b3825a', c: '#fbe3c2', C: '#d0a37c', e: '#17101f', y: '#ffd23f', w: '#fffaf0', W: '#c5bdd4', t: '#35b5a8', T: '#176a70', r: '#d8415a', R: '#8f1c3f', n: '#5a6aa8', N: '#333d70', m: '#7a4a30', M: '#432719' },
    front: [
      '................', '................', '................', '.....p..p.p.....', '...p.pPpaPp.p...', '...pPpaPpapPp...', '..ppapPaPpPapP..', '.pPaPppppppPpPp.', '..ppPccccccPpP..', '.pPpccccccccPpP.', '..pPyyyccyyyPP..', '.pPcyewyyewyCPp.', '..pPyyyccyyyPP..',
      '..ppPcceecCPpP..', '....PCccccCP....', '...ttwwwwwwtT...', '..ttTwwWWwwTtT..', '..tTTwrrrrwTTT..', '..ccrrrrrrrrcC..', '..cCrwwrRwwRcC..', '....rwwrRwwR....', '....rrrRRRRR....', '....nnN..nNN....', '....nnN..nNN....', '...mmMM..mMMM...'],
    side: [
      '................', '................', '................', '.......p..p.....', '.....pPpaPp.p...', '....pPapPpaPpp..', '....paPpapPpPp..', '...ccppPpapPpPp.', '...ccccpPpPapP..', '...cccccpPpPpPp.', '..yyyyycpPapPP..', '..yewyccPpPpPp..', '..yyyyccpPpPP...',
      'eccccccCpPpPp...', '.CCcccCCPpP.....', '....wwwttTT.....', '....wwttTTT.....', '..rrwwtTTTT.....', '..rwrcctTTT.....', '..rwrcCTTT......', '..rrRwttTT......', '....nnnNNN......', '.....nnNN.......', '.....nNnN.......', '....mmMMM.......'],
  },
  juniper: {
    colours: { k: INK, o: '#aeb4cc', O: '#6c7196', l: '#dfe4f4', B: '#4b4468', c: '#ffffff', C: '#b9bdd6', e: '#17101f', b: '#8a5030', D: '#54301f', x: '#64e0dc', X: '#1f8a98', y: '#ffd23f', Y: '#d08a22', w: '#f4ead8', a: '#b06c3e', n: '#d9c49a', N: '#94794f', m: '#6b3d27', M: '#38201a' },
    front: [
      '..o..........o..', '..oO........Oo..', '..oBo.bbbb.oBo..', '..oBbabbbbbbBo..', '..bbabbbbbbbDD..', '..bDyyyDDyyyDD..', '..byxXyyyyxXyD..', '..oDyyyooyyyDO..', '..oooooooooooO..', '..cclloooolccC..', '...cccceecccC...', '....cCccccCC....', '.....CCCCCC.....',
      '....yyyyyyyY....', '...aYyyyyyYbD...', '..aabwYYYYwbbD..', '..abDbwwwwbDbD..', '..abDabwwbbDbD..', '..abDabbbbbDbD..', '..ooDyyYYyyDOO..', '...ababbbbbbD...', '...ab.nnnN.bD...', '....nnN..nNN....', '....mmM..mMM....', '...mmMM..mMMM...'],
    side: [
      '......o...o.....', '.....oO..oO.....', '.....oBbboBo....', '....abbbbbbDo...', '...abbbbbbbbD...', '...yyyDDDDDDD...', '..yxXybbbbbbD...', '...yyyooooDDO...', '..oooooooloOO...', 'eocccoolllllO...', '.cccccccccCC....', '...CccccCC......', '......CCC.......',
      '.....yyyyyY.....', '....yYyyyyYyY...', '....aYYYYbDyyY..', '....abbbabD.YY..', '....abbbabD.....', '....abbabbD.....', '....yyooOYD.....', '....abbbbbD.....', '...abnnnNbDD....', '.....nNnN.......', '....mMmMM.......', '...mmMMMM.......'],
    tail: TAIL,
  },
};
export const CROWN = ['y..y..y', 'yl.y.Yy', 'ylyyyYy', 'yryxyrY', 'YYYYYYY'];
export const QUILL = ['wwWW........', '.wwwwWW.....', '.WwwwwwwW...', '..WWwwwwwyy.', '....WWWWW.yy'];

/** Turns rows of letters into a small picture with an outline */
export function bake(rows, colours, layers = [], w = 28, h = 29) {
  const a = Array.from({ length: h }, () => Array(w).fill(null));
  const put = (ox, oy, rs) => rs.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.' && a[y + oy] && x + ox < w) a[y + oy][x + ox] = colours[c] ?? '#f0f'; }));
  layers.forEach(([x, y, rs]) => put(x + 5, y + 2, rs)); put(5, 2, rows);
  const el = document.createElement('canvas'); el.width = w; el.height = h; const g = el.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = a[y][x] || (a[y - 1]?.[x] || a[y + 1]?.[x] || a[y][x - 1] || a[y][x + 1] ? INK : null);
    if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
  }
  return el;
}
/** Every picture of one person: { front: [stand, step, step], side: [stand, step, step], up } */
export function person(id) {
  const p = CAST[id], out = {}, tool = p.tool ? [p.tool] : [];
  // From the front, a step lifts one foot. A skirt sways instead
  const lift = (half) => p.front.map((row, y) => (y < 21 ? row : [...row].map((c, x) => ((half ? x >= 8 : x < 8) ? (p.front[y + 1] ?? '................')[x] : c)).join('')));
  const sway = (rows, d) => rows.map((row, y) => (y < 22 ? row : d > 0 ? `.${row.slice(0, 15)}` : `${row.slice(1)}.`));
  const bodies = p.skirt ? [p.front, sway(p.front, 1), sway(p.front, -1)] : [p.front, lift(0), lift(1)];
  out.front = bodies.map((rows) => bake(rows, p.colours, [...tool, ...(p.tail ? [p.tail.front] : [])]));
  const legs = p.walk ?? LEGS, sides = p.skirt ? [p.side, sway(p.side, 1), sway(p.side, -1)] : [p.side, [...p.side.slice(0, 20), ...legs.a], [...p.side.slice(0, 20), ...legs.b]];
  out.side = sides.map((rows) => bake(rows, p.colours, p.tail ? [p.tail.side] : []));
  if (p.up) out.up = bake([...p.front.slice(0, 13), ...p.up], p.colours, p.wings);
  return out;
}
