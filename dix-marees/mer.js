/* Dix Marées : la carte, la pêche et l'économie, sans affichage (testable avec Node) */
if(typeof require!='undefined'&&typeof NUT=='undefined')Object.assign(globalThis,require('./nutons.js'));
const COL=27,LIG=19,NC=COL*LIG,MAISON=17*COL+13,JOURS=10;
const has=s=>{let h=1779033703;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19}return h>>>0};
const alea=s=>{let a=has(s);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mel=(l,r)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
/* cases hexagonales, un rang sur deux décalé d'une demi-case */
const lc=i=>[i%COL,Math.floor(i/COL)];
const VOIS=[...Array(NC)].map((_,i)=>{const[c,l]=lc(i),d=l&1?[[1,0],[-1,0],[0,-1],[1,-1],[0,1],[1,1]]:[[1,0],[-1,0],[-1,-1],[0,-1],[-1,1],[0,1]];return d.map(([a,b])=>[c+a,l+b]).filter(([a,b])=>a>=0&&b>=0&&a<COL&&b<LIG).map(([a,b])=>b*COL+a)});
const dist=(a,b)=>{const[c,l]=lc(a),[d,m]=lc(b),q=c-(l-(l&1))/2,s=d-(m-(m&1))/2;return(Math.abs(q-s)+Math.abs(l-m)+Math.abs(q+l-s-m))/2};
const autour=(i,r)=>{const o=[];for(let k=0;k<NC;k++)if(dist(i,k)<=r)o.push(k);return o};

/* les 9 cases de la Pêche : poissons, ou crabes en négatif */
const NEUF=[0,-1,-2,1,2,3,5,8,15];
const GEANTS=[[170,'un calamar géant'],[169,'une pieuvre géante'],[87,'un requin affamé'],[253,'un marsouin farceur'],[320,'un homard bleu'],[54,'un phoque aux défenses de glace'],[289,'une carpe à chapeau'],[72,'une anguille interminable'],[176,'un saumon voyageur'],[361,'une méduse de verre'],[280,'une huître à perle'],[51,'le roi des harengs']];
const LEGENDES=[[296,'cale +30','La baleine d’Ostende porte tes caisses sur son dos : 30 places de plus en cale.'],[397,'+4 milles','Le requin pèlerin t’ouvre la route : 4 milles de plus par jour.'],[93,'vue +2','La lumière d’Opale éclaire la mer : tu vois 2 cases plus loin.'],[190,'pêche +25 %','La grande vague pousse les bancs vers toi : 25 % de poissons en plus.'],[398,'filet +1 crabe','Les feux de Saint-Elme font peur aux crabes : ton filet en supporte un de plus.']];
const EQUIP={
 314:['Petite pêche','Les prises de 1, 2 ou 3 poissons en rapportent 2 de plus.'],252:['Bon courant','2 milles de plus par jour.'],279:['Vigie','Tu vois une case plus loin.'],
 355:['Double maille','Le filet supporte un crabe de plus.'],168:['Fouineur','Montre où se cachent les 2 crabes avant chaque coup de filet.'],255:['Bien rangé','15 places de plus en cale.'],
 211:['Bonne criée','Tout se vend 1 liard de plus.'],317:['Hotte de secours','Si le filet se déchire, tu sauves la moitié de la pêche.'],384:['Lanterne','Tomber en panne ne coûte plus rien, et la brume ne gêne plus.'],
 328:['Chineuse','Les épaves rapportent le double.'],183:['Qui s’y frotte','La case à 2 crabes n’en compte plus qu’un.'],150:['Quand elle passe, ça mord','La case vide rapporte 4 poissons.']};
const EQ=Object.keys(EQUIP).map(Number),EQMAX=3;
const CAPS={poupoune:['Poupoune','Prévoyante : 20 liards de plus au départ.',0],poupette:['Poupette','Yeux perçants : voit une case plus loin.',500],gruszka:['Gruszka','Pattes marines : 2 milles de plus par jour.',1300],poupka:['Poupka','Dure en affaires : tout coûte 20 % de moins au chantier.',2600],toupie:['Toupie','Tourne et retourne : le premier coup de filet de chaque coin est gratuit.',4300],pianka:['Pianka','Chat noir, porte-bonheur : le premier filet déchiré de la partie est recousu aussitôt.',6500]};
const UP={moteur:['Moteur',[11,14,17,21],[25,70,150],v=>v+' milles'],filet:['Filet',[3,4,5],[45,130],v=>v+'e crabe'],cale:['Cale',[25,45,80,140],[20,60,130],v=>v+' poissons'],coque:['Coque',[1,2,3],[30,110],v=>['','côte seulement','large, prises ×2','grand large, prises ×3'][v]],lunette:['Longue-vue',[2,3,4],[20,60],v=>'voit à '+v+' cases'],sonar:['Sonar',[0,1,2],[40,120],v=>v?`${v} case${v>1?'s':''} montrée${v>1?'s':''}`:'éteint']};
const METEO={calme:['Mer calme','Rien à signaler.'],vent:['Vent portant','3 milles de plus aujourd’hui.'],brume:['Brume','Tu découvres la carte une case moins loin.'],maree:['Grande marée','Chaque prise rapporte 50 % de poissons en plus.'],crabes:['Crabes de sortie','Quand tu pêches, la case vide cache un crabe de plus.'],ducasse:['Jour de ducasse','Chaque poisson se vend 1 liard de plus.'],solde:['Chantier en fête','Les améliorations du bateau sont à moitié prix.']};
const NOMS={maison:'Port-lez-Nutons',ports:['Le Crabottin','Brise-Lames','Port-Hareng','L’Anse aux Moules','Sainte-Bourriche','Le Bout du Quai','Port-la-Brume','Les Deux Bouées']};
const RANGS=[[0,'Marin d’eau douce'],[350,'Matelot'],[700,'Patron pêcheur'],[1100,'Loup de mer'],[1600,'Amiral des Nutons'],[2300,'Légende vivante des quais']];

function carte(g){const r=alea(g+'carte'),fa=[...Array(5)].map(()=>[r()*6.3,r()*6.3,.25+r()*.35,.25+r()*.4]),br=(c,l)=>fa.reduce((s,[a,b,x,y])=>s+Math.sin(c*x+a)*Math.cos(l*y+b),0)/2.2;
  const terre=Array(NC).fill(0),z=Array(NC).fill(0);
  for(let i=0;i<NC;i++){const[c,l]=lc(i);if(l==18||l==17&&i!=MAISON&&(br(c,l)>-.1||Math.abs(c-13)<3))terre[i]=1}
  let k=0;while(k<11){const i=r()*NC|0,[c,l]=lc(i);if(l>14||l<1||dist(i,MAISON)<4||autour(i,2).some(j=>terre[j]))continue;terre[i]=2;for(const v of VOIS[i])if(r()<.42)terre[v]=2;k++}
  // mer atteignable depuis la maison
  const d={[MAISON]:0},f=[MAISON];for(let n=0;n<f.length;n++)for(const v of VOIS[f[n]])if(!terre[v]&&d[v]==null){d[v]=d[f[n]]+1;f.push(v)}
  for(let i=0;i<NC;i++){if(terre[i])continue;if(d[i]==null){terre[i]=2;continue}const q=dist(i,MAISON)+br(...lc(i))*1.6;z[i]=q<7.2?1:q<12.2?2:3}
  const mer=f.filter(i=>i!=MAISON),P={},pris=(i,m)=>Object.keys(P).some(j=>dist(+j,i)<m),pose=(n,t,m,ok,fait)=>{let c=0;for(const i of mel(mer,r)){if(c>=n)break;if(pris(i,m)||!ok(i))continue;P[i]={t,...fait?.(i,c)};c++}return c};
  const np=mel(NOMS.ports,r);P[MAISON]={t:'port',n:String(g).includes('~')?np[7]:NOMS.maison,p:2};let q=0;const port=(ok,p)=>{for(const m of[7,5,3])if(pose(1,'port',m,i=>ok(i)&&VOIS[i].some(v=>terre[v]),()=>({n:np[q],p}))){q++;return}pose(1,'port',3,ok,()=>({n:np[q++],p}))};
  port(i=>z[i]==1&&d[i]>4,2);port(i=>z[i]==2&&lc(i)[0]<12,3);port(i=>z[i]==2&&lc(i)[0]>14,3);port(i=>z[i]==3,4);
  const lg=mel([0,1,2,3,4],r);let e=0;pose(2,'leg',5,i=>z[i]==2&&d[i]>6,()=>({q:lg[e++]}));pose(3,'leg',4,i=>z[i]==3&&d[i]>11,()=>({q:lg[e++]}));
  pose(1,'banc',2,i=>d[i]==2,i=>({s:5,z:1}));pose(3,'banc',2,i=>d[i]>2&&d[i]<=5&&z[i]==1,i=>({s:5,z:1}));
  pose(5,'epave',3,i=>d[i]>3,i=>({l:Math.round((12+r()*14)*[0,1,1.8,3][z[i]])}));pose(3,'epave',3,i=>z[i]>1,i=>({l:Math.round((14+r()*14)*[0,1,1.8,3][z[i]])}));
  const eq=mel(EQ,r);let m=0;pose(4,'ile',3,i=>d[i]>4,()=>({e:eq[m++]}));pose(4,'phare',4,i=>d[i]>3&&VOIS[i].some(v=>terre[v]));pose(5,'bout',3,i=>d[i]>3);
  pose(44,'banc',2,i=>1,i=>({s:5,z:z[i],r:r()<.16}));
  return{terre,z,P,mout:eq.slice(4)}}

const CART=new Map;const carteDe=g=>{if(!CART.has(g))CART.set(g,carte(g));return CART.get(g)};
const nouv=(g,cap='poupoune',jour='',inf=0)=>{const K=carteDe(String(g)),P={g:String(g),cap,jour,j:1,pos:MAISON,port:MAISON,l:cap=='poupoune'?40:20,up:{moteur:0,filet:0,cale:0,coque:0,lunette:0,sonar:0},eq:[],leg:[],gea:{},vu:{},st:{},pris:{},mi:0,filet:0,cr:0,n:0,gagne:0,fini:0,tot:0,dech:0,choix:null,coups:0};if(inf){P.inf=1;P.mer=1}P.choix=mel(EQ,alea(g+'mousse')).slice(0,3);matin(P);return P};
const rnd=P=>alea(`${P.g}n${P.n++}`);
const a=(P,e)=>P.eq.includes(e),leg=(P,q)=>P.leg.filter(x=>x==q).length;
/* mode infini : moteur, filet et cale continuent de monter, le sonar gagne un cran ; une mer de plus = des prix et des prises plus gros, et plus de crabes */
const PLUS={moteur:[2,1.7,99],filet:[1,2,99],cale:[60,1.6,99],sonar:[1,2.5,3]},valU=(k,u)=>{const l=UP[k][1];return l[u]??l.at(-1)+PLUS[k][0]*(u-l.length+1)},val=(P,k)=>valU(k,P.up[k]),upMax=(P,k)=>P.inf&&PLUS[k]?PLUS[k][2]:UP[k][1].length-1;
const finJ=P=>P.inf?Infinity:JOURS,numMer=P=>P.mer||1;
const meteo=(P,j)=>{if(j==1)return'calme';const r=alea(P.g+'m'+j),k=Object.keys(METEO);return r()<.3?'calme':k[1+(r()*(k.length-1)|0)]};
const milMax=P=>val(P,'moteur')+(a(P,252)?2:0)+(P.cap=='gruszka'?2:0)+leg(P,1)*4+(meteo(P,P.j)=='vent'?3:0);
const cale=P=>val(P,'cale')+(a(P,255)?15:0)+leg(P,0)*30,lim=P=>val(P,'filet')+(a(P,355)?1:0)+leg(P,4);
const vue=P=>val(P,'lunette')+(a(P,279)?1:0)+(P.cap=='poupette'?1:0)+leg(P,2)*2-(meteo(P,P.j)=='brume'&&!a(P,384)?1:0);
const prixP=(P,i,j=P.j)=>{const K=carteDe(P.g),p=K.P[i].p,r=alea(`${P.g}c${i}j${j}`)();return Math.max(1,p+(j==1?0:r<.28?-1:r>.72?1:0)+(meteo(P,j)=='ducasse'?1:0)+(a(P,211)?1:0)+numMer(P)-1)};
const coutUp=(P,k)=>{const u=P.up[k],t=UP[k][2],c=u>=upMax(P,k)?null:t[u]??t.at(-1)*PLUS[k][1]**(u-t.length+1);return c==null?null:Math.round(c*(P.cap=='poupka'?.8:1)*(meteo(P,P.j)=='solde'?.5:1))};
const mousse=P=>{const K=carteDe(P.g),l=K.mout.filter(e=>!P.eq.includes(e));return l.length?l[(P.j+P.pos)%l.length]:null},coutM=P=>25+P.eq.length*25;
function voir(P){const neuf=[];for(const i of autour(P.pos,vue(P)))if(!P.vu[i]){P.vu[i]=1;neuf.push(i)}return neuf}
const RESERVE=3,garde=P=>P.j<finJ(P)?Math.min(RESERVE,P.mi):0;
function matin(P){P.mi=milMax(P)+(P.rs||0);P.cr=0;P.grille=null;voir(P)}
const stock=(P,i)=>Math.max(0,Math.min(5,5-(P.st[i]?Math.max(0,P.st[i][0]-(P.j-P.st[i][1])*2):0)));
const pass=(P,i)=>{const K=carteDe(P.g);return!K.terre[i]&&K.z[i]<=val(P,'coque')||K.P[i]?.t=='port'&&K.z[i]<=val(P,'coque')||i==MAISON};
/* plus courts chemins dans la mer connue */
function chemins(P,de=P.pos){const d={[de]:0},pr={},f=[de];for(let n=0;n<f.length;n++)for(const v of VOIS[f[n]])if(d[v]==null&&P.vu[v]&&pass(P,v)){d[v]=d[f[n]]+1;pr[v]=f[n];f.push(v)}return{d,pr}}
const route=(P,i)=>{const{d,pr}=chemins(P);if(d[i]==null)return null;const l=[];for(let k=i;k!=P.pos;k=pr[k])l.unshift(k);return l};
const retour=(P,de=P.pos)=>{const K=carteDe(P.g),{d}=chemins(P,de);let b=null,m=1e9;for(const i in d)if(K.P[i]?.t=='port'&&d[i]<m){m=d[i];b=+i}return{i:b,d:m}};
/* un pas : renvoie ce qu'on trouve */
function pas(P,i){if(P.fini||P.mi<1||!VOIS[P.pos].includes(i)||!pass(P,i))return null;P.pos=i;P.mi--;P.grille=null;P.coups=0;const R={neuf:voir(P)},K=carteDe(P.g),o=K.P[i];
  if(o){R.o=o;if(o.t=='port'){P.port=i;P.cr=0}
    if(!P.pris[i]){if(o.t=='epave'){R.l=o.l*(a(P,328)?2:1);P.l+=R.l;P.gagne+=R.l;P.pris[i]=1}
      if(o.t=='phare'){P.pris[i]=1;let n=0;for(const k of autour(i,5))if(!P.vu[k]){P.vu[k]=1;n++}R.n=n}
      if(o.t=='bout'){P.pris[i]=1;const c=Object.keys(K.P).map(Number).filter(k=>!P.vu[k]&&(K.P[k].t=='leg'||K.P[k].t=='port')).sort((x,y)=>dist(i,x)-dist(i,y))[0];if(c!=null){for(const k of autour(c,1))P.vu[k]=1;R.c=c}else{R.l=20;P.l+=20;P.gagne+=20}}
      if(o.t=='ile')R.e=P.eq.includes(o.e)?(K.mout.find(e=>!P.eq.includes(e))??null):o.e}}
  return R}
function embarque(P,e,ote){if(P.eq.includes(e))return 0;if(ote)P.eq=P.eq.filter(x=>x!=ote);if(P.eq.length>=EQMAX)return 0;P.eq.push(e);if(P.choix)P.choix=null;const o=carteDe(P.g).P[P.pos];if(o?.t=='ile')P.pris[P.pos]=1;if(e==252)P.mi+=2;voir(P);return 1}
/* ---- la pêche ---- */
function grille(P){const o=carteDe(P.g).P[P.pos];if(o?.t!='banc')return null;const r=rnd(P),l=[...NEUF],m=meteo(P,P.j);if(o.r)l[3]=15;if(m=='crabes'&&!a(P,150))l[0]=-1;else if(a(P,150))l[0]=4;if(o.z==3&&!o.r)l[3]=-1;if(P.inf)for(const i of[3,4,5].filter(i=>l[i]>0&&l[i]<4).slice(0,Math.min(2,numMer(P)>>1)))l[i]=-1;const c=mel(l,r),mo=mel([0,1,2,3,4,5,6,7,8],r).slice(0,val(P,'sonar'));if(a(P,168)){const k=c.indexOf(-2);if(!mo.includes(k))mo.push(k)}
  P.grille={c,mo,ge:mel(GEANTS,r)[0][0]};return P.grille}
const coutCoup=P=>P.cap=='toupie'&&!P.coups?0:1;
function tire(P,k){const o=carteDe(P.g).P[P.pos],G=P.grille;if(!G||P.mi<coutCoup(P)||stock(P,P.pos)<1)return null;P.mi-=coutCoup(P);P.coups++;const s=P.st[P.pos];P.st[P.pos]=[5-stock(P,P.pos)+1,P.j];
  const v=G.c[k],R={k,v,c:G.c,n:0};
  if(v<0){R.cr=v==-2&&a(P,183)?1:-v;P.cr+=R.cr}
  else if(v){let n=v;if(v<=3&&a(P,314))n+=2;n=Math.round(n*o.z*(meteo(P,P.j)=='maree'?1.5:1)*(1+.25*leg(P,3))*(1+.25*(numMer(P)-1)));const pl=cale(P)-P.filet;R.perdu=Math.max(0,n-pl);R.n=Math.min(n,pl);P.filet+=R.n;P.tot+=R.n;if(v==15){R.ge=G.ge;R.nv=!P.gea[G.ge];P.gea[G.ge]=(P.gea[G.ge]||0)+1}}
  P.grille=null;if(P.cr>=lim(P)){if(P.cap=='pianka'&&!P.dech){P.dech=1;P.cr=0;R.cousu=1}else{P.dech++;R.dech=P.filet;P.filet=a(P,317)?Math.floor(P.filet/2):0}}return R}
/* ---- les Légendes : trouver 3 signes sans déchirer le filet ; les cases ne se remélangent pas ---- */
function defi(P){if(!P.defi||P.defi.i!=P.pos)P.defi={i:P.pos,c:mel([1,1,1,1,1,-1,-1,-1,0],rnd(P)),o:[],s:0};return P.defi}
function signe(P,k){const D=P.defi;if(!D||D.o.includes(k)||P.mi<1)return null;P.mi--;D.o.push(k);const v=D.c[k],R={k,v};if(v>0)D.s++;if(v<0){P.cr++;if(P.cr>=lim(P)){if(P.cap=='pianka'&&!P.dech){P.dech=1;P.cr=0;R.cousu=1}else{P.dech++;R.dech=P.filet;P.filet=a(P,317)?Math.floor(P.filet/2):0;P.defi=null}}}
  if(D.s>=3){const q=carteDe(P.g).P[P.pos].q;P.leg.push(q);P.pris[P.pos]=1;P.defi=null;R.leg=q;R.l=60;P.l+=60;P.gagne+=60;if(q==1)P.mi+=4;voir(P)}return R}
/* ---- au port ---- */
const auPort=P=>carteDe(P.g).P[P.pos]?.t=='port';
function vend(P){if(!auPort(P)||!P.filet)return 0;const l=P.filet*prixP(P,P.pos);P.l+=l;P.gagne+=l;P.filet=0;return l}
function ameliore(P,k){const c=coutUp(P,k);if(!auPort(P)||c==null||P.l<c)return 0;P.l-=c;const av=milMax(P);P.up[k]++;P.mi+=milMax(P)-av;voir(P);return 1}
function recrute(P,e,ote){const c=coutM(P);if(P.l<c||e==null)return 0;const n=P.eq.length;if(!embarque(P,e,ote))return 0;P.l-=c;return 1}
/* l'estaminet : pour 2 milles, une rumeur révèle un endroit encore caché, plutôt proche */
const RUM=2,secrets=P=>{const k=carteDe(P.g).P;return Object.keys(k).map(Number).filter(i=>!P.vu[i]&&(k[i].t!='banc'||k[i].r)&&k[i].t!='bout')};
function rumeur(P){const l=secrets(P);if(!auPort(P)||P.mi<RUM||!l.length)return null;const r=rnd(P),k=carteDe(P.g).P,pd=l.map(i=>({leg:3,port:2.5,epave:2,ile:2,phare:1.5,banc:1})[k[i].t]/(3+dist(P.pos,i)));let x=r()*pd.reduce((a,b)=>a+b),n=0;while(n<l.length-1&&(x-=pd[n])>0)n++;const i=l[n];P.mi-=RUM;for(const j of autour(i,1))P.vu[j]=1;
  const[a,b]=xyH(P.pos),[c,d]=xyH(i),an=Math.atan2(d-b,c-a)/Math.PI*4;return{i,o:k[i],qui:[378,332,319,369,181][r()*5|0],d:dist(P.pos,i),dir:['à l’est','au sud-est','au sud','au sud-ouest','à l’ouest','au nord-ouest','au nord','au nord-est'][(Math.round(an)+8)%8]}}
const xyH=i=>{const[c,l]=lc(i);return[(c+(l&1)*.5)*1.732,l*1.5]};
/* fin de journée. raison : port, filet, panne */
function nuit(P,raison='port'){const R={raison,j:P.j};if(raison=='panne'){if(!a(P,384)){R.f=Math.ceil(P.filet/2);P.filet-=R.f;R.l=Math.min(P.l,10);P.l-=R.l}}
  P.rs=raison=='port'?garde(P):0;R.rs=P.rs;
  if(raison!='port'){P.pos=retour(P).i??P.port;P.port=P.pos}
  if(P.j>=finJ(P)){R.v=vend(P);P.fini=1;R.fin=1;return R}P.j++;P.defi=null;P.coups=0;matin(P);return R}
const explore=P=>{const K=carteDe(P.g);let n=0,t=0;for(let i=0;i<NC;i++)if(!K.terre[i]){t++;n+=!!P.vu[i]}return Math.round(n/t*100)};
const renom=P=>{const o={liards:P.gagne,geants:Object.keys(P.gea).length*20,legendes:P.leg.length*80,carte:explore(P)*2};return{...o,t:o.liards+o.geants+o.legendes+o.carte}};
/* ---- mode infini : prolonger, changer de mer, compter la renommée de chaque mer ---- */
const prolonge=P=>{P.inf=1;P.mer=1;P.jour='';P.fini=0;P.cp=1;P.j++;P.defi=null;P.coups=0;P.rs=0;matin(P);return P};
const legIci=P=>{const k=carteDe(P.g).P;return Object.keys(k).filter(i=>k[i].t=='leg'&&P.pris[i]).length};
const peutPartir=P=>P.inf&&auPort(P)&&(legIci(P)>0||explore(P)>=50);
const renomMer=P=>P.cp?0:Math.min(1000,P.gagne-(P.g0||0)+legIci(P)*80+explore(P)*2);
function partir(P){if(!peutPartir(P))return null;const t=renomMer(P);vend(P);P.mer++;P.g=P.g.split('~')[0]+'~'+P.mer;P.g0=P.gagne;P.cp=0;P.pos=P.port=MAISON;P.vu={};P.st={};P.pris={};P.defi=null;P.coups=0;P.cr=0;P.rs=0;P.j++;matin(P);return t}
const rang=t=>RANGS.filter(r=>t>=r[0]).at(-1)[1];
if(typeof module!='undefined')module.exports={prolonge,partir,peutPartir,renomMer,legIci,valU,upMax,numMer,rumeur,secrets,garde,RESERVE,NUT,COL,LIG,NC,MAISON,JOURS,VOIS,dist,carteDe,nouv,pas,route,retour,chemins,grille,tire,defi,signe,vend,ameliore,recrute,embarque,nuit,renom,rang,explore,stock,lim,cale,vue,milMax,prixP,coutUp,mousse,coutM,auPort,UP,EQ,GEANTS,LEGENDES,EQUIP,CAPS,coutCoup,alea,meteo,pass};
