/* La Veillée : on raconte une histoire à deux, chaque carte partageant un détail avec la précédente. */
(function(R){
const DET={oi:'Oiseau',so:'Soleil',lu:'Lune',et:'Étoiles',ea:'Eau',ar:'Arbre',fl:'Fleurs',ma:'Bâtiment',la:'Lampe',ba:'Bateau',ec:'Éclair',cv:'Cerf-volant'};
/* où se trouve chaque détail sur l'illustration (repère 750 × 1050) */
const VU={a:{oi:[388,214],so:[520,340],fl:[128,900],ma:[596,560],cv:[610,205]},b:{oi:[676,480],so:[250,560],ar:[650,740],ma:[120,620],cv:[612,176]},
c:{lu:[300,300],et:[418,130],ea:[482,908],ma:[560,690],ba:[570,888],cv:[186,226],ec:[650,520],la:[490,836],fl:[640,914]},d:{oi:[630,268],so:[170,560],et:[136,150],ea:[330,800],ar:[676,560]},
e:{oi:[262,822],lu:[200,214],et:[400,130],ea:[600,850],ar:[612,590]},f:{oi:[420,850],so:[600,640],et:[560,120],ma:[564,600],la:[150,770]},
g:{oi:[676,288],so:[300,640],et:[130,170],ea:[120,870],ba:[390,840],la:[466,800],ma:[62,640]},h:{oi:[126,378],so:[190,390],fl:[574,926],ma:[424,460]},
i:{so:[520,160],fl:[110,226],ma:[640,280],la:[562,592]},j:{oi:[470,196],et:[440,120],ma:[650,540],la:[560,166]},k:{so:[600,300],ar:[64,240],fl:[330,870]},l:{ma:[663,490],ec:[584,390]},
m:{oi:[560,200],ec:[110,300],ar:[670,470]},n:{so:[150,240],ea:[480,880],ar:[70,420],fl:[600,922]},o:{oi:[268,482],so:[520,440],ea:[300,840]},p:{lu:[610,210],et:[130,300],ea:[690,690],ba:[600,600]},
q:{lu:[120,230],ma:[640,640],la:[250,772]},r:{so:[520,310],ea:[260,610],ma:[330,480]},s:{lu:[128,230],et:[240,420],ar:[84,650],fl:[110,740]},
t:{oi:[668,408],so:[140,200],ea:[400,800],ar:[690,480],fl:[578,862],ba:[376,650],ma:[625,500]},u:{so:[620,230],ea:[100,560],ma:[404,440],cv:[196,250]},
v:{ea:[180,850],ma:[611,590],ec:[652,300],cv:[196,360]},w:{so:[120,210],ea:[500,790],ma:[130,830],ba:[640,750],cv:[250,300]},x:{oi:[384,340],ea:[240,690],ma:[200,840],ba:[150,650],ec:[112,250]}};
const SUITE=['abc','def','hij','klm','nop','rst','uvw'],LEG=['g','q','x'],FEU=12,MAIN=4;
const LIEN={oi:'Un oiseau passa, et',so:'Sous le même soleil,',lu:'La lune regardait, quand',et:'Une étoile s’alluma, et',ea:'Au fil de l’eau,',ar:'Derrière un arbre,',fl:'Parmi les fleurs,',ma:'Au pied des murs,',la:'À la lueur d’une lampe,',ba:'Un bateau passa, et',ec:'Un éclair claqua, et',cv:'Au bout d’un cerf-volant,'};
const DIT={a:'Girafiot s’emmêla dans le fil et finit les quatre fers en l’air',b:'Longcolin monta sur quatre livres pour atteindre la plus haute branche',c:'Girasambre annonça l’orage une heure à l’avance',d:'Lumerette soutint un regard sans s’éteindre',e:'Fureullon indiqua un raccourci qui tournait en rond',f:'Follumière fit éclater une lanterne et alluma tout l’essaim',g:'Opaline souleva une barque au-dessus des vagues',h:'Doryphin promit que c’était sa dernière feuille',i:'Patatrou refusa trois pommes de terre avant de dire oui',j:'Fritouille secoua son panier, et il se mit à pleuvoir des frites',k:'Piquichon roula jusqu’en bas de la colline',l:'Hérichon piqua un nez trop curieux',m:'Rouléclair rentra couvert de pommes',n:'Agnelin expliqua très poliment qu’il n’y était pour rien',o:'Présalé rentra au sec sans qu’on l’appelle',p:'Bélimarée brilla si fort qu’un pêcheur retrouva la côte',q:'Salagrisou réchauffa tout le coron',r:'Velouchon prêta sa fourrure aux tisserands',s:'Chrysavel se mit à rêver en couleurs',t:'Paonvelour ouvrit ses ailes, et les oiseaux s’enfuirent',u:'Raiolet éclata de rire devant un château de sable',v:'Volaraie sauta plus haut que la vague',w:'Cervolante se glissa parmi les cerfs-volants, et personne ne vit qu’elle n’avait pas de fil',x:'Noroîtrix ouvrit les ailes, et tous les moulins tournèrent'};
const CONT=[{q:368,nom:'Barbotin',txt:'Il raconte un peu au hasard',niv:0,gain:30},{q:331,nom:'Cacarde',txt:'Elle joue toujours sa plus belle carte',niv:1,gain:60},{q:187,nom:'Clochibou',txt:'Il pense à ce qu’il te laisse',niv:2,gain:100}];
const tri=n=>n*(n+1)/2,mel=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
const tags=k=>Object.keys(VU[k]),apres=(a,b)=>SUITE.some(s=>s.includes(a)&&s.indexOf(b)===s.indexOf(a)+1);
const V={DET,VU,DIT,SUITE,CONT,FEU,LEG,tags,
/* aMoi : cartes possédées ; le reste est prêté par la maison. Les 24 cartes sont partagées, aucune n'est en double. */
neuve(aMoi,niv){/* on sert d'abord les cartes riches en détails, pour que les histoires s'enchaînent */const riche=k=>{const n=Object.keys(VU[k]).length+(LEG.includes(k)?2:0);return n>3?0:n===3?1:2},tri=l=>l.map((k,i)=>[k,riche(k),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]);const tout=mel(Object.keys(VU)),m=tri(mel(aMoi)).slice(0,12),pr=tri(tout.filter(k=>!m.includes(k)));const moi=m.concat(pr.splice(0,12-m.length)),lui=pr.splice(0,12);const p0=mel(moi),p1=mel(lui);const d=mel(Object.keys(DET))[0];
 const G={niv,soir:d,pio:[p0,p1],main:[p0.splice(0,MAIN),p1.splice(0,MAIN)],pts:[0,0],fil:[],use:[],tour:Math.random()<.5?0:1,silence:0,prete:moi.filter(k=>!aMoi.includes(k)),fin:false};
 const o=(p0.length>p1.length?p0:p1).pop();G.fil.push({k:o,qui:-1,com:[],pts:0,lien:'debut'});return G},
der:G=>G.fil[G.fil.length-1].k,
dispo:G=>tags(V.der(G)).filter(t=>!G.use.includes(t)),
coup(G,k,vus){const com=V.dispo(G).filter(t=>VU[k][t]&&(!vus||vus.includes(t))),suite=apres(V.der(G),k),leg=LEG.includes(k);let p=tri(com.length)+(suite?5:0)+(com.includes(G.soir)?3:0);return{k,com,suite,leg,ok:com.length>0||suite||leg,pts:p}},
coups:(G,q)=>G.main[q].map(k=>V.coup(G,k)),
joue(G,k,vus){const q=G.tour,c=V.coup(G,k,vus);if(!c.ok||G.fin)return null;G.main[q].splice(G.main[q].indexOf(k),1);if(G.pio[q].length)G.main[q].push(G.pio[q].shift());G.pts[q]+=c.pts;G.use=c.com;G.fil.push({k,qui:q,com:c.com,pts:c.pts,suite:c.suite,leg:c.leg});G.silence=0;G.tour=1-q;V.bout(G);return c},
/* se taire : l'autre gagne 2 points, on échange une carte */
tais(G,k){const q=G.tour;G.pts[1-q]+=2;const i=G.main[q].indexOf(k);if(i>=0&&G.pio[q].length){G.pio[q].push(G.main[q][i]);G.main[q].splice(i,1);G.main[q].push(G.pio[q].shift())}G.silence++;G.tour=1-q;
 if(G.silence>=2){G.silence=0;const s=G.pio[0].length>=G.pio[1].length?0:1;const o=G.pio[s].pop();G.use=[];if(o)G.fil.push({k:o,qui:-1,com:[],pts:0,relance:1});else G.fin=true}V.bout(G)},
nb:G=>G.fil.filter(f=>f.qui>=0).length,
bout(G){if(V.nb(G)>=FEU||!G.main[0].length||!G.main[1].length)G.fin=true},
laisse(G,c){/* ce que l'autre pourrait marquer en moyenne après ce coup */const rest=tags(c.k).filter(t=>!c.com.includes(t));let s=0,n=0;for(const k in VU){if(k===c.k||G.fil.some(f=>f.k===k)||G.main[1].includes(k))continue;s+=tri(rest.filter(t=>VU[k][t]).length)+(apres(c.k,k)?5:0)+(rest.includes(G.soir)&&VU[k][G.soir]?3:0);n++}return n?s/n:0},
robot(G){const l=V.coups(G,G.tour).filter(c=>c.ok);if(!l.length)return null;if(G.niv===0)return Math.random()<.55?l[Math.random()*l.length|0]:l.sort((a,b)=>b.pts-a.pts)[0];if(G.niv===1)return l.sort((a,b)=>b.pts-a.pts||a.leg-b.leg)[0];const v=c=>c.pts-1.5*V.laisse(G,c)-(c.leg&&c.pts<4?1.500:0);return l.sort((a,b)=>v(b)-v(a))[0]},
jette(G){const q=G.tour;return G.main[q].slice().sort((a,b)=>tags(a).length-tags(b).length)[0]},
phrase(G,i){const f=G.fil[i],d=DIT[f.k];if(i===0)return`Il était une fois un soir où ${d}.`;if(f.relance)return`Mais ça, c’est une autre histoire. Ce soir-là, ${d}.`;if(f.leg&&!f.com.length)return`Alors tout le monde se tut : ${d}.`;if(f.suite&&!f.com.length)return`Un peu plus tard, ${d}.`;const t=f.com.includes(G.soir)?G.soir:f.com[f.com.length-1];return`${LIEN[t]} ${d}.`}};
R.Veillee=V;if(typeof module!=='undefined')module.exports=V;
})(typeof self!=='undefined'?self:globalThis);
