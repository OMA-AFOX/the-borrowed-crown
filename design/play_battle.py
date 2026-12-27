# Plays the test page with a real keyboard, and with real taps on a phone, through both fights. It needs `python3 -m http.server 8123` running.
import sys
from playwright.sync_api import sync_playwright
bad=[]
STATE="""()=>{const sp=document.querySelector('.speech');if(sp)return ['say'];const sh=document.querySelector('.sheet');if(sh)return ['sheet',sh.querySelector('h2').textContent,sh.innerText];const a=window.battle?.state.act;if(a){const q=a.beats.find(b=>b.mark===undefined);return ['act',q?q.time-performance.now()/1000:9]}const o=document.querySelector('.orders .menu');if(o)return ['menu',[...o.querySelectorAll('button')].map(b=>b.textContent+(b.classList.contains('off')?'!':''))];return ['-']}"""
def play(p,w,h,phone,which,skill,shots=None,timing=None):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=b.new_context(viewport={'width':w,'height':h},has_touch=phone,is_mobile=phone,device_scale_factor=3 if phone else 1).new_page()
    c.on('pageerror',lambda e:bad.append(e.stack[:300])); c.goto('http://localhost:8123/fight.html#test'); c.wait_for_selector('.sheet button'); c.wait_for_timeout(300)
    if timing: c.evaluate("(t)=>localStorage.setItem('borrowed-crown-battle',JSON.stringify({timing:t}))",timing); c.reload(); c.wait_for_selector('.sheet button'); c.wait_for_timeout(300)
    tap=lambda s:c.locator(s).first.tap(); n=0; snap=0; said=[]
    if phone: c.get_by_role('button',name=['An ordinary fight','A small boss','Learn to fight'][which]).tap()
    else:
        for _ in range([1,2,0][which]): c.keyboard.press('s')
        c.keyboard.press('j')
    c.wait_for_timeout(700)
    for i in range(40000):
        r=c.evaluate(STATE)
        if r[0]=='say':
            t=c.evaluate("document.querySelector('.speech p')?.textContent")
            if which==2 and t and t not in said: said.append(t); print('   ',t)
            tap('.speech .talk') if phone else c.keyboard.press('j'); c.wait_for_timeout(30)
        elif r[0]=='sheet': print(f"{w}x{h}",'taps' if phone else 'keys',['ordinary','boss','lesson'][which],timing or '',' | '.join(r[2].split('\n')[:8]).replace('\t',' ')); break
        elif r[0]=='act':
            if skill and r[1]<0.03: c.touchscreen.tap(w/2,h/3) if phone else c.keyboard.press(['j','Space','Enter'][n%3]); n+=1
            elif shots and snap<4 and i%60==0: c.screenshot(path=f'{shots}{snap}.png'); snap+=1
            else: c.wait_for_timeout(5)
        elif r[0]=='menu':
            opts=[k for k,t in enumerate(r[1]) if not t.endswith('!') and t not in ('Food','Guard')]; k=opts[(n*7+i)%len(opts)] if skill else 0
            if phone: c.locator('.orders .menu button').nth(k).tap()
            else:
                for _ in range(k): c.keyboard.press('d' if len(r[1])>4 else 's')
                c.keyboard.press('j')
            c.wait_for_timeout(40)
        else: c.wait_for_timeout(10)
    else: bad.append(f'{w}x{h} never finished'); c.screenshot(path='/tmp/stuck.png')
    b.close()
with sync_playwright() as p:
    play(p,1440,810,False,2,True); play(p,390,780,True,2,True); play(p,1280,720,False,2,False,None,'Off')
    if 'lesson' in sys.argv: print('\n'.join(bad) or 'All good'); sys.exit(bool(bad))
    play(p,1440,810,False,0,True); play(p,390,780,True,1,True,'/tmp/f/ph'); play(p,844,390,True,0,True,'/tmp/f/la'); play(p,1440,810,False,1,False); play(p,1280,720,False,0,False,None,'Off')
print('\n'.join(bad) or 'All good'); sys.exit(bool(bad))
