/* La Braderie : moteur sans affichage (cotes, annonces, ventes, paquets, commandes). */
(function(R){
const CARTES={a:{nom:'Girafiot',st:1,dom:['vent'],lig:'girafe',base:20},b:{nom:'Longcolin',st:2,dom:['vent','lumiere'],lig:'girafe',base:36},c:{nom:'Girasambre',st:3,dom:['vent','lumiere'],lig:'girafe',base:75},
d:{nom:'Lumerette',st:1,dom:['lumiere'],lig:'luciole',base:22},e:{nom:'Fureullon',st:2,dom:['lumiere','nuit'],lig:'luciole',base:40},f:{nom:'Follumière',st:3,dom:['lumiere','nuit'],lig:'luciole',base:82},
h:{nom:'Doryphin',st:1,dom:['braise'],lig:'frite',base:20},i:{nom:'Patatrou',st:2,dom:['braise','terril'],lig:'frite',base:38},j:{nom:'Fritouille',st:3,dom:['braise','terril'],lig:'frite',base:88},
k:{nom:'Piquichon',st:1,dom:['bocage'],lig:'piquant',base:19},l:{nom:'Hérichon',st:2,dom:['bocage','orage'],lig:'piquant',base:36},m:{nom:'Rouléclair',st:3,dom:['bocage','orage'],lig:'piquant',base:80},
n:{nom:'Agnelin',st:1,dom:['lumiere'],lig:'laine',base:21},o:{nom:'Présalé',st:2,dom:['lumiere','frimas'],lig:'laine',base:37},p:{nom:'Bélimarée',st:3,dom:['lumiere','frimas'],lig:'laine',base:84},
g:{nom:'Opaline',st:4,dom:['lumiere','maree'],lig:'legende',base:420},r:{nom:'Velouchon',st:1,dom:['sortilege'],lig:'soie',base:21},s:{nom:'Chrysavel',st:2,dom:['sortilege','bocage'],lig:'soie',base:37},t:{nom:'Paonvelour',st:3,dom:['sortilege','bocage'],lig:'soie',base:86},
u:{nom:'Raiolet',st:1,dom:['vent'],lig:'raie',base:20},v:{nom:'Volaraie',st:2,dom:['vent','orage'],lig:'raie',base:36},w:{nom:'Cervolante',st:3,dom:['vent','orage'],lig:'raie',base:78},
q:{nom:'Salagrisou',st:4,dom:['braise','terril'],lig:'legende',base:460},x:{nom:'Noroîtrix',st:4,dom:['vent','orage'],lig:'legende',base:440}};
const LIGS=['abc','def','hij','klm','nop','rst','uvw'],ST=[0,1,2,3,4].map(n=>Object.keys(CARTES).filter(k=>CARTES[k].st===n));
const FIN=[{nom:'Papier',m:1},{nom:'Brillante',m:5},{nom:'Dorée',m:20}],TAXE=.05,JOUR=100,NK=Object.keys(CARTES);
const VEND={presse:{n:89,nom:'Garennou',mot:'Vite, j’ai un train !',info:'Pressé : il brade, mais ne reste que quelques secondes.'},
renard:{n:83,nom:'Goupillon',mot:'Prix d’ami, promis !',info:'Rusé : ses prix sont toujours trop hauts.'},
grenier:{n:39,nom:'Greniarak',mot:'Trouvée au grenier…',info:'Distrait : il ne reconnaît pas les brillantes et les vend au prix du papier. Ouvre l’œil !'},
girafiot:{n:13,nom:'Girafiot',mot:'Oups, l’étiquette…',info:'Maladroit : il se trompe d’étiquette. Très rare, très bonne affaire.'},
facteur:{n:211,nom:'Messagier',mot:'Prix d’hier !',info:'Il arrive de loin : il vend à la cote de la veille.'}};
const HABIT=[[331,'Cacarde'],[164,'Hérichon'],[368,'Barbotin'],[185,'Avesnoise'],[202,'Brabançon'],[181,'Tadornet'],[374,'Hochequeue'],[187,'Clochibou']];
/* e : effet sur la cote, par domaine, lignée ou carte */
const NEWS=[
{t:'Avis d’orage sur la Côte d’Opale',e:{vent:.42}},{t:'Pas un souffle : les moulins sont à l’arrêt',e:{vent:-.32}},
{t:'Panne de courant dans tout le coron',e:{lumiere:.3}},{t:'Les réverbères tout neufs éblouissent la ville',e:{lumiere:-.26}},
{t:'Grande veillée : on raconte les histoires de la nuit',e:{nuit:.45}},{t:'Nuit blanche à la ducasse, tout le monde dort debout',e:{nuit:-.32}},
{t:'Grande marée annoncée à Berck',e:{maree:.4}},{t:'Mer trop calme, les pêcheurs s’ennuient',e:{maree:-.28}},
{t:'Une girafe aperçue sur les remparts de Maubeuge',e:{girafe:.4}},{t:'Un carton entier de girafes retrouvé dans une cave',e:{girafe:-.34}},
{t:'Des lueurs dansent dans les marais de Saint-Pol',e:{luciole:.4}},{t:'Les enfants chassent les lucioles : on en trouve partout',e:{luciole:-.34}},
{t:'L’école du quartier étudie Longcolin',e:{b:.55}},{t:'Girafiot est tombé en direct à la télé',e:{a:.6}},{t:'Le facteur collectionne les Follumière',e:{f:.45}},
{t:'La friture est à moitié prix sur la Grand-Place',e:{braise:.36}},{t:'Canicule : plus personne ne veut allumer le feu',e:{braise:-.3}},
{t:'On rallume les vieux terrils pour la fête',e:{terril:.36}},{t:'Du charbon partout dans les rues, les gens en ont assez',e:{terril:-.28}},
{t:'Les haies du Bocage sont en fleurs',e:{bocage:.38}},{t:'Les taupes ont retourné tous les jardins',e:{bocage:-.3}},
{t:'La foudre est tombée trois fois sur le beffroi',e:{orage:.42}},{t:'Grand ciel bleu, pas un nuage en vue',e:{orage:-.3}},
{t:'Première neige sur la côte',e:{frimas:.42}},{t:'Redoux : la glace fond dans les canaux',e:{frimas:-.3}},
{t:'Fritouille élue meilleure friterie du Nord',e:{frite:.4}},{t:'Pénurie de pommes de terre, les baraques ferment',e:{frite:-.32}},
{t:'Un hérisson a sauvé tout un potager',e:{piquant:.42}},{t:'Des hérissons plein les fossés cet automne',e:{piquant:-.32}},
{t:'Un magicien s’installe place du beffroi',e:{sortilege:.4}},{t:'Le tour de magie a raté, tout le monde rit',e:{sortilege:-.3}},{t:'Les couturières s’arrachent le velours d’Amiens',e:{soie:.42}},{t:'Des papillons partout dans les hortillonnages',e:{soie:-.32}},{t:'Rencontres de cerfs-volants à Berck',e:{raie:.42}},{t:'Plage fermée, vent trop fort',e:{raie:-.3}},
{t:'Concours de tricot géant : la laine s’arrache',e:{laine:.4}},{t:'Tonte générale dans la baie de Somme',e:{laine:-.32}},
{t:'Un grand collectionneur cherche des Légendes',e:{legende:.35}},{t:'Une Légende vue trois fois ce matin : moins rare que prévu',e:{legende:-.26}}];
const AMELIO={places:{nom:'Un étal plus grand',txt:n=>`${3+n} places de vente${n<3?`, puis ${4+n}`:''}`,prix:[350,1100,3200]},
oeil:{nom:'L’œil de Clochibou',txt:n=>n?'Un œil vert signale les vraies bonnes affaires':'Un œil vert signalera les vraies bonnes affaires',prix:[900]},
gazette:{nom:'L’abonnement à la gazette',txt:n=>n?'Ses conseils sont toujours justes':'Ses conseils seront toujours justes',prix:[1500]}};
const PAQ={friterie:{nom:'Le cornet',n:3,prix:190,txt:'3 cartes',p:{leg:.012,st:[.5,.33],b:.09,d:.008}},
ducasse:{nom:'La pochette de ducasse',n:5,prix:640,txt:'5 cartes, dont 1 brillante garantie',p:{leg:.018,st:[.44,.34],b:.1,d:.01},gar:{f:1}},
coffret:{nom:'Le coffret du beffroi',n:5,prix:1750,txt:'5 cartes, dont 2 brillantes ou mieux et 1 stade 3 ou Légende',p:{leg:.035,st:[.34,.36],b:.17,d:.028},gar:{f:2,st:3}}};
const RANGS=[[0,'Chineur du dimanche'],[1000,'Habitué des étals'],[3000,'Marchand malin'],[8000,'Pro de la Braderie'],[20000,'Baron du papier'],[60000,'Roi de la Braderie']];
const al=S=>{S.g=(S.g+0x6D2B79F5)|0;let t=Math.imul(S.g^S.g>>>15,1|S.g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const no=S=>Math.sqrt(-2*Math.log(al(S)+1e-9))*Math.cos(6.28318*al(S)),pick=(S,l)=>l[al(S)*l.length|0];
const cle=(k,f)=>k+f;
function touche(e,k){const c=CARTES[k];let v=0;for(const q in e)if(q===k||c.dom.includes(q)||q===c.lig)v+=e[q];return v}
function rond(v){return v<100?Math.max(1,Math.round(v)):v<1000?Math.round(v/5)*5:Math.round(v/10)*10}
const M={LIGS,ST,CARTES,FIN,TAXE,JOUR,VEND,NEWS,AMELIO,PAQ,RANGS,NK,touche,
maj(S){for(const k of NK)if(S.x[k]===undefined){S.x[k]=no(S)*.08;S.hist[k]=[];S.hier[k]=S.x[k]}if(!S.vu)S.vu={};if(!S.clo)S.clo={};if((S.etat==='matin'||S.etat==='marche')&&!S.sac)M.etals(S)},
neuf(g){const S={v:1,g:g|0,liards:250,jour:0,t:0,etat:'matin',col:{},x:{},hier:{},hist:{},news:[],dem:[],ann:[],ventes:[],cmd:[],up:{places:0,oeil:0,gazette:0},gratuit:1,id:1,spawn:0,bilan:null,st:{achats:0,ventes:0,gain:0,record:0,paquets:0}};
 for(const k of NK){S.x[k]=no(S)*.08;S.hist[k]=[];S.hier[k]=S.x[k]}S.dem=M.tirage(S);M.matin(S);return S},
brut:(S,k,f)=>CARTES[k].base*FIN[f].m*Math.exp(S.x[k]),cote:(S,k,f)=>rond(M.brut(S,k,f)),
vu:(S,k,f)=>f===undefined?[0,1,2].some(g=>M.vu(S,k,g)):!!(S.vu&&S.vu[cle(k,f)]),
qte:(S,k,f)=>S.col[cle(k,f)]||0,
ajoute(S,k,f,n){const c=cle(k,f);S.col[c]=(S.col[c]||0)+n;if(n>0)(S.vu=S.vu||{})[c]=1;if(S.col[c]<=0)delete S.col[c]},
cible:(S,k)=>S.news.reduce((v,n)=>v+(n.vrai?touche(NEWS[n.i].e,k):-touche(NEWS[n.i].e,k)*.3)*n.f,0),
tirage(S){const l=[];while(l.length<3){const i=al(S)*NEWS.length|0;const e=Object.keys(NEWS[i].e)[0];if(l.some(n=>Object.keys(NEWS[n.i].e)[0]===e)||S.news.some(n=>n.i===i))continue;const r=l.length===2;l.push({i,rumeur:r,vrai:!r||al(S)<.62,f:1})}return l},
matin(S){S.jour++;for(const k of NK)if(S.x[k]===undefined){S.x[k]=no(S)*.08;S.hist[k]=[];S.hier[k]=S.x[k]}S.etat='matin';S.t=0;S.ann=[];
 S.news=S.news.map(n=>({...n,f:n.f*.35})).filter(n=>n.f>.3&&n.vrai).concat(S.dem.map(n=>({...n,neuf:1})));S.dem=M.tirage(S);
 S.cmd=[];const n=2;for(let i=0;i<n;i++){const [q,nom]=pick(S,HABIT);if(i===1&&al(S)<.45){const lg=pick(S,LIGS);S.cmd.push({q,nom,l:lg,prix:rond([...lg].reduce((v,k)=>v+M.brut(S,k,0),0)*(1.5+al(S)*.25))})}
  else{const k=pick(S,[...ST[1],...ST[2],...ST[3]]),f=al(S)<.18?1:0;S.cmd.push({q,nom,k,f,prix:rond(M.brut(S,k,f)*(1.25+al(S)*.35))})}}
 S.sac=null;S.exp=null;M.etals(S);
 S.bilan={debut:M.fortune(S),liards:S.liards,achats:0,ventes:0,benef:0,mieux:null}},
/* une braderie par heure d'horloge */
heure:t=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/36e5),
ouverte(S,t){return S.etat==='marche'||S.heure===undefined||M.heure(t)>S.heure},
ouvre(S,t){if(S.etat==='matin'&&(t===undefined||M.ouverte(S,t))){if(t!==undefined)S.heure=M.heure(t);S.etat='marche';S.t=0;S.spawn=.3;M.passages(S)}},
fortune(S){let v=S.liards;for(const c in S.col)v+=M.brut(S,c[0],+c[1])*S.col[c];for(const q of S.ventes)v+=M.val(S,q);return Math.round(v)},
rang(S){const f=M.fortune(S);let i=0;while(RANGS[i+1]&&f>=RANGS[i+1][0])i++;return{i,nom:RANGS[i][1],suiv:RANGS[i+1]||null,f}},
/* Le stock du jour, préparé dès le matin : quelques nouveautés dosées selon l'album, le reste déjà connu.
   sac = {n:[nouvelles], c:[connues]}, chaque version = [k,f]. */
NOUV:{0:[4,5],1:[2,3],2:[1,2]},
stade(S){const u=al(S);return u<.5?1:u<.8?2:u<.975?3:4},
etals(S){const n=[],c=[],pris={},nus=[[],[],[]],con=[[],[],[]],bouge={};for(const k of NK){bouge[k]=Math.abs(M.cible(S,k)-S.x[k])>.14;for(const f of[0,1,2])(M.vu(S,k,f)?con:nus)[f].push(k)}
 const un=(l,f,chaud,riche)=>{let m=null;for(let e=0;e<40;e++){const st=M.stade(S);let q=l.filter(k=>CARTES[k].st===st&&!pris[k+f]);if(!q.length)continue;if(chaud){const h=q.filter(k=>bouge[k]);if(h.length)q=h}const k=pick(S,q);if(!m||CARTES[k].base<CARTES[m].base)m=k;if(!riche||M.brut(S,k,f)<=S.liards*1.1)return k}return m};
 const met=(l,k,f)=>{if(k===null)return;pris[k+f]=1;l.push([k,f])};
 for(const f of[0,1,2]){const [a,b]=M.NOUV[f];let q=a+(al(S)*(b-a+1)|0);if(!f)q=Math.max(q,12-con[0].length);for(let i=0;i<q;i++)met(n,un(nus[f],f,i%2,1),f)}
 const T=con[0].length+con[1].length+con[2].length;for(let i=0;i<Math.min(24,T);i++){const v=al(S);let f=v<.8?0:v<.96?1:2;if(!con[f].length)f=con[0].length?0:con[1].length?1:2;met(c,un(con[f],f,i%2,f),f)}
 S.sac={n,c};S.pas=[];S.cons=M.conseils(S);if(S.etat==='marche')M.passages(S)},
/* chaque nouveauté passe une fois, puis une seconde si elle n'a pas été achetée */
passages(S){const l=[];for(const [k,f] of S.sac?S.sac.n:[]){const t=2+al(S)*58;l.push({k,f,t},{k,f,t:t+18+al(S)*18,bis:1})}if(S.exp)for(const t of[6,38,68])l.push({k:S.exp.k,f:0,t:t+al(S)*8,exp:1});S.pas=l.sort((a,b)=>a.t-b.t)},
/* la Gazette : quelques cartes à miser ou à éviter, avec un prix conseillé */
arrive:(S,k)=>CARTES[k].base*Math.exp(M.cible(S,k)),
conseils(S){const ks=[...new Set([...S.sac.n,...S.sac.c].map(c=>c[0]))].map(k=>({k,d:M.cible(S,k)-S.x[k]})).sort((a,b)=>b.d-a.d);
 const up=ks.filter(o=>o.d>.09).slice(0,3),down=ks.filter(o=>o.d<-.09).reverse().slice(0,3);
 /* sans abonnement, un conseil est parfois à l'envers */
 if(al(S)<.55&&up.length+down.length>2){const a=up.length>=down.length?up:down,b=a===up?down:up;const o=a.splice(al(S)*a.length|0,1)[0];b.push({...o,d:-o.d,faux:1})}
 const p=o=>({k:o.k,p:rond(CARTES[o.k].base*Math.exp(S.x[o.k]+o.d)*(o.d>0?.88:.8)),...(o.faux?{faux:1}:{})});return{up:up.map(p),down:down.map(p)}},
avis(S){const c=S.cons||{up:[],down:[]};if(!S.up.gazette)return c;const v=l=>l.filter(o=>!o.faux);return{up:v(c.up),down:v(c.down)}},
/* l'expert : une carte par braderie, avant l'ouverture, toujours juste */
EXPERT:20,
expert(S,k){if(S.etat!=='matin'||S.exp||S.liards<M.EXPERT||!CARTES[k])return false;S.liards-=M.EXPERT;const d=M.cible(S,k)-S.x[k],fin=M.arrive(S,k);S.exp={k,s:d>.07?1:d<-.07?-1:0,de:M.cote(S,k,0),a:rond(fin),p:rond(fin*(d>.07?.88:.8))};return true},
dispo(S,k){return!!S.sac&&[...S.sac.n,...S.sac.c].some(c=>c[0]===k)},
annonce(S){let k,f,ty,p,pat,w,sp=null;if(!S.sac)M.etals(S);
 const d=S.pas||(S.pas=[]);while(d.length&&d[0].t<=S.t&&!sp){const o=d.shift();if(!(o.bis&&M.vu(S,o.k,o.f))&&!S.ann.some(a=>a.k===o.k&&a.f===o.f))sp=o}
 const co=S.sac.c.length?S.sac.c:S.sac.n;
 for(let essai=0;essai<8;essai++){
  const c=sp?[sp.k,sp.f]:pick(S,co);k=c[0];f=c[1];
  const z=al(S);ty=z<.15?'presse':z<.27?'renard':z<.34?'grenier':z<.375?'girafiot':z<.45?'facteur':'';
  /* Greniarak ne se trompe que sur une brillante, et seulement quand le papier est déjà connu */
  if(ty==='grenier'&&(f===2||!M.vu(S,k,0)))ty='';if(ty==='grenier'&&!f&&M.vu(S,k,1)&&al(S)<.5)f=1;
  const vrai=M.brut(S,k,f);
  p=ty==='presse'?vrai*(.58+al(S)*.24):ty==='renard'?vrai*(1.2+al(S)*.4):ty==='grenier'?M.brut(S,k,0)*(1+al(S)*.35):ty==='girafiot'?vrai*(.25+al(S)*.25):ty==='facteur'?CARTES[k].base*FIN[f].m*Math.exp(S.hier[k])*(.95+al(S)*.1):vrai*Math.max(.78,1.04+no(S)*.1);
  if(sp||p<=S.liards*1.15&&!S.ann.some(a=>a.k===k&&a.f===f))break}
 const r=p/M.brut(S,k,f);pat=ty==='presse'||ty==='girafiot'?4.5+al(S)*2:9+al(S)*6;
 const moy=1.5+15*Math.pow(Math.max(0,Math.min(1,(r-.3)/.75)),1.7);
 const h=ty?[VEND[ty].n,VEND[ty].nom]:pick(S,HABIT);
 return{id:S.id++,k,f,ty,q:h[0],nom:h[1],prix:rond(p),t:0,pat,rafle:1.3-moy*Math.log(al(S)+1e-6)*.8}},
/* avance de dt secondes, renvoie les évènements */
avance(S,dt){const ev=[];if(S.etat!=='marche')return ev;
 S.t+=dt;for(const k of NK){S.x[k]+=(M.cible(S,k)-S.x[k])*.034*dt+no(S)*.011*Math.sqrt(dt)}
 const s2=Math.floor(S.t/2);if(s2!==S.s2){S.s2=s2;for(const k of NK){S.hist[k].push(+S.x[k].toFixed(3));if(S.hist[k].length>120)S.hist[k].shift()}}
 for(const a of S.ann){a.t+=dt}
 S.ann=S.ann.filter(a=>{if(a.t>=a.rafle&&a.rafle<a.pat){ev.push({e:'rafle',a});return false}if(a.t>=a.pat){ev.push({e:'parti',a});return false}return true});
 S.spawn-=dt;if(S.spawn<=0&&S.t<JOUR-3){if(S.ann.length<6){const a=M.annonce(S);S.ann.push(a);ev.push({e:'annonce',a})}S.spawn=.9+al(S)*1.3}
 S.ventes=S.ventes.filter(q=>{q.t+=dt;if(al(S)<1-Math.exp(-dt/M.patience(q.prix/M.val(S,q)))){const {net,b}=M.encaisse(S,q);S.bilan.ventes+=q.lot?q.lot.length:1;if(q.cout){S.bilan.benef+=b;if(!S.bilan.mieux||b>S.bilan.mieux.b)S.bilan.mieux={k:q.k,f:q.f,b,...(q.lot?{lot:q.lot.length}:{})}}ev.push({e:'vendu',q,net,b,a:pick(S,HABIT)});return false}return true});
 if(S.t>=JOUR){S.etat='soir';S.ann=[];for(const k of NK){S.hier[k]=S.x[k];const c=(S.clo=S.clo||{})[k]=S.clo[k]||[];c.push(+S.x[k].toFixed(3));if(c.length>8)c.shift()}S.gratuit++;S.bilan.fin=M.fortune(S);ev.push({e:'soir'})}
 return ev},
/* entre deux braderies, l'étal continue de vendre, 120 fois plus lentement */
LENT:120,
absence(S,dt){const ev=[];if(S.etat==='marche'||!S.ventes.length||!(dt>0))return ev;S.ventes=S.ventes.filter(q=>{if(al(S)>=1-Math.exp(-dt/M.LENT/M.patience(q.prix/M.val(S,q))))return true;ev.push({q,...M.encaisse(S,q),a:pick(S,HABIT)});return false});return ev},
encaisse(S,q){const net=Math.round(q.prix*(1-TAXE)),b=net-(q.cout||0);S.liards+=net;S.st.ventes+=q.lot?q.lot.length:1;if(q.cout){S.st.gain+=b;if(b>S.st.record)S.st.record=b}return{net,b}},
/* secondes d'attente moyenne selon le rapport prix / valeur */
patience:r=>1/Math.min(.45,Math.max(.0006,.105*Math.exp(-8*(r-1)))),
/* les lots : 2 à 10 cartes, une seule place, et une prime quand le lot raconte quelque chose */
LOTMAX:10,
prime(l){const ks=[...new Set(l.map(c=>c[0]))],n=ks.length;if(l.length<2)return{p:0,nom:''};
 const lg=LIGS.find(g=>g.length>1&&g.length===n&&[...g].every(k=>ks.includes(k)));if(lg)return{p:.2,nom:'Lignée complète'};
 if(n>2&&CARTES[ks[0]].dom.some(d=>ks.every(k=>CARTES[k].dom.includes(d))))return{p:.12,nom:'Même domaine'};
 if(n>4)return{p:.06,nom:'Bel assortiment'};return{p:0,nom:'Vrac'}},
somme:(S,l)=>l.reduce((v,c)=>v+M.brut(S,c[0],+c[1]),0),
valLot:(S,l)=>M.somme(S,l)*(1+M.prime(l).p),
val:(S,q)=>q.lot?M.valLot(S,q.lot.map(c=>c[0])):M.brut(S,q.k,q.f),
paye(S,c){const l=S.pay&&S.pay[c];return l&&l.length?l.shift():0},
vendLot(S,l,prix){if(S.ventes.length>=M.places(S))return'Ton étal est plein';if(l.length<2||l.length>M.LOTMAX)return'Il faut 2 à 10 cartes';const n={};for(const c of l)n[c]=(n[c]||0)+1;for(const c in n)if((S.col[c]||0)<n[c])return'Carte absente';
 let tout=true,cout=0;const lot=l.map(c=>{M.ajoute(S,c[0],+c[1],-1);const p=M.paye(S,c);cout+=p;if(!p)tout=false;return[c,p]});const t=[...l].sort((a,b)=>M.brut(S,b[0],+b[1])-M.brut(S,a[0],+a[1]))[0];
 S.ventes.push({id:S.id++,k:t[0],f:+t[1],lot,prix,t:0,cout:tout?cout:0});return''},
/* idées de lots, sans jamais prendre une carte à garder */
idees(S){const libre=Object.keys(S.col).filter(c=>!(S.et&&S.et[c[0]])),dbl=[];for(const c of libre)for(let i=1;i<S.col[c];i++)dbl.push(c);const v=c=>M.brut(S,c[0],+c[1]),o=[];
 const moins=k=>libre.filter(c=>c[0]===k).sort((a,b)=>v(a)-v(b))[0];
 const lg=LIGS.filter(g=>g.length>1&&[...g].every(moins)).map(g=>[...g].map(moins)).sort((a,b)=>M.somme(S,b)-M.somme(S,a))[0];if(lg)o.push({nom:'Une lignée',l:lg});
 const dom={};for(const c of dbl)for(const d of CARTES[c[0]].dom)(dom[d]=dom[d]||[]).push(c);const db=Object.values(dom).filter(l=>new Set(l.map(c=>c[0])).size>2).map(l=>l.sort((a,b)=>v(a)-v(b)).slice(0,M.LOTMAX)).filter(l=>M.prime(l).p>=.12).sort((a,b)=>b.length-a.length||M.somme(S,b)-M.somme(S,a))[0];if(db)o.push({nom:'Un domaine',l:db});
 if(dbl.length>1)o.push({nom:'Mes doubles',l:dbl.sort((a,b)=>v(a)-v(b)).slice(0,M.LOTMAX)});return o},
/* coût d'achat moyen, pour afficher le bénéfice */
cout(S,k,f,p){S.pay=S.pay||{};const c=cle(k,f);(S.pay[c]=S.pay[c]||[]).push(p)},
achete(S,id){const i=S.ann.findIndex(a=>a.id===id);if(i<0)return{non:'Trop tard'};const a=S.ann[i];if(a.prix>S.liards)return{non:'Pas assez de liards'};S.liards-=a.prix;S.ann.splice(i,1);const neuve=!M.qte(S,a.k,a.f);M.ajoute(S,a.k,a.f,1);M.cout(S,a.k,a.f,a.prix);S.st.achats++;S.bilan.achats++;return{a,neuve,surprise:a.ty==='grenier'&&a.f>0}},
places:S=>3+S.up.places,
vend(S,k,f,prix){if(S.ventes.length>=M.places(S))return'Ton étal est plein';if(!M.qte(S,k,f))return'Carte absente';M.ajoute(S,k,f,-1);const l=S.pay&&S.pay[cle(k,f)];const c=l&&l.length?l.shift():0;S.ventes.push({id:S.id++,k,f,prix,t:0,cout:c});return''},
retire(S,id){const i=S.ventes.findIndex(q=>q.id===id);if(i<0)return;const q=S.ventes.splice(i,1)[0];if(q.lot){for(const [c,p] of q.lot){M.ajoute(S,c[0],+c[1],1);if(p)M.cout(S,c[0],+c[1],p)}return}M.ajoute(S,q.k,q.f,1);if(q.cout)M.cout(S,q.k,q.f,q.cout)},
chiffon(S,k,f){if(!M.qte(S,k,f))return 0;const p=Math.max(1,Math.round(M.brut(S,k,f)*.5));M.ajoute(S,k,f,-1);if(S.pay&&S.pay[cle(k,f)])S.pay[cle(k,f)].shift();S.liards+=p;return p},
attente:(S,k,f,prix)=>M.patience(prix/M.brut(S,k,f)),
cmdOk:(S,c)=>c.l?[...c.l].every(k=>M.qte(S,k,0)):M.qte(S,c.k,c.f)>0,
livre(S,i){const c=S.cmd[i];if(!c||c.fait||!M.cmdOk(S,c))return 0;for(const [k,f] of c.l?[...c.l].map(k=>[k,0]):[[c.k,c.f]]){M.ajoute(S,k,f,-1);const l=S.pay&&S.pay[cle(k,f)];if(l)l.shift()}c.fait=1;S.liards+=c.prix;return c.prix},
recycle(S,k,f){const n=f?4:5;if(f>1||M.qte(S,k,f)<n)return false;M.ajoute(S,k,f,-n);M.ajoute(S,k,f+1,1);const l=S.pay&&S.pay[cle(k,f)];if(l)l.splice(0,n);return true},
ameliore(S,u){const p=AMELIO[u].prix[S.up[u]];if(!p||S.liards<p)return false;S.liards-=p;S.up[u]++;return true},
tire(S,p,f0,st0){let f=al(S)<p.d?2:al(S)<p.b?1:0;if(f0&&!f)f=al(S)<.06?2:1;let u=al(S),k;if(u<p.leg*(st0?3:1))k=pick(S,ST[4]);else{u=al(S);const st=st0||(u<p.st[0]?1:u<p.st[0]+p.st[1]?2:3);k=pick(S,ST[st])}return{k,f}},
paquet(S,id,gratuit){const P=PAQ[id];if(gratuit){if(!S.gratuit||id!=='friterie')return null;S.gratuit--}else{if(S.liards<P.prix)return null;S.liards-=P.prix}
 const l=[],g=P.gar||{};for(let i=0;i<P.n;i++)l.push(M.tire(S,P.p,i>=P.n-(g.f||0),g.st&&i===P.n-1?3:0));
 l.sort((a,b)=>CARTES[a.k].base*FIN[a.f].m-CARTES[b.k].base*FIN[b.f].m);for(const c of l){c.neuve=!M.qte(S,c.k,c.f);M.ajoute(S,c.k,c.f,1)}S.st.paquets++;return l}};
R.Marche=M;if(typeof module!=='undefined')module.exports=M;
})(typeof self!=='undefined'?self:globalThis);
