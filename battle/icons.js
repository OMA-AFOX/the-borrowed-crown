// Small pictures for the windows, as rows of letters, like everything else here
import { bake } from '../sprites.js';
const C = { y: '#ffd23f', Y: '#c9851f', l: '#fff3b0', w: '#fffaf0', W: '#a9b0ce', b: '#8fd8ff', B: '#3f86c4', r: '#e23b50', q: '#ff9a94', R: '#9a1c3f', n: '#8f5836', N: '#5a3320', g: '#7a7fa8', G: '#4a4f7c', p: '#cb99ee', P: '#7a45b8' };
const STAR = ['......y......', '......y......', '.....yly.....', '.....yly.....', 'yyyyyllyyyyyy', '.yllllllyyyY.', '..yllllyyyY..', '...yllyyyY...', '...yllyyyY...', '..yllyYyyyY..', '..ylY...YyY..', '.yY.......YY.'];
const tint = (rows, m) => rows.map((r) => r.replace(/[ylY]/g, (c) => m[c]));
const ROWS = {
  star: STAR, good: tint(STAR, { y: 'b', l: 'w', Y: 'B' }), missed: tint(STAR, { y: 'G', l: 'g', Y: 'G' }),
  sword: ['..........wwW', '.........wwWW', '........wwWW.', '.......wwWW..', '......wwWW...', '.....wwWW....', 'y...wwWW.....', 'yy.wwWW......', '.yywWW.......', '..yyW........', '.nNyy........', 'nN..yy.......', 'N............'],
  shield: ['BBBBBBBBBBBBB', 'BbbbbbwbbbbbB', 'BbbbbbwbbbbbB', 'BbwwwwwwwwwbB', 'BbbbbbwbbbbbB', 'BbbbbbwbbbbbB', '.BbbbbwbbbbB.', '.BbbbbwbbbbB.', '..BbbbwbbbB..', '...BbbwbbB...', '....BbwbB....', '.....BBB.....'],
  heart: ['..rrr...rrr..', '.rqqrr.rrrrr.', 'rqqrrrrrrrrrr', 'rqrrrrrrrrrrR', 'rrrrrrrrrrrrR', 'rrrrrrrrrrrrR', '.rrrrrrrrrrR.', '..rrrrrrrrR..', '...rrrrrrR...', '....rrrrR....', '.....rrR.....', '......R......'],
  coin: ['....YYYYY....', '..YYyyyyyYY..', '.YyyllllyyyY.', '.YylyyyyYyyY.', 'YyylyYYyYyyyY', 'YylyyYyyYyyyY', 'YylyyYyyYyyyY', 'YyylyYYyYyyyY', '.YylyyyyYyyY.', '.YyyYYYYyyyY.', '..YYyyyyyYY..', '....YYYYY....'],
  book: ['.PPPPP.PPPPP.', 'PpppppPpppppP', 'PwwwwwPwwwwwP', 'PwWWWwPwWWWwP', 'PwwwwwPwwwwwP', 'PwWWwwPwWWWwP', 'PwwwwwPwwwwwP', 'PwWWWwPwWWwwP', 'PwwwwwPwwwwwP', 'PPPPPwPwPPPPP', '.....PPP.....'],
};
/** A picture of one of these, as part of the page. It's 23 by 16 art pixels at the most, with its dark outline */
export function icon(name) { const rows = ROWS[name], c = bake(rows, C, [], 23, rows.length + 4), d = document.createElement('canvas'); d.width = 17; d.height = rows.length + 2; d.getContext('2d').drawImage(c, -3, -1); d.className = 'icon'; d.style.setProperty('--w', d.width); d.ariaHidden = 'true'; return d; }
