# The scores. Lengths are in quarter notes, four to a bar. Every piece is its own, and Tam and Corvin's lantern tune is hidden in all of them.
N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']; FL=dict(Db='C#',Eb='D#',Gb='F#',Ab='G#',Bb='A#')
def nm(n): return N[n%12]+str(n//12-1)
KIND={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'dim':(0,3,6),'sus':(0,5,7),'2':(0,2,7),'m6':(0,3,7,9)}
def ch(c):
    """'Am7/G' gives (bass, tones), as numbers from 0 to 11"""
    c,_,b=c.partition('/'); r=c[:2] if c[1:2] in ('#','b') and c[1:2] else c[:1]; k=c[len(r):]; root=N.index(FL.get(r,r)); return (N.index(FL.get(b,b)) if b else root),[(root+x)%12 for x in KIND[k]]
def bars(s): return [w.split(',') for w in s.replace('|',' ').split()]   # 'Am F,G' is two bars, the second in halves
def spell(tones,near,n=3):
    """The voicing of a chord that moves least from the one before"""
    best=None
    for low in range(near-7,near+8):
        if low%12 not in tones: continue
        v=[low]; x=low
        while len(v)<n:
            x+=1
            if x%12 in tones: v.append(x)
        d=abs(sum(v)/n-near-4)
        if best is None or d<best[0]: best=(d,v)
    return best[1]
def low(b,floor): n=floor-floor%12+b; return n if n>=floor else n+12
def each(chords):
    for bar in bars(chords): 
        for c in bar: yield ch(c),4/len(bar)
def pad(chords,near=60,n=3): return ' '.join('+'.join(map(nm,spell(t,near,n)))+f':{d}' for (b,t),d in each(chords))
def comp(chords,rhythm,near=60,n=3):
    """Chords in a rhythm: 'x.xx' is one letter per eighth note, X is louder"""
    out=[]; r=rhythm.replace(' ','')
    k=0
    for (b,t),d in each(chords):
        v='+'.join(map(nm,spell(t,near,n)))
        for _ in range(int(d*2)): c=r[k%len(r)]; k+=1; out.append(f'{v}:.5!' if c=='X' else f'{v}:.5' if c=='x' else '-:.5')
    return ' '.join(out)
def bass(chords,pat,floor=33):
    """r root, f fifth, o octave, 7 the note below, . rest, _ hold. One letter per eighth"""
    out=[]; k=0; p=pat.replace(' ','')
    for (b,t),d in each(chords):
        root=low(b,floor); fifth=root+7 if (b+7)%12 in t or len(t)<3 else root+(6 if (b+6)%12 in t else 7)
        for _ in range(int(d*2)):
            c=p[k%len(p)]; k+=1
            if c=='_' and _==0: c='r'
            if c=='_' and out: a,l=out[-1]; out[-1]=(a,l+.5)
            else: out.append(({'r':nm(root),'f':nm(fifth),'o':nm(root+12),'7':nm(root-1),'2':nm(root+2)}.get(c,'-'),.5))
    return ' '.join(f'{a}:{l}' for a,l in out)
def arp(chords,shape,near=60,step=.5,n=4):
    """Notes of the chord by number, from the bottom"""
    out=[]
    for (b,t),d in each(chords):
        v=spell(t,near,n)
        for i in range(int(d/step)): out.append(f'{nm(v[shape[i%len(shape)]%len(v)])}:{step}')
    return ' '.join(out)
def rest(b): return f'-:{b*4}'
def up(s,k):
    """The same tune, k semitones higher"""
    import re
    def f(m):
        q=N.index(FL.get(m[1],m[1]))+int(m[2])*12+k; return N[q%12]+str(q//12)
    return re.sub(r'([A-G][#b]?)(\d)(?=[:+])',f,s)
KIT=dict(k=36,s=38,r=40,h=42,o=46,c=49,C=57,t=54,l=45,m=47,i=50,R=51,x=37,j=39)
def drums(*rows):
    """Each row is (letter, pattern): one mark per sixteenth, . is nothing, - soft, x ordinary, X loud. Patterns are as long as the piece"""
    hits=[]
    for k,p in rows:
        for i,c in enumerate(p.replace(' ','').replace('|','')):
            if c!='.': hits.append((i/4,.25,[KIT[k]],{'-':-30,'x':0,'X':20}[c]))
    return sorted(hits,key=lambda h:h[0])
def P(play,program,notes,**o): return dict(play=play,program=program,notes=notes,**o)
def D(hits,**o): return dict(play='drums',program=0,hits=hits,**o)
VIOLIN,CELLO,TREM,PIZZ,HARP,TIMP,STR,SLOW,CHOIR,TRUMPET,TROMBONE,HORN,BRASS,OBOE,BASSOON,CLARINET,FLUTE,PICC,ACCORD,PIANO,CELESTA,GLOCK,XYLO,ORGAN,CBASS,EBASS,GUITAR,TUBULAR,ENGHORN,TUBA=40,42,44,45,46,47,48,49,52,56,57,60,61,68,70,71,73,72,21,0,8,9,13,19,43,33,24,14,69,58

# Tam asks and Corvin answers
ASK='E5:1.5 D5:.5 C5:1 G4:1 | A4:1 C5:1 G4:2'; REPLY='A4:1 B4:.5 C5:.5 D5:1 E5:1 | D5:2 G4:2'; ASK2='E5:1.5 F5:.5 G5:1 E5:1 | A5:1 G5:1 E5:2'; REPLY2='F5:1 E5:1 D5:1 B4:1 | C5:4'

def battle():
    """Sticks and Swords: a travelling theatre's idea of a fight. A fiddle leads, the accordion's never far off, and the brass believe every word of it"""
    A ='A4:.5 C5:.5 E5:1! D5:.5 C5:.5 B4:.5 C5:.5 | E5:1.5! F5:.5 E5:1 C5:1 | A4:.5 C5:.5 F5:1! E5:.5 D5:.5 C5:.5 D5:.5 | B4:1.5! C5:.5 D5:1 G4:1 | A4:.5 C5:.5 E5:1! A5:.5 G5:.5 E5:.5 G5:.5 | F5:1.5! E5:.5 D5:1 A4:1 | G#4:.5 B4:.5 E5:1! D5:.5 C5:.5 B4:.5 D5:.5 |'
    Aa=A+' C5:1 B4:1 E5:1! G#5:1'; Ab=A+' C5:.5 B4:.5 A4:2! C5:.5 E5:.5'; Hc='Am Am F G Am Dm E '
    ha,hb=Hc+'E',Hc+'E,Am'
    B ='A4:3! C5:1 | B4:2 D5:2 | G5:2.5! F5:.5 E5:.5 D5:.5 | E5:2 C5:1 A4:1 | A4:1 C5:1 F5:2! | E5:.5 D5:1.5 B4:1 G4:1 | C5:1.5 D5:.5 E5:1.5! G5:.5 | G#5:3 -:1'; hB='F G Em Am F G C E'
    L =f'{ASK} | {REPLY} | {ASK2} | F5:1 E5:1 D5:1 C5:1 | B4:3 -:1'; hL='C Am7 F G C/E Am Dm E'
    C ='D5:.5! F5:.5 A5:.5 F5:.5 D5:1 -:1 | E5:.5! C5:.5 A4:.5 C5:.5 E5:1 -:1 | F5:.5! A5:.5 D6:.5 A5:.5 F5:1 -:1 | E5:.5! A5:.5 C6:.5 A5:.5 E5:1 -:1 | D5:.5 F5:.5 Bb5:1! A5:.5 G5:.5 F5:1 | C5:.5 F5:.5 A5:1! G5:.5 F5:.5 C5:1 | B4:.5 E5:.5 G#5:.5 B5:.5 G#5:.5 E5:.5 B4:.5 G#4:.5 | E5:1! E5:.5 E5:.5 E5:1! -:1'; hC='Dm Am Dm Am Bb F E E'
    U =up(A,2).rsplit('|',2)[0]+'| B4:.5 E5:.5 G#5:1! F#5:.5 E5:.5 D5:.5 F#5:.5 | E5:1 D5:.5 C5:.5 B4:.5 G#4:.5 B4:.5 E5:.5'; hU='Bm Bm G A Bm Em E E'
    hi='Am Am F,G E'; order=[hi,ha,hb,hB,hL,hC,hb,hU,ha.split(' ',1)[0]]; H=' '.join(order)      # the last bar is the loop starting again
    I='-:8 | A4:.5! A4:.5 C5:.5 A4:.5 D5:.5! B4:.5 G4:.5 B4:.5 | E5:.5! E5:.5 E5:.5 E5:.5 G#4:.5 B4:.5 D5:.5 G#5:.5'
    fiddle=' | '.join([I,Aa,Ab,rest(8),rest(8),C,Ab,U,'A4:.5 C5:.5 E5:1 D5:.5 C5:.5 B4:.5 C5:.5'])
    horn=' | '.join([rest(4),rest(8),'A3:4 | C4:2 E4:2 | F4:3 E4:1 | D4:4 | C4:2 E4:2 | F4:2 A4:2 | G#4:3 B4:1 | A4:3 -:1',up(B,-12),f'{ASK} | -:8 | {ASK2} | -:8'.replace('5:','4:').replace('G4:1 |','G3:1 |').replace('A4:1 C4:1 G4:2','A3:1 C4:1 G3:2') if False else up(f'{ASK} | -:8 | {ASK2} | -:8',-12),'-:2 A3:.5! D4:.5 F4:1 | -:2 A3:.5! C4:.5 E4:1 | -:2 A3:.5! D4:.5 F4:1 | -:2 C4:.5! E4:.5 A4:1 | Bb3:2 D4:2 | A3:2 C4:2 | B3:4 | E4:1! E4:.5 E4:.5 E4:1! -:1','A3:4 | C4:2 E4:2 | F4:3 E4:1 | D4:4 | C4:2 E4:2 | F4:2 A4:2 | G#4:3 B4:1 | A4:3 -:1','B3:4 | D4:2 F#4:2 | G4:3 F#4:1 | E4:4 | D4:2 F#4:2 | G4:2 B4:2 | G#4:3 B4:1 | E4:4','A3:4'])
    trumpet=' | '.join(['-:8 | -:2 G4:1! B4:1 | E4:.5! E4:.5 E4:.5 E4:.5 E5:2!',rest(8),up(Ab,-12)+'',rest(7)+' | E4:.5 E4:.5 G#4:.5 B4:.5 E5:2!',f'-:8 | {REPLY} | -:8 | F5:1 E5:1 D5:1 C5:1 | B4:3 -:1',rest(6)+' | -:16'.replace('16','4')+' | E4:1! E4:.5 E4:.5 E4:1! -:1',Ab,U,'-:4'])
    strs=' | '.join([rest(4),rest(8),comp(hb,'x.xx.x.x',62),B,L.replace('C5:1 G4:1 | A4:1 C5:1 G4:2','C5:1 G4:1 | A4:1 C5:1 G4:2'),pad(hC,62),comp(hb,'x.xx.x.x',64),comp(hU,'XxxxXxxx',66),pad('Am',62)])
    run=' | '.join([rest(4),arp(ha,[0,2,1,2,3,2,1,2],64,.25),arp(hb,[0,2,1,2,3,2,1,2],64,.25),arp(hB,[0,1,2,3,2,1],62,.5),arp(hL,[0,1,2,3],60,.25),rest(8),arp(hb,[0,2,1,2,3,2,1,2],67,.25),arp(hU,[0,2,1,2,3,2,1,2],67,.25),arp('Am',[0,2,1,2,3,2,1,2],64,.25)])
    acc=' | '.join([comp(hi,'X..x..x.',57),comp(ha,'.x.x.x.x',57),comp(hb,'.x.x.x.x',57),pad(hB,57),comp(hL,'.x.x.x.x',57),comp(hC,'X.xx....',57),comp(hb,'.x.x.x.x',57),comp(hU,'.x.x.x.x',59),comp('Am','.x.x.x.x',57)])
    bs=' | '.join([bass(hi,'r..r..r.',33),bass(ha,'r.f.r.f7',33),bass(hb,'r.for.f7',33),bass(hB,'r_r_f_o_',33),bass(hL,'r.rrf.ro',33),bass(hC,'r.rr.r.f',33),bass(hb,'rrforrf7',33),bass(hU,'rrforrf7',33),bass('Am','r.f.r.f7',33)])
    b16=lambda p,n: p.replace(' ','')*n
    k=b16('X.......X.....x.',2)+'X.......X.......'+'X...X...X.X.X.X.'+b16('X.....x.X.......',8)+b16('X.....x.X.x.....',8)+b16('X.......x.......',8)+b16('X.....x.X.......',8)+b16('X..x..X.........',6)+'X...X...X...X...'+'X...X.X.X.......'+b16('X.....x.X.x...x.',16)+'X.....x.X.......'
    s=b16('................',2)+'....x.......x...'+'x-x-x-x-xxxxXXXX'+b16('....X..-.-..X...',7)+'....X..-X.-.X.xx'+b16('....X..-.-..X..-',7)+'....X...x-x-XXXX'+b16('....x.......x...',7)+'....x...x.x.XxXx'+b16('....X..-.-..X...',7)+'....X...X-X-XXXX'+b16('........X...X...',6)+'x-x-x-x-xxxxXXXX'+'X...X.X.X.......'+b16('....X..-.-..X..-',7)+'....X..-X.-.XxXx'+b16('....X..-.-..X.-x',7)+'x-x-x-x-xxxxXXXX'+'....X..-.-..X...'
    t=b16('................',4)+b16('x.-.X.-.x.-.X.-.',16)+b16('x...-...x...-...',8)+b16('x.-.X.-.x.-.X.-.',8)+b16('....x.......x...',8)+b16('x-x-X-x-x-x-X-x-',16)+'x.-.X.-.x.-.X.-.'
    cr=lambda *at: ''.join('X'+'.'*15 if i in at else '.'*16 for i in range(61))
    timp=' | '.join(['A2:1! -:1 A2:1! -:1 | A2:1! -:1 A2:1! -:1 | F2:1! -:1 G2:1! -:1 | '+'E2:.25 '*15+'E2:.25!',rest(7)+' | E2:.5 E2:.5 E2:.5 E2:.5 E2:2!',rest(7)+' | -:2 A2:2!',rest(7)+' | '+'E2:.25 '*16,rest(7)+' | '+'E2:.25 '*16,'D3:1! -:3 | A2:1! -:3 | D3:1! -:3 | A2:1! -:3 | -:8 | '+'E2:.25 '*16+' | E2:1! E2:.5 E2:.5 E2:1! -:1',rest(7)+' | -:2 A2:2!',rest(6)+' | '+'E2:.25 '*32,'A2:1! -:3'])
    glock=' | '.join([rest(4+8),rest(8),rest(8),rest(2)+' | '+REPLY+' | '+rest(4),rest(8),rest(8),rest(8),'-:4'])
    return dict(beat=.42,intro=16,loop=56*4,hall=1.7,parts=[
        P('fiddle',VIOLIN,fiddle,vel=96,pan=-.18,gain=1.5,room=.34,hold=.9,swell=.6),P('fiddles',STR,fiddle,vel=74,pan=-.42,gain=-7,room=.4,hold=.85),P('trumpet',TRUMPET,trumpet,vel=92,pan=.25,gain=-1.5,room=.42,hold=.86,swell=.6),P('horn',HORN,horn,vel=94,pan=.38,gain=-4,room=.55,hold=.95,swell=True),
        P('strings',STR,strs,vel=84,pan=-.3,gain=-7,room=.45,hold=.9,swell=True),P('runs',PIZZ,run,vel=66,pan=-.55,gain=-12,room=.3,hold=.8,beat=.6),P('accordion',ACCORD,acc,vel=66,pan=.45,gain=-10,room=.22,hold=.72,strum=.006),P('basses',CBASS,bs,vel=98,gain=-6,room=.12,hold=.8,width=.2),P('bass guitar',EBASS,bs,vel=88,gain=-7,room=.02,hold=.78,width=0),
        P('timpani',TIMP,timp,vel=88,pan=.1,gain=-6,room=.5,hold=1),P('bells',GLOCK,glock,octave=1,vel=70,pan=.5,gain=-14,room=.6,hold=1),D(drums(('k',k),('s',s),('t',t),('c',cr(0,4,12,20,28,44,52,60)),('C',cr(8,16,24,36,43,48))),gain=-4,room=.2,vel=84,kit=0,beat=0)])

def boss():
    """Something Bigger Than Us. The tune comes down the same five steps as the crown's own"""
    A='B4:1.5! E5:.5 G5:1.5! F#5:.5 | E5:1 D5:.5 C5:.5 B4:2 | C5:1.5! E5:.5 A5:1.5! G5:.5 | F#5:1 E5:.5 D#5:.5 B4:2 | B4:1.5! E5:.5 G5:1.5! B5:.5 | A5:1 G5:.5 E5:.5 C5:2 |'
    A1=A+' F5:1.5! E5:.5 C5:1 A4:1 | B4:2 D#5:1 F#5:1'; h1='Em Em Am B Em Am F B'; A2=A+' A5:1! G5:.5 E5:.5 F#5:1 D#5:1 | E5:3! -:1'; h2='Em Em Am B Em Am Am,B Em'
    S='E3:.5 -:.5 G3:.5 -:.5 F#3:.5 E3:.5 D#3:1 | E3:.5 -:.5 B3:.5 -:.5 A3:.5 G3:.5 F#3:1 | G3:.5 -:.5 B3:.5 -:.5 A#3:.5 C4:.5 B3:1! | B3:.5 A3:.5 G3:.5 F#3:.5 E3:1 -:1'; S2=S.rsplit('|',1)[0]+'| B3:.5 C4:.5 C#4:.5 D4:.5 D#4:1! -:1'; hS='Em Em Em,C B Em Em Em,C B'
    K='E5:2 D5:1 C5:1 | A4:2 F4:2 | G#4:2 B4:2 | E5:4 | F5:2 E5:1 C5:1 | D5:2 A4:2 | D#5:2 F#5:2 | B5:4'; hK='Am Dm E E F Dm B7 B7'
    T='E4:2 G4:1 A4:1 | B4:3 A4:1 | G4:2 A4:1 B4:1 | F#4:4 | G4:2 B4:1 D5:1 | E5:3 D5:1 | C5:1 D5:1 E5:1 G5:1 | F#5:2 D#5:2'; hT='Em D C B Em C Am B'
    hi='Em F Em F'; H=[hi,h1,h2,hS,hK,hT,h1,h2,hi,'Em']
    ost=lambda h: ' '.join(' '.join(f'{nm(n)}:.5' for n in (r,r,r+12,r,r+(1 if (b in (4,)) else 7),r,r+12,r+7)[:int(d*2)]) for (b,t),d in each(h) for r in [low(b,28)])
    b16=lambda p,n: p.replace(' ','')*n
    lowline=' | '.join(ost(h) if h!=hS else rest(8) for h in H)
    tune=' | '.join([rest(4),A1,A2,rest(8),rest(8),rest(8),A1,A2,rest(4),'B4:1.5 E5:.5 G5:1.5 F#5:.5']); hornT=' | '.join(['E4:4! | F4:4 | E4:4! | F4:2 D#4:2',up(A1,-12),up(A2,-12),rest(8),up(K,-12),T,up(A1,-12),up(A2,-12),'E4:4! | F4:4 | E4:4! | F4:2 D#4:2','-:4'])
    desc=' | '.join([rest(4+8+8+8+8),'E5:.25 F#5:.25 G5:.25 A5:.25 B5:1 -:2 | D5:.25 E5:.25 F#5:.25 G5:.25 A5:1 -:2 | C5:.25 D5:.25 E5:.25 F#5:.25 G5:1 -:2 | B4:.25 C#5:.25 D#5:.25 E5:.25 F#5:1 -:2 | E5:.25 F#5:.25 G5:.25 A5:.25 B5:1 -:2 | G5:.25 A5:.25 B5:.25 C6:.25 E6:1 -:2 | A5:.25 B5:.25 C6:.25 B5:.25 A5:.25 G5:.25 F#5:.25 E5:.25 A5:.25 B5:.25 C6:.25 B5:.25 A5:.25 G5:.25 F#5:.25 E5:.25 | D#5:.25 E5:.25 F#5:.25 G5:.25 A5:.25 B5:.25 A5:.25 G5:.25 F#5:.25 G5:.25 A5:.25 B5:.25 C6:.25 B5:.25 A5:.25 F#5:.25','B5:4 | G5:4 | E5:2 A5:2 | B5:4 | E6:4 | C6:2 A5:2 | A5:4 | B5:4','B5:4 | G5:4 | E5:2 A5:2 | B5:4 | E6:4 | C6:2 A5:2 | C6:2 B5:2 | B5:3 -:1',rest(5)])
    choir=' | '.join([pad(hi,64),rest(8),pad(h2,64),rest(8),K,pad(hT,64),pad(h1,64),pad(h2,64),pad(hi,64),pad('Em',64)]); stab=' | '.join([comp(hi,'X..X..X.',52),comp(h1,'X..x..x.',52),comp(h2,'X..x..x.',52),comp(hS,'........ ........ ........ ....X.X.',52),pad(hK,52),comp(hT,'X.......',52),comp(h1,'X..x..xx',52),comp(h2,'X..x..xx',52),comp(hi,'X..X..X.',52),'-:4'])
    trem=' | '.join([pad(hi,64),comp(h1,'xxxxxxxx',62),comp(h2,'xxxxxxxx',64),rest(8),arp(hK,[0,1,2,3,2,1],64,.5),comp(hT,'xxxxxxxx',62),comp(h1,'xxxxxxxx',64),comp(h2,'xxxxxxxx',66),pad(hi,64),comp('Em','xxxxxxxx',62)])
    sly=' | '.join([rest(20),S,S2,rest(8+8+16+5)]); pz=' | '.join([rest(20),comp(hS,'.x.x.x.x',64),rest(37)]); sb=' | '.join([rest(20),bass(hS,'r...f...',28),rest(37)]); xy=' | '.join([rest(22),'-:2 B5:.25 A#5:.25 B5:.25 C6:.25 B5:1 | -:4',rest(2),'-:2 B5:.25 A#5:.25 B5:.25 C6:.25 B5:1 | -:4',rest(37)])
    timp=' | '.join(['E2:1! -:.5 E2:.5 F2:1! -:1 | F2:1! -:.5 F2:.5 F2:1! -:1 | E2:1! -:.5 E2:.5 F2:1! -:1 | '+'B2:.25 '*16,('E2:1! -:3 | -:4 | A2:1! -:3 | B2:1! -:1 B2:.5 B2:.5 B2:1 | ')*3+'E2:1! -:3 | -:4 | -:2 B2:1! B2:1! | E2:1! E2:.5 E2:.5 E2:1! -:1',rest(3)+' | -:2 B2:1! -:1 | '+rest(3)+' | '+'B2:.25 '*16,'A2:1! -:3 | D2:1! -:3 | E2:1! -:3 | '+'E2:.25 '*16+' | F2:1! -:3 | D2:1! -:3 | B2:1! -:3 | '+'B2:.25 '*16,rest(7)+' | '+'B2:.25 '*16,('E2:1! -:3 | -:4 | A2:1! -:3 | B2:1! -:1 B2:.5 B2:.5 B2:1 | ')*3+'E2:1! -:3 | -:4 | -:2 B2:1! B2:1! | E2:1! E2:.5 E2:.5 E2:1! -:1','E2:1! -:.5 E2:.5 F2:1! -:1 | F2:1! -:.5 F2:.5 F2:1! -:1 | E2:1! -:.5 E2:.5 F2:1! -:1 | '+'B2:.25 '*16,'E2:1! -:3'])
    drive='X..x..X...X..x..'; k=b16('X.....X.X.......',3)+'X...X...X.X.X.X.'+b16(drive,16)+b16('................',7)+'........X...X...'+b16('X...............',7)+'X...X...X.X.X.X.'+b16('X...x...X...x...',7)+'X.X.X.X.X.X.X.X.'+b16(drive,16)+b16('X.....X.X.......',3)+'X...X...X.X.X.X.'+drive
    beat='....X..-..-.X..-'; fill='x-x-x-x-xxxxXXXX'; s=b16('................',3)+fill+(b16(beat,7)+'....X..-X-x-XxXx')*2+b16('................',7)+fill+b16('................',7)+fill+b16('----x-------x---',7)+fill+(b16(beat,7)+'....X..-X-x-XxXx')*2+b16('................',3)+fill+beat
    toms=b16('................',36)+''.join('x..x..x...x.x...' for _ in range(8))+b16('................',21); hat=b16('................',4)+b16('x.-.x.-.x.-.x.-.',16)+b16('................',24)+b16('x-x-x-x-x-x-x-x-',16)+b16('................',5); cr=lambda *at: ''.join('X'+'.'*15 if i in at else '.'*16 for i in range(65))
    return dict(beat=.4,intro=16,loop=60*4,hall=2.4,parts=[
        P('trumpets',TRUMPET,tune,vel=98,pan=.2,gain=0,room=.45,hold=.9,swell=.6),P('violins',STR,tune,octave=0,vel=90,pan=-.35,gain=-3,room=.45,hold=.94,swell=.7),P('horns',HORN,hornT,vel=102,pan=.4,gain=-2.5,room=.55,hold=.96,swell=True),P('high strings',STR,desc,vel=84,pan=-.5,gain=-6,room=.5,hold=.95,swell=True),P('choir',CHOIR,choir,vel=90,gain=-6.5,room=.7,hold=1,swell=True),
        P('low strings',STR,lowline,vel=100,pan=.2,gain=-4,room=.2,hold=.62),P('basses',CBASS,lowline,vel=100,gain=-7,room=.12,hold=.7,width=.2),P('bass',EBASS,lowline,vel=92,gain=-8,room=0,hold=.75,width=0),P('trombones',TROMBONE,stab,vel=96,pan=.35,gain=-8,room=.45,hold=.7),P('tremolo',TREM,trem,vel=70,pan=-.4,gain=-11,room=.45,hold=.98),P('organ',ORGAN,' | '.join([pad(hi,52),rest(24),pad(hK,52),rest(24),pad(hi,52),'-:4']),vel=80,gain=-12,room=.7,hold=1),
        P('bassoon',BASSOON,sly,vel=100,pan=.15,gain=1,room=.35,hold=.7),P('clarinet',CLARINET,sly,octave=1,vel=78,pan=-.2,gain=-5,room=.35,hold=.65),P('plucked',PIZZ,pz,vel=80,pan=-.4,gain=-7,room=.4,hold=.8),P('plucked bass',CBASS,sb,vel=90,gain=-5,room=.2,hold=.4),P('xylophone',XYLO,xy,vel=80,pan=.5,gain=-6,room=.4,hold=.8),P('timpani',TIMP,timp,vel=98,pan=-.1,gain=-3,room=.5,hold=1),
        D(drums(('k',k),('s',s),('l',toms),('h',hat),('c',cr(0,4,12,28,36,44,52,60,64)),('C',cr(8,16,20,24,32,40,48,56))),gain=-4.5,room=.25,vel=86,beat=0)])

def victory():
    """Bows. A fanfare, and then everybody packing up in a good mood"""
    F='G4:.5 C5:.5 E5:1! D5:.5 E5:.5 G5:1! | A5:1! G5:.5 F5:.5 E5:.5 F5:.5 D5:1 | G5:.33 A5:.33 B5:.34 C6:3!'; hF='C F,G C'
    M='E5:1.5 D5:.5 C5:.5 G4:.5 -:1 | A4:.5 C5:.5 -:.5 C5:.5 G4:1 -:1 | A4:1 B4:.5 C5:.5 D5:.5 E5:.5 -:1 | D5:.5 E5:.5 D5:.5 B4:.5 G4:1 -:1 | E5:1.5 F5:.5 G5:.5 E5:.5 -:1 | A5:.5 G5:.5 -:.5 G5:.5 E5:1 -:1 | F5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 B4:1 | C5:1! G4:.5 E4:.5 C4:1 -:1'; hM='C Am F G C/E Am Dm,G C'
    W='F5:1 E5:.5 F5:.5 A5:1 -:1 | G5:1 E5:.5 G5:.5 C5:1 -:1 | D5:1 C5:.5 D5:.5 F5:.5 A5:.5 -:1 | G5:.5 F#5:.5 G5:.5 A5:.5 B5:1 -:1 | F5:1 E5:.5 F5:.5 A5:1 C6:1 | B5:.5 A5:.5 G5:.5 E5:.5 C5:1 -:1 | D5:.5 E5:.5 F5:.5 D5:.5 G5:.5 A5:.5 B5:.5 D6:.5 | C6:1! -:.5 G5:.5 C5:1 -:1'; hW='F C Dm G F Em,Am Dm,G C'
    h=[hF,hM,hW,'C']; b16=lambda p,n:p*n
    return dict(beat=.4,intro=12,loop=64,hall=1.6,parts=[
        P('trumpets',TRUMPET,' | '.join([F,rest(17)]),vel=106,pan=.15,gain=1,room=.45,hold=.88),P('trumpet two',TRUMPET,' | '.join(['E4:.5 G4:.5 C5:1! B4:.5 C5:.5 E5:1! | F5:1! E5:.5 D5:.5 C5:.5 D5:.5 B4:1 | D5:.33 F5:.33 G5:.34 E5:3!',rest(17)]),vel=94,pan=.35,gain=-3,room=.45,hold=.88),P('horns',HORN,' | '.join([pad(hF,55),rest(8),pad(hW,57),'-:4']),vel=88,pan=.4,gain=-7,room=.5,hold=.95),P('strings',STR,' | '.join([pad(hF,62),rest(8),W,'-:4']),vel=80,pan=-.4,gain=-6,room=.45,hold=.88),
        P('clarinet',CLARINET,' | '.join([rest(3),M,rest(8),'E5:1.5 D5:.5 C5:.5 G4:.5 -:1']),vel=94,pan=-.15,gain=0,room=.3,hold=.85),P('fiddle',VIOLIN,' | '.join([rest(11),W,'-:4']),vel=88,pan=.05,gain=-1,room=.3,hold=.85),P('accordion',ACCORD,' | '.join([rest(3),comp(hM+' '+hW+' C','.x.x.x.x',57)]),vel=68,pan=.45,gain=-9,room=.25,hold=.6),P('plucked',PIZZ,' | '.join([rest(3),bass(hM+' '+hW+' C','r...f...',41)]),vel=90,pan=.1,gain=-6,room=.3,hold=.7),P('basses',CBASS,' | '.join([bass(hF,'r___r___',33),bass(hM+' '+hW+' C','r...f...',29)]),vel=88,gain=-6,room=.15,hold=.6),
        P('bells',GLOCK,' | '.join(['-:8 | -:1 C5:3',rest(8),W,'-:4']),octave=1,vel=62,pan=.5,gain=-14,room=.5,hold=1),P('timpani',TIMP,'C3:1! -:1 C3:.5 C3:.5 G2:1! | F2:1 -:1 G2:1 G2:.5 G2:.5 | -:1 C3:3! | '+rest(17),vel=96,gain=-5,room=.5,hold=1),D(drums(('s','x...x-x-x...x-x-'+'x...x-x-x-x-xxxx'+'....X...........'+b16('....-.......-...',17)),('t',b16('................',3)+b16('..x...x...x...x.',17)),('k',b16('X.......X.......',2)+'....X...........'+b16('x.......-.......',17)),('c','X...............'+'................'+'....X...........'+b16('................',17))),gain=-9,room=.25,vel=84,beat=0)])

def defeat():
    """The Lamp Goes Out: Tam asks, and nobody answers"""
    return dict(beat=.8,intro=0,loop=20,once=True,hall=2.8,parts=[P('clarinet',CLARINET,f'C5:1.5 B4:.5 A4:1 E4:1 | F4:1 A4:1 E4:2 | F4:1.5 E4:.5 D4:1 B3:1 | A3:4 | -:4',vel=78,gain=0,room=.5,swell=True),P('piano',PIANO,'A2+E3:1 C4:1 E4:1 C4:1 | F2+C3:1 A3:1 C4:1 A3:1 | D3+A3:2 E3+G#3:2 | A2+E3+A3+C4:4 | -:4',vel=62,gain=-5,room=.5,hold=1.2),P('strings',SLOW,'C4+E4:4 | A3+C4:4 | A3+D4:2 G#3+D4:2 | A3+C4:4 | -:4',vel=58,gain=-9,room=.6,swell=True)])

def lantern():
    """The Lantern. Two children walking home across the heath. The whole game comes out of this one"""
    T=f'{ASK} | {REPLY} | {ASK2} | {REPLY2}'; h='C Am7 F G C/E Am F,G C'; h3='C Am7 F G/F C/E Am Dm7,G F,G'
    M='C5:1.5 B4:.5 A4:2 | B4:1 G4:1 E4:2 | A4:1 B4:1 C5:1 F5:1 | E5:3 D5:.5 E5:.5 | F5:1.5 E5:.5 D5:1 A4:1 | C5:1 E5:1 A4:2 | D5:1 F5:1 Bb5:1.5 A5:.5 | G5:3 -:1'; hM='Am Em F C Dm Am Bb,F G'
    T3=f'{ASK} | {REPLY} | {ASK2} | F5:1 E5:1 D5:1 G5:1 | A5:2 B5:2'; hU='D Bm7 G A D/F# Bm G,A D'; U=up(f'{ASK} | {REPLY} | {ASK2} | F5:1 E5:1 D5:1 B4:1 | C5:4',2); hE='Bb C F C G C'; Z='-:4'
    hZ='D G Gm6 G7'      # home to C again
    roll=lambda q,near=48: ' '.join(arp(c if ',' not in c else c,[0,1,2,3,4,3,2,1],near,.5,5) for c in q.split())
    H=[h,hM,h3,hU,hZ]; q=lambda k: ' | '.join(k)
    return dict(beat=.7,intro=0,loop=36*4,hall=2.8,parts=[
        P('piano',PIANO,q([roll(h),roll(hM),rest(8),rest(8),roll(hZ),roll('C')]),vel=60,pan=-.1,gain=-7,room=.35,hold=1.5,beat=.5),P('harp',HARP,q([rest(8),rest(8),roll(h3),roll(hU,50),rest(5)]),vel=78,pan=-.35,gain=-9,room=.45,hold=1.5,beat=.5),
        P('flute',FLUTE,q([f'{ASK} | -:8 | {ASK2} | -:8',rest(8),f'-:16 | {ASK2} | -:8',U,rest(5)]),vel=84,pan=-.15,gain=-1,room=.5,hold=.97,swell=True),P('oboe',OBOE,q([f'-:8 | {REPLY} | -:8 | {REPLY2}',rest(8),f'-:8 | {REPLY} | -:16',rest(8),rest(5)]),vel=76,pan=.2,gain=-1,room=.5,hold=.97,swell=True),
        P('cellos',CELLO,q([rest(8),up(M,-12),rest(8),rest(8),rest(5)]),vel=92,pan=.3,gain=1,room=.5,hold=1,swell=True),P('violins',STR,q([rest(8),rest(8),T3,U,rest(5)]),vel=88,pan=-.3,gain=0,room=.55,hold=1,swell=True),P('violins high',SLOW,q([rest(24),up(U,12),rest(5)]),vel=70,pan=-.5,gain=-8,room=.6,hold=1,swell=True),
        P('strings',SLOW,q([rest(4),pad('C/E Am F,G C',57),pad(hM,57),pad(h3,57,4),pad(hU,57,4),pad(hZ,57),'-:4']),vel=68,pan=.1,gain=-9,room=.6,hold=1.02,swell=True),P('horn',HORN,q([rest(16),'-:8 | A3:2 C4:2 | B3:2 D4:2 | C4:4 | C4:2 E4:2 | F4:4 | F4:2 G4:2','F#4:4 | F#4:2 D4:2 | B3:1 C#4:.5 D4:.5 E4:1 F#4:1 | E4:4 | A4:4 | F#4:2 B4:2 | B3:2 C#4:2 | D4:4',rest(5)]),vel=80,pan=.4,gain=-6,room=.6,hold=1,swell=True),
        P('basses',CBASS,q([rest(8),bass(hM,'r_______',33),bass(h3,'r_______',33),bass(hU,'r___f___',33),bass(hZ,'r_______',33),'-:4']),vel=78,gain=-7,room=.25,hold=1,swell=True),P('celesta',CELESTA,q([rest(32),up('E5:1.5 D5:.5 C5:1 G4:1 | A4:1 C5:1 G4:2',2),'-:8','-:4']),vel=72,octave=0,pan=.15,gain=0,room=.6,hold=1.3),P('timpani',TIMP,q([rest(23),'A2:.25 '*15+'A2:.25','D3:4',rest(6),'-:2 A2:1 A2:1',rest(5)]),vel=62,gain=-12,room=.5,hold=1)])
PIECES=dict(battle=battle,boss=boss,victory=victory,defeat=defeat,lantern=lantern)
def check():
    """Every part has to be the same length as its piece, or it drifts out of step"""
    from make import parse
    for n,f in PIECES.items():
        p=f(); want=p['intro']+p['loop']
        for q in p['parts']:
            if q['play']=='drums': L=max(h[0] for h in q['hits']); print(f"  {n} drums last hit {L} of {want}") if L>want+4 else None; continue
            _,L=parse(q['notes'])
            if abs(L-want-(0 if p.get('once') else 4))>.02: print(f"  {n} {q['play']}: {L} beats, wanted {want} or {want+4} ({(L-want)/4:+.2f} bars)")
if __name__=='__main__': check()
