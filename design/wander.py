# Wanders through the whole story at random, over and over, doing everything in a different order each time, and says if it's ever stuck.
# It runs the real conversations with nobody drawing them. It doesn't check that you can walk to things: play_demo.py and play.py do that.
#   python3 design/wander.py [walks] [chapter name]        (needs python3 -m http.server 8123)
import sys,json; sys.path.insert(0,__file__.rsplit('/',1)[0])
from play import *
JS=r"""async([walks,only,LIMIT])=>{
const W=await import('/world/index.js'),world=W.default,starts=W.CHAPTERS.flatMap(c=>c.list).filter(c=>!only||c.name===only||only==="all");let seed=1;const rnd=()=>((seed=Math.imul(seed,1103515245)+12345>>>0)/4294967296);
const built={},get=async(id)=>built[id]??=Object.assign((await world.load(id))(),{id}),sleep=()=>new Promise(r=>setTimeout(r,0));
const anything=()=>new Proxy(function(){}, {get:(t,k)=>k==='then'?undefined:k===Symbol.toPrimitive?()=>0:anything(),apply:()=>anything(),set:()=>true});
const report=[],errors={};let steps=0;
for(const st of starts)for(let w=0;w<walks;w++){seed=w*7919+st.name.length*31+7;
  for(const k in built)delete built[k];let cur=await get(st.place),end=null,arrive=null,waits=0;const f=structuredClone(st.flags),trail=[],place=[];f.bag??={};f.hp??={};const extra=[];
  const me={x:st.x,y:st.y,face:'front',pics:{},id:'tam',name:'Tam'};
  const enter=async(id,x,y,face)=>{cur=await get(id);Object.assign(me,{x,y,face:face??'front',lie:false,hidden:false});extra.length=0;place.push(id);try{cur.set?.(a)}catch(e){errors['set '+id+': '+e.message]=1}arrive=cur.arrive??null};
  const pick=(o)=>Math.floor(rnd()*o.length),actor=(id,who,x,y,o={})=>{const p={id,name:id,x:x*16,y:y*16,face:'front',step:0,pics:{},...o};extra.push(p);return p};
  const stage=()=>({crowd:[],actors:[],tam:{x:0},on:(id,x)=>({id,x,face:'front'}),off(){},say:async()=>{},ask:async(n,l,o)=>pick(o),cue:async()=>rnd()*4,go:async()=>{},curtain:async()=>{},mood(){},light(){},flash(){},petals(){},wait:async()=>{}});
  const base={f,me,sound:anything(),ui:{say:async()=>0,menu:async(l,o)=>pick(o),card:async()=>{},title(){},goal(){}},free:()=>true,busy:false,foes:[],looks:()=>({}),get place(){return cur},get time(){return waits},
    set:(k,v=true)=>{f[k]=v},find:(id)=>[...(cur.people??[]),...extra].find(p=>p.id===id)??actor(id,null,me.x/16,me.y/16),actor,gone(...p){},face(){},ask:async(n,l,o)=>pick(o),
    wait:async()=>{if(++waits>20000)throw Error('never stops waiting');if(waits%200===0)await sleep()},walkTo:async(p,x,y)=>{p.x=x;p.y=y},walk:async(p,...s)=>{s=s.filter(Array.isArray);if(s.length){p.x=s.at(-1)[0]*16;p.y=s.at(-1)[1]*16}},
    go:async(id,x,y,face)=>enter(id,x*16,y*16,face),coins:(n)=>{f.coins=Math.max(0,(f.coins??0)+n)},bag:(id,n=1)=>{f.bag[id]=(f.bag[id]??0)+n},level:(n)=>{f.level=Math.max(f.level??1,n)},rest(){f.hp={}},camp:async()=>{f.hp={}},
    fight:async(ids,o={})=>{f.kneels=(f.kneels??0);if(o.lose&&rnd()<.5)return{won:false,kneel:0,hp:{}};return{won:true,kneel:0,hp:{}}},stage:async(o,fn)=>fn(stage()),
    shop:async(n,l,goods)=>{const g=goods.filter(q=>!q.have?.(f));if(!g.length||rnd()<.5)return;const q=g[pick(g)];if((f.coins??0)>=q.cost){f.coins-=q.cost;await q.take(a)}},
    fly:async(o)=>{const LAND=['skerry','brack','fort','archive','stillhouse','harrowmere','osier','tolley','wending','vell','hermit','quiet','pettigrews','field','calder'];const ids=[...new Set([...(o.extra??[]).filter(e=>!e.when||e.when()).map(e=>e.id),...(o.ids??LAND)])].filter(i=>!o.shut?.(i));return{place:ids[pick(ids)],at:[100,100]}},
    card:async(...l)=>{if(l.flat().some(q=>String(q).includes('hasn’t been made yet')))end='the last door'}};
  const a=new Proxy(base,{get:(t,k)=>k in t?t[k]:k==='then'?undefined:async()=>undefined,set:(t,k,v)=>{try{t[k]=v}catch{}return true}});
  const seenPlaces=new Set(),need=st.place;let last='';await enter(st.place,st.x,st.y,st.face);let n=0;
  const run=async(name,fn)=>{waits=0;try{await fn()}catch(e){errors[cur.id+' '+name+': '+e.message]=(errors[cur.id+' '+name+': '+e.message]??0)+1}};
  for(;n<LIMIT&&!end;n++){steps++;if(n%60===0)await sleep();
    if(arrive){const fn=arrive;arrive=null;await run('arrive',()=>fn(a));continue}
    const can=[];for(const p of cur.people??[])if(p.talk&&!p.hidden&&(!p.when||p.when(f)))can.push([p.id,()=>p.talk(a,p)]);
    (cur.looks??[]).forEach((l,i)=>{if(l.talk&&(!l.when||l.when(f)))can.push(['look'+i,()=>l.talk(a,l)])});
    (cur.doors??[]).forEach((d,i)=>{if(!d.when||d.when(f))can.push([d.to?'to '+d.to:'door'+i,d.to?()=>enter(d.to,d.x,d.y,d.face):()=>d.talk(a,d)])});
    for(const q of cur.foes??[]){const k='won:'+cur.id+':'+q.id;if(!f[k]&&(!q.when||q.when(f)))can.push(['foe '+q.id,async()=>{if(q.touch)return q.touch(a,{...q});f[k]=true;await q.after?.(a)}])}
    if(!can.length){break}const c=can[pick(can)];last=cur.id+':'+c[0];trail.push(last);await run(c[0],c[1])}
  if(!end){const todo=(cur.todo?.(f)??[]).filter(q=>!q.done).map(q=>q.text);report.push({from:st.name,walk:w,at:cur.id,steps:n,todo:todo.slice(0,4),places:[...new Set(place)].slice(-6),last:trail.slice(-3),flags:Object.keys(f).filter(k=>!(k in st.flags)).slice(0,60),done:[...new Set(trail)].slice(-25)})}}
return{steps,starts:starts.length,stuck:report.length,first:report.slice(0,14),errors:Object.entries(errors).slice(0,25)}}"""
if __name__=='__main__':
    with sync_playwright() as p:
        g=G(p); g.c.set_default_timeout(0); r=g.J(JS,[int(sys.argv[1]) if len(sys.argv)>1 else 3, sys.argv[2] if len(sys.argv)>2 else None, int(sys.argv[3]) if len(sys.argv)>3 else 30000])
        print(r['steps'],'things done from',r['starts'],'starts. Stuck:',r['stuck'])
        for q in r['first']: print(json.dumps(q,ensure_ascii=False))
        for e in r['errors']: print('ERR',e)
        sys.exit(bool(r['stuck'] or r['errors'] or g.err))
