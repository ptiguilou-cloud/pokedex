/* Chapardeurs ! : fabrique et vérifie les enquêtes, sans affichage. */
const DOM={flamme:['Braise','#e8562a'],onde:['Marée','#2f80ed'],foudre:['Orage','#d9a900'],ciel:['Vent','#5fb4e8'],terre:['Terril','#8a6a4c'],sylve:['Bocage','#3fa34d'],givre:['Frimas','#4fbfd2'],astre:['Lumière','#f0b43c'],ombre:['Nuit','#5b4a7a'],guerre:['Force','#b23a48'],esprit:['Sortilège','#b65ad6'],chaos:['Carnaval','#d0368a']};
const MIL={eau:['Au bord de l’eau','au bord de l’eau'],ville:['En ville ou au village','en ville ou au village'],nature:['Dans la campagne','dans la campagne'],terre:['Sous terre','sous terre']};
const NIV=[
{n:'Chapardage',s:6,w:6,m:1,cout:10,x:1,t:'6 suspects, 6 témoins, 1 menteur'},
{n:'Grosse affaire',s:8,w:7,m:1,cout:10,x:2,t:'8 suspects, 7 témoins, 1 menteur'},
{n:'Affaire d’État',s:10,w:9,m:2,cout:8,x:4,t:'10 suspects, 9 témoins, 2 menteurs'}];
/* {q} : ce qui s'est passé · {o} : l'aveu */
const CRIMES=[
['On a volé le maroilles','Le maroilles de la Mère Nutonne a disparu du rebord de sa fenêtre. L’odeur mène à dix rues à la ronde.','Il me regardait. Je vous jure que ce maroilles me regardait.'],
['La cloche a perdu son battant','Ce matin, le beffroi a sonné « flop ». Quelqu’un a remplacé le battant de la cloche par une carotte.','Sept heures du matin, monsieur l’agent. Sept heures. Tous les jours.'],
['Gayant a une moustache','Le géant Gayant devait défiler à midi. On lui a peint une moustache rose de deux mètres.','Avouez qu’il est plus beau comme ça.'],
['Plus une frite au village','La friterie a ouvert ses bacs : vides. Quarante kilos de frites envolés dans la nuit.','J’en ai pris une. Puis une autre. Après, j’ai perdu le compte.'],
['Le P’tit Train est parti seul','La locomotive a été retrouvée dans un champ de betteraves, le frein à main desserré.','Je voulais juste faire tchou-tchou.'],
['Du poil à gratter au bal','Toute la fanfare s’est grattée pendant le rigodon. Le tuba ne s’en est pas remis.','C’était le meilleur rigodon depuis vingt ans, tout le monde l’a dit.'],
['La Lampe d’or a disparu','La Lampe d’or n’est plus dans sa vitrine. À sa place : une ampoule de frigo.','J’ai peur dans le noir. Voilà. Vous êtes content ?'],
['On a scié l’étaque','La finale de bourle est annulée : le piquet a été scié à ras pendant la nuit.','J’avais perdu 12 à 0. Douze. À zéro.'],
['Le chapeau du Bourgmestre','Le chapeau du Bourgmestre a été rendu avec un nid dedans, et trois œufs.','Il était vide neuf jours sur dix, ce chapeau.'],
['De la mousse dans la fontaine','La fontaine de la place déborde de mousse jusqu’aux genoux. Ça sent la lavande.','Elle était sale. Personne ne me dit jamais merci.'],
['La tarte au sucre du concours','La tarte favorite du concours a été retrouvée avec un trou exactement au milieu.','Le milieu, c’est le meilleur. Le reste, je vous l’ai laissé.'],
['Les pigeons sont tous roses','Les pigeons du coulonneux sont rentrés de course. Premiers, mais roses.','Avant, personne ne les regardait passer.'],
['Qui a mangé les bêtises ?','Le bocal géant de bêtises de Cambrai est vide. Des papiers collants mènent vers la place.','Au début, je voulais juste compter combien il y en avait.'],
['Le courrier a été mélangé','Le facteur a distribué trois cents lettres. Aucune à la bonne adresse.','Il y a eu quatre mariages, cette semaine. De rien.'],
['Le tambour rempli de moules','Au premier coup de baguette, le tambour a fait « splotch ». Il était plein de moules.','Je ne savais pas où les mettre et il était ouvert.'],
['La statue porte un tricot','La statue de la place s’est réveillée en pull-over, avec les manches trop courtes.','Vous avez vu le temps qu’il fait ? Elle grelottait.'],
];
function alea(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=(h+0x6D2B79F5)|0;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const melange=(r,l)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};

/* Ce que dit le témoin est-il vrai pour ce suspect ? (null : il parle d'un autre témoin) */
function colle(p,c,w){switch(p.k){
  case'dom':return c.d.includes(p.d)!=!!p.non;case'mil':return(c.milieu==p.m)!=!!p.non;
  case'taille':return p.sup?c.taille>p.v:c.taille<p.v;case'poids':return p.sup?c.poids>p.v:c.poids<p.v;
  case'moit':return p.sup?c.taille>w.taille:c.taille<w.taille;case'moip':return p.sup?c.poids>w.poids:c.poids<w.poids;
  case'moid':return c.d.some(d=>w.d.includes(d))!=!!p.non;case'fini':return(c.stade==c.stades)!=!!p.non}return null}
const vrai=(E,i,c,ment)=>{const p=E.dit[i];return p.k=='honnete'?!ment.includes(p.x):p.k=='menteur'?ment.includes(p.x):colle(p,c,E.tem[i])};
function groupes(n,m){if(m==1)return[...Array(n)].map((_,i)=>[i]);const l=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)l.push([i,j]);return l}
/* Suspects encore possibles avec les témoignages entendus */
function possibles(E,ent){const G=groupes(E.tem.length,E.m);return E.sus.map((c,i)=>i).filter(i=>G.some(g=>ent.every(w=>vrai(E,w,E.sus[i],g)==!g.includes(w))))}
/* Nombre de témoignages au bout duquel le coupable était certain, dans cet ordre */
function certitude(E,ordre){for(let n=1;n<=ordre.length;n++)if(possibles(E,ordre.slice(0,n)).length==1)return n;return null}

function enquete(graine,niv){
  const N=NIV[niv],r=alea(graine+'/'+niv),crime=CRIMES[Math.floor(r()*CRIMES.length)],pool=NUTONS.filter(n=>n.num<400);let secours=null;
  for(let essai=0;essai<900;essai++){
    // deux domaines « à la mode » pour que les suspects se ressemblent
    const mode=melange(r,Object.keys(DOM)).slice(0,3),l=melange(r,pool),pris=[],lig=new Set,prend=n=>{if(lig.has(n.lignee))return false;lig.add(n.lignee);pris.push(n);return true};
    for(const n of l){if(pris.length>=Math.ceil(N.s*.7))break;if(n.d.some(d=>mode.includes(d)))prend(n)}
    for(const n of l){if(pris.length>=N.s+N.w)break;prend(n)}
    const sus=melange(r,pris.slice(0,N.s)),tem=pris.slice(N.s),c=Math.floor(r()*N.s),ment=melange(r,tem.map((_,i)=>i)).slice(0,N.m).sort((a,b)=>a-b);
    const E={graine,niv,crime,sus,tem,coupable:c,ment,m:N.m,dit:[]},vus={};let ok=true,meta=0;const cles=new Set;
    for(let i=0;i<N.w&&ok;i++){const veut=!ment.includes(i),w=tem[i],P=[];
      const add=(p,poids=1)=>{const n=sus.filter(s=>colle(p,s,w)).length;if(colle(p,sus[c],w)==veut&&n>=Math.max(2,N.s*.28)&&n<=N.s*.72)P.push([p,poids])};
      for(const d in DOM)for(const non of[0,1])add({k:'dom',d,non},1.1);for(const m in MIL)for(const non of[0,1])add({k:'mil',m,non},.9);
      for(const sup of[0,1]){for(const v of[.2,.3,.5,.8,1,1.5,2])if(!sus.some(s=>s.taille==v))add({k:'taille',v,sup},.4);for(const v of[.5,1,3,10,30,100,300])if(!sus.some(s=>s.poids==v))add({k:'poids',v,sup},.4);
        if(!sus.some(s=>s.taille==w.taille))add({k:'moit',sup},1);if(!sus.some(s=>s.poids==w.poids))add({k:'moip',sup},1);add({k:'moid',non:sup},1.2);add({k:'fini',non:sup},.8)}
      if(meta<(niv?1:0)&&r()<.35){const x=(i+1+Math.floor(r()*(N.w-1)))%N.w,k=ment.includes(x)==veut?'menteur':'honnete';E.dit.push({k,x});meta++;continue}
      const Q=P.filter(([p])=>(vus[p.k]||0)<2&&!cles.has(p.k+(p.d||p.m||'')));if(!Q.length){ok=false;break}
      let t=r()*Q.reduce((a,q)=>a+q[1],0),q=Q[0];for(q of Q)if((t-=q[1])<0)break;
      vus[q[0].k]=(vus[q[0].k]||0)+1;cles.add(q[0].k+(q[0].d||q[0].m||''));E.dit.push(q[0])}
    if(!ok)continue;const tous=tem.map((_,i)=>i);if(possibles(E,tous).length!=1)continue;secours??=E;
    let s=0;for(let k=0;k<8;k++)s+=certitude(E,melange(r,tous));if(s/8<N.w*.68)continue;return E}
  return secours}
if(typeof module!='undefined')module.exports={enquete,possibles,certitude,NIV,CRIMES,vrai,melange,alea};
