# Little Wending's errands can be done in any order. This tries every situation you can get into, and checks that none of them is a dead end.
# It runs the real conversations with nobody drawing them, so it takes seconds. (Needs python3 -m http.server 8123)
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from play import *
JS="""async()=>{const {default:act}=await import('/world/act1/wending.js');const P=act.places,V=P.village(),I=Object.fromEntries(['hall','bakery','inn','plumb','applegarth'].map(k=>[k,P[k]()]));
const quiet=new Proxy({},{get:()=>()=>{}});const KEYS=['list','plumb','specs','ladder','askedDell','bun','cow','clerk','ledger','duck','permit','allset','key'];
const things=[];for(const [n,pl] of [['village',V],...Object.entries(I)]){for(const q of pl.people)if(q.talk)things.push([n+':'+q.id,q]);(pl.looks??[]).forEach((q,i)=>things.push([n+':look'+i,q]));(pl.doors??[]).forEach((q,i)=>q.talk&&things.push([n+':door'+i,q]))}
const act1=async(f0,q,choice)=>{const f=structuredClone(f0);let gone=false;const said=[];const me={x:0,y:0};const a={f,me,sound:quiet,ui:quiet,set:(k,v=true)=>{f[k]=v},find:()=>({x:0,y:0}),say:async(...l)=>{said.push(l)},ask:async(n,l,o)=>Math.min(choice,o.length-1),fight:async()=>({won:true}),stage:async()=>{},go:async(to)=>{gone=to},level(){},rest(){},wait:async()=>{},walk:async()=>{},walkTo:async()=>{},face(){},shake(){},coins(){},bag(){}};await q.talk(a,{x:0,y:0});return{f,gone}};
const key=f=>JSON.stringify(KEYS.map(k=>f[k]??0)),start={begun:1,list:true};const seen=new Map([[key(start),{f:start,from:[],how:'start',end:false}]]),q=[key(start)];
while(q.length){const k=q.shift(),n=seen.get(k);for(const [name,t] of things){if(t.when&&!t.when(n.f))continue;for(let c=0;c<3;c++){const r=await act1(n.f,t,c);if(r.gone==='roofnight'){n.end=true;continue}const k2=key(r.f);if(k2===k)continue;if(!seen.has(k2)){seen.set(k2,{f:r.f,from:[],how:n.how+' > '+name+(c?'('+c+')':''),end:false});q.push(k2)}seen.get(k2).from.push(k)}}}
const ok=new Set([...seen].filter(([,n])=>n.end).map(([k])=>k)),w=[...ok];while(w.length)for(const p of seen.get(w.pop()).from)if(!ok.has(p)){ok.add(p);w.push(p)}
const bad=[...seen].filter(([k])=>!ok.has(k)).map(([,n])=>n.how);return{situations:seen.size,ends:[...seen.values()].filter(n=>n.end).length,dead:bad.length,first:bad.sort((a,b)=>a.length-b.length).slice(0,3)}}"""
with sync_playwright() as p:
    g=G(p); r=g.J(JS); print(r); sys.exit(bool(r['dead'] or not r['ends'] or g.err))
