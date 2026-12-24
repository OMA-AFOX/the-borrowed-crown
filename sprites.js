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
    colours: { families: 'Ool Cc Tt Ww Bb Nn Mm Yy', ...FOX, t: '#35c4b4', T: '#147a7c', w: '#fdf6e6', W: '#b9b3c9', b: '#8f5836', y: '#ffd23f', Y: '#8a5a20', n: '#46559c', N: '#262c5c', m: '#74452c', M: '#3e2219' },
    front: [
      '..o..........o..', '..oO........Oo..', '..oBo......oBo..', '..oBBooooooBBo..', '..oBollooooOBo..', '...oolloooooO...', '..ooloooooooOo..', '..oOokooookoOO..', '..cooeooooeooc..', '..cccooooooccC..', '...cccckkcccC...', '....cCccccCC....', '.....CCCCCC.....',
      '....tttttttT....', '...wTttttttTw...', '..wWbTTTTTTbWw..', '..wWbbwWWwbBWw..', '..WWBbwwWwbBWW..', '..oOBbbwWbbBOo..', '..oOByyYYyyBOo..', '....nnnnnnNN....', '....nnNkkNnN....', '....nnN..nNN....', '...mmMM..mMMM...', '...mMM....MMM...'],
    side: [
      '......o...o.....', '.....oO..oO.....', '.....oBo.oBo....', '.....oBBooBBo...', '....olloooooOo..', '...olloooooooO..', '...oooooooooOO..', '...okooooooOoO..', '..ooeooooccoOO..', 'kocccoocccccO...', '.cccccccccCC....', '...CccccCC......', '......CCC.......',
      '.....ttttttT....', '....tTtttttTT...', '....TwbbbbBtTt..', '....wbwwwbB.tTT.', '....bbwwWWB..T..', '....bbwWWBB.....', '....yyooOYB.....', '....nnnnnNN.....', '.....nnnNN......', '.....nNnN.......', '....mMmMM.......', '...mmMMMM.......'],
    plain: { head: { k: 'o', e: 'o', c: 'o', C: 'O', B: 'O' }, body: { W: 'b', y: 'B', Y: 'B', k: 'n' } },
    tail: TAIL,
  },
  corvin: {
    colours: { families: 'duUa Yy Ww Rrq Mm', feathers: true, u: '#3a3f7d', U: '#6a74c4', d: '#22234f', a: '#a9b5f2', y: '#ffc53d', Y: '#c9781f', w: '#fffaf0', W: '#bcb4cc', e: '#17101f', r: '#e23b50', R: '#9a1c3f', q: '#ff7d77', g: '#ffd23f', n: '#3a3f7d', N: '#22234f', m: '#e09a2c', M: '#9c5c18' },
    front: [
      '.........U......', '......UuU.......', '.....uuUu.......', '....uUUUuuu.....', '...uUaUUuuuu....', '...uUUUuuuuud...', '...uUuuuuuuud...', '...uuwwuuwwud...', '...uuweuuewud...', '...uuweyyewud...', '....uuyyyYud....', '....duuyYuud....', '.....dduudd.....',
      '...wwwwwwwwWW...', '..rqwWwwWwwWrR..', '..rqrwwWWwWrrR..', '.rqrRuUUuudRrR..', '.rqrRuUuuudRrrR.', '.rrrRuUuuudRrrR.', '.rrRRuuuuddRrrR.', '.rrR.uuuudd.RrR.', '.rRR..uddd..RRR.', '.RR...m..M...RR.', '......m..M......', '....mmM.mMM.....'],
    side: [
      '........uU......', '......uUU.......', '.....uUUuuu.....', '....uUaUuuuu....', '....UaUUuuuud...', '....UUUuuuuud...', '...uUuuuuuuud...', '...uwweuuuudd...', '..yuweuuuuudd...', 'yyyyuuuuuuud....', '.YYYuuuuuudd....', '....uuuuudd.....', '.....duudd......',
      '....wwwwwwWW....', '....wWwwwWwWr...', '....uwwWwWrqrR..', '...uUuuurqrrrR..', '...uUuuurqrrRR..', '...uUuuurrrrRR..', '....uuudrrrrRRR.', '....duuurrrrRRR.', '.....dudrrrRRRR.', '......m.RRRRRR..', '......mM........', '....mmMMM.......'],
    back: ['.........U......', '......UuU.......', '.....uuUu.......', '....uUUUuuu.....', '...uUaUUuuuu....', '...uUUUuuuuud...', '...uUuuuuuuud...', '...uUuuuuuuud...', '...uuuuuuuuud...', '...uuuuuuuuud...', '....uuuuuuud....', '....duuuuuud....', '.....dduudd.....',
      '...wwwwwwwwWW...', '..wwWwwWwwWwrR..', '..rqrrrrrrrrrR..', '.rqrrrRrrRrrrRR.', '.rqrrrRrrRrrrRR.', '.rqrrrRrrRrrrRR.', '.rrrrrRrrRrrrRR.', '.rrrrRrrrRrrrRR.', '.rrRrRrrrRrrRRR.', '.RRR.RRRRR.RRR..', '......m..M......', '....mmM.mMM.....'],
    // Both wings thrown up, for a bow or a big speech
    wings: [[-5, 5, ['uu......', 'Uuu.....', 'UUuu....', 'aUUuu...', '.aUUuuu.', '..aUUuuu', '..rqUuuu', '...rqrrr', '....rrrr']], [13, 5, ['......ud', '.....uud', '....uudd', '...uuudd', '.uuuudd.', 'uuuudd..', 'uuudRR..', 'rrrRR...', 'rrRR....']]],
    up: ['...wwwwwwwwWW...', '....wWwwWwwW....', '....uwWWwWud....', '....uUuuuudd....', '....uUuuuudd....', '....uUuuuudd....', '....uuuuuudd....', '....duuuuudd....', '.....duuudd.....', '......m..M......', '......m..M......', '....mmM.mMM.....'],
    walk: { a: ['....duuurrrrRRR.', '.....dudrrrRRRR.', '.....m..MRRRRR..', '....m....M......', '..mmM...mMM.....'], b: ['....duuurrrrRRR.', '.....dudrrrRRRR.', '......mMRRRRR...', '......m.MM......', '....mmM.........'] },
  },
  ottoline: {
    colours: { families: 'Hhl Cc Yy Vva Ww', h: '#9a6640', H: '#5c3524', l: '#c48d5c', c: '#fbe6c8', C: '#cfa581', e: '#17101f', p: '#e88a94', y: '#ffd23f', Y: '#c9851f', r: '#e23b50', v: '#9a5bd0', V: '#5d3192', a: '#cb99ee', w: '#fffaf0', W: '#c5bdd4', n: '#8a4cc0', N: '#5d3192', m: '#7a4bb0', M: '#432069' },
    front: [
      '.......yy.......', '.....y.yy.y.....', '.....yyrryY.....', '....YYYYYYYY....', '...hllhhhhhhH...', '..hllhhhhhhhhH..', '.HhlhhhhhhhhhHH.', '..hhvvhhhhvvhH..', '..hheehhhheehH..', '..hhccchhccchH..', '...cccceecccC...', '...CccccccccC...', '....CCccccCC....',
      '....wwWwwWwW....', '...awwwWWwwwV...', '..avvwwyyWwvvV..', '..avVavvvvvVvV..', '..hvVavvvvVVvH..', '..hhVVavvvVVhH..', '..hh.avvvvV.hH..', '....avvvvvvV....', '...avvVvvVvvV...', '...avvVvvVvvV...', '..avvvVvvvVvvV..', '..aVVvVVvvVVvV..'],
    side: [
      '.......yy.......', '.....y.yy.y.....', '.....yyrryY.....', '....YYYYYYYY....', '....hllhhhhhH...', '...hllhhhhhhhH..', '...hlhhhhhHhhH..', '...hvvhhhhHHhH..', '..chehhhhhhhhH..', 'eccchhhhhhhhH...', '.cccccchhhhHH...', '..CcccccchH.....', '....CCccCC......',
      '....wwwWwwW.....', '....wwWwwWwV....', '....vwwwwvvV....', '...avvvavvvV....', '...avvvavVvV....', '...avvhhvVVV....', '....vvhHvvV.....', '....avvvvvV.....', '...avvvVvvvV....', '...avvvVvvvVV...', '..avvvVvvvvVVV..', '..aVVvVVvvVVVVV.'],
    plain: { head: { e: 'h', p: 'h', c: 'h', C: 'H', v: 'h', r: 'Y' }, body: { y: 'v' } },
    skirt: true,
  },
  mortimer: {
    colours: { families: 'Ss Ww Kk Xx Ggl Nn Mm', k: '#33313f', K: '#1d1b28', w: '#fdfaf0', W: '#c6c2cf', s: '#8f93a8', S: '#5c5f78', e: '#fffaf0', g: '#5cad5c', G: '#2f6e4a', l: '#93d47e', y: '#ffd23f', x: '#a9adbf', X: '#71758e', n: '#4b9653', N: '#2a6044', m: '#7a4a30', M: '#432719' },
    front: [
      '................', '...ss......ss...', '..sSSs....sSSs..', '..sSkkwwwwkkSs..', '...wkkwwwwkkw...', '..wwkkkwwkkkwW..', '..wwkkkwwkkkwW..', '..wwkekwwkekwW..', '..wwkkkwwkkkwW..', '..wwwkkwwkkwwW..', '...wwkkKKkkwW...', '...WwwwwwwwwW...', '....WWwwwwWW....',
      '...xxxXXXXxxX...', '..xxlgxxxxgGxX..', '.xxXlgxxxxgGXxX.', '.xxXlgggggGGXxX.', '.xxXgygggGyGXxX.', '.xxXlgggggGGXxX.', '.kkXlggggGGGXkK.', '.kK.gggggGGG.KK.', '....nnnNNnnN....', '....nnnNNnnN....', '...mmmM..mmMM...', '...mMMM..MMMM...'],
    side: [
      '................', '........ss......', '.......sSSs.....', '....wwwkkSSs....', '...wwwkkkkwww...', '..wwwkkkkkwwwW..', '..wwkkkkkkwwwW..', '..wkkekkkwwwwW..', '.wwkkkkkwwwwWW..', 'KwwwkkwwwwwwWW..', '.wwwwwwwwwWW....', '..WWwwwwWWW.....', '....WWWWW.......',
      '....xxxxxXX.....', '...xxlgxxxgX....', '...xlggxxxXG....', '...lgggxxXXG....', '...lgyggxxXG....', '...lgggkkXGG....', '...lgggkKGGG....', '....ggggGGG.....', '....nnnnNNN.....', '.....nnNNN......', '....mmMmMM......', '...mmMMMMM......'],
    plain: { head: { e: 's', k: 's', K: 'S', w: 's', W: 'S' }, body: { y: 'g' } },
    tool: [15, 6, ['.xxxxx', 'XxxxxX', '.XXXX.', '..mM..', '..mM..', '..mM..', '..mM..', '..mM..', '..mM..', '.kmM..', '.KkM..', '..mM..', '..mM..']],
  },
  pim: {
    colours: { families: 'Cc Ppa Ww Tt Rr Nn Mm', p: '#7d5238', P: '#4a2c20', a: '#b3825a', c: '#fbe3c2', C: '#d0a37c', e: '#17101f', y: '#ffd23f', w: '#fffaf0', W: '#c5bdd4', t: '#35b5a8', T: '#176a70', r: '#d8415a', R: '#8f1c3f', n: '#5a6aa8', N: '#333d70', m: '#7a4a30', M: '#432719' },
    front: [
      '................', '................', '................', '.....p..p.p.....', '...p.pPpaPp.p...', '...pPpaPpapPp...', '..ppapPaPpPapP..', '.pPaPppppppPpPp.', '..ppPccccccPpP..', '.pPpccccccccPpP.', '..pPyyyccyyyPP..', '.pPcyewyyewyCPp.', '..pPyyyccyyyPP..',
      '..ppPcceecCPpP..', '....PCccccCP....', '...ttwwwwwwtT...', '..ttTwwWWwwTtT..', '..tTTwrrrrwTTT..', '..ccrrrrrrrrcC..', '..cCrwwrRwwRcC..', '....rwwrRwwR....', '....rrrRRRRR....', '....nnN..nNN....', '....nnN..nNN....', '...mmMM..mMMM...'],
    side: [
      '................', '................', '................', '.......p..p.....', '.....pPpaPp.p...', '....pPapPpaPpp..', '....paPpapPpPp..', '...ccppPpapPpPp.', '...ccccpPpPapP..', '...cccccpPpPpPp.', '..yyyyycpPapPP..', '..yewyccPpPpPp..', '..yyyyccpPpPP...',
      'eccccccCpPpPp...', '.CCcccCCPpP.....', '....wwwttTT.....', '....wwttTTT.....', '..rrwwtTTTT.....', '..rwrcctTTT.....', '..rwrcCTTT......', '..rrRwttTT......', '....nnnNNN......', '.....nnNN.......', '.....nNnN.......', '....mmMMM.......'],
    plain: { head: { c: 'p', C: 'P', y: 'p', e: 'a', w: 'P' }, body: { e: 'p', c: 't', C: 'T', w: 't', W: 'T', r: 't', R: 'T' } },
  },
  hesper: {
    colours: { families: 'Ool Cc Bba Ww Nn Mm Ss', k: INK, e: '#17101f', o: '#b8a898', O: '#7c6a62', l: '#e0d4c6', p: '#e8a0a0', c: '#fff6ec', C: '#cbbbae', a: '#6a80bc', b: '#46598f', B: '#2a3560', w: '#eef0fa', W: '#a9b0ce', n: '#5a5f86', N: '#383c60', m: '#6b3d27', M: '#38201a', s: '#e4ecf6', S: '#8f9ab4', y: '#ffd23f' },
    front: [
      '...oo......oo...', '...opO....opO...', '...opO....opO...', '...opO....opO...', '...oopO..oopO...', '....ooooooooO...', '...olloooooooO..', '..olloooooooooO.', '..ooekooooekooO.', '..ooeeooooeeooO.', '..occccppccccoO.', '...cccccccccCO..', '....CCcccccCC...',
      '....wwwwwwwW....', '...wwwWyywwWW...', '..wwbbaabbbwWW..', '..wwbbaabbbwWW..', '..wWbbaabbbWWW..', '..wWbbyybbBWWW..', '..ooBbbbbbBoOW..', '..wWbbbbbbBWWW..', '..wW.nnnN.BwWW..', '..W.nnN..nNN.W..', '....mmM..mMM....', '...mmMM..mMMM...'],
    side: [
      '.......oo.oo....', '......opO.opO...', '......opOopO....', '......opOopO....', '......oopoO.....', '.....ooooooO....', '....olloooooO...', '...olloooooooO..', '...oekoooooooO..', '..ooeeoooooooO..', '.pccccooooooO...', '..ccccccoooO....', '....CCCCCO......',
      '.....wwwwwW.....', '....bwwwwwWW....', '....abwwwwWWW...', '....abbwwwWWW...', '....abbwwwWWWW..', '....yybwwwWWWW..', '....bbooOwWWWW..', '....abbbwwWWWW..', '...abnnnNwWWW...', '.....nNnN.WW....', '....mMmMM.......', '...mmMMMM.......'],
    plain: { head: { k: 'o', e: 'o', p: 'o', c: 'o', C: 'O' }, body: { b: 'w', a: 'w', B: 'W', y: 'w' } },
    tool: [-2, 8, ['s.........', 's.........', 's.........', 's.........', 's.........', 's.........', 's.........', 's.........', 's.........', 's.........', 'yy........', 'm.........', 'm.........']],
  },
  juniper: {
    colours: { families: 'Ool Cc Dba Yy Nn Mm w', k: INK, o: '#aeb4cc', O: '#6c7196', l: '#dfe4f4', B: '#4b4468', c: '#ffffff', C: '#b9bdd6', e: '#17101f', b: '#8a5030', D: '#54301f', x: '#64e0dc', X: '#1f8a98', y: '#ffd23f', Y: '#d08a22', w: '#f4ead8', a: '#b06c3e', n: '#d9c49a', N: '#94794f', m: '#6b3d27', M: '#38201a' },
    front: [
      '..o..........o..', '..oO........Oo..', '..oBo.bbbb.oBo..', '..oBbabbbbbbBo..', '..bbabbbbbbbDD..', '..bDyyyDDyyyDD..', '..byxXyyyyxXyD..', '..oDyyyooyyyDO..', '..oooooooooooO..', '..cclloooolccC..', '...cccceecccC...', '....cCccccCC....', '.....CCCCCC.....',
      '....yyyyyyyY....', '...aYyyyyyYbD...', '..aabwYYYYwbbD..', '..abDbwwwwbDbD..', '..abDabwwbbDbD..', '..abDabbbbbDbD..', '..ooDyyYYyyDOO..', '...ababbbbbbD...', '...ab.nnnN.bD...', '....nnN..nNN....', '....mmM..mMM....', '...mmMM..mMMM...'],
    side: [
      '......o...o.....', '.....oO..oO.....', '.....oBbboBo....', '....abbbbbbDo...', '...abbbbbbbbD...', '...yyyDDDDDDD...', '..yxXybbbbbbD...', '...yyyooooDDO...', '..oooooooloOO...', 'eocccoolllllO...', '.cccccccccCC....', '...CccccCC......', '......CCC.......',
      '.....yyyyyY.....', '....yYyyyyYyY...', '....aYYYYbDyyY..', '....abbbabD.YY..', '....abbbabD.....', '....abbabbD.....', '....yyooOYD.....', '....abbbbbD.....', '...abnnnNbDD....', '.....nNnN.......', '....mMmMM.......', '...mmMMMM.......'],
    plain: { head: { k: 'o', e: 'o', c: 'o', C: 'O', B: 'O', y: 'D', x: 'b', X: 'b' }, body: { w: 'b', Y: 'D', y: 'y' } },
    tail: TAIL,
  },
};
export const CROWN = ['y..y..y', 'yl.y.Yy', 'ylyyyYy', 'yryxyrY', 'YYYYYYY'];
export const QUILL = ['wwWW........', '.wwwwWW.....', '.WwwwwwwW...', '..WWwwwwwyy.', '....WWWWW.yy'];

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = (a) => `rgb(${a.map((v) => Math.max(0, Math.min(255, Math.round(v))))})`;
/** Seven shades of one material, from the one to four that were drawn: purple in the darks, warm in the lights */
function shades(drawn) {
  const c = drawn.length > 1 ? drawn : [mix(drawn[0], [40, 16, 66], 0.38), drawn[0]], lo = c[0], mid = c[Math.min(1, c.length - 1)], hi = c.at(-1), two = c.length < 3;
  return [mix(mix(lo, [40, 16, 66], 0.45), [0, 0, 0], 0.12), lo, mix(lo, mid, 0.55), mid, two ? mid : mix(mid, hi, 0.5), mix(hi, [255, 240, 190], two ? 0.35 : 0.12), mix(hi, [255, 250, 225], 0.6)];
}
/**
 * Turns rows of letters into a small picture with an outline. `colours.families` lists the letters that are shades of the same
 * material, darkest first ('Ool Cc'). With it, the picture gets light from the top left, shadows where one thing overlaps
 * another, and an outline tinted by what's beside it. The first family is fur, or feathers if `colours.feathers` is set.
 */
export function bake(rows, colours, layers = [], w = 28, h = 29, over = []) {
  const a = Array.from({ length: h }, () => Array(w).fill(null));
  const put = (ox, oy, rs, z) => rs.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.' && a[y + oy] && x + ox < w) a[y + oy][x + ox] = [c, z]; }));
  layers.forEach(([x, y, rs]) => put(x + 5, y + 2, rs, 0)); put(5, 2, rows, 1); over.forEach(([x, y, rs]) => put(x + 5, y + 2, rs, 2));
  const el = document.createElement('canvas'); el.width = w; el.height = h; const g = el.getContext('2d'), at = (x, y) => a[y]?.[x] ?? null, dot = (c, x, y) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const beside = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => at(x + i, y + j)).filter(Boolean);
  if (!colours.families) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = at(x, y); if (c) dot(colours[c[0]] ?? '#f0f', x, y); else if (beside(x, y).length) dot(colours.outline ?? INK, x, y); } return el; }
  const fams = colours.families.split(' '), kind = (c) => fams.findIndex((f) => f.includes(c)), ramp = fams.map((f) => shades([...f].map((c) => hex(colours[c])))), part = (x, y) => { const p = at(x, y); return p && `${kind(p[0])}/${p[1]}`; };
  const LEVEL = [[3], [1.4, 3.3], [1.4, 3, 4.4], [0.9, 2.7, 4.1, 5.3]], LIGHT = [[-1, -1, 0.57], [0, -1, 0.45], [-1, 0, 0.42], [-2, -1, 0.18], [-1, -2, 0.18], [1, 1, -0.6], [0, 1, -0.45], [1, 0, -0.48], [2, 1, -0.18], [1, 2, -0.18]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = at(x, y), f = p ? kind(p[0]) : -1;
    if (p && f < 0) dot(colours[p[0]] ?? '#f0f', x, y);
    else if (p) {
      let v = LEVEL[fams[f].length - 1][fams[f].indexOf(p[0])]; const me = part(x, y), up = at(x, y - 1), face = p[1] === 1 && y > 5 && y < 15; for (const [i, j, k] of LIGHT) if (part(x + i, y + j) !== me) v += k;
      if (up && kind(up[0]) >= 0 && kind(up[0]) !== f) v -= 0.9;
      // Fur has short slanting streaks and feathers have long ones. Faces are kept clean
      if (f === 0 && !face) v += colours.feathers ? ((x + (y >> 2)) % 3 === 0 ? -0.75 : 0.15) : (x * 2 + y * 3) % 7 === 0 ? 0.8 : (x + y * 2) % 5 === 0 ? -0.6 : 0;
      dot(css(ramp[f][Math.max(0, Math.min(6, Math.round(v)))]), x, y);
    } else { const near = beside(x, y); if (!near.length) continue; const n = kind(near[0][0]); dot(n < 0 ? INK : css(mix(ramp[n][0], [23, 16, 31], at(x, y + 1) || at(x + 1, y) ? 0.45 : 0.82)), x, y); }
  }
  return el;
}
const blank = '................';
const swap = (rows, map) => rows.map((r) => [...r].map((c) => map[c] ?? c).join(''));
/**
 * Every picture of one person: { front, side, back }, each [stand, step, step].
 * p: { colours, front, side, back?, plain?, skirt?, walk?, tail?, tool?, child? }. `plain` turns the front into a back by
 * painting the face out, letter by letter.
 */
export function pictures(p) {
  const tool = p.tool ? [p.tool] : [], back = p.back ?? [...swap(p.front.slice(0, 13), p.plain?.head ?? {}), ...swap(p.front.slice(13), p.plain?.body ?? {})];
  // A child is the same drawing with a shorter body
  const small = (rows) => (p.child ? rows.filter((_, y) => ![15, 17, 20].includes(y)) : rows), drop = p.child ? 3 : 0;
  // From the front, a step lifts one foot. A skirt sways instead
  const lift = (rows, half) => rows.map((row, y) => (y < 21 ? row : [...row].map((c, x) => ((half ? x >= 8 : x < 8) ? (rows[y + 1] ?? blank)[x] : c)).join('')));
  const sway = (rows, d) => rows.map((row, y) => (y < 22 ? row : d > 0 ? `.${row.slice(0, 15)}` : `${row.slice(1)}.`));
  const steps = (rows) => (p.skirt ? [rows, sway(rows, 1), sway(rows, -1)] : [rows, lift(rows, 0), lift(rows, 1)]);
  const legs = p.walk ?? LEGS, sides = p.skirt ? steps(p.side) : [p.side, [...p.side.slice(0, 20), ...legs.a], [...p.side.slice(0, 20), ...legs.b]];
  const make = (rows, layers, over) => { const r = small(rows); return bake([...Array(drop).fill(blank), ...r], p.colours, layers.map(([x, y, s]) => [x, y + drop, s]), 28, 29, over.map(([x, y, s]) => [x, y + drop, s])); };
  return {
    front: steps(p.front).map((r) => make(r, [...tool, ...(p.tail ? [p.tail.front] : [])], [])),
    side: sides.map((r) => make(r, p.tail ? [p.tail.side] : [], [])),
    back: steps(back).map((r) => make(r, [], p.tail ? [p.tail.back ?? [6, 12, p.tail.front[2]]] : [])),
  };
}
const drawn = {};
export function person(id) {
  if (drawn[id]) return drawn[id];
  const p = CAST[id], out = pictures(p);
  if (p.up) out.up = bake([...p.front.slice(0, 13), ...p.up], p.colours, p.wings);
  return (drawn[id] = out);
}
let gold;
/** The crown, 17 by 10 */
export const crown = () => (gold ??= bake(CROWN, { y: '#ffd23f', l: '#fff3b0', Y: '#c9851f', r: '#e23b50', x: '#35c4b4' }, [], 17, 10));
