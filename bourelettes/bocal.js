/* Bouloute : règles du bocal, sans affichage (physique : matter.js, licence MIT) */
if(typeof require!='undefined'&&typeof Matter=='undefined')globalThis.Matter=require('./matter.min.js');
const RAYON=[15,20,26,33,41,50,60,71,83,96,110],LARG=360,HAUT=460,LIGNE=0,JOKER=-1,NB=RAYON.length;
const PTS=RAYON.map((_,i)=>(i+1)*(i+2)/2);
const rayonDe=k=>k==JOKER?22:RAYON[k];
function hasardB(J){J.rng=(J.rng+0x6D2B79F5)|0;let t=J.rng;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const graineB=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h|0};
function boule(J,k,x,y,vx=0,vy=0,a=0){const r=rayonDe(k),b=Matter.Bodies.circle(x,y,r,{restitution:.12,friction:.08,frictionStatic:.2,frictionAir:.004,density:.001,slop:.03});
  b.k=k;b.r=r;b.age=0;b.haut=0;Matter.Body.setAngle(b,a);Matter.Body.setVelocity(b,{x:vx,y:vy});Matter.Composite.add(J.m.world,b);J.b.push(b);return b}
function pioche(J){J.tour++;if(J.tour>8&&J.tour%14==0)return JOKER;const x=hasardB(J);return x<.27?0:x<.52?1:x<.74?2:x<.9?3:4}
function commande(J){const m=Math.min(NB-2,3+Math.floor(J.faites*.7)),k=Math.max(3,m-Math.floor(hasardB(J)*3));return{k,n:k<5?2:1,fait:0}}
function bocal(graine,jour=false,s=null){
  const m=Matter.Engine.create({positionIterations:10,velocityIterations:8});m.gravity.y=1.15;
  const J={graine:String(graine),jour,rng:graineB(graine),m,b:[],tour:0,score:0,max:0,serie:0,tSerie:0,sucre:0,outils:1,faites:0,fusions:0,poses:0,ev:[],fini:false,paires:[]};
  const mur=(x,y,w,h)=>Matter.Bodies.rectangle(x,y,w,h,{isStatic:true,friction:.08});
  Matter.Composite.add(m.world,[mur(LARG/2,HAUT+40,LARG+200,80),mur(-40,HAUT/2-200,80,HAUT+900),mur(LARG+40,HAUT/2-200,80,HAUT+900)]);
  if(s){Object.assign(J,s.j);for(const q of s.b)boule(J,...q)}else{J.cur=pioche(J);J.suiv=pioche(J);J.com=commande(J)}
  Matter.Events.on(m,'collisionStart',e=>{for(const p of e.pairs)J.paires.push([p.bodyA,p.bodyB])});
  return J}
const sauve=J=>({j:Object.fromEntries(['graine','jour','rng','tour','score','max','sucre','outils','faites','fusions','poses','cur','suiv','com'].map(k=>[k,J[k]])),b:J.b.map(b=>[b.k,...[b.position.x,b.position.y,b.velocity.x,b.velocity.y,b.angle].map(v=>Math.round(v*100)/100)])});
const borneX=(k,x)=>Math.max(rayonDe(k)+1,Math.min(LARG-rayonDe(k)-1,x));
function lacherB(J,x){const k=J.cur,b=boule(J,k,borneX(k,x),-46);J.cur=J.suiv;J.suiv=pioche(J);J.poses++;return b}
function retire(J,b){if(b.mort)return;b.mort=1;Matter.Composite.remove(J.m.world,b);J.b=J.b.filter(o=>o!=b)}
function points(J,v){J.score+=v}
function fusion(J,a,b){
  const ja=a.k==JOKER,jb=b.k==JOKER,k=ja&&jb?3:Math.max(a.k,b.k),x=(a.position.x+b.position.x)/2,y=(a.position.y+b.position.y)/2,g=ja&&!jb?b:jb&&!ja?a:null;
  retire(J,a);retire(J,b);J.serie++;J.tSerie=55;J.fusions++;const mult=Math.min(8,J.serie);
  if(k>=NB-1){points(J,300*mult);J.ev.push(['legende',{x,y},300*mult]);return}
  const n=k+1,px=g?g.position.x:x,py=g?g.position.y:y,c=boule(J,n,Math.max(RAYON[n],Math.min(LARG-RAYON[n],px)),Math.min(HAUT-RAYON[n],py),0,-1);
  const v=PTS[n]*mult;points(J,v);if(n>J.max){J.max=n;if(n>4)J.ev.push(['record',n])}
  J.ev.push(['fusion',c,v,mult]);J.sucre+=2+n+J.serie;
  if(J.com.k==n&&++J.com.fait>=J.com.n){const p=60+J.com.k*25;points(J,p);J.sucre+=18;J.faites++;J.ev.push(['commande',J.com,p]);J.com=commande(J)}
  while(J.sucre>=100){J.sucre-=100;if(J.outils<3)J.outils++;J.ev.push(['outil'])}}
/* Un pas de 1/60 s */
function pasB(J){if(J.fini)return;for(let i=0;i<2;i++){Matter.Engine.update(J.m,1000/120);for(const[a,b]of J.paires.splice(0))if(!a.isStatic&&!b.isStatic&&!a.mort&&!b.mort&&(a.k==b.k||a.k==JOKER||b.k==JOKER))fusion(J,a,b);
    else if(!a.mort&&!b.mort&&(a.speed>3||b.speed>3)){const q=a.isStatic?b:a;if(q.age>2)J.ev.push(['toc',q,q.speed])}}
  if(J.tSerie>0&&--J.tSerie==0){if(J.serie>2)J.ev.push(['serie',J.serie]);J.serie=0}
  let h=0;for(const b of J.b){b.age++;b.haut=b.age>50&&b.position.y-b.r*.4<LIGNE&&b.speed<2.5?b.haut+1:Math.max(0,b.haut-3);h=Math.max(h,b.haut)}
  J.alerte=h/240;J.compte=h>60?Math.ceil((240-h)/60):0; // 1 s de grâce, puis 3, 2, 1
  if(h>=240){J.compte=0;J.fini=true;J.ev.push(['fin'])}}
function secouer(J){if(J.outils<1)return false;J.outils--;for(const b of J.b)Matter.Body.setVelocity(b,{x:(Math.random()-.5)*15,y:-4-Math.random()*9});return true}
function croquer(J,b){if(J.outils<1)return false;J.outils--;J.ev.push(['croque',{x:b.position.x,y:b.position.y,k:b.k}]);retire(J,b);return true}
if(typeof module!='undefined')module.exports={bocal,lacherB,pasB,sauve,secouer,croquer,RAYON,LARG,NB,borneX};
