# Finds notes that rub: a semitone (or its cousins) held for a beat or more between the tune and anybody else
from scores import PIECES,N
from make import parse
for n,f in PIECES.items():
    p=f(); seen=set()
    ps=[(q['play'],[(t,t+d*1.0,x+12*q.get('octave',0)) for t,d,xs,_ in parse(q['notes'])[0] for x in xs]) for q in p['parts'] if q['play']!='drums' and q['play'] not in('timpani','runs')]
    for i,(a,A) in enumerate(ps):
        for b,B in ps[i+1:]:
            for t0,t1,x in A:
                for u0,u1,y in B:
                    o=min(t1,u1)-max(t0,u0)
                    if o>=0.99 and (x-y)%12 in(1,11): seen.add((round(max(t0,u0),1),a,N[x%12]+str(x//12-1),b,N[y%12]+str(y//12-1),round(o,1)))
    by={}
    for t,a,x,b,y,o in sorted(seen): by.setdefault((int(t//4)+1,round(t%4+1,1)),[]).append(f'{a} {x} / {b} {y} ({o})')
    print(n); [print('  bar',k[0],'beat',k[1],' · '.join(v)) for k,v in by.items()]
