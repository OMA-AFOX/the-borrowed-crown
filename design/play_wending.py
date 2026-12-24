"""Plays Little Wending in a real browser: checks that everything can be reached and finishes the errands.
Needs Playwright and Chrome. Serve the repo on port 8123 first (python3 -m http.server 8123), then: python3 design/play_wending.py"""
from playwright.sync_api import sync_playwright
import sys
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=b.new_page(viewport={'width':1440,'height':810}); c.on('pageerror',lambda e:(errs.append(1),print('ERR',e.stack[:400]))); c.goto('http://localhost:8123/#test'); c.wait_for_timeout(300); c.click('text=Little Wending'); c.wait_for_function('globalThis.game',timeout=30000)
    J=c.evaluate
    def talk(n=60,choice=0):
        # press through whatever is being said
        out=[]
        for _ in range(n*3):
            c.wait_for_timeout(25)
            if not J("game.busy"): break
            q=J("(()=>{const b=document.querySelector('.choice button');if(b){return 'choice'}const s=document.querySelector('.speech .sr');return s?s.textContent:''})()")
            if q=='choice': J(f"document.querySelectorAll('.choice button')[{choice}].click()"); continue
            if q and (not out or out[-1]!=q): out.append(q)
            if q: J("document.querySelector('.speech .talk').click()")
        return out
    print('INTRO',talk(120)[-1])
    # can everybody and every door be reached on foot?
    J("""globalThis.reachable=()=>{const pl=game.place,seen=new Set(),q=[[Math.round(game.me.x/4)*4,Math.round(game.me.y/4)*4]],key=(x,y)=>x+','+y,ghost={x:-999,y:-999};const ps=pl.people;const save=ps.map(p=>p.ghost);ps.forEach(p=>p.ghost=true);const mg=game.me.ghost;game.me.ghost=true;seen.add(key(...q[0]));while(q.length){const [x,y]=q.pop();for(const [a,b] of [[4,0],[-4,0],[0,4],[0,-4]]){const k=key(x+a,y+b);if(!seen.has(k)&&game.free(x+a,y+b,ghost)){seen.add(k);q.push([x+a,y+b])}}}ps.forEach((p,i)=>p.ghost=save[i]);game.me.ghost=mg;const near=(x,y,r)=>{for(const k of seen){const [a,b]=k.split(',').map(Number);if(Math.abs(a-x)<r&&Math.abs(b-y)<r)return true}return false};return {n:seen.size,people:game.people().filter(p=>!near(p.x,p.y,p.wide?24:14)).map(p=>p.id),doors:pl.doors.filter(d=>{for(const k of seen){const [a,b]=k.split(',').map(Number);if(a>d.at[0]&&a<d.at[0]+d.at[2]&&b>d.at[1]&&b<d.at[1]+d.at[3])return false}return true}).map(d=>d.to||'edge'),looks:pl.looks.filter(l=>!near(l.at[0]+l.at[2]/2,l.at[1]+l.at[3]/2,Math.max(l.at[2],l.at[3])/2+14)).map(l=>l.at.join())}}""")
    print('village',J("reachable()"))
    for r in ['inn','bakery','hall','plumb','applegarth']:
        J(f"game.enter('{r}',...(()=>{{const d=0;return [{dict(inn=104,bakery=80,hall=104,plumb=72,applegarth=72)[r]},{dict(inn=146,bakery=118,hall=146,plumb=118,applegarth=118)[r]},'back']}})())"); c.wait_for_timeout(2500); print(r,J("reachable()"),'start ok',J("game.free(game.me.x,game.me.y,game.me)")); c.screenshot(path=f'/tmp/f/r_{r}.png')
    # play the errands
    def go(place,who,ch=0):
        J(f"(()=>{{if(game.place.id!=='{place}')game.enter('{place}',104,146,'back');const p=game.people().find(q=>q.id==='{who}');game.me.x=p.x;game.me.y=p.y+13;game.me.face='back'}})()"); J("game.act()"); return talk(60,ch)
    def look(place,i):
        J(f"(()=>{{if(game.place.id!=='{place}')game.enter('{place}',104,146,'back');const l=game.place.looks[{i}].at;game.me.x=l[0]+l[2]/2;game.me.y=l[1]+l[3]+8;game.me.face='back'}})()"); J("game.act()"); return talk()
    st=lambda:J("JSON.stringify(game.flags)")
    go('village','plumb'); s=J("game.place.looks.findIndex(l=>l.at[2]===26)"); print(look('village',s)); print(go('village','plumb')[-1]); go('village','mortimer')
    go('village','dell'); print(go('bakery','nettie')[-1]); print(go('village','cow')); 
    go('hall','clerk'); print(look('hall',1)); print(go('hall','clerk',1)); print(go('village','applegarth')); print(go('village','plumb')); print(go('village','dot',0)[-1])
    # lead the cow home with real key presses
    J("(()=>{game.enter('village',47*16,39.6*16,'left')})()"); J("(()=>{const k=game.people().find(p=>p.id==='cow');k.x=game.me.x+30;k.y=game.me.y})()"); c.keyboard.down('ArrowLeft'); c.wait_for_timeout(2300); c.screenshot(path='/tmp/f/cow.png'); c.wait_for_timeout(300); c.keyboard.up('ArrowLeft'); c.keyboard.down('ArrowDown'); c.wait_for_timeout(1500); c.keyboard.up('ArrowDown'); print('at',J("[game.me.x/16,game.me.y/16]")); c.keyboard.down('ArrowLeft'); c.wait_for_timeout(1500); c.keyboard.up('ArrowLeft'); print(talk(200)); print(st()); print(go('village','mortimer')); print(go('village','goose'))
    # real door
    J("game.enter('village',270,250,'back')"); c.keyboard.down('ArrowUp'); c.wait_for_timeout(900); c.keyboard.up('ArrowUp'); c.wait_for_timeout(500); print('through the inn door:',J("game.place.id")); c.keyboard.down('ArrowDown'); c.wait_for_timeout(700); c.keyboard.up('ArrowDown'); c.wait_for_timeout(500); print('and out:',J("game.place.id"))
    J("game.enter('village',27*16,30*16,'back')"); c.wait_for_timeout(2500); c.screenshot(path='/tmp/f/pond.png')
    c.keyboard.press('Escape'); c.wait_for_timeout(300); c.screenshot(path='/tmp/f/menu.png')
print('errors',len(errs))
