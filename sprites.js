// The company. Each person is drawn as the left half of a face-on sprite, then mirrored.
// `add` puts the things that aren't symmetrical on top: [x, y, rows]. A dark outline is added for you.
export const INK = '#1c1530';
const C = {
  k: INK, w: '#fffaf0', W: '#d9cfe0', c: '#ffe6c4', C: '#e8bf95', o: '#f5812f', O: '#c9531f', t: '#22b5ac', T: '#12797f',
  b: '#9a5a34', B: '#5f3327', n: '#3a4a8c', N: '#27305f', y: '#ffd23f', Y: '#d9912a', r: '#d8304a', R: '#8f1c3f',
  u: '#33346b', U: '#4f57a0', v: '#8d4fc0', V: '#5c2f8c', g: '#4f9d57', G: '#2e6b4a', s: '#b9bfd6', S: '#7d84a8', m: '#8a5a3c', M: '#63392c', p: '#f29aa5',
};
export const PEOPLE = {
  tam: { half: [
    '.o.......', '.oo......', '.oBo.....', '.oBBo.ooo', '.oBoooooo', '..ooooooo', '.oooooooo', '.ooowkooo', '.cookkooc', '.cccooocc', '..cccccck', '...cccccC',
    '..ttttttt', '...TTtttT', '..wwbbwww', '.wwwbbbww', '.wWwbbbbw', '.oWwbbbby', '.oo.BBBBB', '....nnnnn', '....nnnnN', '....nnN..', '....BBB..', '...BBBB..'],
    add: [[16, 11, ['...oo', '..oooo', '..oooo', '.ooooo', '.oOooc', 'ooOocc', 'oOoccc', 'OOocc', '.OOo']], [6, 14, ['t', 'tT', 'tT', 'T']]] },
  corvin: { half: [
    '.......uu', '......uu.', '....uuuuu', '...uuUUUu', '..uuUUUuu', '..uUUuuuu', '..uuwwwuu', '..uuwkwuu', '..uuwkwuY', '...uuuuyy', '...uuuuYy', '....uuuuY',
    '..rrrrrrr', '.rrRrwwww', '.rrRrwrww', 'rrrRUUuuu', 'rrrRUuuuu', 'rrRRuuuuu', 'rrRRuuuuu', 'rrRR.uuuu', 'rRRR..uuu', '.RR...Y..', '......Y..', '.....YYY.'],
    add: [[17, 8, ['.uu', '.uU', 'uuU', 'uUU', 'UUu']]] },
  ottoline: { half: [
    '.......y.', '.....y.yy', '....yyyyr', '....mmmmm', '..mmmmmmm', '.mMmmmmmm', '.mmmmmmmm', '..mmvkmmm', '..mmkkmmc', '..mmmcccc', '..mccccck', '...cccccc',
    '...wwwwww', '..vvwwwww', '.vvvvvvvv', '.vVvvvvvy', '.vVVvvvvv', '.mm.vvvvv', '.mm.VVVVV', '...vvvvvv', '..vvvVvvv', '..vvVVvvV', '.vvvVvvvV', '.VVVVVVVV'],
    add: [[17, 15, ['..rr', '.rrrr', 'mrryrr', 'mm.rr', '..r']]] },
  mortimer: { half: [
    '.........', '..SS.....', '.SSSS.www', '.SkSkkwww', '..kkkkwww', '.wkkkkwww', '.wwkkkwww', '.wwkwkwww', '.wwkkkwww', '.wwwkkwww', '..wwwwwwk', '...wwwwww',
    '..sSSssss', '.sggSssss', '.sgggssss', 'ssgGggggg', 'ssgGggggg', 'sSgGgyggg', 'kk.gggggg', 'kk.gggggg', '...gggggG', '...gggG..', '...BBBB..', '..BBBBB..'],
    add: [[17, 7, ['.SSSS', 'SSssSS', '.SSSS', '..bB', '..bB', '..bB', '..bB', '..bB', '.kbB', 'kkbB', '..bB']]] },
  pim: { half: [
    '.........', '.........', '.........', '.....M..M', '...M.MM.M', '...MMMMMM', '.M.MmMmMm', '.MMmMmmmm', '..MmMcccc', 'MMmMccccc', '.MmyyycCc', '..Myykycy', 'MMmyyyccc', '..Mmccccc', '...Mccccm',
    '....cccck', '....wwwww', '...ttwwww', '..tttttww', '..cttrrrr', '..ccrrrrr', '....rwwww', '....TTTTT', '....BB...'],
    add: [[5, 19, ['rrrrrrrr', 'rwwrrwwr', 'rwwwwwwr', 'rrrrrrrr']]] },
  juniper: { half: [
    '.s.......', '.ss......', '.sBs.bbbb', '.sBbbbbbb', '.sbbbBBBb', '..bBtwtBb', '.sbBttTBb', '.ssbBBBss', '.wsskkssw', '.wwwssssw', '..wwwwwwk', '...wwwwww',
    '..yyyyyyy', '..mYYyyyy', '.mmmmmwww', '.mMmmmmww', '.mMmmmmmY', '.mMmmmmmm', '.ss.BBBBY', '...mmmmmm', '...mmmnnm', '...mmnnn.', '....BBB..', '...BBBB..'],
    add: [[16, 11, ['...ss', '..ssss', '..ssss', '.sssss', '.sSssw', 'ssSsww', 'sSswww', 'SSsww', '.SSs']], [0, 12, ['yy', '.y']]] },
};
export const CROWN = ['y..y..y', 'yy.y.yy', 'yyyyyyy', 'yrytyry', 'YYYYYYY'];

const grid = (rows, w, h, put) => rows.forEach((row, y) => [...row].forEach((c, x) => c !== '.' && put(x, y, c)));
/** Turns rows of letters into a small picture with an outline. Feet are at the bottom. */
export function bake(rows, extras = []) {
  const w = 28, h = 28, a = Array.from({ length: h }, () => Array(w).fill(null));
  const at = (ox, oy) => (x, y, c) => { if (a[y + oy] && x + ox < w) a[y + oy][x + ox] = C[c]; };
  extras.forEach(([x, y, r]) => grid(r, w, h, at(x + 3, y + 2)));
  grid(rows, w, h, at(3, 2));
  const el = document.createElement('canvas'); el.width = w; el.height = h; const g = el.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const near = a[y][x] || (a[y - 1]?.[x] || a[y + 1]?.[x] || a[y][x - 1] || a[y][x + 1] ? INK : null);
    if (near) { g.fillStyle = near; g.fillRect(x, y, 1, 1); }
  }
  return el;
}
export const person = (id) => {
  const p = PEOPLE[id], full = p.half.map((r) => r + [...r].reverse().join(''));
  // Books and scarves go in front of the body; tails and tools go behind
  const front = p.add.filter(([x]) => x < 12), back = p.add.filter(([x]) => x >= 12);
  const rows = full.map((r) => [...r]);
  front.forEach(([ox, oy, r]) => r.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') rows[oy + y][ox + x] = c; })));
  return bake(rows.map((r) => r.join('')), back);
};
