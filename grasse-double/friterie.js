/* Grasse Double : l'économie du jeu, sans affichage. */
if(typeof require!='undefined')Object.assign(globalThis,require('./nutons.js'));
const DOM={flamme:['Braise','#e8562a'],onde:['Marée','#2f80ed'],foudre:['Orage','#d9a900'],ciel:['Vent','#5fb4e8'],terre:['Terril','#8a6a4c'],sylve:['Bocage','#3fa34d'],givre:['Frimas','#4fbfd2'],astre:['Lumière','#f0b43c'],ombre:['Nuit','#5b4a7a'],guerre:['Force','#b23a48'],esprit:['Sortilège','#b65ad6'],chaos:['Carnaval','#d0368a']};
/* prix du 1er niveau, hausse par niveau, recette par niveau, durée (s), chef (n° de Nuton), prix du chef, domaines préférés */
const POSTES=[
{n:'La friteuse',u:'cornets',c:4,k:1.09,r:0.67,t:1,chef:344,pc:180,d:['flamme','terre']},
{n:'Les sauces',u:'pots de sauce',c:70,k:1.14,r:5.2,t:3,chef:311,pc:2100,d:['chaos','flamme']},
{n:'La boulangerie',u:'tartes au sucre',c:1100,k:1.14,r:73,t:6,chef:353,pc:33000,d:['sylve','esprit']},
{n:'La cave à maroilles',u:'maroilles',c:16000,k:1.135,r:940,t:10,chef:186,pc:480000,d:['terre','ombre']},
{n:'Le champ de patates',u:'sacs de patates',c:240000,k:1.13,r:14000,t:16,chef:377,pc:7.2e6,d:['sylve','ciel']},
{n:'La livraison par pigeon',u:'livraisons',c:3.6e6,k:1.13,r:210000,t:24,chef:47,pc:1.08e8,d:['ciel','guerre']},
{n:'Le moulin à moutarde',u:'barils de moutarde',c:5.4e7,k:1.125,r:3.2e6,t:36,chef:350,pc:1.62e9,d:['ciel','foudre']},
{n:'La péniche-friterie',u:'croisières',c:8.2e8,k:1.125,r:5.5e7,t:54,chef:369,pc:2.46e10,d:['onde','givre']},
{n:'Le port de Dunkerque',u:'cargaisons',c:1.25e10,k:1.12,r:9.5e8,t:80,chef:320,pc:3.75e11,d:['guerre','givre']},
{n:'La fusée à frites',u:'mises en orbite',c:1.9e11,k:1.12,r:1.8e10,t:120,chef:293,pc:5.7e12,d:['foudre','astre']},
];
const PALIERS=[10,25,50,100,150,200,250,300,400,500,600,700,800,900,1000];
const VILLES=['Arras','Lens','Douai','Lille','Roubaix','Hazebrouck','Cassel','Dunkerque','Bruges','Gand','Bruxelles','La Lune'];
/* ce que chaque domaine apporte à son poste */
const APPORT={flamme:'r',onde:'r',terre:'r',guerre:'r',ciel:'v',foudre:'v',givre:'v',sylve:'p',astre:'p',ombre:'c',esprit:'c',chaos:'g'};
const FORCE=[0,.15,.3,.6,1.5];
const PLACES=[1,50,150]; // niveau du poste qui ouvre chaque place d'équipier
function neuve(){return{l:0,run:0,total:0,toques:0,ville:0,postes:POSTES.map((_,i)=>({n:i?0:1,a:false,p:0,on:false,e:[]})),or:3,eq:[],q:[],taps:0,cuisson:0,dbl:0,rush:0,vip:0,vipAt:70,best:0,embauches:0,choix:null,t:0,fait:0}}
const estAime=(i,num)=>NUT[num].d.some(d=>POSTES[i].d.includes(d));
/* bonus d'un équipier sur un poste */
function apport(i,num){const N=NUT[num],k=APPORT[N.d[0]],v=FORCE[N.f]*(estAime(i,num)?2:1);
  return k=='p'?{k,v:Math.min(.45,.08+.09*v)}:k=='g'?{k,v:v*.2}:{k,v}}
function decrit(i,num){const a=apport(i,num),p=Math.round(a.v*100);return{r:`Recette du poste +${p} %`,v:`Vitesse du poste +${p} %`,p:`Niveaux ${p} % moins chers`,c:`Pourboires : +${p} % de recette`,g:`Tous les postes +${p} %`}[a.k]}
const palierMult=n=>PALIERS.reduce((m,p)=>n>=p?m*(p==10?1.5:2):m,1);
const global=S=>{let g=1+S.toques*.02;S.postes.forEach((p,i)=>p.e.forEach(num=>{const a=apport(i,num);if(a.k=='g')g+=a.v}));return g*(S.dbl>0?2:1)*(S.rush>0?5:1)};
function calc(S,i,g=global(S)){const P=POSTES[i],p=S.postes[i];let r=1,v=1,prix=1;for(const num of p.e){const a=apport(i,num);if(a.k=='r'||a.k=='c')r+=a.v;else if(a.k=='v')v+=a.v;else if(a.k=='p')prix*=1-a.v}
  return{r:P.r*p.n*palierMult(p.n)*r*g,t:P.t/v,prix:Math.max(.3,prix)}}
const parSec=S=>{const g=global(S);return S.postes.reduce((s,p,i)=>{if(!p.a||!p.n)return s;const c=calc(S,i,g);return s+c.r/c.t},0)};
/* prix de m niveaux d'affilée ; combien on peut en acheter */
function coutNiv(S,i,m){const P=POSTES[i],p=S.postes[i],c=calc(S,i).prix;return P.c*c*Math.pow(P.k,p.n)*(Math.pow(P.k,m)-1)/(P.k-1)*(i==0&&p.n==0?0:1)}
function maxNiv(S,i){const P=POSTES[i],p=S.postes[i],c=P.c*calc(S,i).prix*Math.pow(P.k,p.n);return Math.max(0,Math.floor(Math.log(S.l*(P.k-1)/c+1)/Math.log(P.k)+1e-9))}
const prochain=n=>PALIERS.find(p=>p>n)||n+100;
function combien(S,i,mode){return mode=='max'?Math.max(1,maxNiv(S,i)):mode=='palier'?prochain(S.postes[i].n)-S.postes[i].n:+mode}
function acheter(S,i,m){const c=coutNiv(S,i,m);if(m<1||S.l<c*.9999999)return false;S.l=Math.max(0,S.l-c);const p=S.postes[i],av=palierMult(p.n);p.n+=m;return palierMult(p.n)>av?'palier':true}
function chef(S,i){const c=POSTES[i].pc;if(S.l<c||S.postes[i].a||!S.postes[i].n)return false;S.l-=c;S.postes[i].a=true;return true}
function gagne(S,v){S.l+=v;S.run+=v;S.total+=v}
/* Fait avancer le temps. Renvoie ce que chaque poste a encaissé. */
function avance(S,dt){const g=global(S),enc=[];S.postes.forEach((p,i)=>{if(!p.n||!(p.a||p.on))return;const c=calc(S,i,g);p.p+=dt/c.t;const k=Math.floor(p.p);if(k>0){const v=c.r*(p.a?k:1);gagne(S,v);enc.push([i,v]);if(p.a)p.p-=k;else{p.p=0;p.on=false}}});
  S.dbl=Math.max(0,S.dbl-dt);S.rush=Math.max(0,S.rush-dt);S.best=Math.max(S.best,parSec(S));return enc}
const valeurTap=S=>Math.max(1,calc(S,0).r*.35)+parSec(S)*.03;
function tape(S){const v=valeurTap(S);gagne(S,v);S.taps++;if(S.dbl<=0&&++S.cuisson>=40){S.cuisson=0;S.dbl=30;return{v,double:true}}return{v}}
/* absence : seuls les postes avec un chef travaillent, sans les bonus temporaires, 12 h au plus */
function absence(S,sec){S.dbl=S.rush=0;const s=Math.min(sec,12*3600),v=parSec(S)*s;gagne(S,v);return v}
/* --- équipe --- */
const places=p=>PLACES.filter(n=>p.n>=n).length;
const prixEmbauche=S=>S.embauches==0?0:Math.min(12,3+Math.floor(S.embauches/4));
function candidats(S,R=Math.random){const l=[],pris=new Set([...S.eq,...POSTES.map(p=>p.chef)]);while(l.length<3){const x=R(),f=x<.03+Math.min(.07,S.ville*.012)?4:x<.3?3:x<.65?2:1,c=NUTONS.filter(n=>n.f==f&&!pris.has(n.num)&&!l.includes(n.num));if(c.length)l.push(c[Math.floor(R()*c.length)].num);else if(pris.size>380)break}return l}
function embauche(S,R){const p=prixEmbauche(S);if(S.choix||S.or<p)return false;S.or-=p;S.embauches++;S.choix=candidats(S,R);return true}
function recrute(S,num){S.eq.push(num);S.choix=null}
const ou=(S,num)=>S.postes.findIndex(p=>p.e.includes(num));
/* Poste complet : le nouveau prend la place du moins utile, qui part sur l'ancien poste du nouveau (échange) ou au repos. Renvoie celui qui a bougé. */
const moinsUtile=(S,i)=>S.postes[i].e.reduce((b,n)=>b==null||apport(i,n).v<apport(i,b).v?n:b,null);
function place(S,num,i){const o=ou(S,num);if(i!=null&&(o==i||!places(S.postes[i])))return null;let j=-1;if(o>=0){j=S.postes[o].e.indexOf(num);S.postes[o].e.splice(j,1)}if(i==null)return null;const p=S.postes[i];let x=null;if(p.e.length>=places(p)){x=moinsUtile(S,i);p.e[p.e.indexOf(x)]=num;if(o>=0)S.postes[o].e.splice(j,0,x)}else p.e.push(num);return x}
const libres=S=>S.postes.reduce((s,p)=>s+(p.n?Math.max(0,places(p)-p.e.length):0),0);
/* Une nouvelle recrue prend la meilleure place libre, sans déranger personne. Renvoie le poste, ou -1 si tout est pris. */
function accueille(S,num){let b=-1,bv=-1;S.postes.forEach((p,i)=>{if(!p.n||p.e.length>=places(p))return;const v=apport(i,num).v*(estAime(i,num)?1.5:1)+i*1e-4;if(v>bv){bv=v;b=i}});if(b>=0)S.postes[b].e.push(num);return b}
/* Placement automatique : on remplit les places qui rapportent le plus, une par une */
function auMieux(S){for(const p of S.postes)p.e=[];const reste=new Set(S.eq);for(;;){const base=score(S);let b=null,bv=1.0000001;S.postes.forEach((p,i)=>{if(p.e.length>=places(p))return;for(const num of reste){p.e.push(num);const v=score(S)/base;p.e.pop();if(v>bv){bv=v;b=[num,i]}}});if(!b)break;S.postes[b[1]].e.push(b[0]);reste.delete(b[0])}
  /* les petits postes pèsent trop peu dans le total pour être choisis ci-dessus : on remplit quand même leurs places */
  for(const n of [...reste].sort((a,b)=>NUT[b].f-NUT[a].f))if(accueille(S,n)<0)break}
const score=S=>{const g=global(S);return 1+S.postes.reduce((s,p,i)=>{if(!p.n)return s;const c=calc(S,i,g);return s+c.r/c.t*(1+(1-c.prix)*.8)},0)};
/* --- ardoise des objectifs --- */
function objectif(S,R=Math.random){const act=S.postes.map((p,i)=>i).filter(i=>S.postes[i].n>0),t=['niv','niv','gain','tap','vip'],k=t[Math.floor(R()*t.length)];
  const sans=act.find(i=>!S.postes[i].a);if(sans!=null&&R()<.4&&!S.q.some(q=>q.k=='chef'))return{k:'chef',i:sans,b:1,r:2};
  const neuf=S.postes.findIndex(p=>!p.n);if(neuf>0&&R()<.4&&!S.q.some(q=>q.k=='neuf'))return{k:'neuf',i:neuf,b:1,r:3};
  if(k=='niv'){const i=act[Math.floor(R()*act.length)],n=S.postes[i].n;return{k,i,b:prochain(n),r:prochain(n)-n>30?3:2}}
  if(k=='gain')return{k,d:S.total,b:Math.max(500,parSec(S)*200,S.run*.6),r:2};
  if(k=='tap')return{k,d:S.taps,b:60,r:1};return{k:'vip',d:S.vip,b:2,r:2}}
const avancement=(S,q)=>q.k=='chef'?+S.postes[q.i].a:q.k=='neuf'?+(S.postes[q.i].n>0):q.k=='niv'?S.postes[q.i].n:q.k=='gain'?S.total-q.d:q.k=='tap'?S.taps-q.d:S.vip-q.d;
function ardoise(S,R){while(S.q.length<3){let q,n=0;do q=objectif(S,R);while(++n<12&&S.q.some(o=>o.k==q.k&&(o.i==q.i)));S.q.push(q)}}
function reclame(S,j,R){const q=S.q[j];if(!q||avancement(S,q)<q.b)return 0;S.or+=q.r;S.fait++;S.q.splice(j,1);ardoise(S,R);return q.r}
/* --- déménagement --- */
const toquesGagnees=S=>Math.floor(20*Math.pow(S.run/1e9,.36));
function demenage(S){const t=toquesGagnees(S);if(t<10)return 0;S.toques+=t;S.ville++;S.l=0;S.run=0;S.dbl=S.rush=0;S.cuisson=0;S.postes=S.postes.map((p,i)=>({n:i?0:1,a:false,p:0,on:false,e:[]}));S.q=[];ardoise(S);auMieux(S);return t}
if(typeof module!='undefined')module.exports={POSTES,VILLES,PALIERS,neuve,calc,parSec,global,coutNiv,maxNiv,acheter,chef,avance,tape,absence,embauche,recrute,auMieux,ardoise,reclame,avancement,toquesGagnees,demenage,prixEmbauche,gagne,score,places,place,accueille,libres,ou};
