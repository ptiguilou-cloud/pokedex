/* La musique : le thème partout, la Veillée au coin du feu, les courses au galop. Volume séparé des bruitages. */
const Musique=(()=>{
/* chaque ambiance est une petite liste jouée en boucle ; « reprend » repart d’où l’on s’était arrêté */
const AMB={theme:{l:['theme-a','theme-b'],reprend:1},veillee:{l:['veillee-a','veillee-b'],reprend:1},
 course1:{l:['course-1']},course2:{l:['course-2']},course3:{l:['course-3']},course4:{l:['course-4']},fin1:{l:['fin-1'],une:1},fin2:{l:['fin-2'],une:1}};
const FORT=.55,url={},etat={};let ctx,vol=50,pret=false,voulu=null,cour=null,plat=[],k=0,jeton=0;
/* deux platines pour les fondus, débloquées au premier geste */
function monte(){if(ctx)return true;try{ctx=new(window.AudioContext||window.webkitAudioContext);plat=[0,1].map(()=>{const a=new Audio,g=ctx.createGain();a.preload='auto';g.gain.value=0;ctx.createMediaElementSource(a).connect(g).connect(ctx.destination);const p={a,g,nom:null};a.onended=()=>fini(p);return p});return true}catch(e){ctx=null;return false}}
const charge=n=>url[n]||(url[n]=fetch(`son/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))).catch(()=>{delete url[n];return null}));
const gain=()=>(vol/100)**1.6*FORT;
const rampe=(p,v,d)=>{const t=ctx.currentTime;p.g.gain.cancelScheduledValues(t);p.g.gain.setTargetAtTime(v,t,d/3)};
function coupe(p,d){if(!p||!p.nom)return;rampe(p,0,d);const j=p.j=++jeton;setTimeout(()=>{if(p.j===j){p.a.pause();p.nom=null}},d*1000+150)}
function range(p){if(!p||!p.amb)return;const e=etat[p.amb];if(e&&AMB[p.amb].reprend)e.t=p.a.ended?0:p.a.currentTime}
async function lance(amb,neuf){const A=AMB[amb],e=etat[amb]=etat[amb]||{i:0,t:0};if(neuf||!A.reprend){e.t=0;if(neuf)e.i=0}
 const n=A.l[e.i%A.l.length],u=await charge(n);if(!u||voulu!==amb||!pret||vol<=0)return;
 const v=plat[k],p=plat[k^=1];if(v&&v.amb)range(v);const d=A.une?.25:v&&v.nom&&/course/.test(v.amb+amb)?.7:1.6;coupe(v,d);
 p.j=++jeton;p.nom=n;p.amb=amb;p.g.gain.cancelScheduledValues(0);p.g.gain.value=0;p.a.src=u;const t=e.t;if(t>0)p.a.addEventListener('loadedmetadata',()=>{p.a.currentTime=t},{once:true});cour=p;
 try{await p.a.play();if(cour===p)rampe(p,gain(),/course|fin/.test(amb)?.12:1.2)}catch(x){}}
function fini(p){if(p!==cour||!p.amb||p.amb!==voulu)return;const A=AMB[p.amb],e=etat[p.amb];p.nom=null;if(A.une)return;e.i++;e.t=0;lance(p.amb)}
function tout(){if(!voulu||!pret||vol<=0)return;ctx.state==='suspended'&&ctx.resume();lance(voulu)}
function geste(){if(pret)return;if(!monte())return;pret=true;ctx.resume();for(const p of plat){p.a.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';const q=p.a.play();q&&q.catch(()=>{})}tout()}
for(const e of['pointerup','keydown','touchend'])addEventListener(e,geste,{passive:true});
document.addEventListener('visibilitychange',()=>{if(!pret)return;if(document.hidden){range(cour);for(const p of plat)p.a.pause()}else if(vol>0&&cour&&cour.nom&&!cour.a.ended){ctx.resume();cour.a.play().catch(()=>{})}else if(vol>0&&!cour)tout()});
return{ambiance(a,neuf){if(voulu===a&&!neuf)return;voulu=a;if(pret&&vol>0)lance(a,neuf)},prepare(l){for(const a of l)for(const n of AMB[a].l)if(vol>0)charge(n)},
 volume(v){const av=vol;vol=Math.max(0,Math.min(100,+v||0));if(!pret)return;if(vol<=0){range(cour);for(const p of plat)coupe(p,.3);cour=null}else if(av<=0||!cour)tout();else if(cour.nom)rampe(cour,gain(),.15)},
 get active(){return vol>0},get _(){return{vol,voulu,pret,ctx,cour,nom:cour&&cour.nom,t:cour&&cour.a.currentTime,joue:cour&&!cour.a.paused,g:cour&&cour.g.gain.value}}}
})();
