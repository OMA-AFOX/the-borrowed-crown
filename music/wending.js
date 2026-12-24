// Little Wending: a village waltz that thinks slightly too well of itself.
const bars = (s) => s.replace(/\|/g, ' ');
const chord = { G: 'G2:1 B3+D4:1 B3+D4:1', C: 'C3:1 C4+E4:1 C4+E4:1', D: 'D3:1 A3+C4:1 A3+C4:1', Em: 'E3:1 B3+E4:1 B3+E4:1', Am: 'A2:1 C4+E4:1 C4+E4:1', B7: 'B2:1 A3+D#4:1 A3+D#4:1', A7: 'A2:1 G3+C#4:1 G3+C#4:1' };
const om = (l) => l.split(' ').map((c) => chord[c]).join(' ');
const A = 'G C G D G C D G', B = 'Em B7 Em C G Am D G';
export const WENDING = {
  beat: 0.36,
  parts: [
    { play: 'flute', volume: 0.17, notes: bars(`D5:2 G5:1 | E5:2 C5:1 | D5:1 B4:1 G4:1 | A4:3 | D5:2 G5:1 | E5:1 G5:1 E5:1 | D5:1 C5:1 A4:1 | G4:3 | D5:2 G5:1 | E5:2 C5:1 | D5:1 B4:1 G4:1 | A4:2 D5:1 | G5:1 F#5:1 G5:1 | A5:1 G5:1 E5:1 | D5:1 F#4:1 A4:1 | G4:3
      | B4:2 E5:1 | D#5:2 B4:1 | E5:1 G5:1 E5:1 | C5:3 | D5:2 B4:1 | C5:1 E5:1 C5:1 | A4:1 B4:1 C5:1 | B4:3 | B4:2 E5:1 | D#5:2 B4:1 | E5:1 G5:1 B5:1 | A5:2 G5:1 | D5:1 G5:1 B5:1 | A5:1 E5:1 C5:1 | A4:1 D5:1 F#4:1 | G4:3`) },
    { play: 'bass', volume: 0.15, notes: om(`${A} ${A} ${B} ${B}`) },
    { play: 'harp', volume: 0.06, notes: bars(`-:24 | G5:0.5 D5:0.5 B4:0.5 D5:0.5 G5:0.5 B5:0.5 | G5:0.5 E5:0.5 C5:0.5 E5:0.5 G5:0.5 C6:0.5 | G5:0.5 D5:0.5 B4:0.5 D5:0.5 G5:0.5 B5:0.5 | A5:0.5 F#5:0.5 D5:0.5 F#5:0.5 A5:0.5 D6:0.5 | G5:0.5 D5:0.5 B4:0.5 D5:0.5 G5:0.5 B5:0.5 | G5:0.5 E5:0.5 C5:0.5 E5:0.5 G5:0.5 C6:0.5 | A5:0.5 F#5:0.5 D5:0.5 F#5:0.5 A5:0.5 C6:0.5 | B5:1 G5:1 -:1 | -:48`) },
    { play: 'strings', volume: 0.05, notes: bars(`-:48 | G4+B4:3 | F#4+B4:3 | G4+B4:3 | G4+C5:3 | G4+B4:3 | E4+A4:3 | F#4+A4:3 | G4+B4:3 | G4+B4:3 | F#4+B4:3 | G4+B4:3 | G4+C5:3 | G4+B4:3 | E4+A4:3 | F#4+A4:3 | G4+B4:3`) },
  ],
};
