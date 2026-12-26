"""Draws the title, Fox Fables: The Borrowed Crown, into logo.png and logo-tall.png (for phones).
Fox Fables is the name of the series: for the next game, keep it and the fox tail, and change the line beside the tail.
Needs pillow numpy scipy fonttools brotli, and Almendra Bold (SIL Open Font License): npm i --prefix /tmp/type @fontsource/almendra
Run it from the top of the repository: python3 design/logo.py /tmp/type/node_modules"""
import sys
MODS=sys.argv[1]
import io,glob,numpy as np
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
C={}
def font(name,wt,size):
    if (name,wt) not in C:
        f=TTFont(sorted(glob.glob(f'{MODS}/@fontsource/{name}/files/{name}-latin-{wt}-normal.woff2'))[0]); f.flavor=None; b=io.BytesIO(); f.save(b); C[name,wt]=b.getvalue()
    return ImageFont.truetype(io.BytesIO(C[name,wt]),size)
def letter(ch,name,wt,h,sx=1.0,S=8,fat=0):
    """One letter as a mask, h pixels per cap height"""
    F=font(name,wt,400); m=Image.new('L',(1200,900)); d=ImageDraw.Draw(m); d.text((300,600),'H',font=F,fill=255,anchor='ls'); cap=m.getbbox(); caph=600-cap[1]; k=h*S/caph
    m=Image.new('L',(1200,900)); ImageDraw.Draw(m).text((300,600),ch,font=F,fill=255,anchor='ls'); a=np.array(m.resize((int(1200*k*sx),int(900*k)),Image.LANCZOS))
    if fat: a=nd.grey_dilation(a,size=(1,int(fat*S)|1))
    ys,xs=np.nonzero(a>127); base=int(600*k); x0,x1=xs.min(),xs.max()+1; top,bot=ys.min(),ys.max()+1
    up=int(np.ceil((base-top)/S)); dn=int(np.ceil((bot-base)/S)); w=int(np.ceil((x1-x0)/S)); pad=np.zeros(((up+dn)*S,w*S)); src=a[top:bot,x0:x1]; oy=up*S-(base-top); pad[oy:oy+src.shape[0],:src.shape[1]]=src
    q=pad.reshape(up+dn,S,w,S).mean((1,3))>112; return q,up
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)])
def grow(m,n=1,diag=True):
    return nd.binary_dilation(m,nd.generate_binary_structure(2,2 if diag else 1),n)
GOLD=['#fffbe6','#fff3b8','#ffe682','#ffd64a','#ffc02c','#f59a26','#dd6f24','#b84a26']
TAIL=['#ffc27a','#ff9d4a','#f5812f','#d95f22','#a83f1e']; CREAM=['#fffaf0','#ffe9cf','#e8c3a4']
SM={'T':['#######','#..#..#','...#...','...#...','...#...','...#...','...#...','..###..'],'H':['###.###','.#...#.','.#...#.','.#####.','.#...#.','.#...#.','.#...#.','###.###'],
'E':['######','.#...#','.#....','.####.','.#....','.#....','.#...#','######'],'B':['#####.','.#...#','.#...#','.####.','.#...#','.#...#','.#...#','#####.'],
'O':['..###..','.#...#.','#.....#','#.....#','#.....#','#.....#','.#...#.','..###..'],'R':['#####..','.#...#.','.#...#.','.####..','.#.#...','.#..#..','.#...#.','###..##'],
'W':['###.#.###','.#..#..#.','.#..#..#.','.#.#.#.#.','.#.#.#.#.','..#...#..','..#...#..','..#...#..'],'D':['#####..','.#...#.','.#....#','.#....#','.#....#','.#....#','.#...#.','#####..'],
'C':['..###.#','.#...##','#.....#','#......','#......','#.....#','.#...#.','..###..'],'N':['##..###','.##..#.','.#.#.#.','.#.#.#.','.#..##.','.#..##.','.#...#.','###..#.']}
def small(text,gap=1,space=5):
    cols=[]; 
    for ch in text: cols+= [np.zeros((8,space),bool)] if ch==' ' else [np.array([[c=='#' for c in r] for r in SM[ch]]),np.zeros((8,gap),bool)]
    return np.concatenate(cols,1)
class Logo:
    def __init__(s,w=300,h=80): s.w,s.h=w,h; s.gold=np.zeros((h,w),int); s.n=0; s.tail=np.zeros((h,w)); s.tip=np.zeros((h,w),bool); s.sm=np.zeros((h,w),bool); s.span={}; s.goldx=9999; s.tailv=np.zeros((h,w))
    def put(s,ch,x,base,name,wt,h,sx=1,fat=0):
        q,up=letter(ch,name,wt,h,sx,fat=fat); s.n+=1; a,b=q.shape; y=base-up; s.gold[y:y+a,x:x+b][q]=s.n; s.span[s.n]=(base-h,base); return x+b
    def sweep(s,pts,rad,tip=.72):
        """A tail along a curve: pts are bezier points, rad(t) how fat"""
        S=6; yy,xx=np.mgrid[0:s.h*S,0:s.w*S]/S; best=np.full(yy.shape,-9.); T=np.zeros(yy.shape); V=np.zeros(yy.shape); P=[np.array(p,float) for p in pts]
        from math import comb
        n=len(P)-1; prev=None
        for t in np.linspace(0,1,160):
            c=sum(comb(n,i)*(1-t)**(n-i)*t**i*P[i] for i in range(n+1)); r=rad(t); d=np.hypot(xx-c[0],yy-c[1]); k=r-d; m=k>best; best[m]=k[m]; T[m]=t; V[m]=((yy-c[1])/max(r,.5))[m]
        f=lambda a:a.reshape(s.h,S,s.w,S).mean((1,3)); on=f((best>0)*1.)>.5; tt=f(T); s.tail=on; zig=np.sin(np.arange(s.h)[:,None]*1.9)*.022; s.tip=on&(tt+zig>tip); s.tailv=f(V)
    def render(s,red='#a81f48',drop='#5a1238',ink='#1c1530',sub='#fff3d6'):
        out=np.zeros((s.h,s.w,4),np.uint8); g=s.gold>0
        def fill(m,c): out[m]=(*rgb(c),255)
        r=grow(g,1)|grow(g,2,False); dr=r|np.roll(r,1,0)|np.roll(r,2,0); t2=grow(s.tail,1,False); sm1=grow(s.sm,1); sm2=sm1|np.roll(sm1,1,0)
        fill(grow(dr|sm2,1,False)|grow(t2,1,False),ink); fill(sm2,drop); 
        fill(t2,'#5e2018')
        for y,x in zip(*np.nonzero(s.tail)):
            v=s.tailv[y,x]; R=CREAM if s.tip[y,x] else TAIL; i=int(np.clip((v+1)/2*len(R)+((x+y)%2)*.45-.2,0,len(R)-1)); out[y,x,:3]=rgb(R[i])
        fill(dr&~r,drop); fill(r,red)
        # a lit top edge on the red, so that it reads as thick
        fill(r&~np.roll(r,1,0)&~g,'#d8406a')
        for y,x in zip(*np.nonzero(g)):
            a,b=s.span[s.gold[y,x]]; k=(y-a+.5)/(b-a); i=k*len(GOLD)*.92; i=int(np.clip(np.floor(i+(((x+y)%2)*.5-.25)*(1 if .1<k<.95 else 0)),0,7)); out[y,x,:3]=rgb(GOLD[i])
        up=np.roll(g,1,0); lf=np.roll(g,1,1); dn=np.roll(g,-1,0); rt=np.roll(g,-1,1)
        # chiselled: light catches the top and left, the bottom and right turn away
        for m,sh in ((g&(~up|~lf),-2),(g&(~dn|~rt)&up&lf,2)):
            for y,x in zip(*np.nonzero(m)):
                a,b=s.span[s.gold[y,x]]; i=int(np.clip((y-a+.5)/(b-a)*len(GOLD)*.92+sh,0,7)); out[y,x,:3]=rgb(GOLD[i])
        for y,x in zip(*np.nonzero(s.sm)):
            yy=y-np.nonzero(s.sm.any(1))[0][0]; c=sub if x<s.goldx else ['#fff3b8','#ffe682','#ffd64a','#ffd64a','#ffc02c','#ffc02c','#f59a26','#f59a26'][yy]; out[y,x]=(*rgb(c),255)
        return Image.fromarray(out)
def word(l,text,x,base,f,sizes,gap=1,space=6,**k):
    for i,ch in enumerate(text):
        if ch==' ': x+=space; continue
        h=sizes(i,ch); x=l.put(ch,x,base+(0 if h==sizes(1,'o') else k.get('dropcap',0)),*f,h,k.get('sx',1),k.get('fat',0))+gap
    return x

def lockup(cap,x0,base,tail,sub,gap=1,space=7,W=300,H=66,bush=6.4):
    """The whole title: the name, a tail growing out of the F, and the story's own name beside its tip"""
    l=Logo(W,H); x=word(l,'Fox Fables',x0,base,('almendra',700),lambda i,c:cap,gap=gap,space=space)
    l.sweep([(x0+a,base+b) for a,b in tail],lambda t:2.2*(1-t)**3+bush*np.sin(np.pi*min(1,.08+t*.93))**.75*(.42+.62*t),tip=.7)
    s=small('THE BORROWED CROWN'); sx,sy=x0+sub[0],base+sub[1]; l.sm[sy:sy+8,sx:sx+s.shape[1]]=s; l.goldx=sx+s.shape[1]-small('CROWN').shape[1]-2; return l,x
if __name__=='__main__':
    l,x=lockup(29,60,37,[(7,-3),(3,17),(28,24),(44,12),(54,5)],(59,6)); im=l.render(); im.crop(im.getbbox()).save('logo.png')
    l,x=lockup(25,8,32,[(6,-3),(2,14),(20,20),(30,10),(35,5)],(37,6),gap=1,space=5,W=200,bush=5.2); im=l.render(); im.crop(im.getbbox()).save('logo-tall.png')
