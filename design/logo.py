"""Draws the title, Fox Fables: The Borrowed Crown, into logo.svg. It has smooth edges on purpose: Arthur wanted a clean title over the pixel art, as Final Fantasy VI has.
Fox Fables is the name of the series: for the next game, keep it and the fox tail, and change the line beside the tail.
Needs numpy, fonttools and brotli, with Almendra and Cinzel (both SIL Open Font License): npm i --prefix /tmp/type @fontsource/almendra @fontsource/cinzel
Run it from the top of the repository: python3 design/logo.py /tmp/type/node_modules logo.svg"""
import glob,sys,numpy as np
from math import comb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
MODS=sys.argv[1]
class Type:
    def __init__(s,n,w): s.f=TTFont(sorted(glob.glob(f'{MODS}/@fontsource/{n}/files/{n}-latin-{w}-normal.woff2'))[0]); s.g=s.f.getGlyphSet(); s.c=s.f.getBestCmap(); b=BoundsPen(s.g); s.g[s.c[ord('H')]].draw(b); s.cap=b.bounds[3]
    def line(s,text,x,base,h,gap,space,big=None):
        """Each letter as an outline, h tall at a capital, set by the gaps between the ink"""
        out=[]
        for i,ch in enumerate(text):
            if ch==' ': x+=space; continue
            k=(big or (lambda i,c:h))(i,ch)/s.cap; b=BoundsPen(s.g); g=s.g[s.c[ord(ch)]]; g.draw(b); p=SVGPathPen(s.g,lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')); g.draw(TransformPen(p,(k,0,0,-k,x-b.bounds[0]*k,base))); out.append((p.getCommands(),x,x+(b.bounds[2]-b.bounds[0])*k)); x+=(b.bounds[2]-b.bounds[0])*k+gap
        return out,x-gap
def tail(P,rad,cut):
    P=[np.array(p,float) for p in P]; n=len(P)-1; t=np.linspace(0,1,90); c=sum(comb(n,i)*((1-t)**(n-i)*t**i)[:,None]*P[i] for i in range(n+1)); d=np.gradient(c,axis=0); d/=np.hypot(*d.T)[:,None]; N=np.c_[d[:,1],-d[:,0]]; r=np.array([rad(q) for q in t])[:,None]; a,b=c+N*r,c-N*r; pt=lambda q:' '.join(f'{x:.1f},{y:.1f}' for x,y in q); body='M'+pt(np.r_[a,b[::-1]])+'Z'
    i=int(cut*89); z=[a[i-3]+N[i-3]*3]; 
    for k in range(1,8): f=k/8; j=i+(7 if k%2 else -4); z.append(a[j]*(1-f)+b[j]*f)
    z.append(b[i-3]-N[i-3]*3); tip='M'+pt(np.array(z+[b[-1]-N[-1]*40+d[-1]*40,a[-1]+N[-1]*40+d[-1]*40]))+'Z'
    q=[c+N*r*v for v in (.45,-.1,-.5)]; hair=''.join(f'M{pt(w[u:v:4])}' for w,u,v in ((q[0],14,46),(q[1],22,58),(q[2],16,50))); return body,tip,hair
def logo(path,pad=16):
    A=Type('almendra',700); C=Type('cinzel',700); L,x1=A.line('Fox Fables',40,190,150,7,34); W=x1+40
    S,s1=C.line('THE BORROWED CROWN',0,0,35,5.5,22); k0=x1-s1-2; S,_=C.line('THE BORROWED CROWN',k0,254,35,5.5,22)
    body,tip,hair=tail([(66,178),(34,290),(150,322),(228,250),(k0-22,208)],lambda t:9*(1-t)**3+33*np.sin(np.pi*min(1,.08+t*.92))**.75*(.42+.62*t),.7)
    name=''.join(p for p,_,_ in L); sub=''.join(p for p,_,_ in S[:-5]); crown=''.join(p for p,_,_ in S[-5:])
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} 318"><title>Fox Fables: The Borrowed Crown</title><defs>
<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="26" x2="0" y2="194"><stop offset="0" stop-color="#fff6c8"/><stop offset=".3" stop-color="#ffe06a"/><stop offset=".58" stop-color="#ffbf2b"/><stop offset=".82" stop-color="#ee8522"/><stop offset="1" stop-color="#c9541f"/></linearGradient>
<linearGradient id="c" gradientUnits="userSpaceOnUse" x1="0" y1="216" x2="0" y2="256"><stop offset="0" stop-color="#fff0a8"/><stop offset=".55" stop-color="#ffcf45"/><stop offset="1" stop-color="#f29a28"/></linearGradient>
<linearGradient id="t" gradientUnits="userSpaceOnUse" x1="0" y1="214" x2="0" y2="306"><stop offset="0" stop-color="#ffab5c"/><stop offset=".45" stop-color="#f5812f"/><stop offset="1" stop-color="#b9461c"/></linearGradient>
<linearGradient id="w" gradientUnits="userSpaceOnUse" x1="0" y1="206" x2="0" y2="290"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#eccbaa"/></linearGradient>
<path id="n" d="{name}"/><path id="b" d="{body}"/><path id="s" d="{sub}"/><path id="k" d="{crown}"/><clipPath id="i"><use href="#b"/></clipPath>
<mask id="hi" maskUnits="userSpaceOnUse" x="0" y="0" width="{W:.0f}" height="318"><use href="#n" fill="#fff"/><use href="#n" x="2.6" y="3.4" fill="#000"/></mask><mask id="lo" maskUnits="userSpaceOnUse" x="0" y="0" width="{W:.0f}" height="318"><use href="#n" fill="#fff"/><use href="#n" x="-2.6" y="-3.4" fill="#000"/></mask></defs>
<g stroke-linejoin="round"><g fill="#1c1035" stroke="#1c1035"><use href="#n" y="5" stroke-width="30"/><use href="#b" stroke-width="17"/><use href="#s" y="2" stroke-width="17"/><use href="#k" y="2" stroke-width="17"/></g>
<use href="#b" fill="url(#t)"/><g clip-path="url(#i)"><path d="{hair}" fill="none" stroke="#ffc58a" stroke-width="2.6" stroke-linecap="round" opacity=".55"/><path d="{tip}" fill="url(#w)"/></g>
<use href="#n" y="6" fill="#5d0f34" stroke="#5d0f34" stroke-width="19"/><use href="#n" fill="#b3204a" stroke="#b3204a" stroke-width="19"/>
<use href="#n" fill="url(#g)"/><rect width="{W:.0f}" height="318" fill="#fffef2" mask="url(#hi)" opacity=".95"/><rect width="{W:.0f}" height="318" fill="#a63a17" mask="url(#lo)" opacity=".75"/>
<use href="#s" fill="#fff6e2"/><use href="#k" fill="url(#c)"/></g></svg>'''
    open(path,'w').write(svg); print(round(W),len(svg))
if __name__=='__main__': logo(sys.argv[2])
