# Records the music: scores (scores.py) played by sampled instruments, with room and finishing, into music/recorded/*.mp3.
# Needs: apt install fluidsynth fluid-soundfont-gm · pip install mido numpy scipy · ffmpeg.  Run: python3 design/music/make.py [name ...]
# A piece is an opening, played once, and a loop. The file holds opening + loop + a bit more, so the game can jump back inside it with no gap.
import sys, os, subprocess, json, tempfile, random
import numpy as np, mido
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0,HERE)
from scores import PIECES
FONT='/usr/share/sounds/sf2/FluidR3_GM.sf2'; RATE=44100; TPB=480
STEP=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def pitch(n):
    v=STEP[n[0]]; i=1
    while n[i] in '#b': v+=1 if n[i]=='#' else -1; i+=1
    return v+(int(n[i:])+1)*12
def parse(s):
    """'E5:1.5 -:.5 C4+E4:2 G4:1!' gives [(start, length, [pitches], accent)]. Lengths are in quarter notes"""
    t=0; out=[]
    for w in s.replace('|',' ').split():
        a,b=w.split(':'); acc=b.endswith('!'); d=float(b.rstrip('!'))
        if a!='-': out.append((t,d,[pitch(p) for p in a.split('+')],acc))
        t+=d
    return out,t
def stem(part,beat,total,seed):
    """One instrument, on its own, as sound"""
    rnd=random.Random(seed); mid=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack(); mid.tracks.append(tr); drum=part['play']=='drums'; ch=9 if drum else 0
    tr.append(mido.MetaMessage('set_tempo',tempo=int(round(beat*1e6)))); tr.append(mido.Message('program_change',channel=ch,program=part.get('kit',0) if drum else part['program'])); tr.append(mido.Message('control_change',channel=ch,control=7,value=112))
    ev=[]; notes,length=parse(part['notes']) if not drum else (part['hits'],None); base=part.get('vel',88); hold=part.get('hold',0.92); loose=part.get('loose',0.006)
    for t,d,ps,acc in notes:
        strong=(t%4==0)*7+(t%2==0)*3-(t%1!=0)*4; v=base+strong*part.get('beat',1)+(16 if acc is True else acc if not isinstance(acc,bool) else 0)+rnd.uniform(-4,4); on=max(0,t+rnd.uniform(-loose,loose)/beat); off=t+max(0.06,d*hold)
        for k,p in enumerate(ps): ev.append((on+k*part.get('strum',0)/beat,1,p+12*part.get('octave',0),int(max(12,min(127,v))))); ev.append((off,0,p+12*part.get('octave',0),0))
        # Long notes swell and fall, the way a player breathes
        if part.get('swell') and d>=1.5:
            for i in range(9): q=i/8; ev.append((t+d*q*0.96,2,11,int(82+45*np.sin(np.pi*min(1,q*0.8+0.12))*(1 if part['swell'] is True else part['swell']))))
        elif part.get('swell'): ev.append((max(0,t-0.01),2,11,112))
    ev.sort(key=lambda e:(e[0],e[1])); last=0
    for t,kind,a,b in ev:
        k=int(round(t*TPB)); dt=max(0,k-last); last=max(last,k); tr.append(mido.Message('note_on',channel=ch,note=a,velocity=b,time=dt) if kind==1 else mido.Message('note_off',channel=ch,note=a,time=dt) if kind==0 else mido.Message('control_change',channel=ch,control=a,value=b,time=dt))
    tr.append(mido.Message('control_change',channel=ch,control=11,value=100,time=int(TPB*8)))
    with tempfile.TemporaryDirectory() as d:
        mid.save(d+'/a.mid'); subprocess.run(['fluidsynth','-ni','-R','0','-C','0','-g','0.5','-r',str(RATE),'-F',d+'/a.wav',FONT,d+'/a.mid'],check=True,capture_output=True); _,w=wavfile.read(d+'/a.wav')
    n=int(total*RATE); w=w.astype(np.float32)/32768; out=np.zeros((n,2),np.float32); m=min(n,len(w)); out[:m]=w[:m]; mono=out.mean(1); width=part.get('width',0.6); pan=part.get('pan',0); L,R=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414
    out=np.stack([(mono+(out[:,0]-mono)*width)*L,(mono+(out[:,1]-mono)*width)*R],1)
    if part.get('low'): out=sosfilt(butter(2,part['low'],'low',fs=RATE,output='sos'),out,axis=0)
    if part.get('high'): out=sosfilt(butter(2,part['high'],'high',fs=RATE,output='sos'),out,axis=0)
    # Every instrument is brought to the same loudness while it's playing, as an ear hears it. `gain` then says how far above or below that it sits
    ear=sosfilt(butter(1,300,'high',fs=RATE,output='sos'),out,axis=0)+out*0.25; f=RATE//10; e=(ear[:len(ear)//f*f]**2).mean(1).reshape(-1,f).mean(1); e=e[e>e.max()*0.01]; out/=np.sqrt(e.mean()) if len(e) else 1
    return out*0.05*10**(part.get('gain',0)/20)
def room(seconds=2.2,seed=3):
    """A concert hall: a few early echoes, then a tail that loses its brightness"""
    r=np.random.default_rng(seed); n=int(seconds*RATE); t=np.arange(n)/RATE; tail=r.normal(size=(n,2))*np.exp(-6.9*t/seconds)[:,None]; dark=sosfilt(butter(1,2600,'low',fs=RATE,output='sos'),tail,axis=0); k=np.clip(t/0.5,0,1)[:,None]; h=tail*(1-k)*0.6+dark*(0.5+k); h[:int(0.018*RATE)]=0
    for ms,g in ((19,.5),(27,.42),(38,.36),(51,.3),(67,.22)): i=int(ms*RATE/1000); h[i,0]+=g*6; h[i+int(0.0031*RATE),1]+=g*6
    h=sosfilt(butter(2,180,'high',fs=RATE,output='sos'),h,axis=0); return h/np.sqrt((h**2).sum(0)).mean()
def record(name):
    p=PIECES[name](); beat=p['beat']; intro=p['intro']*beat; loop=p['loop']*beat; seam=0 if p.get('once') else min(4*beat,1.7)-0.12; end=intro+loop+seam+0.3; total=end+(6 if p.get('once') else 0); dry=np.zeros((int(total*RATE),2),np.float32); wet=dry.copy(); report=[]
    for i,q in enumerate(p['parts']):
        # Whatever's in the loop is written out again after it, so the end of the loop rings into its own beginning
        s=stem(q,beat,total,i+7); dry+=s; wet+=s*q.get('room',0.3); report.append((q.get('name',q['play']),20*np.log10(np.sqrt((s**2).mean())+1e-9)))
    h=room(p.get('hall',2.2)); w=np.stack([fftconvolve(wet[:,c],h[:,c])[:len(dry)] for c in (0,1)],1); mix=dry+w*0.9; mix=sosfilt(butter(2,32,'high',fs=RATE,output='sos'),mix,axis=0)
    # Glue: turn the loudest moments down a little, slowly, then a soft ceiling
    lvl=np.sqrt(sosfilt(butter(1,6,'low',fs=RATE,output='sos'),(mix**2).mean(1)).clip(1e-9)); ref=np.sqrt((mix**2).mean()); gain=np.minimum(1,(ref*1.25/lvl))**0.35; mix*=gain[:,None]; mix*=0.17/np.sqrt((mix**2).mean()); mix=np.tanh(mix*1.05)*0.93
    if p.get('once'): f=int(3*RATE); mix[-f:]*=np.linspace(1,0,f)[:,None]
    else: # The jump back happens a little way into the loop, where both sides are the same bar, and the join is blended
        a,b,f=int(round((intro+seam)*RATE)),int(round((intro+loop+seam)*RATE)),int(.12*RATE); g=int(.08*RATE); k=(0.5-0.5*np.cos(np.linspace(0,np.pi,f)))[:,None]; B,A=b-g,a-g; mix[B-f:B]=mix[B-f:B]*(1-k)+mix[A-f:A]*k; mix[B:b+int(.2*RATE)]=mix[A:a+int(.2*RATE)] # finished well before the jump, because an mp3 can start a few hundredths late; mix=mix[:b+int(.2*RATE)]
    out=f'{ROOT}/music/recorded/{name}.mp3'; tmp=f'/tmp/{name}.wav'; wavfile.write(tmp,RATE,(np.clip(mix,-1,1)*32767).astype(np.int16)); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp,'-c:a','libmp3lame','-b:a','128k',out],check=True)
    print(f"{name}: {total:.1f}s, opening {intro:.2f}s, loop {loop:.2f}s, {os.path.getsize(out)//1024} KB"); print('   ',', '.join(f'{a} {b:.0f}' for a,b in report)); return {'beat':beat,'from':round(intro+seam,5),'loop':0 if p.get('once') else round(loop,5)}
if __name__=='__main__':
    f=f'{ROOT}/music/recorded.js'; old=json.loads(open(f).read().split('= ',1)[1].rstrip(';\n')) if os.path.exists(f) else {}
    for n in sys.argv[1:] or PIECES: old[n]=record(n)
    open(f,'w').write('// Made by design/music/make.py. Seconds: one beat, where the loop goes back to, and how long the loop is. A loop of 0 plays once.\nexport const RECORDED = '+json.dumps(old,indent=2)+';\n')
