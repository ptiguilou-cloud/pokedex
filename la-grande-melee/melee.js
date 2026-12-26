/* La Grande Mêlée : règles et combat, sans affichage (testable avec Node) */
if(typeof require!='undefined'&&typeof NUT=='undefined')Object.assign(globalThis,require('./nutons.js'));
const DOM={flamme:['Braise','#e8562a','Brandons ardents'],onde:['Marée','#2f80ed','Grande marée'],foudre:['Orage','#e0b000','Coup de tonnerre'],ciel:['Vent','#5fb4e8','Vent de noroît'],terre:['Terril','#8a6a4c','Éboulis de schiste'],sylve:['Bocage','#3fa34d','Racines de saule'],givre:['Frimas','#6fd0e0','Bise du Nord'],astre:['Lumière','#e9a93a','Feu du beffroi'],ombre:['Nuit','#5b4a7a','Peur de minuit'],guerre:['Force','#b23a48','Coup de géant'],esprit:['Sortilège','#b65ad6','Sort de chorchelle'],chaos:['Carnaval','#d0368a','Rigodon endiablé']};
const DK=Object.keys(DOM);
const TAB={flamme:{sylve:2,givre:2,onde:.5,terre:.5,flamme:.5},onde:{flamme:2,terre:2,sylve:.5,onde:.5},foudre:{onde:2,ciel:2,terre:.5,foudre:.5},ciel:{sylve:2,guerre:2,foudre:.5,givre:.5},terre:{foudre:2,flamme:2,ciel:.5,sylve:.5},sylve:{onde:2,terre:2,flamme:.5,ciel:.5},givre:{ciel:2,sylve:2,flamme:.5,givre:.5},astre:{ombre:2,chaos:.5,astre:.5},ombre:{esprit:2,astre:.5,ombre:.5},esprit:{guerre:2,ombre:.5,esprit:.5},guerre:{chaos:2,givre:2,esprit:.5,ciel:.5},chaos:{astre:2,esprit:2,guerre:.5,chaos:.5}};
/* effet de chaque attaque de domaine, en clair */
const ATT={flamme:'enflamme tous les adversaires autour de sa cible',onde:'soigne les copains autour de lui et éclabousse sa cible',foudre:'un éclair qui saute sur quatre adversaires',ciel:'une bourrasque qui repousse tout le monde autour',terre:'se couvre de cailloux et attire les coups',sylve:'des racines qui bloquent les adversaires proches',givre:'gèle les trois adversaires les plus proches',astre:'offre un bouclier de lumière à toute l’équipe',ombre:'bondit sur l’adversaire le plus faible',guerre:'un énorme coup qui étourdit',esprit:'change l’adversaire le plus costaud en têtard',chaos:'une danse qui accélère les copains'};
/* alliances : 2, 4 ou 6 Nutons différents du même domaine, pour toute l'équipe */
const SYN={flamme:[[60,110,180],'Les coups brûlent : +% de dégâts en 3 secondes'],onde:[[0.8,1.5,2.5],'Toute l’équipe récupère % de ses PV par seconde'],foudre:[[8,18,30],'Attaques % plus rapides'],ciel:[[12,22,34],'% de chances d’esquiver'],terre:[[25,50,90],'Défenses +%'],sylve:[[13,26,44],'PV +%'],givre:[[12,22,34],'Les coups ralentissent de %'],astre:[[8,15,24],'Bouclier de départ égal à % des PV'],ombre:[[15,28,45],'Soigne de % des dégâts donnés'],guerre:[[10,22,38],'Dégâts +%'],esprit:[[20,45,80],'Attaques de domaine % plus fréquentes'],chaos:[[14,27,42],'% de chances de coup double']};
/* résumé court de chaque alliance, et ce qu'elle a rapporté pendant le combat */
const COURT={flamme:'brûle +%',onde:'soigne %/s',foudre:'vitesse +%',ciel:'esquive %',terre:'défense +%',sylve:'PV +%',givre:'ralentit %',astre:'bouclier %',ombre:'vole % de vie',guerre:'dégâts +%',esprit:'attaques +%',chaos:'coup double %'};
const APPORT={flamme:'# dégâts de brûlure',onde:'# PV soignés',foudre:'# attaques de plus',ciel:'# coups esquivés',terre:'# dégâts évités',sylve:'# PV de plus',givre:'# coups ralentissants',astre:'# PV de bouclier',ombre:'# PV volés',guerre:'# dégâts de plus',esprit:'# attaques de domaine de plus',chaos:'# dégâts de coups doubles'};
const PALIER=[2,4,6];
const BLASONS={
 pave:['Front de pavés','Ta première ligne a 30 % de PV en plus.'],arriere:['Lanceurs de balcon','Ta dernière ligne fait 18 % de dégâts en plus.'],
 friterie:['Friterie ambulante','Un cornet de frites offert à chaque manche. Si tu l’oublies, il va au Nuton le plus près d’évoluer.'],bourse:['Bourse de braderie','2 liards de plus à chaque manche.'],
 fanfare:['Fanfare municipale','Tout le monde commence avec sa jauge d’attaque à moitié pleine.'],geant:['Géant de procession','Ton Nuton qui a le plus de PV devient géant : 60 % de PV en plus.'],
 minus:['P’tits mais costauds','Tes Nutons pas encore évolués sont 50 % plus forts.'],sifflet:['Pause mi-temps','Au bout de 9 secondes, toute l’équipe récupère 25 % de ses PV.'],
 houx:['Épines de houx','Qui frappe tes Nutons prend 15 % des dégâts.'],solde:['Marchand ami','La première relance de l’étal est gratuite, à chaque manche.'],
 poupoune:['Poupoune','La chatte tigrée saute sur l’adversaire le plus costaud dès le début : il perd un tiers de ses PV.'],dernier:['Dernier debout','Ton dernier Nuton debout récupère la moitié de ses PV et frappe deux fois plus fort.'],
 renfort:['Place en plus','Un Nuton de plus sur la place.'],banc:['École du banc','Les Nutons du banc gagnent aussi de l’expérience.'],
 cloche:['Cloche du beffroi','Les adversaires restent sonnés les 2 premières secondes.'],arc:['Arc-en-ciel','1 % de PV et de dégâts en plus par domaine différent dans l’équipe.'],
 veteran:['Vieux d’la vieille','Tes Nutons au dernier stade sont 18 % plus forts.'],jumelage:['Jumelage','Ton domaine le plus présent compte un Nuton de plus.']};
const BASE_BL=Object.keys(BLASONS).slice(0,10),DEB_BL=[['poupoune',4],['dernier',9],['renfort',16],['banc',24],['cloche',34],['arc',46],['veteran',60],['jumelage',76]];
const DIFF=[['Ducasse de quartier',.92],['Ducasse de village',1.03],['Ducasse de ville',1.13],['Ducasse régionale',1.25],['Grande Ducasse',1.38]];
const NB=12,TAILLE=[3,3,4,4,5,5,6,6,7,7,8,8],BANC=6,GEN=[6,12],BOSS=[4,8,12],MODE=[3,6,9];
const FORCE=[.58,.7,.8,.54,.84,.74,.88,.7,.84,.96,1,.88];
const LIEUX=['La Grand-Place','Le terril','La digue'];
const RIVAUX=['Les Gars du coron','La Bande du beffroi','Chés Marchands d’moules','Les Rois d’la bourle','L’Harmonie du village','Chés Gosses d’la ducasse','Les Coulonneux','La Confrérie du maroilles','Les Baigneurs du 1er janvier','Chés Mineurs d’fond','Les Porteurs de géants','L’Amicale des pêcheurs','Les Pompiers du canton','Chés Carnavaleux','Les Tricoteuses du jeudi','La Chorale du dimanche'];
const has=s=>{let h=1779033703;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),3432918353);h=h<<13|h>>>19}return h>>>0};
const alea=s=>{let a=has(s);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mel=(l,r)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
const LIG=NUTONS.filter(n=>n.st==1).map(n=>n.num),LEG=NUTONS.filter(n=>n.st==4).map(n=>n.num);
const long=b=>{let k=1,n=NUT[b];while(n.ev){n=NUT[n.ev];k++}return k};
/* raretés : chaque domaine a ses communs et ses raretés, classés selon la force de leur dernière forme ; les Légendes sont tout en haut */
const RAR=[,['Commun','#8d86a8'],['Peu commun','#2f9e57'],['Rare','#2f80ed'],['Épique','#b03fd0'],['Légende','#f0a500']],FR=[0,.9,1,1.13,1.28,1.05];
const TIER={};{const der=b=>{let n=NUT[b];while(n.ev)n=NUT[n.ev];return n.s.reduce((a,b)=>a+b)};for(const d of DK){const l=LIG.filter(b=>NUT[b].d[0]==d).sort((a,b)=>der(a)-der(b)||a-b);l.forEach((b,i)=>{const q=(i+.5)/l.length;TIER[b]=q<.34?1:q<.62?2:q<.84?3:4})}for(const b of LEG)TIER[b]=5}
/* chances de chaque rareté à l'étal, selon le niveau de la bande (= places sur la Grand-Place) */
const CHANCES={3:[70,30,0,0,0],4:[50,35,15,0,0],5:[35,35,25,5,0],6:[22,30,33,14,1],7:[15,22,33,25,5],8:[10,17,28,32,13],9:[5,10,22,38,25]},NMAX=9,XPN={3:4,4:8,5:12,6:18,7:26,8:36};
/* mêlée ou distance : fixé par la dernière forme, pour que le style ne change pas en évoluant */
const TIR={};for(const b of[...LIG,...LEG]){let n=NUT[b];while(n.ev)n=NUT[n.ev];TIR[b]=n.s[3]>n.s[1]}
const seuils=b=>NUT[b].st==4?[]:long(b)==3?[2,6]:[4];
const stade=(b,xp)=>seuils(b).filter(s=>xp>=s).length;
const forme=(b,xp)=>{let n=NUT[b];for(let i=stade(b,xp);i>0;i--)n=NUT[n.ev];return n};
/* domaines comptés une fois par lignée */
function alliances(eq,bl=[]){const c={},vu=new Set;for(const u of eq){if(vu.has(u.b))continue;vu.add(u.b);for(const d of forme(u.b,u.xp).d)c[d]=(c[d]||0)+1}
  if(bl.includes('jumelage')){const m=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(m)c[m]++}return c}
const niv=k=>PALIER.filter(p=>k>=p).length;
/* cases : 3 colonnes (0 = devant) sur 4 rangs */
const cx=c=>370-115*Math.floor(c/4),cy=c=>75+110*(c%4);

/* ---- le combat ---- */
class Combat{
  constructor(A,B,g){this.r=alea(g);this.t=0;this.u=[];this.ev=[];this.fini=0;this.bl=[A.bl||[],B.bl||[]];this.camp(A,0);this.camp(B,1);
    const f=this.u.filter(u=>u.c==1);
    if(this.bl[0].includes('poupoune')&&f.length){const m=f.reduce((a,b)=>b.pv>a.pv?b:a);this.poup={u:m,t:1.1}}
    if(this.bl[0].includes('cloche'))f.forEach(u=>u.gel=Math.max(u.gel,2));this.sif=this.bl[0].includes('sifflet');this.ap={};for(const u of this.u)if(!u.c){if(u.s.sylve)this.plus('sylve',u.pvm*u.s.sylve/(100+u.s.sylve));if(u.s.astre)this.plus('astre',u.bou)}}
  plus(d,x){this.ap[d]=(this.ap[d]||0)+x}
  camp(E,c){const bl=E.bl||[],al=alliances(E.eq,bl),s={},mult=E.mult||1;for(const d of DK){const n=niv(al[d]||0);s[d]=n?SYN[d][0][n-1]:0}
    const nd=Object.keys(al).length;let gros=null;
    for(const e of E.eq){const n=forme(e.b,e.xp),st=stade(e.b,e.xp),last=st==long(e.b)-1;let k=(1+.04*e.xp)*mult*FR[TIER[e.b]],kp=1,ko=1;
      if(bl.includes('minus')&&st==0&&n.st!=4)k*=1.5;if(bl.includes('veteran')&&last&&n.st!=4)k*=1.18;if(bl.includes('pave')&&e.c>=0&&e.c<4)kp*=1.3;if(bl.includes('arriere')&&e.c>=8)ko*=1.18;if(bl.includes('arc')){kp*=1+.01*nd;ko*=1+.01*nd}
      const[p,a,d,as,ds,v]=n.s,tir=TIR[e.b],boss=e.boss||0,q=Math.sqrt(k),pvm=p*9*q*kp*(1+s.sylve/100)*(boss||1);
      const x=e.c>=0?cx(e.c):25,y=e.c>=0?cy(e.c):35+e.r*82;
      const u={i:this.u.length,n,b:e.b,id:e.id,c,x:c?900-x:x,y,pv:pvm,pvm,off:Math.max(a,as)*q*ko*(1+s.guerre/100)*(boss?1.15:1),tir,def:d*(1+s.terre/100),ds:ds*(1+s.terre/100),v,port:tir?255:72,ia:150/(68+v)/(1+s.foudre/100),cd:.2+this.r()*.5,jau:bl.includes('fanfare')?30:0,bou:pvm*s.astre/100,s,gel:.35,rac:0,tet:0,rage:0,lent:0,feu:0,feut:0,prov:0,ko:0,cib:null,don:0,pris:0,soin:0,h:boss?1.75:1,vx:0,vy:0,coup:0,tou:0,q};
      if(c==0&&bl.includes('geant')&&(!gros||u.pvm>gros.pvm))gros=u;this.u.push(u)}
    if(gros){gros.pvm*=1.6;gros.pv=gros.pvm;gros.h*=1.45}}
  dis(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
  viv(c){return this.u.filter(u=>u.c==c&&!u.ko)}
  eff(n,m){let e=1;for(const d of m.d)e*=({2:1.35,.5:.75})[TAB[n.d[0]][d]]||1;return e}
  blesse(a,b,x,o={}){if(b.ko)return 0;
    if(!o.sur&&this.r()*100<b.s.ciel){this.ev.push({k:'esq',u:b});if(!b.c)this.plus('ciel',1);return 0}
    let cr=false;if(!o.feu){const D=a.tir?b.ds:b.def;if(!b.c&&b.s.terre)this.plus('terre',x*this.eff(a.n,b.n)*(100/(100+D/(1+b.s.terre/100))-100/(100+D)));x*=this.eff(a.n,b.n)*100/(100+D);if(this.r()*100<a.s.chaos){if(!a.c)this.plus('chaos',x);x*=2;cr=true}if(a.der)x*=2;x*=.92+this.r()*.16}
    const br=x;let y=x;if(b.bou>0){const z=Math.min(b.bou,y);b.bou-=z;y-=z}b.pv-=y;b.tou=.16;a.don+=br;b.pris+=br;if(!a.c){if(o.feu&&!o.ep&&a.s.flamme)this.plus('flamme',br);if(!o.feu&&a.s.guerre)this.plus('guerre',br*a.s.guerre/(100+a.s.guerre))}
    if(!o.feu){b.jau+=4*(1+b.s.esprit/100);if(a.s.ombre){const v=a.pv;this.soin(a,a,br*a.s.ombre/100,true);if(!a.c)this.plus('ombre',a.pv-v)}if(a.s.flamme){b.feu=Math.max(b.feu,br*a.s.flamme/300);b.feut=3;b.feua=a}if(a.s.givre){b.lent=a.s.givre/100;b.lentt=1.6;if(!a.c)this.plus('givre',1)}
      if(!o.ep&&b.c==0&&this.bl[0].includes('houx')&&!a.ko)this.blesse(b,a,br*.15,{feu:1,ep:1,sur:1})}
    this.ev.push({k:'touche',a,u:b,x:br,cr,feu:o.feu,sp:o.sp});if(b.pv<=0){b.pv=0;b.ko=this.t||.01;this.ev.push({k:'ko',u:b,a});if(this.bl[b.c].includes('dernier')){const v=this.viv(b.c);if(v.length==1&&!v[0].der){v[0].der=1;this.soin(v[0],v[0],v[0].pvm*.5);this.ev.push({k:'der',u:v[0]})}}}return br}
  soin(a,b,x,mu){if(b.ko)return;const z=Math.min(x,b.pvm-b.pv);if(z<=0)return;b.pv+=z;a.soin+=z;if(!mu)this.ev.push({k:'soin',u:b,x:z})}
  special(u){const d=u.n.d[0],P=u.off,E=this.viv(1-u.c),A=this.viv(u.c),pr=E.slice().sort((a,b)=>this.dis(u,a)-this.dis(u,b)),T=u.cib&&!u.cib.ko?u.cib:pr[0];if(!T)return;const e={k:'sp',u,d,l:[]};this.ev.push(e);const f=(b,x)=>{e.l.push(b);this.blesse(u,b,x,{sur:1,sp:1})};
    if(d=='flamme')for(const b of E.filter(b=>this.dis(T,b)<115)){f(b,P*1.55);b.feu=Math.max(b.feu,P*.3);b.feut=4;b.feua=u}
    if(d=='onde'){for(const b of A.filter(b=>this.dis(u,b)<190)){e.l.push(b);this.soin(u,b,P*1.5+b.pvm*.05)}f(T,P*1.1)}
    if(d=='foudre'){let c=T,l=[];for(let i=0;i<4&&c;i++){l.push(c);f(c,P*(1.7-.25*i));c=E.filter(b=>!b.ko&&!l.includes(b)).sort((a,b)=>this.dis(c,a)-this.dis(c,b))[0]}}
    if(d=='ciel')for(const b of E.filter(b=>this.dis(T,b)<130)){f(b,P*1.6);b.vx+=(u.c?-1:1)*520;b.gel=Math.max(b.gel,1)}
    if(d=='terre'){u.bou+=u.pvm*.32;for(const b of E.filter(b=>this.dis(u,b)<200)){b.cib=u;b.prov=3}f(T,P*1.1)}
    if(d=='sylve'){for(const b of E.filter(b=>this.dis(T,b)<120)){f(b,P*1.35);b.rac=2;b.lent=.35;b.lentt=2}this.soin(u,u,u.pvm*.16)}
    if(d=='givre')for(const b of pr.slice(0,3)){f(b,P*1.05);b.gel=Math.max(b.gel,1.3);b.gl=1.3}
    if(d=='astre'){for(const b of A){e.l.push(b);b.bou+=P*.5+b.pvm*.02}f(T,P*1.2)}
    if(d=='ombre'){const b=E.reduce((a,b)=>b.pv<a.pv?b:a);u.x=Math.max(20,Math.min(880,b.x+(u.c?-1:1)*46));u.y=b.y;u.cib=b;u.bou+=u.pvm*.12;f(b,P*3)}
    if(d=='guerre'){f(T,P*2.7);T.gel=Math.max(T.gel,1)}
    if(d=='esprit'){const b=E.reduce((a,b)=>b.off*b.pv>a.off*a.pv?b:a);f(b,P*1.6);b.tet=2.6}
    if(d=='chaos'){for(const b of A.filter(b=>this.dis(u,b)<230)){e.l.push(b);b.rage=4.5}f(T,P*1.8)}}
  pas(dt=1/30){if(this.fini)return;this.t+=dt;const T=this.t;
    if(this.poup&&T>this.poup.t){const u=this.poup.u;this.poup=null;u.pv=Math.max(1,u.pv-u.pvm/3);u.tou=.3;this.ev.push({k:'poup',u,x:u.pvm/3})}
    if(this.sif&&T>9){this.sif=false;this.ev.push({k:'sif'});for(const u of this.viv(0))this.soin(u,u,u.pvm*.25)}
    for(const u of this.u){if(u.ko)continue;u.coup=Math.max(0,u.coup-dt);u.tou=Math.max(0,u.tou-dt);
      if(u.s.onde){const v=u.pv;this.soin(u,u,u.pvm*u.s.onde/100*dt,true);if(!u.c)this.plus('onde',u.pv-v)}
      if(u.feut>0){u.feut-=dt;u.tf=(u.tf||0)+dt;if(u.tf>.5){u.tf=0;this.blesse(u.feua,u,u.feu*.5,{feu:1,sur:1});if(u.ko)continue}}else u.feu=0;
      if(T>28)this.blesse(u,u,u.pvm*(T-28)*.02*dt,{feu:1,sur:1,ep:1});if(u.ko)continue;
      for(const k of['rac','tet','rage','prov','lentt'])u[k]=Math.max(0,(u[k]||0)-dt);if(!u.lentt)u.lent=0;
      u.x+=u.vx*dt;u.y+=u.vy*dt;u.vx*=.86;u.vy*=.86;
      if(u.gel>0){u.gel-=dt;u.gl=Math.max(0,(u.gl||0)-dt);continue}u.gl=0;
      if(!u.cib||u.cib.ko||(!u.prov&&this.r()<.02)){let m=1e9;u.cib=null;for(const b of this.u)if(b.c!=u.c&&!b.ko){const q=this.dis(u,b);if(q<m){m=q;u.cib=b}}}
      const b=u.cib;if(!b)continue;const q=this.dis(u,b),rap=(1-u.lent)*(u.rage?1.55:1),po=u.port+(u.h>1?16:0)+(b.h>1?16:0);u.cd-=dt*rap;
      if(q>po){if(!u.rac&&!u.tet){const v=(95+u.v*.7)*(1-u.lent)*dt;u.x+=(b.x-u.x)/q*v;u.y+=(b.y-u.y)/q*v}}
      else if(u.cd<=0&&!u.tet){u.cd=u.ia;u.coup=.2;if(!u.c&&u.s.foudre)this.plus('foudre',u.s.foudre/(100+u.s.foudre));
        if(u.jau>=60){u.jau=0;this.special(u);if(!u.c&&u.s.esprit)this.plus('esprit',u.s.esprit/(100+u.s.esprit))}else{u.jau+=11*(1+u.s.esprit/100);this.ev.push({k:'frappe',u,b});this.blesse(u,b,u.off*.95)}}}
    const l=this.u.filter(u=>!u.ko);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j],dx=b.x-a.x,dy=b.y-a.y||.1,q=Math.hypot(dx,dy)||1,m=29*(a.h+b.h);if(q<m){const p=(m-q)*.16;a.x-=dx/q*p;a.y-=dy/q*p;b.x+=dx/q*p;b.y+=dy/q*p}}
    for(const u of l){u.x=Math.max(22,Math.min(878,u.x));u.y=Math.max(30,Math.min(455,u.y))}
    const a=this.viv(0).length,b=this.viv(1).length;if(!a||!b)this.fini=a||!b?1:2}
}

/* ---- la partie ---- */
const nouv=(g,diff=0,jour='')=>{const P={g:String(g),diff,jour,m:1,co:4,l:8,ni:3,nx:0,eq:[],bou:[],bl:[],choix:null,rel:0,fr:0,suiv:1,vict:0,es:0,fini:0,med:{}};P.dom=mel(DK,alea(g+'dom')).slice(0,6);etal(P);return P};
const places=P=>P.ni+(P.bl.includes('renfort')?1:0);
const surPlace=P=>P.eq.filter(u=>u.c>=0),auBanc=P=>P.eq.filter(u=>u.c<0);
const xpRec=P=>Math.floor((P.m-1)/2.5);
function etal(P){const r=alea(`${P.g}e${P.m}r${P.rel}`),ch=CHANCES[P.ni],pool={},l=[],mien=mel(P.eq.map(u=>u.b),r);for(let t=1;t<6;t++)pool[t]=mel((t==5?LEG:LIG).filter(b=>TIER[b]==t&&NUT[b].d.some((d,i)=>P.dom.includes(d)&&(t==5||!i))),r);
  for(let i=0;i<5;i++){let x=r()*100,t=0;while(x>=0&&t<5)x-=ch[t++];const m=mien.findIndex(b=>TIER[b]==t&&!l.includes(b));let b=m>=0&&r()<.3?mien.splice(m,1)[0]:null;if(b==null)do b=pool[t].pop();while(b!=null&&l.includes(b));l.push(b??null)}P.bou=l}
const prix=b=>TIER[b];
function gagneNiv(P,x){let up=0;P.nx+=x;while(P.ni<NMAX&&P.nx>=XPN[P.ni]){P.nx-=XPN[P.ni];P.ni++;up++}if(P.ni>=NMAX)P.nx=0;return up}
const prixRel=P=>P.bl.includes('solde')&&!P.relg?0:1;
const libre=P=>{const v=[4,5,6,7,8,9,10,11,0,1,2,3].filter(c=>!P.eq.some(u=>u.c==c));return v};
function meilleure(P,b,xp){const o=TIR[b]?[9,10,8,11,5,6,4,7,1,2,0,3]:[1,2,0,3,5,6,4,7,9,10,8,11];return o.find(c=>!P.eq.some(u=>u.c==c))}
const ACT={
  achat(P,i){const b=P.bou[i];if(b==null||P.l<prix(b))return 0;const p=prix(b);const u=P.eq.find(u=>u.b==b);if(u){u.xp+=2;P.l-=p;P.bou[i]=null;return u}
    const pl=surPlace(P).length<places(P);if(!pl&&auBanc(P).length>=BANC)return 0;const n={id:P.suiv++,b,xp:TIER[b]==5?0:xpRec(P),c:-1};if(pl)n.c=meilleure(P,b);P.eq.push(n);P.l-=p;P.bou[i]=null;return n},
  niveau(P){if(P.ni>=NMAX||P.l<4)return 0;P.l-=4;gagneNiv(P,4);return 1},
  relance(P){const p=prixRel(P);if(P.l<p)return 0;P.l-=p;if(!p)P.relg=1;P.rel++;etal(P);return 1},
  frites(P,id){const u=P.eq.find(u=>u.id==id),p=prixFr(P);if(!u||P.l<p)return 0;P.l-=p;P.fr++;u.xp++;return u},
  vend(P,id){const i=P.eq.findIndex(u=>u.id==id);if(i<0||P.eq.length<2)return 0;P.l+=prixV(P.eq[i]);P.eq.splice(i,1);return 1},
  place(P,id,c){const u=P.eq.find(u=>u.id==id),o=c>=0&&P.eq.find(v=>v.c==c);if(!u)return 0;if(o){o.c=u.c;u.c=c;return 1}if(c>=0&&u.c<0&&surPlace(P).length>=places(P))return 0;if(c<0&&u.c>=0&&auBanc(P).length>=BANC)return 0;u.c=c;return 1}};
const prixFr=P=>P.bl.includes('friterie')&&!P.fr?0:2,prixV=u=>prix(u.b)+(stade(u.b,u.xp)?1:0);
/* l'équipe d'en face, connue pendant la préparation */
function rival(P){const m=P.m,r=alea(`${P.g}v${m}`),bos=BOSS.includes(m),gen=GEN.includes(m),n=TAILLE[m-1]+(gen?m==12?5:3:0)-(bos?1:0),eq=[];let ds=mel(DK,r).slice(0,3),leg=null;
  if(bos){leg=mel(LEG,r)[0];ds=[...new Set([...NUT[leg].d,...ds])].slice(0,3);eq.push({b:leg,xp:Math.round(m*.7),c:5,boss:gen?2:1.75,id:'L'})}
  const pool=mel(LIG.filter(b=>ds.includes(NUT[b].d[0])),r),pris=new Set(eq.map(e=>e.c));let k=0;
  for(let i=0;i<n;i++){const b=pool.pop(),xp=Math.max(0,Math.round((m-1)*.95+(r()-.5)*3)),o=TIR[b]?[9,10,8,11,6,4,7,1,2,0,3]:[1,2,0,3,6,4,7,9,10,8,11];const c=o.find(c=>!pris.has(c));
    if(i>=(gen?TAILLE[m-1]:99)||c==null)eq.push({b,xp:Math.round(xp*.7),c:-1,r:k++,id:'v'+i});else{pris.add(c);eq.push({b,xp,c,id:'v'+i})}}
  const noms=mel(RIVAUX,alea(P.g+'riv'));return{nom:leg?NUT[leg].nom+' et sa bande':noms[m-1],leg,ds,gen,eq,bl:[],mult:FORCE[m-1]*DIFF[P.diff][1]}}
function monEquipe(P){const gen=GEN.includes(P.m);let k=0;const eq=surPlace(P).map(u=>({...u}));if(gen)for(const u of auBanc(P))eq.push({...u,r:k++});return{eq,bl:P.bl}}
const combat=P=>new Combat(monEquipe(P),rival(P),`${P.g}c${P.m}.${P.es}`);
const EPM=5,revenu=P=>7+(P.bl.includes('bourse')?2:0),interet=P=>Math.min(EPM,Math.floor(P.l/5));
/* fin de manche : expérience, liards, cœurs, blasons. ouverts = blasons débloqués */
function solde(P,gagne,ouverts){const R={g:gagne,evo:[],l:0,leg:null,m:P.m},gen=GEN.includes(P.m),V=rival(P);
  for(const u of P.eq){if(u.c<0&&!gen&&!P.bl.includes('banc'))continue;const a=forme(u.b,u.xp);u.xp++;const b=forme(u.b,u.xp);if(a!=b)R.evo.push([a.num,b.num])}
  if(gagne)P.vict++;else P.co--;
  if(!gagne&&P.co<=0){P.fini=2;return R}if(P.m==NB){if(gagne){P.fini=1;return R}P.es++;}
  R.ep=interet(P);R.l=revenu(P)+R.ep+(gagne?1:2);P.l+=R.l;
  if(gagne&&P.m==8&&V.leg){P.eq.push({id:P.suiv++,b:V.leg,xp:0,c:-1});R.leg=V.leg}
  if(MODE.includes(P.m))P.choix=mel(ouverts.filter(b=>!P.bl.includes(b)),alea(`${P.g}b${P.m}`)).slice(0,3);
  if(P.m<NB)P.m++;P.rel=0;P.relg=0;P.fr=0;R.niv=gagneNiv(P,2)?P.ni:0;etal(P);return R}
if(typeof module!='undefined')module.exports={TIER,prix,LIG,CHANCES,interet,FR,DOM,DK,SYN,ATT,BLASONS,BASE_BL,DEB_BL,DIFF,TAILLE,NUT,LIG,LEG,Combat,nouv,ACT,combat,rival,solde,alliances,niv,forme,stade,surPlace,auBanc,places,prixFr,prixRel,alea,mel,meilleure,GEN,BANC};
