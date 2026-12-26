/* Le Tortillard des Nutons : règles du jeu, sans affichage.
   Pour ajouter un Nuton : une ligne dans NUTONS + son dessin dans la planche. */
const DOM={flamme:['Braise','#e8562a'],onde:['Marée','#2f80ed'],foudre:['Orage','#e0b000'],ciel:['Vent','#5fb4e8'],terre:['Terril','#8a6a4c'],sylve:['Bocage','#3fa34d'],givre:['Frimas','#6fd0e0'],astre:['Lumière','#e9a93a'],ombre:['Nuit','#5b4a7a'],guerre:['Force','#b23a48'],esprit:['Sortilège','#b65ad6'],chaos:['Carnaval','#d0368a']};

/* chaque domaine appartient à une saison : c'est la « couleur » du Nuton, comme aux cartes. Seul son premier domaine compte. */
const SAIS={P:['Printemps','#3f9150'],E:['Été','#b8740a'],A:['Automne','#a8432b'],H:['Hiver','#2f7fb8']};
const SDOM={sylve:'P',ciel:'P',onde:'P',flamme:'E',foudre:'E',astre:'E',terre:'A',ombre:'A',esprit:'A',givre:'H',guerre:'H',chaos:'H'};
const saison=n=>n==429?'*':SDOM[FICHES[n].d[0]];

/* c = outils du trajet, i = numéro du wagon (0 = juste derrière la loco)
   pose : coups de pouce avant la paie · fin : après la paie */
const NUTONS={
1:{r:0,b:3,t:'+2 par autre Printemps à bord.',pose:(c,i)=>c.plus(i,i,2*(c.nb('P')-1))},
4:{r:0,b:3,t:'+4 au wagon derrière lui : il se fait suivre.',pose:(c,i)=>c.plus(i,i+1,4)},
7:{r:0,b:3,t:'Grandit : +1 à chaque trajet.',apres:(c,i,p)=>p.mem++},
10:{r:0,b:4,t:'Timide : +7 si aucun voisin ne la regarde.',pose:(c,i)=>!c.est(i-1)&&!c.est(i+1)&&c.plus(i,i,7)},
13:{r:0,b:4,t:'+6 si personne ne voyage derrière lui.',pose:(c,i)=>c.dernier(i)&&c.plus(i,i,6)},
43:{r:0,b:2,t:'Chante : +3 à ses deux voisins.',pose:(c,i)=>{c.plus(i,i-1,3);c.plus(i,i+1,3)}},
46:{r:0,b:4,t:'+6 dans le wagon de tête.',pose:(c,i)=>i==0&&c.plus(i,i,6)},
73:{r:0,b:4,t:'+4 par voisin d’Automne.',pose:(c,i)=>c.plus(i,i,4*((c.a(i-1,'A')?1:0)+(c.a(i+1,'A')?1:0)))},
121:{r:0,b:2,t:'+1 par Nuton à bord.',pose:(c,i)=>c.plus(i,i,c.nbTous())},
233:{r:0,b:13,t:'Goinfre : grignote 3 à chaque voisin.',pose:(c,i)=>{c.plus(i,i-1,-3);c.plus(i,i+1,-3)}},
262:{r:0,b:17,t:'Ne se réveille qu’un trajet sur deux.',pose:(c,i,p)=>p.age%2==0&&c.dodo(i,i)},
306:{r:0,b:3,t:'+2 à chaque Automne à bord.',pose:(c,i)=>c.chaque(j=>c.a(j,'A')&&c.plus(i,j,2))},
324:{r:0,b:4,t:'+6 si un Printemps voyage juste devant elle.',pose:(c,i)=>c.a(i-1,'P')&&c.plus(i,i,6)},
345:{r:0,b:3,t:'+2 par Nuton derrière eux.',pose:(c,i)=>{let n=0;c.chaque(j=>{if(j>i)n++});c.plus(i,i,2*n)}},
402:{r:0,b:0,t:'Fait des bêtises : rapporte de 0 à 18, au hasard.',pose:(c,i)=>c.plus(i,i,c.de(0,18))},
429:{r:0,b:5,t:'Rapiécé : c’est un joker, il compte pour les 4 saisons.'},
452:{r:0,b:14,t:'Part en fumée après 4 trajets, avec un bouquet de +30.',fin:(c,i,p)=>p.age==3&&c.gagne(i,30),apres:(c,i,p)=>p.age==3&&c.sort(i)},

124:{r:0,b:3,t:'+2 par autre Été à bord.',pose:(c,i)=>c.plus(i,i,2*(c.nb('E')-1))},
209:{r:0,b:4,t:'Fait un grand tour : +10 un trajet sur deux.',pose:(c,i,p)=>p.age%2==1&&c.plus(i,i,10)},
132:{r:0,b:4,t:'Bien entouré : +6 s’il a deux voisins.',pose:(c,i)=>c.est(i-1)&&c.est(i+1)&&c.plus(i,i,6)},
206:{r:0,b:3,t:'+2 par autre Hiver à bord.',pose:(c,i)=>c.plus(i,i,2*(c.nb('H')-1))},
52:{r:0,b:4,t:'Fait la sieste : +8 à côté d’un wagon vide.',pose:(c,i)=>(i>0&&!c.est(i-1)||i<c.n-1&&!c.est(i+1))&&c.plus(i,i,8)},
138:{r:0,b:3,t:'Retrouve ses noisettes tous les 3 trajets : +22.',pose:(c,i,p)=>p.age%3==2&&c.plus(i,i,22)},
19:{r:0,b:4,t:'Loup solitaire : +7 s’il est le seul Hiver à bord.',pose:(c,i)=>c.nb('H')==1&&c.plus(i,i,7)},

3:{r:1,b:8,t:'À partir de 7 Nutons à bord : +5 à tout le monde.',pose:(c,i)=>c.nbTous()>6&&c.chaque(j=>c.plus(i,j,5))},
6:{r:1,b:7,t:'Son dos s’allonge : il ajoute un wagon au train (une fois par voyage).'},
15:{r:1,b:7,t:'Voit loin : +3 à chaque Nuton derrière elle.',pose:(c,i)=>c.chaque(j=>j>i&&c.plus(i,j,3))},
33:{r:1,b:6,t:'Ses voisins d’Automne paient ×2.',pose:(c,i)=>[i-1,i+1].forEach(j=>c.a(j,'A')&&c.fois(i,j,2))},
45:{r:1,b:3,t:'Le wagon derrière lui paie ×2.',pose:(c,i)=>c.fois(i,i+1,2)},
84:{r:1,b:5,t:'Vole la paie du wagon de devant et la double.',fin:(c,i)=>{const v=c.g[i-1]||0;if(v>0){c.vide(i,i-1);c.gagne(i,2*v)}}},
123:{r:1,b:4,t:'+4 par Automne à bord.',pose:(c,i)=>c.plus(i,i,4*c.nb('A'))},
128:{r:1,b:4,t:'Rien ne sert de courir : +3 à chaque trajet.',apres:(c,i,p)=>p.mem+=3},
140:{r:1,b:7,t:'Un pour tous : avec deux voisins, +6 à chacun des trois.',pose:(c,i)=>c.est(i-1)&&c.est(i+1)&&[i-1,i,i+1].forEach(j=>c.plus(i,j,6))},
214:{r:1,b:7,t:'Chat noir : ×2 si aucun voisin n’est de sa saison.',pose:(c,i)=>!c.a(i-1,'A')&&!c.a(i+1,'A')&&c.fois(i,i,2)},
235:{r:1,b:5,t:'Mange la paie du wagon de devant. Au dernier trajet, il rend tout, ×3.',fin:(c,i,p)=>{const v=c.g[i-1]||0;if(v>0){c.vide(i,i-1);p.mem2=(p.mem2||0)+v}if(c.fini&&p.mem2){c.gagne(i,3*p.mem2);p.mem2=0}}},
250:{r:1,b:6,t:'+4 à chaque Printemps à bord.',pose:(c,i)=>c.chaque(j=>c.a(j,'P')&&c.plus(i,j,4))},
263:{r:1,b:75,t:'Dort tout le long. Se réveille au dernier trajet avant le péage.',pose:(c,i)=>!c.fini&&c.dodo(i,i)},
308:{r:1,b:3,t:'+2 par Nuton à bord, +4 si le train est complet.',pose:(c,i)=>c.plus(i,i,c.nbTous()*(c.nbTous()==c.n?4:2))},
320:{r:1,b:8,t:'Docker : +9 par wagon vide.',pose:(c,i)=>c.plus(i,i,9*(c.n-c.nbTous()))},
323:{r:1,b:5,t:'+1 par tranche de 10 liards en bourse (30 au plus).',pose:(c,i)=>c.plus(i,i,Math.min(30,Math.floor(c.bourse/10)))},
329:{r:1,b:9,t:'Brocanteuse : chaque Nuton qui descend rapporte 25 de plus.'},
332:{r:1,b:5,t:'Bat le rappel : le wagon derrière lui paie deux fois.',fin:(c,i)=>c.g[i+1]>0&&c.gagne(i+1,c.g[i+1],i)},
344:{r:1,b:7,t:'Double cuisson : sa paie est doublée, bonus compris.',pose:(c,i)=>c.fois(i,i,2)},
408:{r:1,b:0,t:'+6 par saison différente à bord.',pose:(c,i)=>c.plus(i,i,6*c.nbSais())},
424:{r:1,b:7,t:'Sonne le dernier trajet : +10 à tout le monde.',pose:(c,i)=>c.fini&&c.chaque(j=>c.plus(i,j,10))},
431:{r:1,b:5,t:'Imite le pouvoir du Nuton de devant.'},
487:{r:1,b:6,t:'Endort ses voisins, qui se réveillent au dernier trajet et paient ×5.',pose:(c,i)=>[i-1,i+1].forEach(j=>c.fini?c.fois(i,j,5):c.dodo(i,j))},

173:{r:1,b:4,t:'+4 par Printemps à bord.',pose:(c,i)=>c.plus(i,i,4*c.nb('P'))},
341:{r:1,b:5,t:'Bien sucrée : +7 à ses deux voisins.',pose:(c,i)=>{c.plus(i,i-1,7);c.plus(i,i+1,7)}},
165:{r:1,b:5,t:'Prend de l’élan : +4 par wagon devant lui.',pose:(c,i)=>c.plus(i,i,4*i)},
102:{r:1,b:4,t:'+4 par Été à bord.',pose:(c,i)=>c.plus(i,i,4*c.nb('E'))},
311:{r:1,b:6,t:'Régale la tablée : +4 à chaque Été à bord.',pose:(c,i)=>c.chaque(j=>c.a(j,'E')&&c.plus(i,j,4))},
150:{r:1,b:4,t:'Le wagon devant elle paie ×1,8.',pose:(c,i)=>c.fois(i,i-1,1.8)},
211:{r:1,b:7,t:'Courrier express : touche en plus la moitié de la paie du wagon de tête.',fin:(c,i)=>i>0&&c.g[0]>1&&c.gagne(i,Math.round(c.g[0]/2))},
229:{r:1,b:7,t:'Dentelle : +8 à chaque voisin d’une autre saison que l’Été.',pose:(c,i)=>[i-1,i+1].forEach(j=>c.est(j)&&!c.a(j,'E')&&c.plus(i,j,8))},
208:{r:1,b:5,t:'+4 par Hiver à bord.',pose:(c,i)=>c.plus(i,i,4*c.nb('H'))},

193:{r:2,b:17,t:'Tous les Étés paient ×1,6.',pose:(c,i)=>c.chaque(j=>c.a(j,'E')&&c.fois(i,j,1.6))},
95:{r:2,b:17,t:'Tous les Hivers paient ×1,6.',pose:(c,i)=>c.chaque(j=>c.a(j,'H')&&c.fois(i,j,1.6))},
94:{r:2,b:18,t:'Tous les Printemps paient ×1,6.',pose:(c,i)=>c.chaque(j=>c.a(j,'P')&&c.fois(i,j,1.6))},
97:{r:2,b:16,t:'Porte quatre cavaliers : les 4 wagons derrière lui paient ×1,5.',pose:(c,i)=>[1,2,3,4].forEach(k=>c.fois(i,i+k,1.5))},
98:{r:2,b:14,t:'C’est la ducasse : +8 à tout le monde.',pose:(c,i)=>c.chaque(j=>c.plus(i,j,8))},
99:{r:2,b:18,t:'Avale pour de bon le Nuton de derrière à chaque trajet : +20 pour toujours.',apres:(c,i,p)=>{if(c.est(i+1)){c.sort(i+1,true);p.mem+=20}}},
296:{r:2,b:95,t:'40 tonnes : ses voisins, écrasés, ne paient rien.',pose:(c,i)=>[i-1,i+1].forEach(j=>c.fois(i,j,0))},
499:{r:2,b:14,t:'Roi des Nutons : la recette de tout le train ×1,5.',total:1.5},
};
/* noms, domaines et cris, repris de nutons_donnees_gen1-5.json */
const FICHES=/*FICHES*/{
1:{"nom":"Pouliflot","d":["onde"],"x":0,"cri":[720,"sine",0.71,0.26,7.7,3]},
4:{"nom":"Grelotin","d":["chaos"],"x":1,"cri":[851,"sawtooth",0.68,-0.16,8.2,3]},
7:{"nom":"Têtardine","d":["onde"],"x":2,"cri":[1024,"sine",0.73,-0.26,11.2,3]},
10:{"nom":"Lumerette","d":["astre"],"x":3,"cri":[1100,"triangle",0.75,0.43,9.1,3]},
13:{"nom":"Girafiot","d":["ciel"],"x":4,"cri":[421,"triangle",0.66,-0.14,2.2,2]},
43:{"nom":"Canarinet","d":["ciel"],"x":5,"cri":[1100,"triangle",0.65,-0.24,2.0,1]},
46:{"nom":"Coulonnet","d":["ciel"],"x":6,"cri":[1100,"triangle",0.67,0.26,11.1,2]},
73:{"nom":"Taupinet","d":["terre"],"x":7,"cri":[903,"square",0.72,-0.55,12.9,1]},
121:{"nom":"Fourmiot","d":["terre"],"x":8,"cri":[1093,"square",0.76,-0.51,7.3,3]},
233:{"nom":"Groinou","d":["terre"],"x":9,"cri":[1100,"square",0.65,-0.02,11.4,2]},
262:{"nom":"Escargolin","d":["terre"],"x":10,"cri":[1100,"square",0.65,-0.01,10.6,3]},
306:{"nom":"Lumignon","d":["astre"],"x":11,"cri":[1100,"triangle",0.75,0.46,1.1,2]},
324:{"nom":"Crécerin","d":["ciel"],"x":12,"cri":[1100,"triangle",0.78,-0.45,12.3,2]},
345:{"nom":"Perdriot","d":["terre"],"x":13,"cri":[1100,"square",0.77,0.31,2.4,1]},
402:{"nom":"Bêtisot","d":["esprit"],"x":14,"cri":[1100,"sine",0.71,-0.09,9.2,1]},
429:{"nom":"Peluchon","d":["esprit"],"x":15,"cri":[994,"sine",0.7,-0.33,12.4,2]},
452:{"nom":"Pétardin","d":["foudre"],"x":16,"cri":[1100,"square",0.62,-0.4,1.0,2]},
124:{"nom":"Cigalette","d":["flamme"],"x":17,"cri":[1030,"sawtooth",0.76,0.13,1.9,1]},
209:{"nom":"Pigeonnet","d":["foudre"],"x":18,"cri":[1100,"square",0.76,-0.22,0.6,2]},
132:{"nom":"Agnelin","d":["astre"],"x":19,"cri":[1080,"triangle",0.69,-0.43,10.4,3]},
206:{"nom":"Plumetin","d":["chaos"],"x":20,"cri":[783,"sawtooth",0.75,-0.08,3.2,1]},
52:{"nom":"Blanchonet","d":["givre"],"x":21,"cri":[710,"sine",0.79,0.46,7.4,3]},
138:{"nom":"Noisillon","d":["guerre"],"x":22,"cri":[1100,"square",0.69,0.04,9.8,1]},
19:{"nom":"Louvétiot","d":["guerre"],"x":23,"cri":[756,"square",0.69,-0.02,7.3,2]},
3:{"nom":"Marécavale","d":["onde","ombre"],"x":24,"cri":[327,"sine",1.04,-0.5,7.5,2]},
6:{"nom":"Vaudricor","d":["chaos","ombre"],"x":25,"cri":[489,"sawtooth",0.99,-0.44,12.4,1]},
15:{"nom":"Girasambre","d":["ciel","astre"],"x":26,"cri":[169,"triangle",0.99,0.41,7.0,3]},
33:{"nom":"Sabbachat","d":["esprit","ombre"],"x":27,"cri":[729,"sine",1.04,0.27,8.9,1]},
45:{"nom":"Canarion","d":["ciel","astre"],"x":28,"cri":[884,"triangle",0.93,0.04,8.6,3]},
84:{"nom":"Reynaert","d":["chaos","flamme"],"x":29,"cri":[497,"sawtooth",0.94,-0.41,6.0,2]},
123:{"nom":"Fourmajor","d":["terre","guerre"],"x":30,"cri":[958,"square",1.07,0.18,0.6,2]},
128:{"nom":"Patientue","d":["givre","terre"],"x":31,"cri":[560,"sine",0.9,-0.56,2.3,3]},
140:{"nom":"Mousquetor","d":["guerre","sylve"],"x":32,"cri":[858,"square",1.03,-0.32,0.4,2]},
214:{"nom":"Kattenroi","d":["ombre","chaos"],"x":33,"cri":[543,"sawtooth",0.93,0.14,1.3,3]},
235:{"nom":"Jambonnard","d":["terre","chaos"],"x":34,"cri":[548,"square",1.1,0.45,8.7,3]},
250:{"nom":"Barragiste","d":["sylve","givre"],"x":35,"cri":[632,"triangle",1.07,-0.22,13.1,3]},
263:{"nom":"Lambinou","d":["terre","foudre"],"x":36,"cri":[1015,"square",0.79,-0.17,13.1,1]},
308:{"nom":"Porion","d":["astre","terre"],"x":37,"cri":[1100,"triangle",0.94,0.26,3.4,2]},
320:{"nom":"Dockhomard","d":["guerre","givre"],"x":38,"cri":[783,"square",1.0,-0.53,3.3,1]},
323:{"nom":"Crapaudor","d":["chaos","terre"],"x":39,"cri":[1033,"sawtooth",0.93,0.36,4.2,2]},
329:{"nom":"Braderon","d":["chaos","ciel"],"x":40,"cri":[1087,"sawtooth",1.07,-0.37,1.5,2]},
332:{"nom":"Jartambour","d":["guerre","terre"],"x":41,"cri":[722,"square",1.09,0.03,4.4,2]},
344:{"nom":"Fritouille","d":["flamme","terre"],"x":42,"cri":[1100,"sawtooth",1.1,-0.1,12.3,1]},
408:{"nom":"Rigodard","d":["chaos","ciel"],"x":43,"cri":[449,"sawtooth",1.02,0.03,3.7,2]},
424:{"nom":"Bourdonor","d":["astre","ciel"],"x":44,"cri":[1009,"triangle",1.08,-0.47,10.1,1]},
431:{"nom":"Envolaine","d":["esprit","chaos"],"x":45,"cri":[563,"sine",1.06,-0.58,13.3,3]},
487:{"nom":"Dormeuil","d":["esprit","ciel"],"x":46,"cri":[1100,"sine",0.77,-0.02,7.9,1]},
173:{"nom":"Cervolante","d":["ciel","foudre"],"x":47,"cri":[358,"triangle",1.08,-0.29,5.9,1]},
341:{"nom":"Sucrinelle","d":["sylve","astre"],"x":48,"cri":[1100,"triangle",1.0,-0.39,4.7,2]},
165:{"nom":"Rouléclair","d":["sylve","foudre"],"x":49,"cri":[834,"triangle",0.93,0.04,2.9,3]},
102:{"nom":"Perlecoq","d":["flamme","guerre"],"x":50,"cri":[717,"sawtooth",1.02,-0.46,12.0,2]},
311:{"nom":"Carbonnard","d":["flamme","chaos"],"x":51,"cri":[662,"sawtooth",0.97,0.28,7.1,3]},
150:{"nom":"Fulgurelle","d":["foudre","onde"],"x":52,"cri":[720,"square",0.96,-0.32,11.0,2]},
211:{"nom":"Messagier","d":["foudre","ciel"],"x":53,"cri":[913,"square",0.99,0.07,8.2,3]},
229:{"nom":"Brugelle","d":["astre","esprit"],"x":54,"cri":[886,"triangle",1.09,0.39,10.6,3]},
208:{"nom":"Binchautru","d":["chaos","flamme"],"x":55,"cri":[306,"sawtooth",1.07,-0.43,1.4,2]},
193:{"nom":"Amiénix","d":["flamme","astre"],"x":56,"cri":[333,"sawtooth",1.0,0.27,9.0,1]},
95:{"nom":"Flandrion","d":["guerre","astre"],"x":57,"cri":[284,"square",0.97,-0.03,13.3,2]},
94:{"nom":"Wateringue","d":["onde","ombre"],"x":58,"cri":[140,"sine",0.95,0.01,3.5,3]},
97:{"nom":"Bayardor","d":["guerre","sylve"],"x":59,"cri":[220,"square",0.99,-0.24,5.3,1]},
98:{"nom":"Ducassol","d":["astre","chaos"],"x":60,"cri":[269,"triangle",1.02,0.35,4.1,1]},
99:{"nom":"Grandfosse","d":["ombre","chaos"],"x":61,"cri":[140,"sawtooth",0.94,-0.51,2.5,2]},
296:{"nom":"Balénord","d":["onde","givre"],"x":62,"cri":[140,"sine",1.06,0.39,3.2,1]},
499:{"nom":"Nutonarque","d":["esprit","astre"],"x":63,"cri":[563,"sine",1.1,0.17,11.0,2]}}/*FIN*/;
const IDS=Object.keys(NUTONS).map(Number);

const ARTEFACTS={
frites:{n:'Cornet de frites',p:.7,t:'Chaque Été : +5.',pose:c=>c.chaque(j=>c.a(j,'E')&&c.plus(-1,j,5))},
hareng:{n:'Hareng saur',p:.8,t:'Chaque Printemps : +5.',pose:c=>c.chaque(j=>c.a(j,'P')&&c.plus(-1,j,5))},
chicons:{n:'Botte de chicons',p:.7,t:'Chaque wagon vide rapporte 8.',vide:8},
betises:{n:'Bêtises de Cambrai',p:.9,t:'Un Nuton de plus sur chaque quai.',choix:1},
maroilles:{n:'Maroilles',p:1,t:'Le dernier Nuton du train paie ×2.',pose:c=>{for(let j=c.n-1;j>=0;j--)if(c.est(j)){c.fois(-1,j,2);break}}},
bistouille:{n:'Tasse de bistouille',p:1,t:'Premier trajet de chaque étape : recette ×1,8.',total:c=>c.trajet==0?1.8:1},
pave:{n:'Pavé du Paris-Roubaix',p:1,t:'Le wagon de tête paie ×2.',pose:c=>c.fois(-1,0,2)},
moules:{n:'Moules de la Braderie',p:.6,t:'Chaque Nuton qui descend rapporte 20 de plus.'},
cloche:{n:'Cloche du beffroi',p:1.1,t:'Dernier trajet avant le péage : recette ×1,8.',total:c=>c.fini?1.8:1},
cougnou:{n:'Cougnou de Noël',p:.8,t:'Chaque Hiver : +5.',pose:c=>c.chaque(j=>c.a(j,'H')&&c.plus(-1,j,5))},
chuques:{n:'Betterave à sucre',p:.8,t:'Chaque Automne : +5.',pose:c=>c.chaque(j=>c.a(j,'A')&&c.plus(-1,j,5))},
jeu:{n:'Jeu de cartes d’estaminet',p:1.3,t:'Paires, brelans, carrés, quintes et quatre saisons : +0,3 au multiplicateur.',att:.3},
chapeau:{n:'Chapeau de Gayant',p:1.8,t:'Toutes les recettes ×1,35.',total:()=>1.35},
};
const sais=a=>c=>c.chaque(j=>c.a(j,a)&&c.plus(-2,j,7));
const METEO={
calme:{n:'Temps calme',t:'Rien à signaler sur la ligne.'},
brume:{n:'Brume en queue',t:'Le tout dernier wagon ne paie pas.',pose:c=>c.fois(-2,c.n-1,0)},
controle:{n:'Contrôle des billets',t:'Le wagon de tête ne paie pas.',pose:c=>c.fois(-2,0,0)},
greve:{n:'Service réduit',t:'2 trajets au lieu de 3, péage réduit d’un tiers.',traj:2,peage:.67},
bosses:{n:'Voie cabossée',t:'Les wagons pairs paient moitié moins.',pose:c=>c.chaque(j=>j%2&&c.fois(-2,j,.5))},
ducasse:{n:'Grand soleil',t:'Chaque Été : +7.',pose:sais('E')},
maree:{n:'Giboulées',t:'Chaque Printemps : +7.',pose:sais('P')},
fosse:{n:'Feuilles mortes',t:'Chaque Automne : +7.',pose:sais('A')},
gel:{n:'Grand gel',t:'Chaque Hiver : +7.',pose:sais('H')},
braderie:{n:'Grande braderie',t:'Un Nuton de plus sur chaque quai.',choix:1},
};
const LOCOS={
grisette:{n:'La Grisette',t:'La machine de tous les jours : 4 wagons.',w:4,c:0,k:'#1f6b52'},
gueule:{n:'La Gueule noire',t:'5 wagons au départ, mais des péages 15 % plus chers.',w:5,c:1500,k:'#34303c',peage:1.15},
carna:{n:'La Carnavaleuse',t:'3 wagons, mais un changement de quai gratuit à chaque trajet.',w:3,c:10000,k:'#d0368a',gratuit:true},
};
const GARES=['Arras','Lens','Douai','Lille','Armentières','Hazebrouck','Cassel','Dunkerque'];
const PEAGES=[40,130,300,650,1350,2700,5000,9000];
const RETOUR=[1,1.2,1.5,2,2.5,3,4,6];
const MAXW=8;

/* hasard rejouable : le même billet donne le même voyage */
function hasard(S){S.rng=(S.rng+0x6D2B79F5)|0;let t=S.rng;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const pioche=(S,l)=>l[Math.floor(hasard(S)*l.length)];
function graine(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h|0}
const nbTraj=S=>METEO[S.meteo[S.etape]].traj||3;
const peage=(S,e=S.etape)=>Math.round(PEAGES[e]*(METEO[S.meteo[e]].peage||1)*(LOCOS[S.loco].peage||1)/5)*5;
const prixQuai=S=>LOCOS[S.loco].gratuit&&S.tires==0?0:Math.round((5+4*S.etape)*(1+S.tires-(LOCOS[S.loco].gratuit?1:0)));
const prixWagon=S=>40+45*S.achats+15*S.etape;
const prixArt=(S,a)=>Math.round(ARTEFACTS[a].p*(55+50*S.etape)/5)*5;

function nouveau(billet,loco='grisette',jour=false){
  const S={billet:String(billet),jour,loco,rng:graine(billet),etape:0,trajet:0,bourse:15,train:Array(LOCOS[loco].w).fill(null),quai:[],pris:false,tires:0,achats:0,rallonge:false,art:[],etal:[],phase:'quai',recettes:[],best:0,vus:[]};
  const m=Object.keys(METEO).filter(k=>k!='calme');S.meteo=['calme'];
  while(S.meteo.length<8){const k=pioche(S,m);if(k!=S.meteo.at(-1)&&S.meteo.filter(x=>x==k).length<2)S.meteo.push(k)}
  quai(S);return S}
function quai(S){
  const n=3+(S.art.includes('betises')?1:0)+(METEO[S.meteo[S.etape]].choix||0),e=S.etape,l=[];
  while(l.length<n){const x=hasard(S),r=x<.01+.012*e?2:x<.2+.07*e?1:0;
    const pool=IDS.filter(k=>NUTONS[k].r==r&&!l.includes(k)&&!S.train.some(p=>p&&p.n==k)&&!(k==6&&(S.rallonge||S.train.length>=MAXW)));
    if(pool.length)l.push(pioche(S,pool))}
  S.quai=l;S.pris=false;for(const k of l)if(!S.vus.includes(k))S.vus.push(k)}
function descente(S){return 5+(S.art.includes('moules')?20:0)+(S.train.some(p=>p&&p.n==329)?25:0)}
function monter(S,q,w){ // le Nuton q du quai monte dans le wagon w
  if(S.train[w])S.bourse+=descente(S);
  S.train[w]={n:q,age:0,mem:0};S.pris=true;
  if(q==6&&!S.rallonge&&S.train.length<MAXW){S.rallonge=true;S.train.push(null)}}

/* Les attelages, comme des mains de cartes : même saison côte à côte, ou quatre saisons d'affilée. Chaque wagon garde le meilleur. */
const ATT={2:['Paire',1.2],3:['Brelan',1.4],4:['Carré',1.7],5:['Quinte',2],q:['Quatre saisons',1.5]};
function attelages(T,plus=0){const s=T.map(p=>p?saison(p.n):null),n=s.length,L=[],R=[];
  for(const k of'PEAH')for(let i=0;i<n;i++)if((s[i]==k||s[i]=='*')&&(i==0||s[i-1]!=k&&s[i-1]!='*')){let j=i;while(j<n&&(s[j]==k||s[j]=='*'))j++;const m=j-i;if(m>1&&s.slice(i,j).includes(k))L.push({i,m,s:k,n:ATT[Math.min(5,m)][0],v:ATT[Math.min(5,m)][1]+plus});i=j}
  for(let i=0;i+4<=n;i++){const f=s.slice(i,i+4),u=f.filter(x=>x!='*');if(f.every(Boolean)&&new Set(u).size==u.length)L.push({i,m:4,s:'q',n:ATT.q[0],v:ATT.q[1]+plus})}
  L.sort((a,b)=>b.v-a.v||b.m-a.m||a.i-b.i);const pris=Array(n).fill(0);for(const a of L){const w=[];for(let j=a.i;j<a.i+a.m;j++)if(!pris[j]){pris[j]=1;w.push(j)}if(w.length)R.push({...a,w})}
  return R.sort((a,b)=>a.w[0]-b.w[0])}
/* Un trajet complet. moyen=true : prévision, le hasard est remplacé par sa moyenne. Ne modifie pas S. */
function trajet(S,moyen=false){
  const T=S.train.map(p=>p&&{...p}),n=T.length,ev=[],add=Array(n).fill(0),mul=Array(n).fill(1),dort=Array(n).fill(false),dehors=[];
  const h={rng:S.rng},def=i=>{let j=i;while(T[j]&&T[j].n==431&&j>0)j--;return T[j]?NUTONS[T[j].n]:{}};
  const c={n,g:Array(n).fill(0),bourse:S.bourse,trajet:S.trajet,fini:S.trajet>=nbTraj(S)-1,
    est:j=>j>=0&&j<n&&!!T[j],a:(j,d)=>c.est(j)&&(saison(T[j].n)==d||saison(T[j].n)=='*'),
    chaque:f=>{for(let j=0;j<n;j++)if(T[j])f(j)},nb:d=>{let k=0;c.chaque(j=>c.a(j,d)&&k++);return k},nbTous:()=>T.filter(Boolean).length,
    nbSais:()=>Math.min(c.nbTous(),['P','E','A','H'].filter(d=>c.nb(d)).length),dernier:i=>!T.slice(i+1).some(Boolean),
    de:(a,b)=>moyen?(a+b)/2:a+Math.floor(hasard(h)*(b-a+1)),
    plus:(i,j,v)=>{if(v&&c.est(j)){add[j]+=v;ev.push({k:'aide',i,j,t:(v>0?'+':'−')+Math.abs(v)})}},
    fois:(i,j,v)=>{if(c.est(j)){mul[j]*=v;ev.push({k:'aide',i,j,t:'×'+String(v).replace('.',',')})}},
    dodo:(i,j)=>{if(c.est(j)){dort[j]=true;ev.push({k:'aide',i,j,t:'zzz'})}},
    gagne:(j,v,i=j)=>{c.g[j]+=v;ev.push({k:'fin',i,j,v,t:'+'+v})},
    vide:(i,j)=>{ev.push({k:'fin',i,j,v:-c.g[j],t:'−'+c.g[j]});c.g[j]=0},
    sort:(j,mange)=>{dehors.push([j,mange])}};
  for(const a of S.art)ARTEFACTS[a].pose?.(c);
  c.chaque(i=>def(i).pose?.(c,i,T[i]));
  METEO[S.meteo[S.etape]].pose?.(c);
  for(const a of attelages(T,S.art.includes('jeu')?.3:0)){for(const j of a.w)mul[j]*=a.v;ev.push({k:'att',a})}
  const vide=S.art.includes('chicons')?8:0;
  for(let i=0;i<n;i++){
    if(T[i]){c.g[i]=dort[i]?0:Math.max(0,Math.round((NUTONS[T[i].n].b+T[i].mem+add[i])*mul[i]));ev.push({k:'paie',j:i,v:c.g[i],t:dort[i]?'zzz':'+'+c.g[i]})}
    else if(vide){c.g[i]=vide;ev.push({k:'paie',j:i,v:vide,t:'+'+vide})}}
  c.chaque(i=>def(i).fin?.(c,i,T[i]));
  let brut=c.g.reduce((a,b)=>a+b,0),m=1;
  c.chaque(i=>m*=def(i).total||1);for(const a of S.art)m*=ARTEFACTS[a].total?.(c)||1;
  const total=Math.round(brut*m);if(m!=1)ev.push({k:'total',m,v:total-brut});
  let k=0;c.chaque(i=>{if(!dehors.some(d=>d[0]==i))def(i).apres?.(c,i,T[i])});
  c.chaque(i=>T[i].age++);
  for(const[j,mange]of dehors){if(T[j])ev.push({k:'sort',j,mange});T[j]=null}
  return{ev,g:c.g,total,train:T,rng:h.rng}}

/* Applique un trajet à la partie. Renvoie le détail pour l'affichage. */
function partir(S){
  const bonus=S.pris?0:5+5*S.etape,r=trajet(S);r.bonus=bonus;
  S.train=r.train;S.rng=r.rng;S.bourse+=r.total+bonus;S.recettes.push(r.total);S.best=Math.max(S.best,r.total);S.trajet++;S.tires=0;
  if(S.trajet<nbTraj(S))quai(S);else{
    const p=peage(S);r.peage=p;
    if(S.bourse<p){r.rate=true;S.manque=p-S.bourse;S.phase='rate';S.banque=0}
    else{S.bourse-=p;
      if(S.etape==7){S.phase='gagne';S.banque=Math.round(S.bourse*RETOUR[7])}
      else{S.phase='halte';const l=Object.keys(ARTEFACTS).filter(a=>!S.art.includes(a));S.etal=[];while(S.etal.length<3&&l.length)S.etal.push(l.splice(Math.floor(hasard(S)*l.length),1)[0])}}}
  return r}
function rentrer(S){S.phase='rentre';S.banque=Math.round(S.bourse*RETOUR[S.etape])}
function continuer(S){S.etape++;S.trajet=0;S.tires=0;S.phase='quai';S.etal=[];quai(S)}
if(typeof module!='undefined')module.exports={saison,attelages,SAIS,NUTONS,FICHES,IDS,ARTEFACTS,METEO,PEAGES,RETOUR,nouveau,quai,monter,trajet,partir,rentrer,continuer,peage,prixQuai,prixWagon,prixArt,nbTraj,descente,MAXW};
