# What can be measured of a recording: loudness, balance from low to high, and how clean the join of the loop is
import json,subprocess,numpy as np,re,sys,os
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D=json.loads(open(R+'/music/recorded.js').read().split('= ',1)[1].rstrip(';\n'))
for n,q in D.items():
    f=f'{R}/music/recorded/{n}.mp3'; w=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ac','2','-ar','44100','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
    e=subprocess.run(['ffmpeg','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; I=re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]; LRA=re.findall(r'LRA:\s+([\d.]+)',e)[-1]; pk=re.findall(r'Peak:\s+(-?[\d.]+)',e)[-1]
    S=np.abs(np.fft.rfft(w.mean(1)[:2**21]))**2; F=np.fft.rfftfreq(len(w.mean(1)[:2**21]),1/44100); b=[(20,90),(90,250),(250,800),(800,2500),(2500,6000),(6000,16000)]; db=[10*np.log10(S[(F>=a)&(F<c)].sum()) for a,c in b]; m=max(db)
    j='' 
    if q['loop']:
        a=int(q['from']*44100); z=a+int(round(q['loop']*44100)); j=f"join: jump {np.abs(w[z-1]-w[a]).max():.3f}, usual step {np.abs(np.diff(w[z-4000:z],axis=0)).mean():.3f}"
    print(f"{n:8} {I} LUFS, range {LRA}, peak {pk} | low to high {' '.join(f'{d-m:.0f}' for d in db)} | {j}")
