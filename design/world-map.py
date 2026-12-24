"""The world map sketch. Needs numpy, Pillow, fonttools and Jersey 10 (SIL Open Font License).
Usage: python3 design/world-map.py path/to/jersey-10-latin-400-normal.woff"""
import io, math, random, sys
import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
W,H,S=320,200,5
rng=np.random.default_rng(12); random.seed(5)
def noise(cell,seed):
    r=np.random.default_rng(seed); g=r.random((H//cell+3,W//cell+3)).astype('f4')
    im=Image.fromarray((g*255).astype('u1')).resize(((W//cell+3)*cell,(H//cell+3)*cell),Image.BICUBIC); return np.asarray(im)[:H,:W]/255-.5
n=noise(24,1)*1.0+noise(11,2)*.6+noise(5,3)*.35
Y,X=np.mgrid[0:H,0:W]
land=np.full((H,W),-9.)
def blob(x,y,rx,ry): 
    global land; land=np.maximum(land,1-np.sqrt(((X-x)/rx)**2+((Y-y)/ry)**2))
for b in [(70,122,52,42),(112,132,40,30),(52,84,36,34),(84,56,48,24),(110,40,36,20), # west
          (236,128,42,34),(262,100,30,30),(214,150,26,18),           # east
          (178,64,10,8),(194,52,9,8),(208,66,11,9),(192,76,7,6),(222,50,7,6), # kites
          (290,40,12,9),(24,176,9,6),(164,178,10,7),(300,170,8,6),(16,34,8,6)]: blob(*b)
f=land+n*.42; L=f>.06
c=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))
B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
R=[('patch',(72,140)),('patch',(48,118)),('river',(108,140)),('calder',(136,132)),('heath',(42,78)),('snow',(82,42)),('snow',(116,34)),('kites',(200,62)),('brack',(258,98)),('brack',(270,122)),('fort',(222,146)),('fort',(236,132)),('isle',(290,40)),('isle',(24,176)),('isle',(164,178)),('isle',(300,170)),('isle',(16,34))]
P={'patch':('#8fd15a','#6fb548','#e8cf62'),'river':('#7cc06a','#5aa05c','#a5d983'),'calder':('#a9cc78','#86ad62','#d7dfa0'),'heath':('#a98bbd','#8a6ca3','#c9a7b8'),'snow':('#eef4ff','#cfdcf2','#ffffff'),'kites':('#a5d88a','#7dbb74','#d9efb0'),'brack':('#d98a56','#b86a42','#efb27a'),'fort':('#c3bd68','#a19b50','#ddd78c'),'isle':('#a0d878','#78b45e','#cdec9c')}
out=np.zeros((H,W,3),'u1'); reg=np.full((H,W),'',dtype=object); jit=noise(9,7)*16
for y in range(H):
    for x in range(W):
        b=B[y%4][x%4]/16
        if L[y,x]:
            k=min(R,key=lambda r:math.hypot(x-r[1][0]+jit[y,x],(y-r[1][1]+jit[y,(x*3)%W])*1.15))[0]; reg[y,x]=k
            v=n[y,x]*1.6+.45; out[y,x]=c(P[k][1] if v+b*.5<.42 else P[k][2] if v+b*.4>1.02 else P[k][0])
        else:
            d=f[y,x]; out[y,x]=c('#7fd8e8') if d>-.02 else c('#4db4e0') if d>-.14+b*.06 else c('#3a93d2') if d>-.42+b*.16 else c('#2f7cc0')
for y in range(H-1):
    for x in range(W):
        if L[y,x] and not L[y+1,x]: out[y,x]=c('#f3e2ae'); out[y+1,x]=c('#d2f3f4')
im=Image.fromarray(out); d=ImageDraw.Draw(im)
def line(pts,col,w=1): d.line(pts,fill=c(col),width=w,joint='curve')
line([(70,70),(76,92),(70,108),(84,124),(100,134),(118,136),(134,142),(148,146)],'#2f7cc0',3); line([(70,70),(76,92),(70,108),(84,124),(100,134),(118,136),(134,142),(148,146)],'#5cc0e6',1)
def mtn(x,y,s,snow,red=False):
    a,b_,o=('#b9c4e4','#8592c4','#4a5288') if snow else (('#e09a68','#a9593a','#5a2a26') if red else ('#a58d78','#75604f','#3d2f33'))
    for i in range(s+1):
        w=i; yy=y-s+i
        for q in range(-w,w+1): im.putpixel((max(0,min(W-1,x+q)),max(0,yy)),c(o if abs(q)==w else (a if q<0 else b_)))
        if i<s*.42 and not red:
            for q in range(-w+1,w): im.putpixel((max(0,min(W-1,x+q)),max(0,yy)),c('#ffffff' if q<=0 else '#dfe6fa'))
def tree(x,y,dark):
    for (dx,dy,col) in [(0,-3,1),(-1,-2,1),(0,-2,1),(1,-2,0),(-1,-1,1),(0,-1,0),(1,-1,0),(0,0,2)]:
        if 0<=x+dx<W and 0<=y+dy<H: im.putpixel((x+dx,y+dy),c([('#2f7a50','#4fa262','#4a3024'),('#5c86a4','#e9f3ff','#45384a')][dark][col]))
ms=[]
for x in range(22,130,4): ms.append((x+random.randint(-1,1),int(66+math.sin(x*.09)*5+random.randint(-2,2)),random.choice([6,7,9]),0))  # wall between south and north
for i in range(11): ms.append((random.randint(62,128),random.randint(24,46),random.choice([6,8,10]),1))
for i in range(16): ms.append((250+random.randint(-6,30),int(74+random.random()*22),random.choice([6,8,9]),2))
for y in range(108,150,5): ms.append((246+random.randint(-2,2),y,6,2))
keep=[(52,122),(84,146),(108,132),(138,130),(40,84),(82,36),(118,34),(206,62),(270,112),(222,146),(60,66)]
for x,y,s,k in sorted(ms,key=lambda m:m[1]):
    if 0<y<H and 0<x<W and L[y,x] and all(math.hypot(x-a,y-b)>9 for a,b in keep): mtn(x,y,s,k==1,k==2)
wood=noise(18,9)
for x,y in sorted([(random.randint(4,W-5),random.randint(5,H-5)) for _ in range(4200)],key=lambda p:p[1]):
    if L[y,x] and L[min(H-1,y+2),x] and wood[y,x]>.12-(.12 if reg[y,x] in('river','isle') else 0) and reg[y,x] in('patch','river','snow','fort','isle','kites') and all(math.hypot(x-a,y-b)>8 for a,b in keep): tree(x,y,reg[y,x]=='snow')
for i in range(20): d.point([(148+i*2,136+i//2)],fill=c('#fff')) if 0 else None
def town(x,y,k='t'):
    if k=='c':
        d.rectangle([x-6,y-4,x+6,y+3],fill=c('#17101f')); d.rectangle([x-5,y-3,x+5,y+2],fill=c('#f4ead0'))
        for q in (-5,-1,3): d.rectangle([x+q-1,y-8,x+q+2,y-3],fill=c('#17101f')); d.rectangle([x+q,y-6,x+q+1,y-3],fill=c('#f4ead0')); d.point([(x+q,y-7),(x+q+1,y-7)],fill=c('#d8304a'))
    elif k=='r':
        for q in(-3,1): d.rectangle([x+q,y-2,x+q+2,y+1],fill=c('#17101f')); d.point([(x+q+1,y-1),(x+q+1,y)],fill=c('#8b7f8f'))
    else:
        for q,h in((-5,0),(0,-2),(4,1)):
            d.rectangle([x+q-1,y+h-4,x+q+4,y+h+2],fill=c('#17101f')); d.rectangle([x+q,y+h-1,x+q+3,y+h+1],fill=c('#fff1d6')); d.rectangle([x+q,y+h-3,x+q+3,y+h-2],fill=c('#d8604a'))
T=[('Little Wending',52,122,'t'),('Market Tolley',84,146,'t'),('Osier',108,132,'t'),('Calder',138,130,'c'),('Harrowmere',40,84,'r'),('The Stillhouse',82,36,'t'),('The Archive',118,34,'t'),('Skerry Loft',206,62,'t'),('Brack',270,112,'c'),('Fort Marguerite',222,146,'t')]
for _,x,y,k in T: town(x,y,k)
# a calm patch of open sea, and nothing to say why
for i in range(26):
    a=i/26*math.tau; x,y=int(178+math.cos(a)*18),int(118+math.sin(a)*13)
    if i%2: im.putpixel((x,y),c('#9fdcf0'))
im=im.resize((W*S,H*S),0); d=ImageDraw.Draw(im)
t=TTFont(sys.argv[1]); t.flavor=None; b=io.BytesIO(); t.save(b)
F=lambda s:ImageFont.truetype(io.BytesIO(b.getvalue()),s)
def lab(x,y,s,z,col='#ffffff'): 
    ft=F(z); w=d.textlength(s,font=ft); x=min(max(x-w/2,8),W*S-w-8)
    for dx,dy in((-2,0),(2,0),(0,-2),(0,2),(3,3),(2,3)): d.text((x+dx,y+dy),s,font=ft,fill=c('#17101f'))
    d.text((x,y),s,font=ft,fill=c(col))
for s,x,y,k in T: lab(x*S,(y+4)*S,s,30)
for s,x,y in [('THE PATCHWORK',62,158),('THE NORTH',98,12),('THE HEATH',34,98),('THE KITES',204,36),('THE RED COUNTRY',276,150),('THE LULL',178,114)]: lab(x*S,y*S,s,38,'#ffe173')
im.save('design/world-map.png')
