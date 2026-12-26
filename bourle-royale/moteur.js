/* Bourle Royale : règles et physique, sans affichage.
   Pour ajouter un Nuton : une ligne dans NUTONS + son dessin dans la planche. */
const L=440,H=760,DEP={x:220,y:690},COURT=520,MU=260,VMAX=720,DT=1/120,LANCERS=4,BUT=4;
const rebond=d=>Math.sqrt(2*MU*d); // vitesse pour glisser de d
const NUTONS={
73:{r:0,t:'Creuse : passe sous les autres bourles et ressort quand elle ralentit.',lance:b=>b.sous=1},
88:{r:0,t:'Bondit par-dessus la première bourle rencontrée.',lance:b=>b.saut=1},
163:{r:0,t:'Pique : repousse deux fois plus fort ce qu’il touche.',lance:b=>b.pique=2},
52:{r:0,t:'Glisse comme sur la glace : il va bien plus loin, dose ta force.',lance:b=>b.gl=.55},
262:{r:0,t:'Se ventouse au sol : une fois arrêté, presque impossible à déloger.',arret:(M,b)=>{b.m*=7;M.ev.push(['mot',b,'ventousé !'])}},
359:{r:0,t:'Née pour la bourle : elle dévie toute seule vers l’étaque.',lance:b=>b.aimant=1},
345:{r:0,t:'Trois frères : ils se séparent à mi-piste et comptent chacun.',lance:b=>b.trio=1},
452:{r:0,t:'Explose à l’arrêt et disparaît : tout le monde est soufflé.',arret:(M,b)=>{souffle(M,b,125,150,()=>true);b.hors=1;M.ev.push(['boum',{x:b.x,y:b.y,r:125}])}},
432:{r:0,t:'Laisse un pavé devant lui pour bloquer le passage.',arret:(M,b)=>{M.poteaux.push({x:b.x,y:Math.min(COURT,b.y+b.r+20),r:15,k:'pave'});M.ev.push(['mot',b,'pavé !'])}},
4:{r:0,t:'Son grelot attire : ta meilleure bourle avance vers l’étaque.',arret:(M,b)=>{const a=proche(M,o=>o.c==b.c&&o!=b,M.et);if(a){vers(a,M.et,Math.min(70,Math.max(0,ecart(M,a)-2)));M.ev.push(['mot',b,'drelin !'])}}},
332:{r:1,t:'Roulement de tambour : repousse les bourles adverses autour de lui.',arret:(M,b)=>{souffle(M,b,150,105,o=>o.c!=b.c);M.ev.push(['onde',{x:b.x,y:b.y,r:150}])}},
323:{r:1,t:'Porte-bonheur : +1 point s’il marque.',or:1},
84:{r:1,t:'Filou : échange sa place avec la meilleure bourle adverse, si elle est mieux placée.',arret:(M,b)=>{const a=proche(M,o=>o.c!=b.c,M.et);if(a&&ecart(M,a)<ecart(M,b)){[a.x,b.x]=[b.x,a.x];[a.y,b.y]=[b.y,a.y];M.ev.push(['mot',b,'échange !']);M.ev.push(['onde',{x:a.x,y:a.y,r:50}])}}},
9:{r:1,t:'Sa langue tire vers lui la meilleure bourle adverse.',arret:(M,b)=>{const a=proche(M,o=>o.c!=b.c,M.et);if(a){const d=Math.hypot(a.x-b.x,a.y-b.y)-a.r-b.r;vers(a,b,Math.min(130,Math.max(0,d)));M.ev.push(['langue',b,a])}}},
424:{r:1,t:'Sonne la cloche : l’étaque glisse vers lui.',arret:(M,b)=>{tireEtaque(M,b,80);M.ev.push(['mot',b,'dong !'])}},
250:{r:1,t:'Bâtit un barrage de rondins devant lui.',arret:(M,b)=>{for(const k of[-1,0,1])M.poteaux.push({x:b.x+k*34,y:Math.min(COURT,b.y+b.r+18+(k?0:6)),r:13,k:'rondin'});M.ev.push(['mot',b,'barrage !'])}},
229:{r:1,t:'Tisse sa toile : tout ce qui la touche s’arrête net.',lance:b=>b.colle=1},
33:{r:1,t:'Jette un sort : la meilleure bourle adverse ne compte plus.',arret:(M,b)=>{const a=proche(M,o=>o.c!=b.c&&!o.muet,M.et);if(a){a.muet=1;M.ev.push(['mot',a,'ensorcelé !'])}}},
15:{r:1,t:'Tend le cou : compte comme si elle était bien plus près.',cou:38},
408:{r:1,t:'Rigodon : fait valser d’un demi-tour tout ce qui l’entoure.',arret:(M,b)=>{for(const o of M.b)if(o!=b&&!o.hors&&Math.hypot(o.x-b.x,o.y-b.y)<130){o.x=Math.max(o.r,Math.min(L-o.r,2*b.x-o.x));o.y=2*b.y-o.y}M.ev.push(['onde',{x:b.x,y:b.y,r:130}]);M.ev.push(['mot',b,'rigodon !'])}},
91:{r:2,t:'Vent de noroît : balaie toutes les bourles adverses loin de l’étaque.',arret:(M,b)=>{for(const o of M.b)if(o.c!=b.c&&!o.hors)loin(o,M.et,120);M.ev.push(['onde',{x:M.et.x,y:M.et.y,r:260}])}},
95:{r:2,t:'Lion de Flandre : charge sans ralentir et repousse trois fois plus fort.',lance:b=>{b.pique=3;b.charge=1}},
296:{r:2,t:'40 tonnes. Voilà.'},
491:{r:2,t:'Se gonfle à l’arrêt et écarte tout le monde.',arret:(M,b)=>{b.gonfle=b.r*1.9;M.ev.push(['mot',b,'pfffou !'])}},
499:{r:2,t:'Roi des Nutons : l’étaque vient à lui, où qu’il soit.',arret:(M,b)=>{tireEtaque(M,b,260);M.ev.push(['mot',b,'à moi !'])}},
};
const FICHES=/*FICHES*/{
73:{"nom":"Taupinet","d":["terre"],"x":0,"kg":2.4,"cri":[903,"square",0.72,-0.55,12.9,1]},
88:{"nom":"Lapiot","d":["sylve"],"x":1,"kg":0.7,"cri":[953,"triangle",0.68,-0.1,4.9,1]},
163:{"nom":"Piquichon","d":["sylve"],"x":2,"kg":0.4,"cri":[1100,"triangle",0.74,0.02,2.9,3]},
52:{"nom":"Blanchonet","d":["givre"],"x":3,"kg":45.6,"cri":[710,"sine",0.79,0.46,7.4,3]},
262:{"nom":"Escargolin","d":["terre"],"x":4,"kg":0.1,"cri":[1100,"square",0.65,-0.01,10.6,3]},
359:{"nom":"Bourlette","d":["chaos","terre"],"x":5,"kg":0.1,"cri":[1100,"sawtooth",0.9,0.07,5.7,2]},
345:{"nom":"Perdriot","d":["terre"],"x":6,"kg":0.1,"cri":[1100,"square",0.77,0.31,2.4,1]},
452:{"nom":"Pétardin","d":["foudre"],"x":7,"kg":0.1,"cri":[1100,"square",0.62,-0.4,1.0,2]},
432:{"nom":"Pavelet","d":["guerre"],"x":8,"kg":0.1,"cri":[1100,"square",0.65,-0.25,2.8,3]},
4:{"nom":"Grelotin","d":["chaos"],"x":9,"kg":31.2,"cri":[851,"sawtooth",0.68,-0.16,8.2,3]},
332:{"nom":"Jartambour","d":["guerre","terre"],"x":10,"kg":6,"cri":[722,"square",1.09,0.03,4.4,2]},
323:{"nom":"Crapaudor","d":["chaos","terre"],"x":11,"kg":0.3,"cri":[1033,"sawtooth",0.93,0.36,4.2,2]},
84:{"nom":"Reynaert","d":["chaos","flamme"],"x":12,"kg":38,"cri":[497,"sawtooth",0.94,-0.41,6.0,2]},
9:{"nom":"Groëttaud","d":["onde","esprit"],"x":13,"kg":40,"cri":[576,"sine",1.08,0.31,4.4,1]},
424:{"nom":"Bourdonor","d":["astre","ciel"],"x":14,"kg":0.1,"cri":[1009,"triangle",1.08,-0.47,10.1,1]},
250:{"nom":"Barragiste","d":["sylve","givre"],"x":15,"kg":25,"cri":[632,"triangle",1.07,-0.22,13.1,3]},
229:{"nom":"Brugelle","d":["astre","esprit"],"x":16,"kg":0.2,"cri":[886,"triangle",1.09,0.39,10.6,3]},
33:{"nom":"Sabbachat","d":["esprit","ombre"],"x":17,"kg":9,"cri":[729,"sine",1.04,0.27,8.9,1]},
15:{"nom":"Girasambre","d":["ciel","astre"],"x":18,"kg":900,"cri":[169,"triangle",0.99,0.41,7.0,3]},
408:{"nom":"Rigodard","d":["chaos","ciel"],"x":19,"kg":6,"cri":[449,"sawtooth",1.02,0.03,3.7,2]},
91:{"nom":"Noroîtrix","d":["ciel","foudre"],"x":20,"kg":280,"cri":[243,"triangle",0.99,-0.21,1.4,1]},
95:{"nom":"Flandrion","d":["guerre","astre"],"x":21,"kg":300,"cri":[284,"square",0.97,-0.03,13.3,2]},
296:{"nom":"Balénord","d":["onde","givre"],"x":22,"kg":40000,"cri":[140,"sine",1.06,0.39,3.2,1]},
491:{"nom":"Globallon","d":["ciel","onde"],"x":23,"kg":1,"cri":[494,"triangle",0.91,-0.11,1.8,3]},
499:{"nom":"Nutonarque","d":["esprit","astre"],"x":24,"kg":3,"cri":[563,"sine",1.1,0.17,11.0,2]}}/*FIN*/;
const IDS=Object.keys(NUTONS).map(Number);

/* Les adversaires du tournoi : piste, équipe et adresse (err = écart de visée) */
const RIVAUX=[
{n:'Marcel l’Endormi',m:'coulonneux',v:'Roubaix',eq:[4,262,73,432],err:.11,p:'Piste lisse',d:'Rien pour gêner, rien pour aider.',z:[],k:[]},
{n:'Fernande la Radine',m:'vendeuse de la Braderie',v:'Lille',eq:[323,432,163,88],err:.085,p:'Piste pavée',d:'Les pavés freinent fort.',z:[{x:0,y:340,w:220,h:90,f:2.1,k:'pave'}],k:[]},
{n:'Gédéon le Costaud',m:'mineur de fond',v:'Lens',eq:[73,452,262,250],err:.07,p:'Galerie de mine',d:'Deux étais de bois gardent le passage.',z:[],k:[{x:145,y:350,r:14,k:'rondin'},{x:295,y:350,r:14,k:'rondin'}]},
{n:'Odette la Frileuse',m:'pêcheuse',v:'Boulogne',eq:[52,9,359,163,15],err:.06,p:'Piste du port',d:'Des flaques où tout glisse.',z:[{x:60,y:300,w:150,h:110,f:.3,k:'eau'},{x:260,y:390,w:130,h:90,f:.3,k:'eau'}],k:[]},
{n:'Zéphirin le Pétomane',m:'meunier',v:'Cassel',eq:[424,332,88,163,359],err:.05,p:'Mont venteux',d:'Le vent pousse les bourles vers la droite.',z:[],k:[],vent:46},
{n:'Mémère Lucienne',m:'dentellière',v:'Bailleul',eq:[229,33,262,88,73],err:.056,p:'Cour aux tonneaux',d:'Deux tonneaux qui renvoient tout.',z:[],k:[{x:110,y:330,r:23,k:'tonneau'},{x:330,y:330,r:23,k:'tonneau'}]},
{n:'Achille l’Enragé',m:'carnavaleux',v:'Dunkerque',eq:[408,332,452,95,84],err:.044,p:'Digue gelée',d:'Glace au milieu et vent de gauche.',z:[{x:0,y:290,w:440,h:120,f:.4,k:'glace'}],k:[],vent:-34},
{n:'Le Roi des Nutons',m:'souverain',v:'Grottes de l’Ardenne',eq:[499,296,491,91,33],err:.024,p:'Piste royale',d:'Pavés sur les bords, tonneau au centre.',z:[{x:0,y:300,w:110,h:170,f:2,k:'pave'},{x:330,y:300,w:110,h:170,f:2,k:'pave'}],k:[{x:220,y:390,r:23,k:'tonneau'}]},
];

const lg=n=>Math.log10(FICHES[n].kg)+1;
const masse=n=>1+1.25*lg(n),rayon=n=>23+2.6*lg(n);
const ecart=(M,b)=>Math.max(0,Math.hypot(b.x-M.et.x,b.y-M.et.y)-b.r-8-(NUTONS[b.n].cou||0));
function proche(M,f,p){let r=null,d=1e9;for(const o of M.b)if(!o.hors&&f(o)){const e=Math.hypot(o.x-p.x,o.y-p.y)-o.r;if(e<d){d=e;r=o}}return r}
function vers(o,p,d){const l=Math.hypot(p.x-o.x,p.y-o.y)||1,v=rebond(d);o.vx+=(p.x-o.x)/l*v;o.vy+=(p.y-o.y)/l*v}
const loin=(o,p,d)=>vers(o,{x:2*o.x-p.x+.01,y:2*o.y-p.y-.01},d*Math.min(1.3,3.5/o.m+.35));
function souffle(M,b,R,d,f){for(const o of M.b)if(o!=b&&!o.hors&&f(o)&&Math.hypot(o.x-b.x,o.y-b.y)<R+o.r)loin(o,b,d)}
function tireEtaque(M,b,max){const dx=b.x-M.et.x,dy=b.y-M.et.y,d=Math.hypot(dx,dy)||1,k=Math.max(0,Math.min(max,d-b.r-10));M.et={x:M.et.x+dx/d*k,y:M.et.y+dy/d*k};M.ev.push(['etaque'])}

const monde=(terrain,et)=>({b:[],et:{...et},zones:terrain.z,poteaux:terrain.k.map(p=>({...p})),vent:terrain.vent||0,ev:[],act:null,fait:true,t:0});
const copie=M=>{const c={...M,b:M.b.map(b=>({...b})),et:{...M.et},poteaux:M.poteaux.map(p=>({...p})),ev:[]};c.act=M.act==null?null:M.act;return c};
/* ang : 0 = tout droit, en radians ; force : 0 à 1 */
function lancer(M,n,camp,ang,force){
  const b={n,c:camp,x:DEP.x,y:DEP.y,r:rayon(n),m:masse(n),gl:1,vx:Math.sin(ang)*VMAX*force,vy:-Math.cos(ang)*VMAX*force};
  b.v0=VMAX*force;NUTONS[n].lance?.(b);M.b.push(b);M.act=M.b.length-1;M.fait=false;M.t=0;return b}
function choc(M,a,b){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,R=a.r+b.r;if(d>=R)return;
  for(const[p,q]of[[a,b],[b,a]]){if(p.sous)return;if(p.saut){if(p.saut===1)p.saut=2;p.quoi=q;p.enlair=1;return}}
  const nx=dx/d,ny=dy/d,ma=a.colle&&!a.bouge?a.m*9:a.m,mb=b.colle&&!b.bouge?b.m*9:b.m,s=ma+mb,rec=R-d;
  a.x-=nx*rec*mb/s;a.y-=ny*rec*mb/s;b.x+=nx*rec*ma/s;b.y+=ny*rec*ma/s;
  const vr=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(vr<=0)return;
  const J=1.78*vr*ma*mb/s,act=M.b[M.act],fa=b===act&&b.pique&&!b.p1?b.pique:1,fb=a===act&&a.pique&&!a.p1?a.pique:1;
  const va=a.charge?.25:1,vb=b.charge?.25:1;
  a.vx-=nx*J/ma*fa*va;a.vy-=ny*J/ma*fa*va;b.vx+=nx*J/mb*fb*vb;b.vy+=ny*J/mb*fb*vb;
  if((a.colle||b.colle)&&a.c!=b.c){a.vx=a.vy=b.vx=b.vy=0;M.ev.push(['mot',a.colle?a:b,'collé !'])}
  if(vr>25)M.ev.push(['choc',{x:a.x+nx*a.r,y:a.y+ny*a.r},vr,Math.min(a.m,b.m),Math.max(a.m,b.m)])}
/* Un pas de physique. Renvoie true tant que ça bouge. */
function pas(M){
  let mv=false;M.t+=DT;const act=M.b[M.act];
  for(const b of M.b){if(b.hors)continue;
    if(b.gonfle&&b.r<b.gonfle){b.r=Math.min(b.gonfle,b.r+60*DT);mv=true}
    let v=Math.hypot(b.vx,b.vy);if(v<4){b.vx=b.vy=0;b.bouge=0;if(b.sous||b.enlair){b.sous=0;b.enlair=0;b.saut=0;mv=true}continue}
    mv=true;b.bouge=1;
    let f=b.gl;for(const z of M.zones)if(b.x>z.x&&b.x<z.x+z.w&&b.y>z.y&&b.y<z.y+z.h)f*=z.f;
    const nv=Math.max(0,v-MU*f*DT);b.vx*=nv/v;b.vy*=nv/v;
    if(v>45){const e=b.x-220,bord=Math.abs(e)-120;if(bord>0)b.vx-=Math.sign(e)*bord*3.2*DT;b.vx+=M.vent*DT}
    if(b.aimant&&v>60&&b.y>M.et.y){const ax=M.et.x-b.x;b.vx+=Math.max(-90,Math.min(90,ax*1.6))*DT}
    if(b.sous&&v<b.v0*.42)b.sous=0;
    if(b.trio&&b===act&&b.y<440){b.trio=0;const r=b.r*.78;b.r=r;b.m*=.7;for(const k of[-1,1])M.b.push({n:b.n,c:b.c,x:b.x+k*r*2.1,y:b.y+12,r,m:b.m,gl:1,vx:b.vx+k*48,vy:b.vy*(k<0?.96:1.03),petit:1});M.ev.push(['mot',b,'à trois !'])}
    b.x+=b.vx*DT;b.y+=b.vy*DT;
    if(b.x<b.r){b.x=b.r;if(b.vx<-30)M.ev.push(['mur',b,-b.vx]);b.vx*=-.6}if(b.x>L-b.r){b.x=L-b.r;if(b.vx>30)M.ev.push(['mur',b,b.vx]);b.vx*=-.6}
    if(b.y<6||b.y>H+20){b.hors=1;M.ev.push(['chute',{x:b.x,y:b.y,r:b.r,n:b.n}]);continue}
    if(!b.sous&&!b.enlair)for(const p of M.poteaux){const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)||.01;if(d<b.r+p.r){const nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;b.x=p.x+nx*(b.r+p.r);b.y=p.y+ny*(b.r+p.r);if(vn<0){const e=p.k=='tonneau'?1.95:1.45;b.vx-=e*vn*nx;b.vy-=e*vn*ny;if(vn<-25)M.ev.push(['bois',p,-vn])}}}
  }
  const l=M.b;for(let i=0;i<l.length;i++)if(!l[i].hors){if(l[i].enlair&&l[i].quoi&&(l[i].quoi.hors||Math.hypot(l[i].x-l[i].quoi.x,l[i].y-l[i].quoi.y)>l[i].r+l[i].quoi.r)){l[i].enlair=0;l[i].saut=0}
    for(let j=i+1;j<l.length;j++)if(!l[j].hors)choc(M,l[i],l[j])}
  if(!mv&&M.act!=null&&!M.fait){M.fait=true;
    for(const b of l)if(!b.hors&&b.y>COURT){b.hors=1;M.ev.push(['court',{x:b.x,y:b.y,r:b.r,n:b.n,moi:b===act}])}
    if(act&&!act.hors&&NUTONS[act.n].arret){NUTONS[act.n].arret(M,act);return true}}
  return mv}
function jusquauBout(M){for(let i=0;i<2400;i++){const m=pas(M);if(!m)break}for(const b of M.b)if(b.y>COURT)b.hors=1;M.ev=[];return M}
/* Points de la manche : chaque bourle mieux placée que la meilleure adverse */
function points(M){
  const l=M.b.filter(b=>!b.hors&&!b.muet).map(b=>({b,e:ecart(M,b)})).sort((a,b)=>a.e-b.e);if(!l.length)return{camp:null,pts:0,qui:[]};
  const camp=l[0].b.c,qui=[];for(const x of l){if(x.b.c!=camp)break;qui.push(x.b)}
  return{camp,qui,pts:Math.min(6,qui.reduce((s,b)=>s+1+(NUTONS[b.n].or||0),0)),e:l[0].e}}
function valeur(M,camp){const p=points(M);let v=p.camp==null?0:(p.camp==camp?1:-1)*(p.pts*10+4);
  for(const b of M.b)if(!b.hors&&!b.muet)v+=(b.c==camp?1:-1)*Math.max(0,8-ecart(M,b)/22);return v}
const gauss=()=>{let s=0;for(let i=0;i<6;i++)s+=Math.random();return(s-3)/.71};
/* L'adversaire essaie des lancers dans sa tête, garde le meilleur, puis tremble un peu */
function reflechir(M,main,camp,err,essais=70){
  let best=null,bv=-1e9;const cibles=[M.et,M.et];for(const b of M.b)if(!b.hors&&b.c!=camp&&ecart(M,b)<120)cibles.push(b);
  for(let i=0;i<essais;i++){const n=main[i%main.length],c=cibles[Math.floor(Math.random()*cibles.length)],dx=c.x-DEP.x,dy=DEP.y-c.y,d=Math.hypot(dx,dy);
    const gl=n==52?.55:1,a=Math.atan2(dx-M.vent*.9,dy)+gauss()*.07,f=Math.min(1,Math.sqrt(2*MU*gl*d*(c===M.et?1:1.35))/VMAX*(1+gauss()*.09));
    const s=copie(M);lancer(s,n,camp,a,f);jusquauBout(s);const v=valeur(s,camp);if(v>bv){bv=v;best={n,a,f}}}
  best.a+=gauss()*err*.8;best.f=Math.max(.3,Math.min(1,best.f*(1+gauss()*err)));return best}
const tire=l=>l[Math.floor(Math.random()*l.length)];
const etaqueAuHasard=()=>({x:150+Math.random()*140,y:130+Math.random()*130});
function equipeDepart(){const c=IDS.filter(n=>NUTONS[n].r==0),e=[];while(e.length<3){const n=tire(c);if(!e.includes(n))e.push(n)}const r=IDS.filter(n=>NUTONS[n].r==1);e.push(tire(r));return e}
function butin(eq,rang){const l=[];while(l.length<3){const x=Math.random(),r=x<.05+.045*rang?2:x<.5+.05*rang?1:0,p=IDS.filter(n=>NUTONS[n].r==r&&!eq.includes(n)&&!l.includes(n));if(p.length)l.push(tire(p));else{const q=IDS.filter(n=>!eq.includes(n)&&!l.includes(n));l.push(tire(q))}}return l}
if(typeof module!='undefined')module.exports={NUTONS,FICHES,IDS,RIVAUX,monde,lancer,pas,jusquauBout,points,reflechir,etaqueAuHasard,equipeDepart,butin,masse,rayon,LANCERS,BUT,copie};
