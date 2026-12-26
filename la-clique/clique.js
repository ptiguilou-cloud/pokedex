/* La Clique : auras, déclics, butin et failles, sans affichage (testable avec Node) */
if(typeof require!='undefined'&&typeof NUT=='undefined')Object.assign(globalThis,require('./nutons.js'));
const has=s=>{let h=1779033703;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19}return h>>>0};
const alea=s=>{let a=has(s);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mel=(l,r)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
/* domaine : nom, couleur, ce que fait l'aura, [dégâts, rayon, cadence], nom du déclic, ce que fait le déclic */
const DOM={
 flamme:['Braise','#ff6a2b','frappe plus fort, et fait paniquer par moments',[1.3,1,1],'Brandon','explose et brûle tout autour'],
 onde:['Marée','#2f86ff','chaque touche repousse, et soigne un peu toute la clique',[1.25,1.05,1],'Vague','repousse, blesse et te soigne'],
 foudre:['Orage','#e8b400','bat très vite, et paralyse par moments',[1.15,1,1.4],'Éclair','saute sur 3 ennemis, et chacun compte comme une touche'],
 ciel:['Vent','#59b9f0','très grande aura, qui ramène les ennemis vers son centre',[.98,1.35,1],'Bourrasque','aspire les ennemis au même endroit'],
 terre:['Terril','#9a6b43','petite aura, gros dégâts, et assomme par moments',[1.42,.8,.9],'Éboulis','assomme et blesse fort'],
 sylve:['Bocage','#37a354','ralentit, et enracine sur place par moments',[1.3,1.1,1],'Ronces','laisse un buisson qui a sa propre aura'],
 givre:['Frimas','#5fd0e2','ralentit beaucoup, et gèle par moments',[1.2,1.05,1],'Gel','fige l’ennemi, qui prend alors 50 % de dégâts en plus'],
 astre:['Lumière','#f2a922','te donne un bouclier et éblouit : les ennemis frappent 35 % moins fort',[1.15,1.15,1],'Halo','toute la clique bat plus vite pendant 3 s'],
 ombre:['Nuit','#6a55a0','maudit (+20 % de dégâts subis), et met en fuite par moments',[1.08,1,1],'Reflet','l’ennemi vaincu se bat pour toi pendant 8 s'],
 guerre:['Force','#c43347','une fois sur six, coup double qui envoie valser',[1,.9,1],'Coup de géant','un seul coup, énorme'],
 esprit:['Sortilège','#b45be0','touche même les ennemis lointains, et endort par moments',[.85,1.2,1.05],'Sort','change l’ennemi en têtard sans défense'],
 chaos:['Carnaval','#ee3f92','plus de chances de déclic, et fait danser sur place par moments',[.98,1,1.1],'Masqué','un petit masqué te rejoint avec sa propre aura']};
/* allure : la façon de se battre que donne le premier domaine */
const ALLU={flamme:['Charge','Il traverse le paquet en ligne droite, souffle un peu, puis recommence.'],onde:['Balayage','Il va et vient devant toi, face aux ennemis, et les repousse.'],foudre:['Zigzag','Il saute d’un ennemi à l’autre sans s’arrêter.'],ciel:['Grands huit','Il dessine des huit autour de toi et rabat les ennemis.'],terre:['Rempart','Il se plante entre toi et la horde, et attire les coups sur lui.'],sylve:['Embuscade','Il s’installe au plus épais du paquet, puis change de coin.'],givre:['Patinage','Il tourne autour d’un paquet pour l’enfermer.'],astre:['Veilleur','Il court vers le Nuton le plus mal en point, et relève trois fois plus vite ceux qui sont à terre.'],ombre:['Par derrière','Il disparaît, puis surgit dans le dos du plus costaud.'],guerre:['Grand bond','Il saute sur le plus costaud et fait valser ses voisins en retombant.'],esprit:['Spirale','Il s’éloigne et revient en tournant autour de toi.'],chaos:['Ricochet','Il rebondit partout, comme une balle.']};
/* bulles à ramasser en passant dessus */
const BULLE={eclat:['Tambour battant','Les auras battent deux fois plus vite pendant 6 s.','#ffd84d'],geant:['Auras géantes','Les auras sont une fois et demie plus grandes pendant 8 s.','#b45be0'],boum:['Pétard','Tout explose autour de toi.','#ff6a2b'],frite:['Cornet de frites','Rend 35 % de PV à toute la clique et relève les Nutons à terre.','#5fe08a']};
/* partitions : elles changent les notes du fifre jusqu'à la fin de la faille */
const PART={accord:['Accord','Une note de plus à chaque tir.','#ff4f93',4],rebond:['Rebond','Les notes rebondissent sur un ennemi de plus.','#2f86ff',4],perce:['Perçante','Les notes traversent deux ennemis de plus.','#7d8f8a',3],braise:['Notes brûlantes','Les notes mettent le feu.','#ff6a2b',3],gel:['Notes glacées','Une note sur cinq gèle sa cible.','#5fd0e2',3],foudre:['Notes électriques','Une note sur trois saute sur deux voisins.','#e8b400',3],grosse:['Fortissimo','Notes plus grosses, 40 % de dégâts en plus.','#c43347',4],presto:['Presto','Tu joues 25 % plus vite, et la charge monte plus vite.','#37a354',4],retour:['Refrain','Les notes reviennent vers toi et frappent deux fois.','#b45be0',1]};
const PALIER=[25,60,110,180,270,400];
/* sorts : un par premier domaine. tai(r) = taille au rang r */
const SORT={flamme:['Rayon ardent','un long rayon brûle tout sur une ligne.',r=>330+75*r],onde:['Grande vague','une vague traverse la brume et emporte les ennemis.',r=>130+60*r],foudre:['Coup de tonnerre','la foudre tombe sur les plus costauds et les paralyse.',r=>66+18*r],ciel:['Tornade','un tourbillon se promène et aspire les ennemis.',r=>85+27*r],terre:['Grande secousse','le sol tremble autour de lui et assomme tout le monde.',r=>150+48*r],sylve:['Clairière','une zone soigne la clique et freine les ennemis de moitié.',r=>110+34*r],givre:['Patinoire','une grande plaque de glace ralentit énormément les ennemis.',r=>130+48*r],astre:['Phare','un rayon de lumière balaye tout autour de lui et éblouit.',r=>190+58*r],ombre:['Puits d’ombre','un trou noir rassemble les ennemis, puis éclate.',r=>120+38*r],guerre:['Grande baffe','un revers géant envoie valser tout ce qui est devant lui.',r=>165+48*r],esprit:['Feux follets','des feux follets poursuivent les ennemis un par un.',r=>4+3*r],chaos:['Bal masqué','les ennemis dansent sur place au milieu des confettis.',r=>110+38*r]};
const ROM=['–','I','II','III','IV'],ETN=5;
/* meneur : le premier Nuton de la clique, son premier domaine aide tout le monde */
const MENE={flamme:['Ardeur','12 % de dégâts en plus pour toute la clique.'],onde:['Marée montante','toute la clique regagne 1 % de PV par seconde.'],foudre:['Électricité','20 % de chances de déclic en plus pour toute la clique.'],ciel:['Grand air','les auras de toute la clique sont 12 % plus grandes.'],terre:['Bonne assise','toi et toute la clique avez 25 % de PV en plus.'],sylve:['Racines','les Nutons à terre se relèvent deux fois plus vite.'],givre:['Bise du Nord','les ennemis courent 10 % moins vite.'],astre:['Protection','tu reçois un bouclier de 12 % de tes PV toutes les 8 secondes.'],ombre:['Coup de grâce','20 % de dégâts en plus sur les ennemis à moins de la moitié de leurs PV.'],guerre:['Tête haute','25 % de dégâts en plus sur les chefs et le gardien.'],esprit:['Bon sort','les déclics font 25 % de dégâts en plus.'],chaos:['Cortège','un petit masqué te rejoint toutes les 7 secondes.']};
const DK=Object.keys(DOM),LIG=NUTONS.filter(n=>n.st==1).map(n=>n.num),LEG=NUTONS.filter(n=>n.st==4).map(n=>n.num);
const long=b=>{let k=1,n=NUT[b];while(n.ev){n=NUT[n.ev];k++}return k},seuils=b=>NUT[b].st==4?[]:long(b)==3?[4,10]:long(b)==2?[6]:[];
const stade=(b,x)=>seuils(b).filter(s=>x>=s).length,forme=(b,x)=>{let n=NUT[b];for(let i=stade(b,x);i>0;i--)n=NUT[n.ev];return n};
/* rang du sort : 0 avant la première évolution, puis +1 par évolution (dernière forme = 2), +1 à la première étoile, +1 à la cinquième */
const rangS=(b,u)=>{const n=seuils(b).length,st=stade(b,u.x),e=u.et||0;return Math.min(4,(NUT[b].st==4||!n?2:st==0?0:st==n?2:1)+(e>=1)+(e>=ETN))},puiS=u=>1+.12*(u.et||0),recS=u=>18*((u.et||0)>=3?.75:1);
const PRES={};for(const b of[...LIG,...LEG]){let n=NUT[b];while(n.ev)n=NUT[n.ev];PRES[b]=n.s[3]>n.s[1]}
/* ---- équipement ---- */
const PLACES={fifre:'Fifre',chapeau:'Chapeau',cape:'Cape',tambour:'Tambour',grigri:'Gri-gri'},PK=Object.keys(PLACES);
const RAR=[['Commun','#7d8f8a',1],['Rare','#2f7fd6',1.12],['Épique','#a24be0',1.26],['Légendaire','#e0851a',1.42]];
const QUAL={deg:['dégâts des auras',6,12],ray:['rayon des auras',4,8],cad:['cadence des auras',5,10],dec:['chances de déclic',8,16],puis:['dégâts des déclics',12,24],pv:['PV',8,16],vit:['vitesse de marche',4,8],but:['chances de butin rare',8,16]};for(const d of DK)QUAL['d_'+d]=['dégâts '+DOM[d][0],12,24];
const NOMS={fifre:['Fifre en buis','Fifre de Dunkerque','Flûteau des marais','Fifre à deux voix'],chapeau:['Chapeau à plumes','Bicorne de tambour-major','Gibus fleuri','Bonnet de pêcheur'],cape:['Ciré jaune','Clet’che rapiécée','Cape de brume','Manteau de géant'],tambour:['Tambour de garde','Grosse caisse','Caisse claire','Tambour de mine'],grigri:['Médaille de ducasse','Grelot de cuivre','Patte de lapin en bois','Bouton de nacre']};
/* pouvoirs légendaires : ils changent les règles */
const POUV={
 croisee:['fifre','Fifre des carrefours','Les ennemis pris dans deux auras prennent 80 % de dégâts en plus, au lieu de 25 %.'],
 heritage:['chapeau','Chapeau du tonton','Tes petits masqués prennent l’aura de ton Nuton le plus fort.'],
 double:['tambour','Double caisse','Une touche sur cinq compte trois fois.'],
 geant:['cape','Carcasse de géant','Le meneur de ta clique devient géant : aura une fois et demie plus grande, deux fois plus de dégâts.'],
 puces:['grigri','Boîte à masques','Trois petits masqués t’accompagnent en permanence.'],
 paraton:['chapeau','Paratonnerre à plumes','Tes éclairs sautent sur 3 ennemis de plus.'],
 fourneau:['tambour','Tambour de braise','Tes brandons laissent un feu au sol pendant 4 s.'],
 neige:['grigri','Boule à neige','Un ennemi gelé qui tombe éclate en grêle et blesse ses voisins.'],
 duo:['cape','Cape du duo','Avec 3 Nutons ou moins, ils font 2,6 fois plus de dégâts.'],
 arc:['cape','Clet’che arc-en-ciel','8 % de dégâts en plus par domaine différent dans la clique.'],
 confrerie:['tambour','Tambour de confrérie','Les Nutons de ton domaine le plus présent ont 60 % de chances de déclic en plus.'],
 long:['fifre','Fifre au long souffle','Le rassemblement dure 6 s et revient deux fois plus vite.'],
 rhume:['cape','Rhume de brume','Un ennemi maudit ou en feu qui tombe passe son mal à ses voisins et les blesse.'],
 poupoune:['grigri','Grelot de Poupoune','La chatte Poupoune saute sur le plus gros ennemi toutes les 5 s.'],
 chaine:['fifre','Fifre des farandoles','Les réactions en chaîne ne s’essoufflent presque plus, et les chances de déclic augmentent de 25 %.'],
 chopine:['grigri','Chopine sans fond','Chaque déclic te soigne de 1,5 % de tes PV.'],
 petits:['chapeau','Béguin de bébé','Les Nutons pas encore évolués battent deux fois plus vite.'],
 toupie:['tambour','Tambour-toupie','Une bourrasque fait battre aussitôt toutes les auras qu’elle touche.'],
 veille:['chapeau','Lampe de mineur','Quand tu as moins de 70 % de tes PV, les auras font 60 % de dégâts en plus.'],
 semelle:['cape','Bottes de sept lieues','Tant que tu marches, tes auras battent 35 % plus vite.']};
const PWK=Object.keys(POUV);
const CLIMAT={brume:['Brume calme','Rien de spécial.'],orage:['Air d’orage','Les chances de déclic augmentent de 40 %.'],foule:['Jour de foule','Un tiers d’ennemis en plus, mais moins résistants.'],froid:['Froid vif','Les ennemis courent 20 % moins vite.'],fete:['Lendemain de fête','Un petit masqué apparaît toutes les 6 s.'],tresor:['Braderie','Les chefs lâchent deux objets.'],echo:['Écho','Toutes les auras sont 20 % plus grandes.'],sombre:['Nuit noire','Les ennemis frappent 25 % plus fort, le butin est meilleur.']};
const LIEUX=[['Le marais','#c4d8cf','#aac7ba','#86a99b'],['Le terril','#d3cdd6','#bcb4c1','#958b9e'],['Les dunes','#ead9b9','#dcc79f','#b9a374'],['Le bocage','#c9dab4','#b1c898','#87a56c']];
const crois=N=>Math.pow(1.16,N-1);
let _id=1;
function objet(N,rar,r,luck=0){let q=rar;if(q==null){const x=r()*100,b=1+luck/100;q=x<4*b?3:x<4*b+16*b?2:x<4*b+16*b+36?1:0}
  let pl=PK[r()*5|0],pw=null,nom;if(q==3){pw=PWK[r()*PWK.length|0];pl=POUV[pw][0];nom=POUV[pw][1]}else nom=NOMS[pl][r()*4|0];
  return{id:Date.now().toString(36)+(_id++).toString(36)+(r()*1e6|0).toString(36),pl,q,N,nom,pw,al:qualites(q,r)}}
const qualites=(q,r)=>{const k=mel(Object.keys(QUAL).slice(0,8),r).slice(0,Math.min(3,q+1));if(r()<.6)k[k.length-1]='d_'+DK[r()*12|0];return Object.fromEntries(k.slice(0,q+1).map(a=>[a,Math.round((QUAL[a][1]+r()*(QUAL[a][2]-QUAL[a][1]))*(1+q*.12))]))};
const durete=N=>Math.pow(1.225,N-1)*DU*(1+6.5*(1-Math.exp((1-N)/3)));
const N_=(N,l)=>1+2*l.filter(k=>N>=k).length;
const bosse=(N,k)=>1+k*Math.exp(-(((N-17)/9)**2));
/* étoiles : une légendaire en avale une autre du même emplacement. À 5 étoiles, elle devient ancestrale et ouvre une place de pouvoir */
const ETO=5,souffle=o=>1.7*crois(o.N)*RAR[o.q][2]*(1+.08*(o.et||0)),ancestral=o=>(o?.et||0)>=ETO;
/* ---- le joueur ---- */
const NIVPL=[1,3,7,12,18],places=n=>2+NIVPL.filter(k=>n>=k).length,xpNiv=n=>Math.round(60*Math.pow(1.24,n-1));
const neuf=()=>({v:1,niv:1,xp:0,max:1,nut:{},eq:{},sac:[],clique:[],pl:{},pouv:[],act:[],bout:0,sansLeg:0,sansL:0,fait:0,choix:null,son:true,regles:false,rec:{}});
const pouvoirs=G=>[...new Set([...PK.map(p=>G.eq[p]?.pw).filter(Boolean),...G.act.slice(0,placesP(G))])];
const placesP=G=>2+PK.filter(p=>ancestral(G.eq[p])).length;
function calcul(G){const Q={},pw=pouvoirs(G);let S=10;for(const p of PK){const o=G.eq[p];if(!o)continue;S+=souffle(o);for(const k in o.al)Q[k]=(Q[k]||0)+o.al[k]*(1+.06*(o.et||0))}const q=k=>1+(Q[k]||0)/100;
  const cl=G.clique.map((b,i)=>{const x=G.nut[b].x,n=forme(b,x),[pv,at,de,as,ds,v]=n.s;return{b,i,n,st:stade(b,x),d:n.d,pres:G.pl[b]?G.pl[b]=='pres':PRES[b],f0:Math.max(at,as)/62*(1+.05*x),r0:74+(pv+(de+ds)/2)/3.4,c0:2+v/45,v0:pv+(de+ds)/2}});
  const nd=new Set(cl.flatMap(c=>c.d)).size,cpt={};for(const c of cl)for(const d of c.d)cpt[d]=(cpt[d]||0)+1;const dm=Object.keys(cpt).sort((a,b)=>cpt[b]-cpt[a])[0];
  let gl=S*.26*q('deg')*(1+.03*(G.niv-1));if(pw.includes('duo')&&cl.length<=3)gl*=2.6;if(pw.includes('arc'))gl*=1+.08*nd;
  const me=cl[0]?.d[0];if(me=='flamme')gl*=1.12;
  for(const c of cl){const D=DOM[c.d[0]][3];let k=q('d_'+c.d[0]);if(c.d[1])k*=1+(Q['d_'+c.d[1]]||0)/200;c.deg=gl*c.f0*D[0]*k;c.ray=c.r0*D[1]*q('ray');c.cad=c.c0*D[2]*q('cad');c.pv=100*Math.pow(1.045,G.niv-1)*q('pv')*(.3+c.v0/300)*(1+.03*G.nut[c.b].x);{const u=G.nut[c.b],e=u.et||0;c.et=e;c.deg*=1+.1*e;c.pv*=1+.06*e;if(e>=ETN)c.ray*=1.2;c.rg=rangS(c.b,u);c.ps=puiS(u);c.rs=recS(u)}c.dec=.075*q('dec')*(c.d.includes('chaos')?1.4:1);
    if(me=='foudre')c.dec*=1.2;if(me=='ciel')c.ray*=1.12;if(me=='terre')c.pv*=1.25;if(!c.i){c.deg*=1.25;c.pv*=1.3;c.mene=1}
    if(pw.includes('petits')&&c.st==0&&c.n.st!=4)c.cad*=2;if(pw.includes('geant')&&c.i==0){c.ray*=1.5;c.deg*=2;c.geant=1}if(pw.includes('chaine'))c.dec*=1.25;if(pw.includes('confrerie')&&c.d.includes(dm))c.dec*=1.6}
  const pv=100*Math.pow(1.045,G.niv-1)*q('pv')*(me=='terre'?1.25:1),pui=q('puis')*(me=='esprit'?1.25:1);
  const pu=cl.reduce((s,c)=>s+c.deg*c.cad*Math.pow(c.ray/100,1.3)*(1+c.dec*3.2*pui)*(1+.09*c.rg*c.ps),0);
  return{cl,S,Q,pw,pv,tir:gl*KT*(.55+.2*cl.length)*(1+.03*G.niv),vit:208*q('vit'),puis:pui,me,but:Q.but||0,force:pu,dm}}
const force=G=>calcul(G).force;

/* ---- une faille ---- */
const DU=+(globalThis.DU||2),RM=1450,KP=+(globalThis.KP||1),KD=+(globalThis.KD||2.6),GP=+(globalThis.GP||13),KT=+(globalThis.KT||8),BO=+(globalThis.BO||1.1);
const climatDe=(g,N)=>{const k=Object.keys(CLIMAT);return N==1?'brume':k[alea(g)()*k.length|0]};
class Faille{
  constructor(G,N,g){this.G=G;this.N=N;this.g=g;const r=this.r=alea(g);this.J=calcul(G);this.t=0;this.ev=[];this.fini=0;this.cl=climatDe(g,N);r();this.lieu=has(g+'l')%4;
    this.x=0;this.y=0;this.dx=0;this.dy=0;this.pv=this.pvm=this.J.pv;this.bou=0;this.vies=2;this.inv=2;this.ral=0;this.halo=0;this.butin=[];this.bout=0;this.xp=0;this.src={};this.tch=0;this.dcl=0;this.ndec={};this.E=[];this.A=[];this.Z=[];this.T=[];this.poup=3;this.fete=6;
    const pw=k=>this.J.pw.includes(k);this.pw=pw;
    for(const c of this.J.cl)this.A.push({k:'nut',c,n:c.n,d:c.d,deg:c.deg,ray:c.ray*(this.cl=='echo'?1.2:1),cad:c.cad,dec:c.dec,x:r()*60-30,y:r()*60-30,acc:r(),id:'n'+c.b,h:c.geant?1.55:c.mene?1.18:1,mene:c.mene,pres:c.pres,pv:c.pv,pvm:c.pv,ko:0,inv:2,ph:r()*6,tm:r(),rg:c.rg,ps:c.ps,rs:c.rs,cs:3+c.i*2.2+r()*2,et:c.et});
    this.fort=this.A.reduce((a,b)=>b.deg*b.cad>(a?.deg*a?.cad||0)?b:a,null);if(pw('puces'))for(let i=0;i<3;i++)this.masque(0,0,1e9);
    const esp=mel(NUTONS.filter(n=>n.st<4),r);this.esp={suit:[esp.find(n=>n.st==1&&n.s[5]<70),esp.filter(n=>n.st==2)[0]],nuee:esp.filter(n=>n.st==1&&n.s[5]>=65)[1],crache:esp.filter(n=>n.st==2&&n.s[3]>n.s[1])[1],gros:esp.filter(n=>n.st==3)[0]};
    this.but=(N==1?120:N<4?190:290)*(this.cl=='foule'?1.33:1);this.val=0;this.gar=null;this.nch=0;this.vag=0;this.tv=5;this.ts=0;this.sou=0;this.ang=r()*6.283;this.fan=0;this.fanf=0;this.nomb=0;this.esq=3;this.par={};this.N_=[];this.tn=.6;this.chg=0;this.tenu=false;this.nsal=0;this.salM=0;this.ntir=0;this.esr=0;this.el=null;this.fx=1;this.fy=0;this.nctl=0;this.nko=0;this.lib=0;this.ser=0;this.serT=0;this.pal=0;this.serM=0;this.B=[];this.S=[];this.bo={eclat:0,geant:0};this.tb=3}
  spawn(ty,x,y,o={}){const T={suit:[.7,7,168,1,17],nuee:[.27,4,226,.55,12],crache:[.65,7,122,1.2,17],gros:[2.8,15,108,3,25],gard:[GP*Math.min(1,.36+.05*this.N),17,120,0,56]}[ty],N=this.N,n=o.n||(ty=='suit'?this.esp.suit[this.r()*2|0]:this.esp[ty]);
    const e={ty,n,x,y,pv:0,pvm:56*KP*bosse(N,BO)*T[0]*durete(N)*(N==1?.5:1)*(o.chef?4.5:1)*(this.cl=='foule'?.75:1),dg:KD*(N<5?.8:1)*bosse(N,.7)*T[1]*(N==1?1:Math.min(2,1.35+N*.1))*Math.pow(1.085,N-1)*(o.chef?1.35:1)*(this.cl=='sombre'?1.25:1),v:T[2]*(this.J.me=='givre'?.9:1)*(this.cl=='froid'?.8:1)*(.9+this.r()*.2),val:T[3]*(o.chef?4:1),ray:T[4]*(o.chef?1.45:1),act:1,fr:0,stop:0,peur:0,imm:0,aveu:0,tt:0,cible:null,fixe:this.r()<.66,cd:1+this.r()*2,lt:0,gel:0,feu:0,fd:0,mau:0,tet:0,p1:null,t1:-9,to:0,chef:o.chef?['Bouclier','Colère','Sillage','Cuirasse','Guérisseur'][this.r()*(N<4?3:5)|0]:0,cum:0,ph:this.r()*6};e.pv=e.pvm;if(e.chef=='Bouclier')e.bou=e.pvm*.4;this.E.push(e);return e}
  /* la horde : des groupes arrivent sans cesse de la brume, puis tout un paquet d'un coup, puis on souffle */
  bord(a,q=580){return[this.x+Math.cos(a)*q,this.y+Math.sin(a)*q]}
  groupe(a,m,n,o){const r=this.r;for(let k=0;k<n;k++){const[x,y]=this.bord(a+(r()-.5)*.5,570+r()*110);this.spawn(m,x,y,o)}}
  horde(){const r=this.r,v=this.vag++,c=Math.min(3,1+(v>0)+(v>2)),n=Math.round((this.N==1?26:40+Math.min(22,this.N)+v*5)*(this.cl=='foule'?1.33:1)*(this.gar?.6:1));this.ang=r()*6.283;
    for(let i=0;i<c;i++){const a=this.ang+i*6.283/c*(c==3?.8:1);for(let k=0;k<n/c&&this.E.length<150;k++){const[x,y]=this.bord(a+(r()-.5)*(c==1?1.1:.8),570+r()*150);this.spawn(r()<.55?'nuee':r()<.93||this.N<3?'suit':'gros',x,y)}}this.ev.push({k:'horde',c,a:this.ang});this.sou=3.5}
  arrive(dt){const r=this.r,p=Math.min(1,this.val/this.but),D=this.E.length,ci=(this.N==1?13:26+Math.min(16,this.N*.9)+p*16)*(this.cl=='foule'?1.33:1)*(this.gar?.55:1);
    this.sou=Math.max(0,this.sou-dt);this.tv-=dt*(D<ci*.45?2.2:1);if(this.tv<0){this.tv=16;this.horde()}
    if(!this.gar&&this.nch<5&&p>(this.nch+.45)/5){this.nch++;const[x,y]=this.bord(r()*6.283);this.spawn(r()<.6?'suit':r()<.6?'crache':'gros',x,y,{chef:1});this.ev.push({k:'chef'})}
    this.ts-=dt;if(this.ts<0&&!this.sou&&D<ci){this.ts=.65;const u=r(),a=r()<.6?this.ang+(r()-.5)*1.4:r()*6.283;if(u<.42)this.groupe(a,'nuee',7);else if(u<.8)this.groupe(a,'suit',5);else if(u<.91&&this.N>1)this.groupe(a,'crache',3);else{this.groupe(a,'gros',this.N>2?2:1)}}}
  /* maîtrise des foules : arrêt ou fuite, puis un court répit pour l'ennemi */
  tient(e,d,t,k='stop'){if(e.ty=='gard'||e.imm>0)return;if(e.chef)t*=.5;e.imm=t+2;e.sk=d;if(k=='gel'){e.gel=t;e.glace=1}else e[k]=t;this.nctl++}
  pousse(e,x,y,d){if(e.ty=='gard')return;if(e.chef||e.ty=='gros')d*=.4;const X=e.x-x,Y=e.y-y,h=Math.hypot(X,Y)||1;if(d<0&&h<30)return;e.x+=X/h*d;e.y+=Y/h*d}
  /* salto : on passe au-dessus de tout. En l'air, on peut enchaîner ; sans direction, c'est un salto arrière */
  esquive(){if(this.esq<1||this.fini||this.el&&this.el.t>.3)return 0;const h=Math.hypot(this.dx,this.dy),ar=h<=.1;let x=ar?-this.fx:this.dx/h,y=ar?-this.fy:this.dy/h;const n=this.el?this.el.n+1:1;this.esq--;this.el={x,y,t:.42,T:.42,n,ar:ar||this.el?.ar};this.salM=Math.max(this.salM,n);this.inv=Math.max(this.inv,.5);this.suis=.8;
    if(ar){const c=this.vise();const a=c?Math.atan2(c.y-this.y,c.x-this.x):Math.atan2(this.fy,this.fx);for(let i=-2;i<=2;i++)this.note(a+i*.2,1.3)}this.ev.push({k:'salto',n,ar});return 1}
  retombe(l){const R=70+l.n*38,D=this.J.tir*[0,1.2,3.5,7][Math.min(3,l.n)];for(const e of this.pr(this.x,this.y,R)){this.pousse(e,this.x,this.y,22+l.n*16);this.tient(e,'ciel',.4+l.n*.25);this.mal(e,D,'salto')}this.ev.push({k:'atterrit',x:this.x,y:this.y,r:R,n:l.n})}
  /* les notes du fifre */
  vise(R=440){let b=null,m=1e9;for(const e of this.E)if(e.pv>0){const u=Math.hypot(e.x-this.x,e.y-this.y)-(e.ty=='gard'||e.chef?70:0);if(u<R&&u<m){m=u;b=e}}return b}
  note(a,mu=1,gr=0){const P=this.par,k=1+.4*(P.grosse||0);if(this.N_.length>90)return;this.ntir++;this.N_.push({x:this.x+Math.cos(a)*18,y:this.y+Math.sin(a)*18,vx:Math.cos(a)*(gr?620:540),vy:Math.sin(a)*(gr?620:540),t:gr?1.1:.95,dg:this.J.tir*mu*k*(1+this.nomb),r:(gr?16+gr*10:9)*(1+.18*(P.grosse||0)),pc:gr?99:(P.perce||0)*2,rb:gr?0:P.rebond||0,ret:P.retour&&!gr?1:0,hit:new Set,gr,i:this.ntir})}
  salve(a,mu=1,gr=0){const n=1+(this.par.accord||0);for(let i=0;i<n;i++)this.note(a+(i-(n-1)/2)*(gr?.26:.15),mu*(gr&&i!=(n-1>>1)?.5:1),gr&&i!=(n-1>>1)?1:gr);this.ev.push({k:'joue',gr})}
  /* relâcher : demi-charge ou pleine charge, vers (x,y) ou l'ennemi le plus proche */
  relache(x,y){const c=this.chg;this.chg=0;this.tenu=false;if(c<.4||this.fini)return 0;let a;if(x!=null)a=Math.atan2(y-this.y,x-this.x);else{const e=this.vise(560);a=e?Math.atan2(e.y-this.y,e.x-this.x):Math.atan2(this.fy,this.fx)}const g=c>=1?2:1;this.salve(a,g==2?9:3.6,g);return g}
  touchenote(n,e){n.hit.add(e);const P=this.par;this.mal(e,n.dg,'notes');this.ev.push({k:'tn',x:n.x,y:n.y,gr:n.gr});if(P.braise){e.feu=2.5;e.fd=Math.max(e.fd||0,this.J.tir*.28*P.braise)}if(P.gel&&this.r()<.2*P.gel)this.tient(e,'givre',1,'gel');if(n.gr){this.pousse(e,n.x-n.vx,n.y-n.vy,n.gr*20);if(n.gr==2)this.tient(e,'guerre',.8)}
    if(P.foudre&&this.r()<.33*P.foudre){const l=[[e.x,e.y]];let c=e;for(let i=0;i<2;i++){const b=this.pr(c.x,c.y,170).find(b=>b!==c&&b!==e);if(!b)break;l.push([b.x,b.y]);this.mal(b,n.dg*.6,'notes');c=b}if(l.length>1)this.ev.push({k:'arc',l})}
    if(n.pc>0)n.pc--;else if(n.rb>0){n.rb--;const b=this.pr(e.x,e.y,260).find(b=>!n.hit.has(b));if(b){const h=Math.hypot(b.x-n.x,b.y-n.y)||1;n.vx=(b.x-n.x)/h*540;n.vy=(b.y-n.y)/h*540;n.t=.6}else n.t=0}else n.t=0}
  fifrer(dt){const P=this.par,v=1+.25*(P.presto||0)+(this.bo.eclat>0?.6:0)+(this.fanf>0?.3:0);if(this.tenu)this.chg=Math.min(1.05,this.chg+dt*v/.95);else this.chg=0;
    if((this.tn-=dt*v)<0&&!(this.tenu&&this.chg>.2)){const e=this.vise();if(e){this.tn=.42;this.salve(Math.atan2(e.y-this.y,e.x-this.x))}}
    for(const n of this.N_){n.t-=dt;n.x+=n.vx*dt;n.y+=n.vy*dt;if(n.ret&&n.t<.5){n.ret=0;n.rv=1;n.t=.9;n.hit.clear()}if(n.rv){const h=Math.hypot(this.x-n.x,this.y-n.y)||1;n.vx=(this.x-n.x)/h*560;n.vy=(this.y-n.y)/h*560;if(h<24)n.t=0}
      if(n.gr)for(const s of this.T)if(Math.hypot(s.x-n.x,s.y-n.y)<n.r+14){s.t=0;this.ev.push({k:'tn',x:s.x,y:s.y})}
      if(n.t>0)for(const e of this.E)if(e.pv>0&&!n.hit.has(e)&&Math.abs(e.x-n.x)<70&&Math.hypot(e.x-n.x,e.y-n.y)<n.r+e.ray){this.touchenote(n,e);if(n.t<=0)break}}this.N_=this.N_.filter(n=>n.t>0)}
  masque(x,y,vie=8){if(this.A.filter(a=>a.k=='mas').length>=14)return;const f=this.fort;if(!f)return;const h=this.pw('heritage');this.A.push({k:'mas',n:null,d:h?f.d:['chaos'],deg:f.deg*(h?.75:.45),ray:h?f.ray*.9:62,cad:h?f.cad:2.2,dec:f.dec*.5,x,y,acc:this.r(),id:'masque',h:1,vie,pres:false,ph:this.r()*6})}
  plus(id,x){this.src[id]=(this.src[id]||0)+x}
  /* une touche : dégâts, effets de l'aura, puis chance de déclic. ch = maillon de la chaîne */
  touche(p,e,mu=1,ch=0){if(e.pv<=0)return;this.tch++;let x=p.deg*mu*(.9+this.r()*.2);const J=this.J,T=this.t,D=p.d;
    if(e.p1!==p&&e.p1&&T-e.t1<.7){x*=this.pw('croisee')?1.8:1.25;e.cx=T}else if(e.chef=='Cuirasse')x*=.3;if(e.p1!==p||T-e.t1>.35){e.p1=p;e.t1=T}
    if(this.pw('double')&&this.r()<.2)x*=3;if(this.pw('veille')&&this.pv<this.pvm*.7)x*=1.6;
    for(const d of D){if(d=='guerre'&&this.r()<.17){x*=2;this.pousse(e,p.x,p.y,48)}if(d=='givre'){e.lt=Math.max(e.lt,.45);e.lk=.55}if(d=='sylve'){e.lt=Math.max(e.lt,.35);e.lk=Math.min(e.lk||1,.75)}if(d=='ombre')e.mau=2.5;if(d=='onde')this.soin(this.pvm*.0006);if(d=='astre')this.bou=Math.min(this.pvm*.25,this.bou+this.pvm*.0009)}
    x*=1+this.nomb;const me=this.J.me;if(me=='ombre'&&e.pv<e.pvm*.5)x*=1.2;if(me=='guerre'&&(e.chef||e.ty=='gard'))x*=1.25;e.fr=Math.min(.45,e.fr+.07);
    for(const d of D){const u=this.r();if(d=='flamme'&&u<.05)this.tient(e,d,.9,'peur');if(d=='ombre'&&u<.07)this.tient(e,d,1.2,'peur');if(d=='foudre'&&u<.07)this.tient(e,d,.6);if(d=='terre'&&u<.13)this.tient(e,d,1);if(d=='sylve'&&u<.09)this.tient(e,d,1.2);if(d=='givre'&&u<.06)this.tient(e,d,1,'gel');if(d=='esprit'&&u<.08)this.tient(e,d,1.4);if(d=='chaos'&&u<.08)this.tient(e,d,1);if(d=='onde')this.pousse(e,p.x,p.y,7);if(d=='ciel')this.pousse(e,p.x,p.y,-6);if(d=='astre')e.aveu=1.5}
    this.mal(e,x,p.id);
    const c=p.dec*(this.cl=='orage'?1.4:1)*Math.pow(this.pw('chaine')?.9:.5,ch)*(p.kc||1);if(ch<6&&this.dc<40&&this.r()<c)this.declic(D[D.length>1&&this.r()<.4?1:0],p,e,ch)}
  mal(e,x,id){if(e.pv<=0)return;if(e.mau>0)x*=1.2;if(e.gel>0)x*=1.5;if(e.son>0)x*=2;if(e.tet>0)x*=1.5;if(e.bou>0){const z=Math.min(e.bou,x);e.bou-=z;x-=z*.5}if(e.ty=='gard'){x=Math.min(x,e.bud??0);e.bud=(e.bud??0)-x}const v=Math.min(x,e.pv);e.pv-=x;e.to=.12;e.cum+=x;this.plus(id,v);if(e.pv<=0)this.tombe(e)}
  soin(x){this.pv=Math.min(this.pvm,this.pv+x);for(const p of this.A)if(p.pvm&&!p.ko)p.pv=Math.min(p.pvm,p.pv+p.pvm*x/this.pvm)}
  bulle(x,y,k){this.B.push({k:k||Object.keys(BULLE)[this.r()*4|0],x,y,t:11})}
  partition(x,y){const l=Object.keys(PART).filter(k=>(this.par[k]||0)<PART[k][3]);if(l.length)this.B.push({k:l[this.r()*l.length|0],par:1,x,y,t:16})}
  prend(b){this.ev.push({k:'bulle',b});if(b.par){this.par[b.k]=Math.min(PART[b.k][3],(this.par[b.k]||0)+1);return}if(b.k=='eclat')this.bo.eclat=6;if(b.k=='geant')this.bo.geant=8;if(b.k=='boum'){for(const e of this.pr(this.x,this.y,330)){this.pousse(e,this.x,this.y,60);this.mal(e,e.ty=='gard'?e.pvm*.05:e.chef?e.pvm*.35:e.pvm,'petard')}}if(b.k=='frite'){for(const p of this.A)if(p.ko>0)p.ko=.01;this.soin(this.pvm*.35)}}
  tombe(e){this.val+=e.val;this.lib++;this.ser++;this.serT=1.6;this.serM=Math.max(this.serM,this.ser);if(this.ser>=PALIER[this.pal]){this.pal++;this.bout+=2*this.pal;this.xp+=6*this.pal*Math.pow(1.06,this.N-1);this.ev.push({k:'serie',n:this.ser,p:this.pal})}if(e.chef)this.partition(e.x,e.y);
    if(!this.fanf&&(this.fan+=(e.val+.35)/(this.N==1?42:75))>=1){this.fan=0;this.fanf=7;this.ev.push({k:'fanfare'});for(const b of this.pr(this.x,this.y,330))if(!b.chef&&b.ty!='gard'){b.peur=1.4;b.sk='chaos';b.imm=3}}this.xp+=e.val*2*Math.pow(1.06,this.N-1);this.ev.push({k:'libre',e});if(e.gel>0&&this.pw('neige')){this.zone(e.x,e.y,120,this.fort.deg*4,'neige');this.ev.push({k:'boum',x:e.x,y:e.y,r:120,q:'#c8f3fb'})}
    if(this.pw('rhume')&&(e.mau>0||e.feu>0))for(const b of this.pr(e.x,e.y,130)){this.mal(b,this.fort.deg*4,'rhume');if(e.mau>0)b.mau=4;if(e.feu>0){b.feu=3;b.fd=e.fd}}
    if(e.ref){if(this.A.filter(a=>a.k=='ref').length<8)this.A.push({k:'ref',n:e.n,d:['ombre'],deg:this.fort.deg*.7,ray:80,cad:1.8,dec:this.fort.dec*.5,x:e.x,y:e.y,acc:0,id:'reflet',h:.95,vie:8,pres:false})}
    if(e.chef){const k=this.cl=='tresor'?2:1;for(let i=0;i<k;i++)this.lache(e,null)}else if(this.r()<.012)this.lache(e,null);if(e.val>=1&&this.r()<.25)this.bout+=1;
    if(e.ty=='gard'){this.fini=1;const G=this.G,leg=G.sansLeg>=3||this.r()<.16*(1+this.J.but/100);this.lache(e,leg?3:2);this.lache(e,null);this.lache(e,1);this.ev.push({k:'gagne',e})}}
  lache(e,q){const o=objet(this.N,q,this.r,this.J.but+(this.cl=='sombre'?40:0));this.butin.push(o);this.ev.push({k:'objet',x:e.x,y:e.y,o})}
  pr(x,y,r){return this.E.filter(e=>e.act&&e.pv>0&&Math.hypot(e.x-x,e.y-y)<r+e.ray*.6)}
  zone(x,y,r,dg,id){for(const b of this.pr(x,y,r))this.mal(b,dg,id)}
  declic(d,p,e,ch){this.dcl++;this.dc++;this.ndec[d]=(this.ndec[d]||0)+1;const P=p.deg*this.J.puis,X=this.ev;if(this.pw('chopine'))this.soin(this.pvm*.015);const q={k:'dec',d,x:e.x,y:e.y,ch,p};X.push(q);const s='_'+d;
    if(d=='flamme'){q.r=95;for(const b of this.pr(e.x,e.y,95)){this.mal(b,P*3.2,s);b.feu=3;b.fd=P*.7}if(this.pw('fourneau'))this.Z.push({k:'feu',x:e.x,y:e.y,r:80,t:4,dg:P*1.1,a:0})}
    if(d=='onde'){q.r=130;this.soin(this.pvm*.015);for(const b of this.pr(e.x,e.y,130)){this.mal(b,P*3.8,s);const h=Math.hypot(b.x-this.x,b.y-this.y)||1;if(b.ty!='gard'){b.x+=(b.x-this.x)/h*45;b.y+=(b.y-this.y)/h*45}}}
    if(d=='foudre'){let c=e,l=[e];q.l=[[p.x,p.y],[e.x,e.y]];this.mal(e,P*3.2,s);const m=3+(this.pw('paraton')?3:0);for(let i=0;i<m;i++){const b=this.pr(c.x,c.y,190).filter(b=>!l.includes(b)).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];if(!b)break;l.push(b);q.l.push([b.x,b.y]);this.mal(b,P*2.8,s);this.touche(p,b,1,ch+1);c=b}}
    if(d=='ciel'){q.r=170;for(const b of this.pr(e.x,e.y,170)){if(b.ty!='gard'){b.x+=(e.x-b.x)*.75;b.y+=(e.y-b.y)*.75}this.mal(b,P*1.8,s)}if(this.pw('toupie'))for(const o of[...this.A])if(Math.hypot(o.x-e.x,o.y-e.y)<170+o.ray*.5)this.bat(o,ch+1)}
    if(d=='terre'){this.mal(e,P*7,s);for(const b of this.pr(e.x,e.y,70)){b.gel=Math.max(b.gel,b.ty=='gard'?.3:1.3);if(b!=e)this.mal(b,P*2,s)}q.r=70}
    if(d=='sylve'&&this.Z.filter(z=>z.k=='ronce').length<8)this.Z.push({k:'ronce',x:e.x,y:e.y,r:78,t:6,a:0,p:{...p,deg:p.deg*1.1,dec:p.dec*.5,id:s,d:['sylve']},ch:ch+1});
    if(d=='givre'){for(const b of this.pr(e.x,e.y,75)){b.gel=Math.max(b.gel,b.ty=='gard'?.5:2);b.glace=1;this.mal(b,P*3.4,s)}q.r=75}
    if(d=='astre'){this.halo=3;this.bou=Math.min(this.pvm*.3,this.bou+this.pvm*.025)}
    if(d=='ombre'){e.ref=1;e.mau=6;this.mal(e,P*3,s)}
    if(d=='guerre')this.mal(e,P*11,s);
    if(d=='esprit'){if(e.ty!='gard'){e.tet=3.5;this.nctl++}this.mal(e,P*3.5,s);for(const b of this.pr(e.x,e.y,260).slice(0,2))if(b!=e)this.touche(p,b,.8,ch+1)}
    if(d=='chaos')this.masque(e.x,e.y)}
  bat(p,ch=0,mu=1){if(p.ko>0)return;const l=this.pr(p.x,p.y,p.ray);p.kc=Math.min(1,5/(l.length||1));for(const e of l)this.touche(p,e,mu,ch);p.bt=.18}
  allure(p,a,dt){const r=this.r,t=this.t+p.ph,lim=p.pres?180:310,d=p.d[0],L=this.E.filter(e=>e.pv>0&&Math.hypot(e.x-this.x,e.y-this.y)<(e.ty=='gard'?520:lim)),D=(x,y)=>Math.hypot(x-p.x,y-p.y);p.tm=(p.tm||0)-dt;
    const amas=()=>{let b=null,m=-1;for(let k=0;k<7&&L.length;k++){const e=L[r()*L.length|0];let c=0;for(const o of L)if(Math.abs(o.x-e.x)<90&&Math.abs(o.y-e.y)<90)c++;if(c>m){m=c;b=e}}return b},gros=()=>L.reduce((b,e)=>!b||e.pv>b.pv?e:b,null);
    let gx=0,gy=0;for(const e of L){gx+=e.x-this.x;gy+=e.y-this.y}const face=L.length?Math.atan2(gy,gx):a,ici=(q=75,v=250)=>[this.x+Math.cos(a)*q,this.y+Math.sin(a)*q,v];
    if(d=='flamme'||d=='guerre'||d=='foudre'){const V={flamme:700,guerre:470,foudre:850}[d];if(p.go){p.el=1;const u=D(p.go.x,p.go.y);if(d=='guerre')p.z=Math.sin(Math.max(0,Math.min(1,u/p.go.u))*3.14)*Math.min(75,p.go.u*.5);if(u<9||p.tm<0){p.z=0;p.go=null;p.tm={flamme:.8,guerre:1.3,foudre:.18}[d];if(d!='foudre'||(p.hop=(p.hop||0)+1)%3==0)this.bat(p,0,d=='guerre'?3.2:1);if(d=='guerre'){for(const e of this.pr(p.x,p.y,85))this.pousse(e,p.x,p.y,38);this.ev.push({k:'bond',x:p.x,y:p.y})}}else return[p.go.x,p.go.y,V]}
      if(p.tm<0&&L.length){let e=d=='flamme'?amas():d=='guerre'?gros():L.filter(e=>e!==p.der).reduce((b,e)=>!b||D(e.x,e.y)<D(b.x,b.y)?e:b,null);if(e){p.der=e;const u=D(e.x,e.y)||1,k=d=='flamme'?130/u:0;p.go={x:e.x+(e.x-p.x)*k,y:e.y+(e.y-p.y)*k};p.go.u=D(p.go.x,p.go.y)||1;p.tm=1.1}}return d=='foudre'&&L.length?[p.x,p.y,0]:ici()}
    if(d=='ombre'){if(p.tm<0&&L.length){p.tm=2;const e=p.der=gros(),h=Math.hypot(e.x-this.x,e.y-this.y)||1;this.ev.push({k:'ombre',x:p.x,y:p.y});p.x=e.x+(e.x-this.x)/h*28;p.y=e.y+(e.y-this.y)/h*28;this.ev.push({k:'ombre',x:p.x,y:p.y});this.bat(p)}const e=p.der;return e&&e.pv>0&&L.length?[e.x+20,e.y,230]:ici()}
    if(d=='ciel'){const R=p.pres?125:215,b=t*1.6,o=t*.22,x=Math.sin(b)*R,y=Math.sin(b*2)*R*.42;return[this.x+x*Math.cos(o)-y*Math.sin(o),this.y+x*Math.sin(o)+y*Math.cos(o),460]}
    if(d=='esprit'){const q=(p.pres?145:250)*(.25+.75*Math.abs(Math.sin(t*.55)));return [this.x+Math.cos(t*1.7)*q,this.y+Math.sin(t*1.7)*q,430]}
    if(d=='onde'){const q=p.pres?95:165,b=face+Math.sin(t*2.1)*1.15;return[this.x+Math.cos(b)*q,this.y+Math.sin(b)*q,380]}
    if(d=='terre'){const q=L.length?(p.pres?70:125):60;return[this.x+Math.cos(face)*q,this.y+Math.sin(face)*q,190]}
    if(d=='givre'||d=='sylve'){if((p.tm<0||!p.lieu||Math.hypot(p.lieu.x-this.x,p.lieu.y-this.y)>lim+60)&&L.length){const e=amas();p.lieu={x:e.x,y:e.y};p.tm=d=='givre'?2.4:3.2}if(!L.length||!p.lieu)return ici();if(d=='sylve')return[p.lieu.x,p.lieu.y,330];return[p.lieu.x+Math.cos(t*2.7)*62,p.lieu.y+Math.sin(t*2.7)*62,400]}
    if(d=='astre'){let c=null,m=.8;for(const o of this.A)if(o.pvm&&o!==p){const v=o.ko>0?-1:o.pv/o.pvm;if(v<m&&Math.hypot(o.x-this.x,o.y-this.y)<520){m=v;c=o}}return c?[c.x+22,c.y,360]:ici(60)}
    if(d=='chaos'){if(!p.go||D(p.go.x,p.go.y)<12||p.tm<0){const e=L.length&&r()<.75?L[r()*L.length|0]:null,b=r()*6.283,k=e?Math.min(2,1+60/(D(e.x,e.y)||1)):0;p.go=e?{x:p.x+(e.x-p.x)*k,y:p.y+(e.y-p.y)*k}:{x:this.x+Math.cos(b)*lim*.6,y:this.y+Math.sin(b)*lim*.6};p.tm=1.2}return[p.go.x,p.go.y,410]}
    return ici()}
  /* ---- les sorts des Nutons ---- */
  sort(p){const d=p.d[0],R=SORT[d][2](p.rg),L=this.pr(p.x,p.y,360).filter(e=>Math.hypot(e.x-this.x,e.y-this.y)<520);if(L.length<(L.some(e=>e.ty=='gard'||e.chef)?1:3))return 0;
    let c=null,m=-1;for(let k=0;k<8;k++){const e=L[this.r()*L.length|0];let n=e.ty=='gard'?4:0;for(const o of L)if(Math.abs(o.x-e.x)<85&&Math.abs(o.y-e.y)<85)n++;if(n>m){m=n;c=e}}
    const a=Math.atan2(c.y-p.y,c.x-p.x),U=p.deg*p.cad*p.ps*(.75+.25*p.rg)*2,S=o=>this.S.push({d,p,rg:p.rg,R,x:p.x,y:p.y,a,U,tk:0,id:'s'+p.id.slice(1),hit:new Set,...o,T:o.t});
    if(d=='flamme')S({t:1.5,w:24+9*p.rg,a:a-.35});if(d=='onde')S({t:1.5});if(d=='ciel')S({t:4.5,x:c.x,y:c.y});if(d=='sylve')S({t:6.5,x:(this.x+c.x)/2,y:(this.y+c.y)/2});if(d=='givre'){S({t:6.5,x:c.x,y:c.y});for(const e of this.pr(c.x,c.y,R)){this.mal(e,U,'s'+p.id.slice(1));e.imm=0;this.tient(e,d,1.4,'gel')}};if(d=='astre')S({t:2.4,a:a-.6});if(d=='ombre')S({t:2.2,x:c.x,y:c.y});if(d=='chaos')S({t:3.4,x:c.x,y:c.y});
    if(d=='foudre'){const l=[...L].sort((x,y)=>y.pv-x.pv).slice(0,p.rg+4);l.forEach((e,i)=>S({t:.45+i*.14,x:e.x,y:e.y,cib:e}))}
    if(d=='esprit')for(let i=0;i<R;i++)S({t:3.4,a:i*6.283/R,cib:L[i%L.length],z:.25+i*.05});
    if(d=='terre'){S({t:.8});for(const e of this.pr(p.x,p.y,R)){this.mal(e,U*2.4,'s'+p.id.slice(1));e.imm=0;this.tient(e,d,1.3+.25*p.rg);e.saut=.7}}
    if(d=='guerre'){S({t:.7});for(const e of this.pr(p.x,p.y,R)){let q=Math.atan2(e.y-p.y,e.x-p.x)-a;if(Math.cos(q)>.05){this.mal(e,U*2.8,'s'+p.id.slice(1));this.pousse(e,p.x,p.y,95+30*p.rg);e.saut=.6}}}
    this.nsort=(this.nsort||0)+1;this.ev.push({k:'sort',p,d,rg:p.rg});return 1}
  sorts(dt){const li=(s,e,w)=>{const X=e.x-s.x,Y=e.y-s.y,u=X*Math.cos(s.a)+Y*Math.sin(s.a),v=Math.abs(Y*Math.cos(s.a)-X*Math.sin(s.a));return u>-10&&u<s.R+e.ray&&v<w+e.ray*.7};
    for(const s of this.S){const d=s.d;s.t-=dt;s.tk-=dt;const tic=s.tk<0;if(tic)s.tk=.25;
      if(d=='flamme'){if(s.p.ko>0)s.t=0;s.x=s.p.x;s.y=s.p.y;s.a+=dt*.7/s.T;if(tic)for(const e of this.E)if(e.pv>0&&li(s,e,s.w)){this.mal(e,s.U*1.9,s.id);e.feu=Math.max(e.feu||0,1.5);e.fd=Math.max(e.fd||0,s.U*.12)}}
      if(d=='astre'){s.x=s.p.x;s.y=s.p.y;s.a+=dt*6.6/s.T;for(const e of this.E)if(e.pv>0&&!s.hit.has(e)&&li(s,e,24+4*s.rg)){s.hit.add(e);this.mal(e,s.U*2.3,s.id);e.aveu=3;e.imm=0;this.tient(e,d,.5)}}
      if(d=='onde'){const v=400*dt;s.x+=Math.cos(s.a)*v;s.y+=Math.sin(s.a)*v;for(const e of this.E){if(e.pv<=0)continue;const X=e.x-s.x,Y=e.y-s.y,u=X*Math.cos(s.a)+Y*Math.sin(s.a),w=Math.abs(Y*Math.cos(s.a)-X*Math.sin(s.a));if(Math.abs(u)<34&&w<s.R){if(!s.hit.has(e)){s.hit.add(e);this.mal(e,s.U*2.1,s.id)}if(e.ty!='gard'){const k=e.chef||e.ty=='gros'?.5:.95;e.x+=Math.cos(s.a)*v*k;e.y+=Math.sin(s.a)*v*k}}}}
      if(d=='foudre'&&s.cib?.pv>0){s.x=s.cib.x;s.y=s.cib.y}if(d=='foudre'&&s.t<=0){for(const e of this.pr(s.x,s.y,s.R)){this.mal(e,s.U*1.5,s.id);e.imm=0;this.tient(e,d,.8)}this.ev.push({k:'tonne',x:s.x,y:s.y,r:s.R})}
      if(d=='ciel'){s.x+=Math.cos(s.a+Math.sin(this.t*2)*.9)*62*dt;s.y+=Math.sin(s.a+Math.sin(this.t*2)*.9)*62*dt;for(const e of this.pr(s.x,s.y,s.R*1.25)){this.pousse(e,s.x,s.y,-120*dt);if(e.ty!='gard'&&!e.chef)e.vol=.15}if(tic)for(const e of this.pr(s.x,s.y,s.R))this.mal(e,s.U*.5,s.id)}
      if(d=='sylve'||d=='givre'){for(const e of this.pr(s.x,s.y,s.R)){e.lent=Math.max(e.lent||0,d=='givre'?.62+.04*s.rg:.5);if(tic)this.mal(e,s.U*(d=='givre'?.13:.1),s.id)}if(d=='sylve'&&tic){const h=.006+.003*s.rg;if(Math.hypot(this.x-s.x,this.y-s.y)<s.R)this.pv=Math.min(this.pvm,this.pv+this.pvm*h);for(const p of this.A)if(p.pvm&&!p.ko&&Math.hypot(p.x-s.x,p.y-s.y)<s.R)p.pv=Math.min(p.pvm,p.pv+p.pvm*h)}}
      if(d=='ombre'){for(const e of this.pr(s.x,s.y,s.R*1.3))this.pousse(e,s.x,s.y,-190*dt);if(s.t<=0){for(const e of this.pr(s.x,s.y,s.R*.8)){this.mal(e,s.U*2.8,s.id);e.saut=.6;e.mau=Math.max(e.mau||0,4)}this.ev.push({k:'eclate',x:s.x,y:s.y,r:s.R})}}
      if(d=='chaos'){for(const e of this.pr(s.x,s.y,s.R))if(e.ty!='gard'){e.stop=Math.max(e.stop,.12);e.sk='chaos'}if(tic)for(const e of this.pr(s.x,s.y,s.R))this.mal(e,s.U*.3,s.id)}
      if(d=='esprit'){s.z-=dt;if(s.z>0){s.x+=Math.cos(s.a)*130*dt;s.y+=Math.sin(s.a)*130*dt}else{if(!(s.cib?.pv>0)){let m=420;s.cib=null;for(const e of this.E)if(e.pv>0){const q=Math.hypot(e.x-s.x,e.y-s.y);if(q<m){m=q;s.cib=e}}}if(s.cib){const X=s.cib.x-s.x,Y=s.cib.y-s.y,q=Math.hypot(X,Y)||1;s.a=Math.atan2(Y,X);s.x+=X/q*330*dt;s.y+=Y/q*330*dt;if(q<s.cib.ray+12){this.mal(s.cib,s.U*3,s.id);s.t=0;this.ev.push({k:'tn',x:s.x,y:s.y,gr:1})}}}}}
    this.S=this.S.filter(s=>s.t>0)}
  tous(pres){for(const p of this.A)if(p.k=='nut'){p.pres=pres;p.go=null;p.lieu=null}}
  rassemble(){if(this.ral>0)return 0;const l=this.pw('long');this.ral=l?5:10;this.appel=l?6:3;this.soin(this.pvm*.15);this.ev.push({k:'appel'});return 1}
  /* un Nuton à terre : son aura s'éteint, il se relève seul, ou bien plus vite si on reste près de lui */
  part(q){return q*(.8+Math.min(.45,this.N*.011))*(this.cl=='sombre'?1.15:1)}
  coup(p,x,q){if(q)x=p.pvm*this.part(q);if(p!==this){if(!p.pvm||p.rep>0||p.ko>0)return;p.rep=.6;return this.cogne(p,Math.min(q?x*.75:x*.55,p.pvm*.32))}if(this.inv>0||this.fini)return;this.blesse(Math.min(x,this.pvm*.45));this.inv=Math.max(this.inv,.55)}
  cogne(p,x){if(p===this){x=Math.min(x,this.cont||0);this.cont=(this.cont||0)-x;return x>0&&this.blesse(x)}if(!p.pvm||p.inv>0||p.ko>0)return;if(p.el)x*=.35;x=Math.min(x,p.pvm*.32);p.pv-=x;p.mal=.15;if(p.pv<=0){p.pv=0;p.ko=15;this.nko++;this.ev.push({k:'ko',p})}}
  blesse(x){if(this.inv>0||this.fini)return;if(this.bou>0){const z=Math.min(this.bou,x);this.bou-=z;x-=z}this.pv-=x;this.pris=(this.pris||0)+x;if(this.pal&&(this.enc=(this.enc||0)+x)>this.pvm*.1){this.enc=0;this.pal--;this.ser=PALIER[this.pal-1]||0;this.ev.push({k:'perdu'})}if(x>this.pvm*.02)this.ev.push({k:'aie',x});if(this.pv<=0){if(this.vies>0){this.vies--;this.pv=this.pvm*.6;this.inv=3;this.ev.push({k:'releve'});for(const e of this.pr(this.x,this.y,260))if(e.ty!='gard'){const h=Math.hypot(e.x-this.x,e.y-this.y)||1;e.x+=(e.x-this.x)/h*170;e.y+=(e.y-this.y)/h*170;e.gel=1}}else{this.pv=0;this.fini=2}}}
  pas(dt){if(this.fini)return;this.t+=dt;this.dc=0;const r=this.r;this.inv=Math.max(0,this.inv-dt);this.ral=Math.max(0,this.ral-dt);this.appel=Math.max(0,(this.appel||0)-dt);this.halo=Math.max(0,this.halo-dt);this.soin(this.pvm*.004*dt);
    this.fanf=Math.max(0,this.fanf-dt);this.suis=Math.max(0,(this.suis||0)-dt);if(this.esq<3&&(this.esr+=dt)>2.2){this.esr=0;this.esq++}
    this.nomb=Math.min(.5,this.A.reduce((s,p)=>s+(!p.ko&&Math.hypot(p.x-this.x,p.y-this.y)<260?p.k=='nut'?.05:.02:0),0));this.arrive(dt);if(this.ser&&(this.serT-=dt)<0){if(this.pal)this.ev.push({k:'finserie',n:this.ser});this.ser=0;this.pal=0}for(const k in this.bo)this.bo[k]=Math.max(0,this.bo[k]-dt);
    if((this.tb-=dt)<0){this.tb=9;this.alt=!this.alt;const a=r()*6.283,q=240+r()*90;this[this.alt?'partition':'bulle'](this.x+Math.cos(a)*q,this.y+Math.sin(a)*q)}for(const b of this.B){b.t-=dt;const X=this.x-b.x,Y=this.y-b.y,q=Math.hypot(X,Y)||1;if(q<34){b.t=0;this.prend(b)}else if(q<130){b.x+=X/q*330*dt;b.y+=Y/q*330*dt}}this.B=this.B.filter(b=>b.t>0);
    this.cont=Math.min(this.pvm*.12,(this.cont||0)+this.pvm*.8*dt);{const me=this.J.me;if(me=='onde')this.soin(this.pvm*.01*dt);if(me=='astre'&&(this.tme=(this.tme??3)-dt)<0){this.tme=8;this.bou=Math.max(this.bou,this.pvm*.12)}if(me=='chaos'&&(this.tme=(this.tme??3)-dt)<0){this.tme=7;this.masque(this.x+r()*60-30,this.y+r()*60-30,10)}}this.fifrer(dt);if(this.el){const l=this.el;this.x+=l.x*500*dt;this.y+=l.y*500*dt;l.t-=dt;this.inv=Math.max(this.inv,.1);if(l.t<=0){this.el=null;this.inv=Math.max(this.inv,.22);this.retombe(l)}}
    const h=this.el?0:Math.hypot(this.dx,this.dy),m=h>.1;if(m){this.fx=this.dx/h;this.fy=this.dy/h;const v=this.J.vit*(this.fanf?1.15:1)*(1+.05*this.pal)*dt*Math.min(1,h)/h;this.x+=this.dx*v;this.y+=this.dy*v;const q=Math.hypot(this.x,this.y);if(q>RM){this.x*=RM/q;this.y*=RM/q}}this.mv=m;
    if(this.cl=='fete'&&(this.fete-=dt)<0){this.fete=6;this.masque(this.x,this.y)}
    if(this.pw('poupoune')&&(this.poup-=dt)<0){const l=this.pr(this.x,this.y,420);if(l.length){this.poup=5;const e=l.reduce((a,b)=>b.pv>a.pv?b:a);this.ev.push({k:'poup',x:e.x,y:e.y});for(const b of this.pr(e.x,e.y,80)){b.gel=Math.max(b.gel,.8);this.mal(b,this.fort.deg*(b==e?26:9),'poupoune')}}else this.poup=.5}
    const ra=(this.halo>0?1.35:1)*(this.appel>0?2:1)*(this.fanf>0?1.35:1)*(this.bo.eclat>0?2:1)*(1+.06*this.pal)*(this.pw('semelle')&&m?1.35:1);
    const n=this.A.length;this.A.forEach((p,i)=>{if(p.vie!=null&&p.vie<1e8&&(p.vie-=dt)<0){p.fin=1;return}
      p.r0??=p.ray;p.ray=p.r0*(this.fanf>0?1.2:1)*(this.bo.geant>0?1.5:1);if(p.pvm){p.mal=Math.max(0,(p.mal||0)-dt);p.rep=Math.max(0,(p.rep||0)-dt);p.inv=Math.max(0,p.inv-dt);if(p.ko>0){p.mv=0;p.aide=Math.hypot(p.x-this.x,p.y-this.y)<75;p.ko-=dt*(this.J.me=='sylve'?2:1)*(p.aide?6:this.A.some(o=>o.d[0]=='astre'&&o.pvm&&!o.ko&&Math.hypot(o.x-p.x,o.y-p.y)<60)?3:1);if(p.ko<=0){p.ko=0;p.pv=p.pvm*.6;p.inv=2.5;this.ev.push({k:'debout',p});for(const e of this.pr(p.x,p.y,110)){this.pousse(e,p.x,p.y,70);this.tient(e,p.d[0],.8)}}return}if(p.pv<p.pvm*.3)p.recul=1;if(p.pv>p.pvm*.55)p.recul=0;p.pv=Math.min(p.pvm,p.pv+p.pvm*(p.recul?.045:.012)*dt)}
      let tx,ty,vm=p.k=='nut'?250:270;p.el=0;const a=this.t*.9+i*6.283/Math.max(1,n);if(this.appel>0){tx=this.x+Math.cos(i*2.4)*34;ty=this.y+Math.sin(i*2.4)*34;vm=620;p.go=null;p.z=0}
      else if(p.recul){tx=this.x+Math.cos(a)*60;ty=this.y+Math.sin(a)*60;p.go=null;p.z=0}
      else if(p.k=='nut')[tx,ty,vm]=this.allure(p,a,dt);
      else{let c=null,q=1e9;for(const e of this.E)if(e.pv>0){const u=Math.hypot(e.x-p.x,e.y-p.y);if(u<q&&Math.hypot(e.x-this.x,e.y-this.y)<260){q=u;c=e}}if(c){tx=c.x;ty=c.y;if(q<p.ray*.35){tx=p.x;ty=p.y}}else{tx=this.x+Math.cos(a)*80;ty=this.y+Math.sin(a)*80}}
      const u=Math.hypot(tx-p.x,ty-p.y);if(u>4){const v=Math.min(u,Math.max(vm,Math.hypot(p.x-this.x,p.y-this.y)>450||this.suis>0?600:0)*dt);p.x+=(tx-p.x)/u*v;p.y+=(ty-p.y)/u*v;p.mv=1;if(Math.abs(tx-p.x)>6)p.f=tx<p.x}else p.mv=0;p.bt=Math.max(0,(p.bt||0)-dt);if(p.rg&&(p.cs-=dt*(this.appel>0?2:1))<0&&!this.fini){if((this.tso||0)>this.t)p.cs=.2;else if(this.sort(p)){p.cs=p.rs;this.tso=this.t+1.5}else p.cs=.4}
      p.acc+=dt*p.cad*ra;if(p.acc>=1){p.acc-=1;this.bat(p)}});this.A=this.A.filter(p=>!p.fin);
    for(const e of this.E){e.lent=0;e.vol=Math.max(0,(e.vol||0)-dt);e.saut=Math.max(0,(e.saut||0)-dt)}this.sorts(dt);
    for(const z of this.Z){z.t-=dt;z.a+=dt;if(z.a>.5){z.a=0;if(z.k=='feu')this.zone(z.x,z.y,z.r,z.dg,'_flamme');else if(z.p)for(const e of this.pr(z.x,z.y,z.r))this.touche(z.p,e,1,z.ch)}}this.Z=this.Z.filter(z=>z.t>0);
    const CI=this.A.filter(p=>!p.ko),L=[];for(const e of this.E){if(e.pv<=0)continue;let q0=Math.hypot(this.x-e.x,this.y-e.y);if(q0>980&&e.ty!='gard'){const[a,b]=this.bord(r()*6.283,650);e.x=a;e.y=b}
      if((e.tt-=dt)<0||e.cible?.ko||e.cible?.fin){e.tt=.35+r()*.2;let c=this,m=e.fixe?Math.min(95,q0-20):q0-35;for(const p of CI){const u=Math.hypot(p.x-e.x,p.y-e.y)+(p.pvm?p.d[0]=='terre'?-60:0:45);if(u<m){m=u;c=p}}e.cible=c}
      const ci=e.cible,X=ci.x-e.x,Y=ci.y-e.y,q=Math.hypot(X,Y)||1;L.push(e);e.fr=Math.max(0,e.fr-dt*.3);e.imm=Math.max(0,e.imm-dt);e.aveu=Math.max(0,e.aveu-dt);
      if(e.ty=='gard')e.bud=Math.min(e.pvm*.05,(e.bud??0)+e.pvm*dt*(e.son>0?.2:.085));e.to=Math.max(0,e.to-dt);e.mau=Math.max(0,e.mau-dt);e.tet=Math.max(0,e.tet-dt);e.lt=Math.max(0,e.lt-dt);if(!e.lt)e.lk=1;if(e.feu>0){e.feu-=dt;this.mal(e,e.fd*dt*2,'_flamme');if(e.pv<=0)continue}
      if(e.gel>0){e.gel-=dt;if(e.gel<=0)e.glace=0;continue}if(e.stop>0){e.stop-=dt;continue}
      if(e.son>0){e.son-=dt;continue}if(e.ca){const c=e.ca;if(c.t>0){c.t-=dt;if(c.t>.22)c.a=Math.atan2(this.y-e.y,this.x-e.x);e.f=Math.cos(c.a)<0;if(c.t<=0)this.ev.push({k:'fonce'})}else{c.go-=dt;e.x+=Math.cos(c.a)*1050*dt;e.y+=Math.sin(c.a)*1050*dt;for(const o of[this,...CI])if(!c.hit.has(o)&&Math.hypot(o.x-e.x,o.y-e.y)<e.ray+16){c.hit.add(o);if(o!==this||this.inv<=0){if(o===this)c.tou=1;this.coup(o,0,.4)}}if(c.go<=0){e.ca=null;e.cd=.5;if(!c.tou){e.son=1.7;this.ev.push({k:'sonne',e})}}}continue}
      const v=e.v*(e.lk||1)*(1-e.fr*(e.ty=='gard'?.4:1))*(1-(e.lent||0)*(e.ty=='gard'?.4:1))*(e.tet?.5:1)*(e.chef=='Colère'?1.3:1)*(e.ty=='gard'&&e.pv<e.pvm/2?1.2:1)*dt;e.f=X<0;if(e.peur>0){e.peur-=dt;const a=e.x-this.x,b=e.y-this.y,h=Math.hypot(a,b)||1;e.x+=a/h*v*.9;e.y+=b/h*v*.9;e.f=a<0;continue}
      if(e.ty=='crache'&&!e.tet){if(q>230){e.x+=X/q*v;e.y+=Y/q*v}else if(q<150){e.x-=X/q*v*.6;e.y-=Y/q*v*.6}e.cd-=dt;if(e.cd<0&&q<330){e.cd=2.8;const n=N_(this.N,[8,22]),a=Math.atan2(Y,X);for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.28;this.T.push({x:e.x,y:e.y,vx:Math.cos(b)*145,vy:Math.sin(b)*145,t:3.2,dg:e.dg*(n>1?1.05:1.5)})}}}
      else if(q>e.ray+12){e.x+=X/q*v;e.y+=Y/q*v}
      if(q<e.ray+19&&!e.tet)this.cogne(ci,(e.ty=='gard'?ci.pvm*this.part(.25):e.dg*(ci===this?1.15:.85))*dt*(e.aveu>0?.65:1));
      if(e.ty=='gard'&&(e.cd-=dt)<0){const M=e.pv<e.pvm*.5,k=e.suite=((e.suite??-1)+1)%4;e.cd=M?1.15:1.6;
        if(k==0||k==2){const a=Math.atan2(this.y-e.y,this.x-e.x);e.ca={a,t:M?.6:.75,T:M?.6:.75,go:.5,hit:new Set}}
        if(k==1){for(let i=0;i<(M?9:6);i++)this.Z.push({k:'alerte',x:this.x+(i?(r()-.5)*400:this.dx*90),y:this.y+(i?(r()-.5)*400:this.dy*90),r:82,t:.95+i*.07,T:.95+i*.07,a:-9,q:.3});if(M)for(let i=0;i<6;i++)this.spawn('nuee',e.x+(r()-.5)*160,e.y+(r()-.5)*160).val=0}
        if(k==3){for(let i=0;i<(M?2:1);i++)this.Z.push({k:'onde',br:Math.atan2(this.y-e.y,this.x-e.x)+(r()<.5?-1:1)*(.7+r()*.5),x:e.x,y:e.y,r:-i*150,t:2,a:-9,q:.26});const n=M?14:9,o=r()*6;for(let i=0;i<n;i++)this.T.push({x:e.x,y:e.y,vx:Math.cos(o+i*6.283/n)*175,vy:Math.sin(o+i*6.283/n)*175,t:2.6,q:.13})}}
      if(e.ty=='gros'&&this.N>=14&&(e.cd-=dt)<0){e.cd=4.5+r();if(q<360)for(let i=0;i<6;i++){const b=e.ph+i*1.047;this.T.push({x:e.x,y:e.y,vx:Math.cos(b)*110,vy:Math.sin(b)*110,t:2.6,dg:e.dg*.7})}}
      if(e.chef=='Guérisseur'&&(e.sil=(e.sil||1)-dt)<0){e.sil=1.5;for(const b of this.pr(e.x,e.y,190))if(b!=e)b.pv=Math.min(b.pvm,b.pv+b.pvm*.14);this.ev.push({k:'soigne',x:e.x,y:e.y})}
      if(e.chef=='Sillage'&&(e.sil=(e.sil||0)-dt)<0){e.sil=1.1;this.Z.push({k:'alerte',x:e.x,y:e.y,r:50,t:2.2,T:2.2,a:-9,dg:e.dg*1.1,doux:1})}}
    for(const z of this.Z)if(z.k=='onde'){z.r+=330*dt;const q=Math.hypot(this.x-z.x,this.y-z.y);if(!z.fait&&z.r>0&&Math.abs(q-z.r)<15){const d=Math.atan2(this.y-z.y,this.x-z.x)-z.br;if(Math.cos(d)<.82&&this.inv<=0){z.fait=1;this.coup(this,0,z.q)}}}
    for(const z of this.Z)if(z.k=='alerte'&&z.t<=dt){this.ev.push({k:'tape',x:z.x,y:z.y,r:z.r});for(const c of[this,...CI])if(Math.hypot(c.x-z.x,c.y-z.y)<z.r)this.coup(c,z.dg*(c===this?1:.5),z.q);z.t=0}
    for(const s of this.T){s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt;for(const c of[this,...CI])if(s.t>0&&Math.hypot(s.x-c.x,s.y-c.y)<18){this.coup(c,s.dg,s.q);s.t=0}}this.T=this.T.filter(s=>s.t>0);
    // on se pousse un peu
    L.sort((a,b)=>a.x-b.x);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length&&L[j].x-L[i].x<60;j++){const a=L[i],b=L[j],X=b.x-a.x,Y=b.y-a.y||.01,q=Math.hypot(X,Y)||1,m=(a.ray+b.ray)*.85;if(q<m){const k=(m-q)*.18,z=a.ty=='gard'?0:b.ty=='gard'?1:.5;a.x-=X/q*k*2*z;a.y-=Y/q*k*2*z;b.x+=X/q*k*2*(1-z);b.y+=Y/q*k*2*(1-z)}}
    this.E=this.E.filter(e=>e.pv>0);
    if(!this.gar&&this.val>=this.but){const a=Math.atan2(-this.y,-this.x)+(r()-.5);this.gar=this.spawn('gard',this.x+Math.cos(a)*330,this.y+Math.sin(a)*330,{n:NUT[mel(LEG,alea(this.g+'leg'))[0]]});this.gar.fixe=true;this.gar.cd=1.4;this.ev.push({k:'garde',e:this.gar})}
  }}
/* ---- après la faille ---- */
const TPS=[50,70,100],OUVRE=t=>t<TPS[0]?4:t<TPS[1]?3:t<TPS[2]?2:1;
function bilan(G,F){const g=F.fini==1,R={g,N:F.N,t:F.t,niv:0,evo:[],bout:F.bout,xp:Math.round(F.xp*(g?1.5:1)),mont:0};G.fait++;G.bout+=F.bout;G.xp+=R.xp;while(G.xp>=xpNiv(G.niv)){G.xp-=xpNiv(G.niv);G.niv++;R.niv=G.niv}
  for(const b of G.clique){const u=G.nut[b],a=forme(b,u.x);u.x+=g?1:.5;const z=forme(b,u.x);if(a!=z)R.evo.push([a.num,z.num])}
  if(F.butin.some(o=>o.q==3))G.sansLeg=0;else if(g)G.sansLeg++;for(const o of F.butin)G.sac.push(o);
  if(g){const m=F.N+OUVRE(F.t);if(m>G.max){R.mont=m-G.max;G.max=m}G.rec[F.N]=Math.min(G.rec[F.N]||1e9,Math.round(F.t));
    const r=alea(F.g+'choix'),l=mel(LIG,r),c=l.slice(0,3),leg=F.gar.n.num;{const h=G.clique.filter(b=>(G.nut[b].et||0)<ETN&&!c.includes(b));if(h.length&&!c.some(b=>G.nut[b])&&r()<.6)c[1]=h[r()*h.length|0]}G.sansL++;if(r()<.03+.012*F.N+(G.sansL>9?.12:0)){c[2]=leg;G.sansL=0;R.leg=leg}G.choix=c}
  return R}
const xpRec=G=>Math.max(0,Math.floor(G.max*.45));
function rejoint(G,b){if(!G.choix)return 0;G.choix=null;if(G.nut[b]){G.nut[b].x+=3;G.nut[b].et=Math.min(ETN,(G.nut[b].et||0)+1)}else G.nut[b]={x:xpRec(G)};if(G.clique.length<places(G.niv)&&!G.clique.includes(b))G.clique.push(b);return 1}
const valB=o=>[2,5,12,35][o.q]+Math.round(o.N/3);
function recycle(G,id){const i=G.sac.findIndex(o=>o.id==id);if(i<0)return 0;const o=G.sac[i];G.sac.splice(i,1);G.bout+=valB(o);if(o.pw&&!G.pouv.includes(o.pw))G.pouv.push(o.pw);return valB(o)}
function porte(G,id){const i=G.sac.findIndex(o=>o.id==id);if(i<0)return 0;const o=G.sac[i],a=G.eq[o.pl];G.eq[o.pl]=o;G.sac.splice(i,1);if(a)G.sac.push(a);return 1}
const avale=(o,x)=>o.q==3&&x.q==3&&o!=x&&o.pl==x.pl&&(!ancestral(o)||x.N>o.N),gainE=(o,x)=>Math.min(ETO,(o.et||0)+(x.et||0)+(x.pw==o.pw?2:1));
/* fusion : l'objet gagne 1 étoile (2 si c'est le même), prend le meilleur niveau, et on apprend le pouvoir de l'autre */
function fusionne(G,o,id){const i=G.sac.findIndex(x=>x.id==id),x=G.sac[i];if(!x||!avale(o,x))return 0;G.sac.splice(i,1);o.et=gainE(o,x);o.N=Math.max(o.N,x.N);if(!G.pouv.includes(x.pw))G.pouv.push(x.pw);return 1}
const aFondre=G=>PK.flatMap(p=>{const o=G.eq[p];return o?.q==3?G.sac.filter(x=>avale(o,x)&&!x.et):[]});
function fondTout(G){let n=0;for(const p of PK){const o=G.eq[p];if(o?.q!=3)continue;for(const x of[...G.sac].filter(x=>avale(o,x)&&!x.et))n+=avale(o,x)?fusionne(G,o,x.id):0}return n}
const compare=(G,o)=>force({...G,eq:{...G.eq,[o.pl]:o}})/force(G)-1;
const prixR=o=>Math.round(8+o.N*1.5)*(1+o.q),prixQ=o=>Math.round(12+o.N*2)*(1+o.q);
function renforce(G,o){if(o.N>=G.max||G.bout<prixR(o))return 0;G.bout-=prixR(o);o.N++;return 1}
function refait(G,o,r=Math.random){if(G.bout<prixQ(o))return 0;G.bout-=prixQ(o);o.al=qualites(o.q,r);return 1}
if(typeof module!='undefined')module.exports={SORT,ROM,ETN,rangS,puiS,recS,MENE,ETO,ancestral,placesP,avale,gainE,fusionne,aFondre,fondTout,PART,BULLE,PALIER,TPS,ALLU,PRES,climatDe,DOM,DK,LIG,LEG,Faille,neuf,calcul,force,bilan,rejoint,recycle,porte,compare,places,renforce,prixR,forme,stade,seuils,alea,mel,POUV,PWK,CLIMAT,objet,NUT,RM};
