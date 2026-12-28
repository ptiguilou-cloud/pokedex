/* Le Grand Prix des Bestioles : moteur sans affichage (réunions, partants, cotes, simulation, paris, champion). */
(function(R){
const PAS=8*36e5,L=56,DT=.1;
/* v : allure, r : régularité (plus c’est haut, plus c’est imprévisible), b : coups de boost, g : galères, t : traits */
const B=[
['turbo','Turbo l’escargot',-.012,1.25,1.5,.7,'petit rampe eau endurant'],['mamie','Mamie Tortue',-.004,.5,.5,.55,'lourd endurant dormeur eau'],['coin','Coin-Coin Express',.006,1,1.1,1,'plume eau bruyant petit'],
['jambon','Jambonneau',.004,.9,1,1.35,'lourd gourmand dormeur'],['coco','Cocorico',.012,1.1,1,1.3,'plume bruyant frimeur matin'],['piquant','Piquant',0,.8,.9,.8,'petit nuit malin'],
['meuh','Meuh-Meuh',.004,.7,.7,.9,'lourd sabots gourmand champs bruyant'],['bernard','Bêêêrnard',-.002,.9,.9,1,'sabots champs bruyant dormeur'],['crach','Crachouille',.012,1.2,1.1,1.25,'sabots endurant frimeur grand'],
['bond','Bondissante',.006,1.15,1.2,.95,'saut eau petit'],['lapin','Lapinou Nitro',.022,1.35,1.3,1.45,'saut champs nerveux petit'],['bique','Biquette',.006,.9,1,.95,'sabots saut gourmand malin'],
['crab','Crabouille',-.01,1.2,1.2,.95,'eau petit malin'],['manchot','Manchot Glissant',0,1.1,1.1,1.1,'eau froid nerveux'],['saucisse','Saucisse',.008,.95,1,1.2,'petit gourmand bruyant rampe'],
['noisette','Noisette',.014,1.15,1.1,1.3,'petit saut nerveux malin'],['dindon','Dindon Fougueux',.006,1.3,1.2,1.3,'plume frimeur bruyant nerveux'],['croco','Croco Pépère',.002,.75,.8,.85,'lourd eau dormeur rampe']
].map(([id,nom,v,r,b,g,t],i)=>({id,i,nom,v,r,b,g,t:t.split(' ')}));
const DOMT={maree:'eau',vent:'plume',frimas:'froid',braise:'gourmand',nuit:'nuit',lumiere:'matin',orage:'nerveux',terril:'endurant',bocage:'champs',sortilege:'malin'};
const TRAIT={petit:'courtes pattes',rampe:'ras du sol',eau:'aime l’eau',endurant:'endurant',lourd:'costaud',dormeur:'dormeur',plume:'à plumes',bruyant:'bruyant',gourmand:'gourmand',frimeur:'frimeur',matin:'lève-tôt',nuit:'noctambule',malin:'malin',sabots:'à sabots',champs:'des champs',grand:'grandes pattes',saut:'bondissant',nerveux:'nerveux',froid:'aime le froid'};
/* rebondissements : m vitesse pendant d secondes */
const EV={raccourci:{m:2.7,d:1.3,b:1},piment:{m:1.7,d:3,b:1},cafe:{m:1.45,d:4,b:1},carotte:{m:1.5,d:3.5,b:1},foule:{m:1.36,d:5,b:1},gateau:{m:1.42,d:4.2,b:1},
banane:{m:0,d:1.9},sieste:{m:0,d:3},selfie:{m:0,d:2.2},frites:{m:0,d:2.8},chaussette:{m:-.75,d:1.7},papillon:{m:.35,d:2.8},geant:{m:-1.1,d:1.2},envers:{m:-1,d:2}};
const BO=['raccourci','piment','cafe','carotte','foule'],GA=['banane','sieste','selfie','frites','chaussette','papillon'];
/* les courses : tr = effet par trait {v,b,g}, tous = effet général, ev = rebondissement très présent, cote/deux = bonus de paiement */
const COURSES=[
{n:'Le Prix de la Drache',c:'Il pleut des cordes. Ceux qui aiment l’eau s’amusent, les plumes prennent l’eau.',tr:{eau:{v:.03},plume:{v:-.028}},m:'pluie',d:'cote'},
{n:'Le Derby de la Baraque à Frites',c:'La friterie est ouverte au bord de la piste. Les gourmands ne passeront pas devant sans s’arrêter.',bo:'2e place mieux payée',tr:{gourmand:{g:1.1}},ev:'frites',deux:1.5,d:'ducasse'},
{n:'Le Critérium de la Peau de Banane',c:'Le marchand de fruits est passé juste avant. Ça glisse pour tout le monde.',bo:'cotes gonflées de 12 %',tous:{g:1.1},ev:'banane',cote:1.12,d:'ducasse'},
{n:'Le Grand Prix Qui Commence Mal',c:'Personne n’a compris où était la ligne d’arrivée. Un coureur sur trois part à l’envers.',bo:'cotes gonflées de 8 %',envers:.33,cote:1.08,d:'champs'},
{n:'Le Trophée de la Sieste',c:'Des oreillers sont posés tout le long du parcours. Les dormeurs sont en danger.',tr:{dormeur:{g:1.2},nerveux:{v:.012}},tous:{g:.35},ev:'sieste',d:'champs',h:[2]},
{n:'Le Cross des Courtes Pattes',c:'Tunnels bas et herbes hautes : avantage aux petits et aux rampants.',tr:{petit:{v:.022},rampe:{v:.014},grand:{v:-.03},lourd:{v:-.018}},d:'champs'},
{n:'Le Steeple du Grand Fossé',c:'Des haies, des fossés, encore des haies. Il faut savoir sauter.',tr:{saut:{v:.034},lourd:{v:-.02},rampe:{v:-.02}},d:'champs'},
{n:'Le Prix de la Lanterne Rouge',c:'Ici, on paie à l’envers : c’est le dernier arrivé qui gagne.',bo:'le dernier est premier',inv:1,m:'soleil',d:'ducasse'},
{n:'Le Cent Mètres de Trois Kilomètres',c:'Il y a eu une erreur sur l’affiche. Les endurants sont ravis, les nerveux beaucoup moins.',tr:{endurant:{v:.034},nerveux:{v:-.024}},m:'soleil',d:'terril'},
{n:'Le Rallye du Géant Endormi',c:'Un géant dort à côté de la piste. Au moindre bruit, il souffle et tout recule.',tr:{bruyant:{g:1.1},malin:{v:.012}},ev:'geant',d:'terril'},
{n:'Le Café de Huit Heures',c:'Trois cafés pour chaque coureur, et tout le monde part au quart de tour.',bo:'la série chaude compte double',tr:{matin:{v:.026},dormeur:{v:-.014}},tous:{b:.8},ev:'cafe',serie:2,d:'ducasse',h:[1]},
{n:'Le Quatre-Heures des Champions',c:'Une tarte attend sur la piste. Pour une fois, être gourmand donne des ailes.',tr:{gourmand:{b:1.1}},ev:'gateau',d:'ducasse',h:[2]},
{n:'La Nocturne des Betteraves',c:'On court à la lanterne. Les noctambules y voient clair, les lève-tôt pas du tout.',bo:'cotes gonflées de 8 %',tr:{nuit:{v:.034},malin:{v:.014},matin:{v:-.03}},cote:1.08,d:'terril',h:[0]},
{n:'L’Enfer des Pavés Tièdes',c:'Vingt secteurs pavés. Les sabots tiennent bon, les courtes pattes rebondissent.',tr:{sabots:{v:.028},lourd:{v:.012},petit:{v:-.018}},d:'champs'},
{n:'Le Prix du Vent de Face',c:'Ça souffle fort sur la digue. Mieux vaut être bas et lourd que léger et plein de plumes.',tr:{plume:{v:-.034},rampe:{v:.024},lourd:{v:.014}},m:'vent',d:'cote'},
{n:'La Course à la Carotte',c:'Un monsieur court devant avec une carotte au bout d’une canne à pêche.',tr:{champs:{b:1.1}},ev:'carotte',d:'champs'},
{n:'Le Selfie d’Argent',c:'Le photographe officiel est partout. Les frimeurs s’arrêtent pour montrer leur bon profil.',tr:{frimeur:{g:1.3}},ev:'selfie',d:'cote'},
{n:'Le Grand Raccourci',c:'La clôture a des trous. Les malins connaissent l’endroit exact.',tr:{malin:{b:1.1}},ev:'raccourci',d:'champs'},
{n:'Le Marathon de la Chaussette Perdue',c:'Chacun court avec des chaussettes trop grandes, et fait demi-tour pour les ramasser.',bo:'2e place mieux payée',tous:{g:.6},ev:'chaussette',deux:1.5,d:'cote'},
{n:'Le Prix du Frigo Ouvert',c:'Il neige. Le manchot a apporté sa serviette de plage.',tr:{froid:{v:.036},eau:{v:-.01},nerveux:{v:-.012}},m:'neige',d:'terril'},
{n:'La Coupe des Trompettes Bouchées',c:'La fanfare joue très fort. La foule porte ses préférés, surtout ceux qui font du bruit.',tr:{bruyant:{b:1}},ev:'foule',d:'ducasse'}];
/* la grosse course de chaque réunion : dix partants, plus gros lots, et le tiercé */
const GROS=[
{n:'La Grande Cavalcade',c:'Dix coureurs sur une piste prévue pour quatre. Tout le monde est favori de quelqu’un.',d:'ducasse'},
{n:'La Ruée vers la Tarte',c:'Il n’y a qu’une seule tarte, et dix coureurs l’ont sentie. Les gourmands ne répondent plus de rien.',tr:{gourmand:{b:.7}},ev:'gateau',d:'champs'},
{n:'Le Grand Carnaval',c:'La fanfare suit la course et porte ses préférés, surtout ceux qui font du bruit.',tr:{bruyant:{b:.7}},ev:'foule',d:'ducasse'},
{n:'Le Déménagement Général',c:'Dix coureurs, un seul carton de bananes tombé du camion. Personne n’y échappera.',tous:{g:.5},ev:'banane',d:'terril'},
{n:'La Fin du Monde Reportée',c:'Elle est remise à plus tard, faute de monde. Dans la confusion, certains partent à l’envers.',envers:.15,d:'terril'},
{n:'La Marée Montante',c:'La mer monte et les dix coureurs aussi. Ceux qui aiment l’eau gardent les pattes légères.',tr:{eau:{v:.02}},m:'pluie',d:'cote'},
{n:'L’Embouteillage des Neiges',c:'La route est bouchée, alors tout le monde passe par la piste. Le froid réveille les nerveux.',tr:{froid:{v:.024},nerveux:{b:.5}},m:'neige',d:'champs'}];
const rg=g=>()=>{g=(g+0x6D2B79F5)|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pois=(r,l)=>{let k=0,p=r(),e=Math.exp(-l);while(p>e&&k<4){k++;p*=r()}return k};
/* une course : renvoie l’ordre d’arrivée ; avec trace, toutes les positions et le journal */
function court(P,C,r,o={}){const f=o.f===undefined?1:o.f,n=P.length,x=new Float64Array(n),bruit=new Float64Array(n),jusq=new Float64Array(n),mult=new Float64Array(n).fill(1),fin=new Float64Array(n).fill(1e9),q=[],pi=new Int32Array(n),v=new Float64Array(n),sg=new Float64Array(n),tr=o.trace?[]:null,J=[];
 for(let i=0;i<n;i++){const p=P[i];let dv=p.v,b=.85*p.b,g=.85*p.g;if(C.tous){b+=f*(C.tous.b||0);g+=f*(C.tous.g||0)}if(C.tr)for(const k of p.t){const e=C.tr[k];if(e){dv+=f*(e.v||0);b+=f*(e.b||0);g+=f*(e.g||0)}}
  v[i]=1+dv*1.65;sg[i]=.125*p.r;const l=[];const nb=pois(r,b),ng=pois(r,g);
  for(let k=0;k<nb;k++)l.push([6+r()*42,C.ev&&EV[C.ev].b&&r()<.65?C.ev:BO[r()*5|0]]);for(let k=0;k<ng;k++)l.push([6+r()*42,C.ev&&!EV[C.ev].b&&r()<.65?C.ev:GA[r()*6|0]]);
  if(o.coup&&o.coup.i===i&&r()<o.coup.p)l.push([10+r()*32,o.coup.e,1]);
  l.sort((a,b)=>a[0]-b[0]);for(let k=1;k<l.length;k++)if(l[k][0]<l[k-1][0]+3.2)l[k][0]=l[k-1][0]+3.2;q.push(l.filter(e=>e[0]<L-3));
  if(r()<(C.envers?C.envers*(.5+.5*f):.05)){mult[i]=EV.envers.m;jusq[i]=EV.envers.d;J.push([0,i,'envers'])}}
 let t=0,reste=n,k=0,mi=null,mx=0;const a=Math.exp(-DT/4),s=Math.sqrt(1-a*a);
 while(reste&&t<95){t+=DT;for(let i=0;i<n;i++){bruit[i]=bruit[i]*a+s*sg[i]*(r()+r()+r()-1.5)*2;if(fin[i]<1e9){x[i]+=DT*Math.max(.25,1.1-(t-fin[i])*.35);continue}
   if(mult[i]!==1&&t>=jusq[i])mult[i]=1;const y=x[i],w=mult[i]===1?v[i]+bruit[i]:mult[i]>1?mult[i]*v[i]:mult[i];x[i]=Math.max(-2.2,y+w*DT*Math.min(1,t/1.2+.15));
   const e=q[i][pi[i]];if(e&&x[i]>=e[0]&&mult[i]===1){pi[i]++;mult[i]=EV[e[1]].m;jusq[i]=t+EV[e[1]].d;J.push([t,i,e[1],e[0],e[2]||0])}
   if(x[i]>=L){fin[i]=t-(x[i]-L)/Math.max(.2,w);reste--;mult[i]=1}}
  if(!mi){for(let i=0;i<n;i++)if(x[i]>=L/2){mi=[...x];break}}
  if(tr)tr.push([...x])}
 const o1=[...Array(n).keys()].sort((a,b)=>fin[a]-fin[b]),ordre=C.inv?[...o1].reverse():o1;return{ordre,arr:o1,fin:[...fin],J,mi:mi||[...x],tr,q,t}}
/* paris farfelus */
const FARF=[['Un coureur part à l’envers',c=>c.J.some(j=>j[2]==='envers')],['Quelqu’un glisse sur une peau de banane',c=>c.J.some(j=>j[2]==='banane')],['Quelqu’un fait la sieste',c=>c.J.some(j=>j[2]==='sieste')],['Quelqu’un s’arrête à la friterie',c=>c.J.some(j=>j[2]==='frites')],['Quelqu’un prend un selfie',c=>c.J.some(j=>j[2]==='selfie')],['Quelqu’un perd sa chaussette',c=>c.J.some(j=>j[2]==='chaussette')],['Quelqu’un prend un raccourci',c=>c.J.some(j=>j[2]==='raccourci')],
['L’arrivée se joue au museau',c=>c.fin[c.arr[1]]-c.fin[c.arr[0]]<.5],['Le dernier à mi-course passe la ligne en tête',c=>c.mi[c.arr[0]]<=Math.min(...c.mi)+1e-9],['Celui qui mène à mi-course finit premier',c=>c.mi[c.arr[0]]>=Math.max(...c.mi)-1e-9],['Celui qui arrive en tête n’a eu aucune galère',c=>!c.J.some(j=>j[1]===c.arr[0]&&!EV[j[2]].b)],['Au moins huit rebondissements',c=>c.J.length>=8],['Trois galères de suite',c=>{for(let i=2;i<c.J.length;i++)if(!EV[c.J[i][2]].b&&!EV[c.J[i-1][2]].b&&!EV[c.J[i-2][2]].b)return true;return false}]];
const demi=v=>v<5?Math.floor(v*4)/4:v<10?Math.floor(v*2)/2:Math.floor(v),born=(v,a,b)=>Math.max(a,Math.min(b,v));
const MAISON=.86,HUM=[['a mal dormi',-.012],['boude un peu',-.006],['dans son assiette',0],['en forme',.007],['en feu',.013]];
const PRIXR=[0,60,120,220,600],PRIXE=[30,70,150,340,750],TO=.38,TD=.46,BOURSE=[200,100,50,25,10,0,0,0,0,0],STATS=['Vitesse','Souffle','Chance'],memo={};
const GR=3,NC=4,TMAX=20;
const G={GR,NC,TMAX,PAS,L,B,TRAIT,EV,COURSES,FARF,BOURSE,PRIXE,STATS,HUM,court,rg,CHC:.3,
reunion:t=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/PAS),
debut:n=>{const u=n*PAS;return u+new Date(u+new Date(u).getTimezoneOffset()*6e4).getTimezoneOffset()*6e4},
heure:n=>((n%3)+3)%3*8,
prixR:k=>PRIXR[Marche.CARTES[k].st],
partant:(k,niv)=>{const c=Marche.CARTES[k],n=niv||[0,0,0];return{id:'ch',k,nom:c.nom,v:[0,-.012,-.002,.008,.018][c.st]+n[0]*.0065,r:.95,b:.95+n[2]*.14,g:1.05-n[1]*.12,t:[...new Set(c.dom.map(d=>DOMT[d]))]}},
/* les trois courses d’une réunion ; ch = {k,niv} pour le champion, engagé dans la dernière */
programme(n,ch,sans){const id=n+(ch?ch.k+ch.niv.join(''):'')+(sans?'s':'');if(memo[id])return memo[id];const r=rg(Math.imul(n,2654435761)^0x51ed27),rr=r,h=((n%3)+3)%3,l=COURSES.map((c,i)=>i).filter(i=>!COURSES[i].h||COURSES[i].h.includes(h)),b=[...Array(18).keys()];
 const pr=[];for(let j=0;j<3;j++){const i=j===1&&r()<.55?l.find(i=>COURSES[i].h&&!pr.includes(i))??l[r()*l.length|0]:l[r()*l.length|0];if(pr.includes(i)){j--;continue}pr.push(i)}
 for(let i=17;i>0;i--){const j=r()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}
 const gz=rg(Math.imul(n,40503)^0x7a11),gi=GROS[((n%7)+7)%7],bg=[...Array(18).keys()];for(let i=17;i>0;i--){const j=gz()*(i+1)|0;[bg[i],bg[j]]=[bg[j],bg[i]]}
 return memo[id]=[...pr,-1].map((c,j)=>{const gros=j===GR,NP=gros?10:4,r=gros?gz:rr,C=gros?gi:COURSES[c],P=(gros?bg.slice(0,10):b.slice(j*4,j*4+4)).map(i=>{const u=HUM[r()*5|0];return{...B[i],v:B[i].v+u[1],hum:u[0]}}),g=Math.imul(n*3+j+7,1597334677)|0,z=rg(g^0x3c6ef372),f0=[...FARF.keys()].sort(()=>z()-.5);
  if(ch&&gros)P[9]={...G.partant(ch.k,ch.niv),hum:'ton champion'};const X={C,P,j,g,gros};if(sans)return X;
  const m=rg(g^0x1234567),N=gros?1100:700,p=P.map(()=>Array(NP).fill(0)),q=FARF.map(()=>0);for(let i=0;i<N;i++){const R=court(P,C,m,{f:.55});R.ordre.forEach((a,k)=>p[a][k]++);FARF.forEach((F,k)=>q[k]+=F[1](R)?1:0)}
  X.p=p.map(a=>a.map(v=>(v+4)/(N+4*NP)));if(gros)X.cote=X.p.map(a=>({r:[demi(born(.9/a[0],1.25,60)),0,0,0,0,0,0,0,0,0],s:[demi(born((.9-a[1]*2-a[2])/a[0],1.1,35)),2,1,0,0,0,0,0,0,0]}));else X.cote=X.p.map(a=>({r:[demi(born(MAISON*(C.cote||1)/a[0],1.25,20)),0,0,0],s:[demi(born((MAISON*(C.cote||1)-a[1]*(C.deux||1)-a[2]*.5)/a[0],1.1,12)),C.deux||1,.5,0]}));
  const fi=f0.find(k=>q[k]/N>.1&&q[k]/N<.55)??9;X.farf={i:fi,t:FARF[fi][0],cote:demi(born(MAISON/((q[fi]+3)/(N+6)),1.25,12))};
  const E=['piment','cafe','carotte','raccourci','banane','sieste','frites','selfie'];X.main=[0,1,2].map(k=>({e:E[(k===1?4:k===0?0:0)+(k===2?z()*8|0:z()*4|0)],i:z()*NP|0}));for(let k=1;k<3;k++)while(X.main.slice(0,k).some(c=>c.i===X.main[k].i))X.main[k].i=(X.main[k].i+1)%NP;
  return X})},
joue(X,coup){const c=coup===undefined||coup===null?null:X.main[coup];return court(X.P,X.C,rg(X.g),{trace:1,coup:c?{...c,p:G.CHC}:null})},
/* le tiercé : les trois premiers, dans l’ordre ou non */
tierce(X,[a,b,c]){const p=X.p,z=X.z||(X.z=p.reduce((v,x,i)=>v+p.reduce((v,y,j)=>j===i?v:v+p.reduce((v,t,k)=>k===i||k===j?v:v+x[0]*y[1]*t[2],0),0),0)),w=p.map(v=>v[0]),o=(a,b,c)=>Math.sqrt(p[a][0]*p[b][1]*p[c][2]/z*w[a]*w[b]/(1-w[a])*w[c]/(1-w[a]-w[b])),d=o(a,b,c)+o(a,c,b)+o(b,a,c)+o(b,c,a)+o(c,a,b)+o(c,b,a);return[Math.floor(born(TO/o(a,b,c),20,600)),Math.floor(born(TD/d,5,150))]},
tiercer(S,n,tri,mise,t){mise=Math.floor(mise);const f=G.fiche(S,n),X=G.progr(S,n)[GR];if(f.t||new Set(tri).size!==3||!(mise>0)||mise>Math.min(TMAX,S.liards)||!G.ouvert(n,t)||G.scelle(f,GR))return false;S.liards-=mise;f.t={j:GR,tri:[...tri],mise,x:G.tierce(X,tri)};return true},
untierce(S,n,t){const f=G.fiche(S,n);if(!f.t||!G.ouvert(n,t)||G.scelle(f,GR))return false;S.liards+=f.t.mise;delete f.t;return true},
/* la musique : derniers classements, comme aux courses de chevaux */
musique(n){const m={};for(let k=1;k<=11;k++)for(const X of G.programme(n-k,null,true)){const o=court(X.P,X.C,rg(X.g)).ordre;o.forEach((a,p)=>{const id=X.P[a].id;(m[id]=m[id]||[]).length<4&&m[id].push(p+1)})}return m},
/* --- la partie --- */
etat(S){const g=S.gp=S.gp||{v:2,r:{},serie:0,tampons:0,champ:null,niv:{},vic:{},best:0,n:0};
 /* passage à quatre courses : on rend les mises déjà posées */
 if(g.v!==2){let x=0;for(const k in g.r){const f=g.r[k];if(f.fait>=3)f.fait=NC;else{for(const j in f.c)if(+j>=f.fait)x+=G.prixC(f,+j);for(const m of[...f.m,...f.f])if(m.j>=f.fait)x+=m.mise;if(f.fait){f.m=f.m.filter(m=>m.j<f.fait);f.f=f.f.filter(m=>m.j<f.fait);f.c={}}else delete g.r[k]}}S.liards+=x;g.rendu=x;g.v=2}return g},
fiche(S,n){const g=G.etat(S);return g.r[n]||(g.r[n]={m:[],f:[],c:{},ch:g.champ?{k:g.champ,niv:[...(g.niv[g.champ]||[0,0,0])]}:null,fait:0})},
/* on fige le champion de la réunion à venir dès qu’on y touche */
progr(S,n){const g=G.etat(S),f=g.r[n],c=f?f.ch:g.champ?{k:g.champ,niv:[...(g.niv[g.champ]||[0,0,0])]}:null;return G.programme(n,c)},
engage(S,n){const g=G.etat(S),f=G.fiche(S,n);if(f.t||f.m.some(m=>m.j===GR)||f.f.some(m=>m.j===GR)||f.c[GR]!==undefined)return false;f.ch=g.champ?{k:g.champ,niv:[...(g.niv[g.champ]||[0,0,0])]}:null;return true},
ouvert:(n,t)=>t<G.debut(n)&&G.reunion(t)===n-1,scelle:(f,j)=>f&&f.c[j]!==undefined,
parie(S,n,j,i,cote,mise,t){mise=Math.floor(mise);const f=G.fiche(S,n);if(!(mise>0)||mise>S.liards||!G.ouvert(n,t)||G.scelle(f,j))return false;const X=G.progr(S,n)[j];S.liards-=mise;
 if(cote==='f'){const e=f.f.find(m=>m.j===j);if(e)e.mise+=mise;else f.f.push({j,mise,x:X.farf.cote})}else{const e=f.m.find(m=>m.j===j&&m.i===i&&m.c===cote);if(e)e.mise+=mise;else f.m.push({j,i,c:cote,mise,x:X.cote[i][cote]})}return true},
annule(S,n,j,i,c,t){const f=G.fiche(S,n);if(!G.ouvert(n,t)||G.scelle(f,j))return false;const l=c==='f'?f.f:f.m,k=l.findIndex(m=>m.j===j&&(c==='f'||m.i===i&&m.c===c));if(k<0)return false;S.liards+=l[k].mise;l.splice(k,1);return true},
mises:(f,j)=>[...f.m,...f.f,...(f.t?[f.t]:[])].filter(m=>j===undefined||m.j===j).reduce((v,m)=>v+m.mise,0),
prixC:(f,j)=>Math.max(10,Math.ceil(G.mises(f,j)*.1)),
glisse(S,n,j,k,t){const f=G.fiche(S,n),p=G.prixC(f,j);if(!G.ouvert(n,t)||G.scelle(f,j)||S.liards<p)return false;S.liards-=p;f.c[j]=k;return true},
serie:s=>1+Math.min(5,s)*.03,
/* paie la course j d’une réunion passée ; ne paie jamais deux fois */
paie(S,n,j,res){const g=G.etat(S),f=G.fiche(S,n);if(f.fait>j)return f.l&&f.l[j];const X=G.progr(S,n)[j],rang=[];res.ordre.forEach((a,k)=>rang[a]=k);const b=G.serie(g.serie),l=[];let tot=0,mis=0,gagne=false;
 for(const m of f.m.filter(m=>m.j===j)){const v=Math.floor(m.mise*m.x[rang[m.i]]*(m.x[rang[m.i]]>1?b:1));l.push({nom:X.P[m.i].nom,i:m.i,c:m.c,mise:m.mise,rang:rang[m.i],v});tot+=v;mis+=m.mise;if(v>m.mise)gagne=true}
 for(const m of f.f.filter(m=>m.j===j)){const ok=FARF[X.farf.i][1](res),v=ok?Math.floor(m.mise*m.x*b):0;l.push({nom:X.farf.t,c:'f',mise:m.mise,ok,v});tot+=v;mis+=m.mise;if(ok)gagne=true}
 if(j===GR&&f.t){const q=f.t.tri,ex=q.every((a,k)=>rang[a]===k),ok=q.every(a=>rang[a]<3),v=ok?Math.floor(f.t.mise*f.t.x[ex?0:1]*b):0;l.push({nom:'Tiercé : '+q.map(a=>X.P[a].nom).join(', '),c:'t',mise:f.t.mise,ok,ex,v});tot+=v;mis+=f.t.mise;if(ok)gagne=true}
 const s0=g.serie;if(mis)g.serie=gagne?g.serie+(X.C.serie||1):0;
 let bourse=0;if(j===GR&&f.ch){bourse=BOURSE[rang[9]];if(!rang[9])g.vic[f.ch.k]=(g.vic[f.ch.k]||0)+1}
 S.liards+=tot+bourse;g.best=Math.max(g.best,tot-mis);f.fait=j+1;const o={l,tot,mis,bourse,rch:j===GR&&f.ch?rang[9]:null,b,s0,s1:g.serie,ordre:res.ordre,nom:X.C.n};(f.l=f.l||[])[j]=o;
 if(j===NC-1){g.n++;g.tampons++;o.tampon=g.tampons;if(g.tampons>=6){g.tampons=0;S.gratuit++;o.cornet=1}for(const k in g.r)if(+k<n-4)delete g.r[k]}return o},
recrute(S,k){const g=G.etat(S),p=g.niv[k]?0:G.prixR(k);if(!Marche.vu(S,k)||S.liards<p||g.champ===k)return false;S.liards-=p;g.niv[k]=g.niv[k]||[0,0,0];g.champ=k;return true},
entraine(S,q){const g=G.etat(S),v=g.champ&&g.niv[g.champ];if(!v||v[q]>=5||S.liards<PRIXE[v[q]])return false;S.liards-=PRIXE[v[q]];v[q]++;return true}};
R.Courses=G;if(typeof module!=='undefined')module.exports=G})(typeof window!=='undefined'?window:globalThis);
