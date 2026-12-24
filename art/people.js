// Townsfolk: a head, a body and some colours. Add a kind of animal to HEADS and it can wear anything in BODIES.
import { INK, CAST, bake, pictures } from '../sprites.js';
const HEADS = {
  rabbit: { front: ['....hh....hh....', '....hph..hph....', '....hph..hph....', '....hpH..hpH....', '....hhhhhhhH....', '...hllhhhhhhH...', '..hllhhhhhhhhH..', '..hhhehhhhehhH..', '..hhhehhhhehhH..', '..hccccppccccH..', '...cccccccccc...', '....CccccccC....', '.....CCCCCC.....'],
    side: ['........hh.hh...', '.......hph.hH...', '.......hphhH....', '......hhpHhH....', '.....hhhhhhH....', '....hllhhhhhH...', '...hlhhhhhhhH...', '..hhhehhhhhhH...', '..hhhehhhhhHH...', '.pcccchhhhhH....', '.ccccccchhhH....', '..CccccccHH.....', '....CCCC........'] },
  mole: { front: ['................', '................', '.....hhhhhh.....', '...hhllhhhhhH...', '..hhllhhhhhhhH..', '..hllhhhhhhhhH..', '..hhhhhhhhhhhH..', '..ggehggggehgg..', '..ghhhgpphghhg..', '..hggggPPgggH...', '...hhhhPPhhhH...', '....hcccccch....', '.....CCCCCC.....'],
    side: ['................', '................', '......hhhhh.....', '....hhllhhhhH...', '...hhllhhhhhhH..', '...hllhhhhhhhH..', '..hhhhhhhhhhhH..', '..ggeggggggghH..', '.hghhhghhhhhhH..', 'ppgggghhhhhhH...', 'PPphhhhhhhhH....', '...hccchhhH.....', '.....CCCC.......'] },
  pig: { front: ['................', '..hh........hh..', '..hHh......hHh..', '..hHhhhhhhhhHh..', '...hllhhhhhhh...', '..hllhhhhhhhhH..', '..hhhhhhhhhhhH..', '..hhehhhhhhehH..', '..hhehpppphehH..', '..hhhpkppkphhH..', '..hhhpppppphhH..', '...hhhPPPPhhH...', '....HHHHHHHH....'],
    side: ['................', '......hh..hh....', '.....hHhhhHh....', '....hhhhhhhhh...', '...hllhhhhhhH...', '..hllhhhhhhhH...', '..hhhhhhhhhhH...', '..hhehhhhhhhH...', '.phhehhhhhhHH...', 'pkphhhhhhhhH....', 'pppphhhhhhhH....', '.PPhhhhhhHH.....', '....HHHHH.......'] },
  mouse: { front: ['................', '..hhh......hhh..', '.hhpph....hpphh.', '.hpppH....Hppph.', '.hhpphhhhhhpphh.', '..hhhllhhhhhhH..', '...hllhhhhhhH...', '...hhehhhhehH...', '...hhehhhhehH...', '...hcccppcccH...', '....cccccccC....', '.....CcccCC.....', '......CCCC......'],
    side: ['................', '.......hhhh.....', '......hhpphh....', '......hppppH....', '....hhhppphH....', '...hllhhhhHh....', '..hllhhhhhhhH...', '..hhehhhhhhhH...', '.hhhehhhhhhhH...', 'pcccchhhhhhH....', '.cccccchhhH.....', '...CCcccCH......', '.....CCCC.......'] },
  cat: { front: ['..h..........h..', '..hh........hh..', '..hph......hph..', '..hpphhhhhhpph..', '..hhhshhshhhhH..', '..hhhshhshhhhH..', '..hhhhhhhhhhhH..', '..hhehhhhhhehH..', '..hhehhhhhhehH..', '..hccccppccccH..', '...cccccccccc...', '....CccccccC....', '.....CCCCCC.....'],
    side: ['......h...h.....', '.....hh..hh.....', '.....hph.hph....', '.....hpphhpph...', '....hhshshhhhH..', '...hhhshshhhhH..', '...hhhhhhhhhhH..', '...hehhhhhhhhH..', '..hhehhhhhhhHH..', '.pccchhhhhhhH...', '..ccccchhhhH....', '...CccccCHH.....', '......CCC.......'] },
  sheep: { front: ['................', '....wwwwwwww....', '..wwWwwWwwWwww..', '.wwwwwwwwwwwwWw.', '.ffwwWwwwWwwwff.', '.fFwwffffffwwfF.', '..wwffffffffwW..', '..wwfeffffefwW..', '..wwfeffffefwW..', '..wwffffffffwW..', '..Wwfffkkfffww..', '...Wwffffffww...', '....WWFFFFWW....'],
    side: ['................', '.....wwwwwww....', '...wwWwwWwwwww..', '..wwwwwwwwwwwWw.', '..wffwwWwwwWwww.', '..ffffwwfffwwwW.', '.ffffffwwfFwwwW.', '.ffeffffwwwwWww.', '.ffeffffwwwwwwW.', 'fffffffwwwWwwW..', 'kfffffFwwwwwWW..', '.FffffFWwwWWW...', '...FFFF.WWW.....'] },
  fox: { front: CAST.tam.front.slice(0, 13).map((r) => r.replace(/[oO]/g, (c) => ({ o: 'h', O: 'H' })[c]).replace(/B/g, 'p')), side: CAST.tam.side.slice(0, 13).map((r) => r.replace(/[oO]/g, (c) => ({ o: 'h', O: 'H' })[c]).replace(/B/g, 'p')) },
  otter: { front: ['................', '................', '................', '....hhhhhhhH....', '...hllhhhhhhH...', '..hllhhhhhhhhH..', '.HhlhhhhhhhhhHH.', '..hhhehhhhehhH..', '..hhhehhhhehhH..', '..hhccchhccchH..', '...ccccPPcccC...', '...CccccccccC...', '....CCccccCC....'],
    side: ['................', '................', '................', '....hllhhhhhH...', '...hllhhhhhhhH..', '...hlhhhhhHhhH..', '...hhhhhhhHHhH..', '..hhehhhhhhhhH..', '..hhehhhhhhhhH..', 'Pccchhhhhhhhh...', '.cccccchhhhHH...', '..CcccccchH.....', '....CCccCC......'] },
};
const BODIES = {
  smock: { front: ['....axxxxxxA....', '...aaaxxxxaAA...', '..abaaaxxaaAaA..', '..abaaaaaaaAaA..', '..aAAaaaaaAAAA..', '..zzAaaaaaAAzz..', '..zzAyyyyyyAzz..', '....nnnnnnNN....', '....nnNNNnnN....', '....nnN..nNN....', '...mmMM..mMMM...', '...mMM....MMM...'],
    side: ['.....xxxxxx.....', '....aaaaaaAA....', '....aabaaaaA....', '....abaAaaAA....', '....abaAaaAA....', '....aabAaAAA....', '....yyzzyyA.....', '....nnnnnNN.....', '.....nnnNN......', '.....nNnN.......', '....mMmMM.......', '...mmMMMM.......'] },
  dress: { skirt: true, front: ['....aaxxxxaA....', '...aaaqqqqaAA...', '..abaaqqqqaAaA..', '..abaaqqqqaAaA..', '..aAaqqqqqqAAA..', '..zzaqqqqqQAzz..', '..zz.qqqqqQ.zz..', '....aqqqqqQA....', '...aaqqqqqQAA...', '...aaqqqqQQAA...', '..aaaqqqqQQAAA..', '..AAAAAAAAAAAA..'],
    side: ['.....xxxxx......', '....aaaaaAA.....', '....qaabaaA.....', '....qaabaAA.....', '....qaabAAA.....', '....qqazzAA.....', '....qqaaaAA.....', '....qqaaaAA.....', '...qqqaaaaAA....', '...qqqaaaaAAA...', '...qqaaaaaAAA...', '...AAAAAAAAAA...'] },
  coat: { front: ['....xxxxxxxA....', '...aaxxxxxaAA...', '..abaaxyxaaAaA..', '..abaaayaaaAaA..', '..aAaaayaaaAAA..', '..zzaaayaaAAzz..', '..zzaaayaaAAzz..', '...aaaayaaaAA...', '...aaaa.aaaAA...', '....nnN..nNN....', '...mmMM..mMMM...', '...mMM....MMM...'],
    side: ['....xxxxxxA.....', '....aaaaaaAA....', '....yabaaaaA....', '....yabAaaAA....', '....yabAaaAA....', '....yaabAaAA....', '....yazzaaAA....', '....yaaaaaAA....', '...aaaaaaaAA....', '.....nNnN.......', '....mMmMM.......', '...mmMMMM.......'] },
};
const FUR = {
  brown: ['#a8734a', '#6e4429', '#cf9a68'], grey: ['#9a9db0', '#62657c', '#c6c9d8'], cream: ['#ead2a8', '#b8946a', '#fff0d0'], black: ['#4a4560', '#2c2840', '#6d6888'],
  white: ['#f2eef4', '#b9b2c6', '#ffffff'], ginger: ['#ee8a3a', '#b4521e', '#ffb870'], pink: ['#f2a6a0', '#c06a70', '#ffcfc8'], russet: ['#c05a34', '#80331f', '#e88a5c'],
};
/** npc({ head: 'mole', fur: 'black', body: 'coat', coat: ['#5a8f6a', '#35604a', '#8ac49a'], under: '#fff', legs: [..], child }) */
export function npc(o) {
  const [h, H, l] = FUR[o.fur ?? 'brown'], [a, A, b] = o.coat, [n, N] = o.legs ?? ['#5a6190', '#363b62'], [q, Q] = o.apron ?? ['#fffaf0', '#cfc6da'];
  const head = HEADS[o.head], body = BODIES[o.body ?? 'smock'], wool = o.head === 'sheep';
  const colours = { families: `${wool ? 'Ww Ff' : 'Hhl Cc'} Aab Qq Nn Mm x y z`, h, H, l, s: H, p: '#f08f96', P: '#c9626e', c: '#fff3dc', C: '#d8b490', e: wool ? '#ffe9a0' : INK, k: INK, w: '#f7f2ea', W: '#c9c2d2', f: h, F: H, g: o.glasses ? '#ffd23f' : h, a, A, b, x: o.under ?? '#fffaf0', y: o.trim ?? '#ffd23f', q, Q, z: h, n, N, m: '#74452c', M: '#3e2219' };
  const plain = { head: wool ? { f: 'w', F: 'W', e: 'w', k: 'w' } : { e: 'h', k: 'h', p: 'h', P: 'h', c: 'h', C: 'H', g: 'h', l: 'h' }, body: { x: 'a', y: 'a', q: 'a', Q: 'A' } };
  return pictures({ colours, front: [...head.front, ...body.front], side: [...head.side, ...body.side], skirt: body.skirt, plain, child: o.child });
}
const pic = (rows, colours, w, h) => bake(rows, colours, [], w, h);
const BIRD = { families: 'Ww Yy Gg Bb Nnl', w: '#fffaf0', W: '#c9d3e8', y: '#ffb52e', Y: '#d9791f', k: INK, g: '#2f8f5b', G: '#1d5f42', b: '#a9764a', B: '#74482b', n: '#8f5836', N: '#5f3820', l: '#c98a5c' };
const DUCK = ['....ggg.....', '...ggkgg....', '.yyggggg....', '..Yggggg....', '....wwww....', '....bbbbb.bb', '...bbBbbbbbB', '...bbbBBBbB.', '....bbbbbB..'];
const recolour = (rows, m) => rows.map((r) => [...r].map((c) => m[c] ?? c).join(''));
export const ANIMALS = {
  duck: pic(DUCK, BIRD, 22, 13), whiteDuck: pic(recolour(DUCK, { g: 'w', b: 'w', B: 'W' }), BIRD, 22, 13),
  // The third duck. The same shape, the wrong colours, and it never moves
  thirdDuck: pic(recolour(DUCK, { g: 'n', b: 'n', B: 'N', w: 'l', y: 'l', Y: 'N' }), BIRD, 22, 13),
  goose: [pic(['..www...........', '.wwkww..........', 'yywwww..........', '.Ywwww..........', '...wWw..........', '...www..........', '...wWw..........', '...www....w.....', '...wwwwwwwww.ww.', '..wwwwwwwwwwwwW.', '..wwwWwwwwwwwW..', '..wwwwWWWWwwwW..', '...wwwwwwwwWW...', '....WWWWWWWW....', '.....y...y......', '.....y...y......', '....yyY.yyY.....'], BIRD, 24, 21), null],
  cow: ['a', 'b'].map((f) => pic(['...................................', '.h...h.............................', '.hhffh.............................', '.wwffww..wwwwwwwwwwwwwwwwwww.......', 'wwkffkw.wwwbbbbwwwwwwwbbbwwwww.....', '..ffffwwwwbbbbbbwwwwwbbbbbwwwww....', '..ffffwwwwbbbbbbwwwwwwbbbwwwwwwb...', '.pppppwwwwwbbbbwwwwwwwwwwwwwbbwb...', '.pkpkpwwwwwwwwwwwwwwbbbwwwwbbbwb...', '..ppp.wWwwwwwwwwwwwbbbbbwwwbbbwb...', '.....y.wWwwwwwwwwwwwbbbwwwwwbwWwb..', '....yyy.wWWwwwwwwwwwwwwwwwwwwW.wb..', '.....y..wwWWWWWWWWWWWWppppWWwW.....', ...(f === 'a' ? ['........www.wW.......ppwwwwW.......', '........www.wW.........wwwwW.......', '........www.wW.........wwwwW.......', '........kkk.kk.........kkkkk.......'] : ['.......www..wW.......ppwww.wW......', '......www...wW........www...wW.....', '......www....wW.......www...wW.....', '......kkk....kk.......kkk...kk.....'])], { ...BIRD, families: 'Ww b h f p y', b: '#6a4a3c', h: '#e8d9b0', f: '#fffaf0', p: '#f2a6a0', y: '#ffd23f' }, 46, 22)),
};
