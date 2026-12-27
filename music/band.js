// The recorded pieces, ready to play. They're written in design/music/scores.py and recorded by design/music/make.py
import { RECORDED } from './recorded.js';
const piece = (name, volume) => ({ ...RECORDED[name], file: new URL(`./recorded/${name}.mp3`, import.meta.url).href, volume });
/** step is what the moves of a fight are counted in: half a beat */
export const FIGHT = { ...piece('battle', 0.44), step: RECORDED.battle.beat / 2 }, DANGER = { ...piece('boss', 0.46), step: RECORDED.boss.beat / 2 }, BOWS = piece('victory', 0.42), LAMP_OUT = piece('defeat', 0.3), LANTERN_THEME = piece('lantern', 0.44);
