# helpers to play the game in a browser
import sys,json
from playwright.sync_api import sync_playwright
class G:
    def __init__(s,p,w=1440,h=810):
        s.b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); s.c=s.b.new_page(viewport={'width':w,'height':h}); s.err=[]
        def bad(x):
            s.err.append(x)
            if len(s.err)<4: print('ERR',x[:400])
        s.c.on('console',lambda m:bad(m.text) if m.type=='error' and '404' not in m.text and 'ERR_' not in m.text else None); s.c.on('pageerror',lambda e:bad(e.stack[:500]))
        s.c.goto('http://localhost:8123/#test'); s.c.wait_for_timeout(300); s.J=s.c.evaluate
    def start(s,place,x,y,face='front',flags=None):
        s.J("""async (o)=>{localStorage.clear();const [{play},{default:world}]=await Promise.all([import('/engine/game.js'),import('/world/index.js')]);document.body.classList.add('playing');if(globalThis.game)game.quit();globalThis.game=await play({canvas:document.getElementById('stage'),world,from:o,leave(){}});const st=game.api.sound}""",{'place':place,'x':x*16,'y':y*16,'face':face,'flags':flags or {}})
        s.c.wait_for_timeout(500)
    def do(s,id): s.J("(id)=>{void game.run(game.people().find(p=>p.id===id).talk)}",id)
    def until(s,js,n=400,choice=0): return s.talk(n,choice,until='()=>'+js)
    def talk(s,n=400,choice=0,show=False,until=None,fast=True):
        out=[];idle=0
        for _ in range(n*4):
            s.c.wait_for_timeout(15)
            r=s.J("""(ch)=>{if(!game)return ['x'];const c=document.querySelector('.choice');if(c){const b=[...c.querySelectorAll('button:not(.off)')];b[Math.min(ch,b.length-1)].click();return ['c']}const o=document.querySelector('.orders:not(.real) button');if(o){const b=[...document.querySelectorAll('.orders button')];b[0].click();return ['f']}const k=document.querySelector('.card:not(.gone)');if(k){const t=k.textContent;k.click();return ['k',t]}const m=document.querySelector('.book');if(m){const b=[...m.querySelectorAll('button')];b.at(-1).click();return ['m',m.textContent]}const sp=document.querySelector('.speech');if(sp){const t=(sp.querySelector('b').hidden?'':sp.querySelector('b').textContent+': ')+sp.querySelector('p').textContent;sp.querySelector('.talk').click();return ['s',t]}return [game.busy?'b':'i']}""",choice)
            if r[0] in 'skm' and (not out or out[-1]!=r[1]): out.append(r[1]); show and print('   ',r[1])
            if r[0]=='i': idle+=1
            else: idle=0
            if idle>6 or (until and s.J(until)): break
        return out
    def to(s,x,y,face='back'): s.J("([x,y,f])=>{game.me.x=x*16;game.me.y=y*16;game.me.face=f}",[x,y,face]); s.c.wait_for_timeout(120)
    def who(s,id,ch=0,show=False):
        s.J("(id)=>{const p=game.people().find(q=>q.id===id);if(!p)throw new Error('nobody called '+id);game.me.x=p.x;game.me.y=p.y+13;game.me.face='back';game.act()}",id); return s.talk(60,ch,show)
    def look(s,i,ch=0,show=False):
        s.J("(i)=>{const l=game.place.looks[i].at;game.me.x=l[0]+l[2]/2;game.me.y=l[1]+l[3]+8;game.me.face='back';game.act()}",i); return s.talk(60,ch,show)
    def shot(s,f): s.c.screenshot(path=f)
    def reach(s):
        return s.J("""()=>{const pl=game.place,seen=new Set(),q=[[Math.round(game.me.x/4)*4,Math.round(game.me.y/4)*4]],key=(x,y)=>x*10000+y,ghost={x:-999,y:-999};const ps=[...pl.people,game.me,...game.people()];const save=ps.map(p=>p.ghost);ps.forEach(p=>p.ghost=true);seen.add(key(...q[0]));while(q.length){const [x,y]=q.pop();for(const [a,b] of [[4,0],[-4,0],[0,4],[0,-4]]){const k=key(x+a,y+b);if(!seen.has(k)&&game.free(x+a,y+b,ghost)){seen.add(k);q.push([x+a,y+b])}}}ps.forEach((p,i)=>p.ghost=save[i]);const pts=[...seen].map(k=>[Math.floor(k/10000),k%10000]);const near=(x,y,r)=>pts.some(([a,b])=>Math.abs(a-x)<r&&Math.abs(b-y)<r);return {n:seen.size,people:game.people().filter(p=>p.talk&&!near(p.x,p.y,p.wide?26:16)).map(p=>p.id),doors:pl.doors.filter(d=>!d.when||d.when(game.flags)).filter(d=>!pts.some(([a,b])=>a>d.at[0]&&a<d.at[0]+d.at[2]&&b>d.at[1]&&b<d.at[1]+d.at[3])).map(d=>(d.to||'edge')+' '+d.at.map(v=>(v/16).toFixed(1)).join()),looks:pl.looks.filter(l=>!near(l.at[0]+l.at[2]/2,l.at[1]+l.at[3]/2,Math.max(l.at[2],l.at[3])/2+14)).map(l=>l.at.map(v=>(v/16).toFixed(1)).join()),foes:game.foes.filter(p=>!near(p.x,p.y,16)).map(p=>p.id)}}""")
    def full(s,f):
        import base64
        d=s.J("""()=>{const pl=game.place;const c=document.createElement('canvas');c.width=pl.w;c.height=pl.h;const g=c.getContext('2d');g.drawImage(pl.ground,0,0);const all=[...pl.things.filter(t=>!t.when||t.when(game.flags)).map(t=>[t.y,()=>g.drawImage(t.img,t.x,t.y-t.img.height+(t.foot??0))]),...game.people().filter(p=>p.pics&&!p.hidden).map(p=>[p.y,()=>g.drawImage(p.pics.front[0],p.x-13,p.y-27)]),...game.foes.map(p=>[p.y,()=>{g.fillStyle='#f00';g.fillRect(p.x-6,p.y-14,12,14)}])];all.sort((a,b)=>a[0]-b[0]);all.forEach(a=>a[1]());g.strokeStyle='#ff0';for(const d of pl.doors)g.strokeRect(...d.at);g.strokeStyle='#0ff';for(const d of pl.looks)g.strokeRect(...d.at);return c.toDataURL('image/png').split(',')[1]}""")
        open(f,'wb').write(base64.b64decode(d))
