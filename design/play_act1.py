# Plays Act 1 of the whole game, with the real battles, from the first scene to the river. Time runs faster than it does for people.
# python3 design/play_act1.py [first] [road] [cut]   Everything, or just some of it. Needs `python3 -m http.server 8123`
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from play import *
from playwright.sync_api import sync_playwright
import re
src=open(__file__.rsplit('/',1)[0]+'/play_demo.py').read(); WALK=re.search(r'WALK="""(.*?)"""',src,re.S)[1]; FIND=re.search(r'FIND="""(.*?)"""%WALK',src,re.S)[1]%WALK; DOOR=re.search(r'DOOR="""(.*?)"""%WALK',src,re.S)[1]%WALK
FAST="""(()=>{const S=%d,o=performance.now.bind(performance),t0=o(),st=setTimeout,si=setInterval,ra=requestAnimationFrame;performance.now=()=>t0+(o()-t0)*S;window.setTimeout=(f,ms,...a)=>st(f,(ms||0)/S,...a);window.setInterval=(f,ms,...a)=>si(f,(ms||0)/S,...a);window.requestAnimationFrame=(f)=>ra(()=>f(performance.now()));
let k=0,last=null;window.fought=[];window.press={sd:0.03};si(()=>{const b=window.battle;if(!b)return;const a=b.state.act;if(a){const q=a.beats.find(v=>v.mark===undefined);if(q){q.my??=q.time+(Math.random()+Math.random()-1)*window.press.sd*2.4+0.02;if(performance.now()/1000>=q.my&&!q.tried){q.tried=true;b.press(q.my)}}return}
if(document.querySelector('.speech'))return;const s=document.querySelector('.sheet');if(s){if(s.dataset.done)return;s.dataset.done=1;window.fought.push(s.innerText.replace(/\\s+/g,' ').slice(0,150));st(()=>s.querySelector('.menu button').click(),60);return}
const l=[...document.querySelectorAll('.orders.real .menu button')].filter(x=>!x.classList.contains('off'));if(l.length&&l[0]!==last){last=l[0];const use=l.filter(x=>!/^(Guard|Food|Step In|Prickle|Bow)/.test(x.textContent));(use[(k+=7)%%use.length]??l[0]).click()}},4)})()"""
def main():
    want=sys.argv[1:] or ['first','road','cut']
    with sync_playwright() as p:
        g=G(p); c=g.c; c.add_init_script(FAST%4); c.goto('http://localhost:8123/?full#test'); c.wait_for_timeout(400); log=[]; bad=[]
        def rest(choice=0):
            still=0
            for _ in range(900):
                log.extend(g.talk(40,choice=choice,until="()=>!game.busy")); c.wait_for_timeout(60); still=still+1 if not g.J("game.busy") else 0
                if still>3: return
            raise SystemExit(f"STUCK in {g.J('game.place.id')}. Last: {log[-4:]} {g.J('document.body.innerText').split(chr(10))[:12]}")
        def talk(want,choice=0,must=True):
            at=g.J(FIND,want)
            if not at:
                if must: raise SystemExit(f"STUCK in {g.J('game.place.id')}: nowhere to stand to use {want}")
                return False
            c.keyboard.press('j'); c.wait_for_timeout(60); rest(choice); return True
        def near(x,y): g.J("([x,y])=>{const p=(%s)().sort((a,b)=>Math.hypot(a[0]-x*16,a[1]-y*16)-Math.hypot(b[0]-x*16,b[1]-y*16))[0];game.me.x=p[0];game.me.y=p[1]}"%WALK,[x,y]); c.wait_for_timeout(150); rest()
        def foes(): return g.J("game.foes.filter(f=>!f.when||f.when(game.flags)).map(f=>[f.id,f.x/16,f.y/16])")
        def report(when): print(when,'| level',g.J('game.flags.level'),'| coins',g.J('game.flags.coins'),'| food',g.J('JSON.stringify(game.flags.bag)'),'| health',g.J('JSON.stringify(game.flags.hp)'))
        def fight(id):
            for go in range(12):
                f=[q for q in foes() if q[0]==id]
                if not f: return True
                near(f[0][1],f[0][2]); c.wait_for_timeout(500); rest()
                if not [q for q in foes() if q[0]==id]: print('  beat',id,'|',g.J("window.fought.slice(-2).join(' // ')")[:150]); return True
            bad.append(f'could not reach {id}'); return False
        def where(w):
            if g.J('game.place.id')!=w: raise SystemExit(f"STUCK: should be in {w}, and it's {g.J('game.place.id')}. Last: {log[-3:]}")
            print('in',w)
        def begin(place,x,y,face,flags): g.J("async(o)=>{localStorage.clear();const [{play},{default:world}]=await Promise.all([import('/engine/game.js'),import('/world/index.js')]);document.body.classList.add('playing');if(globalThis.game)game.quit();globalThis.game=await play({canvas:document.getElementById('stage'),world,from:o,leave(){}})}",{'place':place,'x':x*16,'y':y*16,'face':face,'flags':flags}); c.wait_for_timeout(400); rest()
        if 'first' in want:
            begin('roadcamp',15.4,15,'front',{}); 
            for q in ['mortimer','ottoline','pim','corvin']:
                if g.J('game.place.id')=='roadcamp': talk(q)
            c.wait_for_timeout(400); rest(); where('village'); report('after breakfast')
            for k in ['permit','allset','ladder','clerk']: g.J("(k)=>{game.flags[k]=true}",k)
            g.J("()=>{game.flags.cow='done';game.flags.duck='share';}"); talk('goose'); report('after Mercy')
            if not g.J('!!game.flags.key'): bad.append('no key from Mercy')
        if 'road' in want:
            begin('hedgerow',3,20.4,'right',{'level':2,'shown':2,'bag':{'bun':3,'pasty':1},'coins':30,'hp':{}}); where('hedgerow')
            for id in ['s1','s2','h1','t1']: fight(id)
            for ch in ['hedge1','hedge2']: pass
            report('half way'); talk([50.4-14/16,25.2-12/16],must=False); rest()
            for id in ['s3','h2','t2','h3','s4']: fight(id)
            report('before Bess'); near(71.6,21.4); c.wait_for_timeout(400); rest(); report('after Bess')
            if not g.J('!!game.flags.bess'): bad.append('Bess')
        if 'cut' in want:
            begin('cut1',1.6,28.6,'right',{'level':5,'shown':5,'bag':{'bun':4,'pasty':3,'egg':1},'coins':90,'hedge':True,'bess':True,'crowned':True,'kingshow':True}); where('cut1')
            fight('b1'); talk('points' if False else [12.6-10/16,27.2-10/16],must=False)
            looks=lambda:g.J("game.place.looks.filter(l=>!l.when||l.when(game.flags)).map(l=>[l.at[0]/16,l.at[1]/16])")
            def use(x,y,choice=0):
                l=sorted(looks(),key=lambda q:abs(q[0]-x)+abs(q[1]-y))[0]; return talk(l,choice)
            if not g.J('!!game.flags.points'): use(12.6,27)
            use(7.4,24.4); print('  cart',g.J('!!game.flags.cartdone')); fight('b2'); fight('d1')
            # the crane: pick up on the right, turn it left, let go
            for ch in [1,1,2,0,2]:
                if g.J('!!game.flags.block'): break
                at=g.J(FIND,sorted(looks(),key=lambda q:abs(q[0]-31.6)+abs(q[1]-27))[0]); c.keyboard.press('j'); c.wait_for_timeout(80); 
                for _ in range(200):
                    r=g.J("(ch)=>{const q=document.querySelector('.choice');if(q){const b=[...q.querySelectorAll('button')];b[ch].click();return 1}document.querySelector('.speech .talk')?.click();return 0}",ch); c.wait_for_timeout(20)
                    if r: break
                c.wait_for_timeout(200); g.talk(60,choice=3); rest(3)
            print('  crane',g.J('!!game.flags.block')); fight('b3'); talk('corvin'); fight('d2')
            for x in (51.6,56.4,46.8): use(x,10.6)
            print('  kilns',g.J('!!game.flags.kilns')); use(56.4,16.2); report('at the kilns'); near(64.4,13); g.J("game.me.x=65.2*16"); c.wait_for_timeout(800); rest(); where('cutdark')
            for x in [v/2 for v in range(8,120)]:
                pts=g.J(WALK); y=[q for q in pts if abs(q[0]-x*16)<4]; 
                if not y or g.J('game.place.id')!='cutdark': continue
                m=sorted(y,key=lambda q:q[1])[len(y)//2]; g.J("([x,y])=>{game.me.x=x;game.me.y=y;game.me.face='right'}",m); c.wait_for_timeout(50); g.J('game.busy') and rest()
                if x==26: c.screenshot(path='/tmp/dark.png')
            print('  dark',g.J("[1,2,3].map(i=>!!game.flags['dark'+i]).join()"),foes()); 
            if foes(): fight('b5')
            near(61,9.4); g.J("game.me.x=61.4*16"); c.wait_for_timeout(800); rest(); where('cut2'); fight('c1'); fight('big'); use(42.4,13.6); print('  shell',g.J('!!game.flags.shellin')); fight('c2')
            use(27,9.8); fight('d3'); use(17,9.8); use(27,9.8) if not g.J('!!game.flags.sluice1') else None; 
            for n,x in ((1,27),(2,17),(3,8)):
                if not g.J("(k)=>!!game.flags[k]",f'sluice{n}'): use(x,9.8)
            print('  sluices',g.J("[1,2,3].map(i=>!!game.flags['sluice'+i]).join()")); fight('b4'); report('before the fire')
            fire=sorted([l for l in looks() if l[1]>30],key=lambda q:-q[0]); talk(fire[0],must=False); fight('d4'); report('before the Stag')
        if 'cut' in want or 'stag' in want:
            if 'cut' not in want: begin('cut2',20,45,'front',{'level':6,'shown':6,'bag':{'bun':4,'pasty':3,'egg':1},'coins':90,'hedge':True,'bess':True,'crowned':True,'kingshow':True,'cut':True})
            near(20,46.4); c.keyboard.down('s'); c.wait_for_timeout(700); c.keyboard.up('s'); rest(); where('cutfloor'); c.screenshot(path='/tmp/floor.png'); near(22,14.8); c.wait_for_timeout(600); rest(); report('after the Stag')
            if not g.J('!!game.flags.stag'): bad.append('Stag')
            near(43,21); g.J("game.me.x=43.2*16"); c.wait_for_timeout(900); rest(); where('rivermorning'); talk('corvin',1); c.wait_for_timeout(1500); rest(1); print('ends in',g.J('game.place.id'),'level',g.J('game.flags.level'))
        print('fights seen:',len(g.J('window.fought'))); print('errors',len(g.err),bad or 'and nothing missed'); sys.exit(bool(bad or g.err))
main()
