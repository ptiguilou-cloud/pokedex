/* Plat Pays : règles, sans affichage. Hexagones « pointe en haut », coordonnées axiales q,r. */
if(typeof require!='undefined')Object.assign(globalThis,require('./nutons.js'));
const TERR={champ:{n:'Champ',l:'le champ',c:'#e8c24a'},bois:{n:'Bois',l:'le bois',c:'#4c9a4a'},eau:{n:'Eau',l:'l’eau',c:'#3f9fd0'},bourg:{n:'Bourg',l:'le bourg',c:'#c9523c'},terril:{n:'Terril',l:'le terril',c:'#6b6470'}};
const TT=Object.keys(TERR),VOIS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]; // est, sud-est, sud-ouest, ouest, nord-ouest, nord-est
const SEUILS=[3,6,10,15,22,30,40,52,66,82,100],CADEAU=[1,1,1,1,2,2,2,3,3,3,4];
const PILE=50,cle=(q,r)=>q+','+r;
const grainP=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h|0};
function hasardP(J){J.rng=(J.rng+0x6D2B79F5)|0;let t=J.rng;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const POIDS={champ:27,bois:23,eau:19,bourg:19,terril:12};
function terrain(J,sauf=[]){const l=TT.filter(t=>!sauf.includes(t));let x=hasardP(J)*l.reduce((s,t)=>s+POIDS[t],0);for(const t of l)if((x-=POIDS[t])<0)return t;return l[0]}
/* une tuile : 6 côtés (e), un grain pour le dessin (g) */
function tuile(J){const x=hasardP(J),a=terrain(J),b=terrain(J,[a]),c=terrain(J,[a,b]),d=Math.floor(hasardP(J)*6);let l;
  if(x<.2)l=Array(6).fill(a);else if(x<.76){const k=1+Math.floor(hasardP(J)*4.999);l=[...Array(6)].map((_,i)=>i<Math.max(2,k)&&i<5?a:b)}else{const k=1+Math.floor(hasardP(J)*3),m=1+Math.floor(hasardP(J)*2);l=[...Array(6)].map((_,i)=>i<k?a:i<k+m?b:c)}
  return{e:l.map((_,i)=>l[(i+d)%6]),g:Math.floor(hasardP(J)*1e6)}}
const tourne=(e,k)=>e.map((_,i)=>e[((i-k)%6+6)%6]);
function nouveauPays(graine,mode='partie'){const J={graine:String(graine),mode,rng:grainP(graine),c:{},main:[],pile:PILE,score:0,pose:0,parfaits:0,habitants:[],fini:false,dernier:null};
  J.c[cle(0,0)]={q:0,r:0,e:['champ','champ','bourg','bourg','champ','champ'],g:77,p:{},m:{}};while(J.main.length<3)J.main.push(tuile(J));return J}
const voisins=(J,q,r)=>VOIS.map(([a,b])=>J.c[cle(q+a,r+b)]);
function libres(J){const s={};for(const k in J.c){const t=J.c[k];VOIS.forEach(([a,b])=>{const n=cle(t.q+a,t.r+b);if(!J.c[n])s[n]=[t.q+a,t.r+b]})}return Object.values(s)}
/* accord des côtés avec les voisins : 1 oui, -1 non, 0 pas de voisin */
const accords=(J,q,r,e)=>voisins(J,q,r).map((v,i)=>!v?0:v.e[(i+3)%6]==e[i]?1:-1);
/* toutes les cases reliées d'un même terrain, à partir d'une case */
function region(J,q,r,t,plus){const vu={},l=[],f=[[q,r]],get=(a,b)=>plus&&a==plus.q&&b==plus.r?plus:J.c[cle(a,b)];vu[cle(q,r)]=1;while(f.length){const[a,b]=f.pop(),x=get(a,b);if(!x)continue;l.push(x);VOIS.forEach(([m,n],i)=>{if(x.e[i]!=t)return;const k=cle(a+m,b+n);if(vu[k])return;const v=get(a+m,b+n);if(v&&v.e[(i+3)%6]==t){vu[k]=1;f.push([a+m,b+n])}})}return l}
function apercu(J,q,r,e){const plus={q,r,e,p:{}},a=accords(J,q,r,e);return{a,ok:a.filter(x=>x>0).length,non:a.filter(x=>x<0).length,reg:[...new Set(e)].map(t=>{const l=region(J,q,r,t,plus),d=Math.max(0,...l.map(x=>x.p[t]||0));return{t,n:l.length,seuil:SEUILS[d]||null}})}}
function poser(J,q,r,rot){if(J.fini||J.c[cle(q,r)])return null;const base=J.main[0],e=tourne(base.e,rot),a=accords(J,q,r,e);if(!a.some(x=>x))return null;
  J.main.shift();const T={q,r,e,g:base.g,p:{},m:{}},ev=[];J.c[cle(q,r)]=T;J.pose++;if(J.mode!='balade')J.pile--;
  const ok=a.filter(x=>x>0).length;let pts=5+ok*10;
  // cases entourées de six voisins bien accordés
  for(const x of[T,...voisins(J,q,r).filter(Boolean)])if(!x.f&&accords(J,x.q,x.r,x.e).every(v=>v>0)){x.f=1;J.parfaits++;pts+=60;const plus=J.parfaits%3==0;if(plus&&J.mode!='balade')J.pile++;ev.push({k:'parfait',q:x.q,r:x.r,plus})}
  for(const t of new Set(e)){const l=region(J,q,r,t);let d=Math.max(0,...l.map(x=>x.p[t]||0));while(SEUILS[d]&&l.length>=SEUILS[d]){const cad=CADEAU[d];d++;pts+=SEUILS[d-1]*12;if(J.mode!='balade')J.pile+=cad;
      const mo=l.filter(x=>!Object.keys(x.m).length).sort((x,y)=>y.e.filter(z=>z==t).length-x.e.filter(z=>z==t).length||Math.hypot(x.q-q,x.r-r)-Math.hypot(y.q-q,y.r-r))[0];if(mo&&d>1)mo.m[t]=1+(mo.g%2);
      const n=arrivant(J,t,d),ou=l.filter(x=>!J.habitants.some(h=>h.q==x.q&&h.r==x.r)&&!(x.m[t]&&mo==x)).sort((x,y)=>Math.hypot(x.q-q,x.r-r)-Math.hypot(y.q-q,y.r-r))[0]||T;
      if(n){J.habitants.push({n,q:ou.q,r:ou.r,t});ev.push({k:'nuton',n,q:ou.q,r:ou.r,t,taille:SEUILS[d-1],cad:J.mode=='balade'?0:cad})}}T.p[t]=d}
  J.score+=pts;J.main.push(tuile(J));J.dernier=[q,r];ev.unshift({k:'pose',q,r,pts,ok,non:a.filter(x=>x<0).length});if(J.mode!='balade'&&J.pile<=0){J.fini=true;ev.push({k:'fin'})}return ev}
/* plus la région est grande, plus le Nuton qui arrive est impressionnant */
function arrivant(J,t,d){const x=hasardP(J),f=d<2?1:d<3?(x<.4?1:2):d<5?(x<.4?2:3):x<.4?4:3,la=J.habitants.map(h=>h.n);for(const g of[f,3,2,1,4]){const l=NUTONS.filter(n=>n.f==g&&n.t.includes(t)&&!la.includes(n.num));if(l.length)return l[Math.floor(hasardP(J)*l.length)].num}return null}
if(typeof module!='undefined')module.exports={nouveauPays,poser,libres,apercu,tourne,TT,SEUILS,region};
