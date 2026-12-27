# Plays the whole demo the way a person does: only standing where you can walk to, and only with real key presses. Nothing is started by hand.
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from play import *
import time
REFRESH='refresh' in sys.argv # refreshes the page in the middle of every scene, too
WALK="""()=>{const pl=game.place,me=game.me,key=(x,y)=>x*10000+y,seen=new Set(),q=[[Math.round(me.x),Math.round(me.y)]];seen.add(key(...q[0]));while(q.length){const [x,y]=q.shift();for(const [a,b] of [[3,0],[-3,0],[0,3],[0,-3]]){const k=key(x+a,y+b);if(!seen.has(k)&&game.free(x+a,y+b,me)){seen.add(k);q.push([x+a,y+b])}}}return [...seen].map(k=>[Math.floor(k/10000),k%10000])}"""
FIND="""(want)=>{const pts=(%s)(),me=game.me,was=[me.x,me.y,me.face];let hit=null;const isIt=(t)=>t&&(typeof want==='string'?t.id===want:t.at&&Math.abs(t.at[0]/16-want[0])<.1&&Math.abs(t.at[1]/16-want[1])<.1);out:for(const [x,y] of pts)for(const f of ['back','front','left','right']){me.x=x;me.y=y;me.face=f;if(isIt(game.target())){hit=[x,y,f];break out}}if(!hit)[me.x,me.y,me.face]=was;return hit}"""%WALK
DOOR="""(to)=>{const pts=(%s)(),d=game.place.doors.find(d=>d.to===to&&(!d.when||d.when(game.flags)));if(!d)return null;const D={left:[-1,0],right:[1,0],back:[0,-1],front:[0,1]}[d.push??'back'];const p=pts.find(([x,y])=>x>d.at[0]&&x<d.at[0]+d.at[2]&&y>d.at[1]&&y<d.at[1]+d.at[3]);if(!p)return null;game.me.x=p[0]-D[0]*3;game.me.y=p[1]-D[1]*3;return {left:'a',right:'d',back:'w',front:'s'}[d.push??'back']}"""%WALK
# The three errands, the goose, and the show. A pair of numbers is something to look at, by where it is
STEPS=[('talk','plumb'),('talk',[24,16.8]),('talk','plumb'),('talk','dell'),('door','bakery'),('talk',[10/16,76/16]),('door','village'),('talk','cow'),('spot',30,43),('door','hall'),('talk',[114/16,5]),('talk',[54/16,74/16]),('talk',[114/16,5]),('door','village'),('talk','mortimer'),('talk','goose'),('talk','mortimer')]
ROOF=[20.8,12.6]
def main():
    with sync_playwright() as p:
        g=G(p); c=g.c; log=[]
        def rest(choice=0):
            for _ in range(60):
                log.extend(g.talk(400,choice=choice,until="()=>!game.busy||!document.body.classList.contains('playing')")); c.wait_for_timeout(120)
                if not g.J("document.body.classList.contains('playing')") or not g.J("game.busy"): return
        def again(what):
            # A little way into the scene, then a refresh. The saved game has to be one you can carry on from
            g.talk(6); c.goto(f"http://localhost:8123/?demo&r={time.time()}#test"); c.wait_for_timeout(700); b=c.get_by_role('button',name='Continue')
            if not b.count(): raise SystemExit(f'STUCK: no saved game after a refresh during {what}')
            b.click(); c.wait_for_timeout(1500); rest()
        def talk(want,choice=0):
            at=g.J(FIND,want)
            if not at: raise SystemExit(f"STUCK in {g.J('game.place.id')}: nowhere to stand to use {want}")
            c.keyboard.press('j'); c.wait_for_timeout(60)
            if REFRESH and g.J('game.busy'):
                again(want); at=g.J(FIND,want)
                if at: c.keyboard.press('j'); c.wait_for_timeout(60)
            rest(choice)
        def door(to):
            k=g.J(DOOR,to)
            if not k: raise SystemExit(f"STUCK in {g.J('game.place.id')}: can't get to the door to {to}")
            c.keyboard.down(k); c.wait_for_timeout(260); c.keyboard.up(k); c.wait_for_timeout(900); rest()
            if g.J('game.place.id')!=to: raise SystemExit(f'STUCK: the door to {to} did not open')
        def where(want):
            if g.J('game.place.id')!=want: raise SystemExit(f"STUCK: should be in {want}, and it's {g.J('game.place.id')}. Last: {log[-3:]}")
            print('in',want)
        c.goto('http://localhost:8123/?demo#test'); c.wait_for_timeout(900); c.get_by_role('button',name='Play the demo').click(); c.wait_for_timeout(2500); rest(); where('heathnight')
        pts=g.J("Math.round(game.place.w)"); 
        for _ in range(60):
            c.keyboard.down('d'); c.keyboard.down('k'); c.wait_for_timeout(500); c.keyboard.up('d'); c.keyboard.up('k'); rest()
            if g.J('game.place.id')!='heathnight': break
            if _%3==2:
                for k in 'ws': c.keyboard.down(k); c.wait_for_timeout(160); c.keyboard.up(k)
        where('roadcamp')
        for q in ['mortimer','ottoline','pim','corvin']:
            if g.J('game.place.id')=='roadcamp': talk(q)
        c.wait_for_timeout(1500); rest(); where('village')
        # What each errand should have changed. Villagers wander, so now and then the wrong person's in the way, and it takes a second go
        need={0:'plumb',1:'specs',2:'ladder',3:'askedDell',5:'bun',7:'cow',10:'clerk',11:'ledger'}
        for i,step in enumerate(STEPS):
            if step[0]=='talk':
                talk(*step[1:])
                for go in range(4):
                    if i not in need or g.J("(k)=>!!game.flags[k]",need[i]): break
                    print(f'  {step[1]}: had to ask again. It said {log[-2:]}'); c.wait_for_timeout(700); talk(*step[1:])
                else: raise SystemExit(f'STUCK: {step[1]} never gave {need[i]}. Last: {log[-4:]}')
            elif step[0]=='door': door(step[1])
            else:
                g.J("([x,y])=>{const p=(%s)().sort((a,b)=>Math.hypot(a[0]-x*16,a[1]-y*16)-Math.hypot(b[0]-x*16,b[1]-y*16))[0];game.me.x=p[0];game.me.y=p[1]}"%WALK,[step[1],step[2]]); c.wait_for_timeout(300); rest()
                # The cow takes a few seconds to get to the stage. Leaving before she has was the test's mistake, not the game's
                for _ in range(60):
                    if g.J("game.flags.cow==='done'"): break
                    c.wait_for_timeout(250); rest()
            if g.J('game.place.id')=='roofnight': break
        c.wait_for_timeout(1500); rest(); where('roofnight'); talk(ROOF)
        c.wait_for_timeout(800); over=not g.J("document.body.classList.contains('playing')"); print('finished:',over,'|',log[-2:]); print('errors',len(g.err)); sys.exit(not over or bool(g.err))

main()
