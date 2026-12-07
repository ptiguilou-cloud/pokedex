import json,collections
D=json.load(open('/home/claude/univ/nutons_donnees_gen1-5.json'))
U=D['univers'];CR=D['creatures']
fest=dict((n,s) for n,s in json.load(open('fest.json')))
DOM=list(U['domaines'].keys())
bst=lambda c:sum(c['stats'].values())
def rar(c):
    if c['legendaire']:return 4
    b=bst(c);return 0 if b<360 else 1 if b<470 else 2 if b<525 else 3
BUD=[(13,16),(16,19),(19,22),(22,25),(25,28)]
band=collections.defaultdict(list)
for c in CR:band[rar(c)].append(bst(c))
out=[]
for c in CR:
    r=rar(c);lo,hi=min(band[r]),max(band[r]);b0,b1=BUD[r]
    t=(bst(c)-lo)/max(1,hi-lo);budget=round(b0+t*(b1-b0))
    s=c['stats'];sv=[s['atk'],s['atkspe'],s['def'],s['defspe']]
    p=[2.2,2,1.8,1.5,1.2][r];mn=[2,2,3,4,5][r]
    w=[x**p for x in sv];raw=[budget*x/sum(w) for x in w]
    v=[max(mn,min(10,int(x))) for x in raw]
    order=sorted(range(4),key=lambda i:-(raw[i]-int(raw[i])))
    k=0
    while sum(v)<budget and k<40:
        i=order[k%4];
        if v[i]<10:v[i]+=1
        k+=1
    while sum(v)>budget:
        i=max(range(4),key=lambda i:v[i]);v[i]-=1
        if v[i]<mn: v[i]=mn;break
    cr=c.get('cri',{})
    o=dict(n=c['numero'],nm=c['nom'],r=r,t=[DOM.index(x) for x in c['types']],v=v,es=c.get('espece',''),h=c.get('habitat',''),i=c.get('inspiration',''),m=c.get('mythologie',''),d=c.get('description',''),
      st=[s['pv'],s['atk'],s['def'],s['atkspe'],s['defspe'],s['vit']],
      c=[cr.get('f',500),cr.get('forme','sine'),cr.get('duree',.6),cr.get('glisse',0),cr.get('vibrato',0),cr.get('notes',1),1 if cr.get('bruit') else 0])
    if c.get('sortie'):o['so']=c['sortie']
    if c['numero'] in fest:o['fs']=fest[c['numero']]
    if c.get('evolue_de'):o['ed']=c['evolue_de']
    if c.get('evolue_en'):o['en']=c['evolue_en']
    out.append(o)
festorder=[n for n,s in json.load(open('fest.json'))]
dom=[dict(k=k,nm=U['domaines'][k]['nom'],col=U['domaines'][k]['couleur']) for k in DOM]
table=[[U['table'].get(a,{}).get(b,1) for b in DOM] for a in DOM]
json.dump(dict(dom=dom,table=table,cards=out,fest=festorder),open('data.json','w'),ensure_ascii=False,separators=(',',':'))
print(collections.Counter(o['r'] for o in out))
import os;print(os.path.getsize('data.json'))
for n in (1,3,99,445,499,255,308,440,75):
    o=out[n-1];print(n,o['nm'],o['r'],o['v'],sum(o['v']),[dom[i]['nm'] for i in o['t']],o.get('so'),o.get('fs'))
