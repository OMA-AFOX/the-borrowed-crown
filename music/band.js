// The recorded pieces, ready to play. They're written in design/music/scores.py and recorded by design/music/make.py
import { RECORDED } from './recorded.js';
const piece = (name, volume) => ({ ...RECORDED[name], file: new URL(`./recorded/${name}.mp3`, import.meta.url).href, volume });
/** step is what the moves of a fight are counted in: half a beat */
export const FIGHT = { ...piece('battle', 0.44), step: RECORDED.battle.beat / 2 }, DANGER = { ...piece('boss', 0.46), step: RECORDED.boss.beat / 2 }, BOWS = piece('victory', 0.42), LAMP_OUT = piece('defeat', 0.3), LANTERN_THEME = piece('lantern', 0.44);
// Act 1, away from the fights. Four tunes, played in different ways: the lantern, the road, the village, and the crown's three notes
import { LANTERN, LANTERN_ALONE, ROAD, CAMP, TOLLEY, CUT, SHOW, KING, CROWN, RIVER, BATTLE, BOSS } from './tunes.js';
import { WENDING } from './wending.js';
/** The recorded piece for each of the little ones. The whole game plays these. The demo's still got the little ones */
export const RECORDINGS = new Map([[BATTLE, FIGHT], [BOSS, DANGER], [LANTERN, LANTERN_THEME], [LANTERN_ALONE, piece('alone', 0.36)], [ROAD, piece('road', 0.36)], [CAMP, piece('camp', 0.36)], [WENDING, piece('village', 0.34)], [TOLLEY, piece('tolley', 0.34)], [CUT, piece('cut', 0.38)], [SHOW, piece('show', 0.34)], [KING, piece('king', 0.38)], [CROWN, piece('crown', 0.42)], [RIVER, piece('river', 0.38)]]);
