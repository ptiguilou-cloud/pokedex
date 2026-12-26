/* Plat Pays : le dessin des tuiles. Chaque tuile est dessinée une fois, puis gardée en image. */
const HR=60,KY=.62,R3=Math.sqrt(3),CX=62,CY=96,CW=124,CH=152,ZT=2;
const posHex=(q,r)=>({x:HR*R3*(q+r/2),y:HR*1.5*r*KY});
const coin=(i,k=1)=>{const a=(i*60-30)*Math.PI/180;return[Math.cos(a)*HR*k,Math.sin(a)*HR*k*KY]}; // sommet entre les côtés i-1 et i
const SOL={champ:['#ecc94f','#dcb843','#bccb5c','#f3d86a','#d5c04a'],bois:['#6cb35c','#62a955','#74b863'],eau:['#4db0dd','#4db0dd'],bourg:['#e0b78e','#d9ae84','#e6c09a'],terril:['#8b8391','#837b89','#938b98']};
const alT=s=>{let q=s%2147483646+1;for(let i=0;i<3;i++)q=q*16807%2147483647;return()=>(q=q*16807%2147483647)/2147483647};
function hexChemin(g,k=1,dy=0){g.beginPath();for(let i=0;i<6;i++){const[x,y]=coin(i,k);i?g.lineTo(x,y+dy):g.moveTo(x,y+dy)}g.closePath()}
/* suite de côtés voisins d'un même terrain : [début, nombre] */
function bande(e,t){const n=e.filter(x=>x==t).length;if(n==6)return[0,6];let d=0;while(!(e[d]==t&&e[(d+5)%6]!=t))d++;return[d,n]}
function zone(g,e,t){const[d,n]=bande(e,t);g.beginPath();if(n==6){hexChemin(g);return}const[x0,y0]=coin(d),[x1,y1]=coin(d+n),m=(d+(n-1)/2)*60*Math.PI/180,k=[0,.12,.02,-.02,-.12,-.3][n]*HR;g.moveTo(x0,y0);for(let i=1;i<=n;i++)g.lineTo(...coin(d+i));g.quadraticCurveTo(Math.cos(m)*k,Math.sin(m)*k*KY,x0,y0);g.closePath()}
const centreZone=(e,t)=>{const[d,n]=bande(e,t),m=(d+(n-1)/2)*60*Math.PI/180,k=n>4?0:n>2?.32:.5;return[Math.cos(m)*HR*k,Math.sin(m)*HR*k*KY]};
function outils(g){const F=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()},O=(c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b??a,0,0,7);g.fill()},R=(c,x,y,w,h,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},T=(c,l,...p)=>{g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};return{F,O,R,T}}
function peindre(g,T){
  const{F,O,R,T:L}=outils(g),al=alT(T.g),e=T.e,ts=[...new Set(e)].sort((a,b)=>e.filter(x=>x==b).length-e.filter(x=>x==a).length),obj=[],sol=t=>SOL[t][Math.floor(al()*SOL[t].length)];
  // tranche de terre
  g.fillStyle='#7a5134';g.beginPath();for(const i of[1,2,3,4])g.lineTo(...coin(i));{const[a,b]=coin(4),[c,d]=coin(3),[u,v]=coin(2),[w,z]=coin(1);g.beginPath();g.moveTo(w,z);g.lineTo(u,v);g.lineTo(c,d);g.lineTo(a,b);g.lineTo(a,b+12);g.lineTo(c,d+12);g.lineTo(u,v+12);g.lineTo(w,z+12);g.closePath();g.fill();g.fillStyle='#5f3d27';g.beginPath();g.moveTo(u,v);g.lineTo(w,z);g.lineTo(w,z+12);g.lineTo(u,v+12);g.fill()}
  hexChemin(g,1.006);g.fillStyle=sol(ts[0]);g.fill();
  for(const t of ts){g.save();hexChemin(g,1.006);g.clip();if(t!=ts[0]){zone(g,e,t);g.fillStyle=sol(t);g.fill();g.strokeStyle=t=='eau'||ts[0]=='eau'?'#f6e3b0':g.fillStyle;g.lineWidth=t=='eau'||ts[0]=='eau'?4:2;g.lineJoin='round';const[d,n]=bande(e,t),[x0,y0]=coin(d),[x1,y1]=coin(d+n),m=(d+(n-1)/2)*60*Math.PI/180,k=[0,.12,.02,-.02,-.12,-.3][n]*HR;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(Math.cos(m)*k,Math.sin(m)*k*KY,x1,y1);g.stroke()}
    zone(g,e,t);g.clip();
    if(t=='champ'){const a=Math.floor(al()*3)*Math.PI/3+.2,c=al()<.4?'#c79a2c':'#b7952e';g.globalAlpha=.42;for(let k=-9;k<10;k++){const X=Math.cos(a)*k*9,Y=Math.sin(a)*k*9*KY;L(c,2.2,[X-Math.sin(a)*80,Y+Math.cos(a)*80*KY],[X+Math.sin(a)*80,Y-Math.cos(a)*80*KY])}g.globalAlpha=1}
    if(t=='eau')for(let k=0;k<7;k++){const x=(al()-.5)*96,y=(al()-.5)*66;L('#ffffff70',2,[x-7,y],[x+7,y])}
    if(t=='bois')for(let k=0;k<14;k++)O('#4c94476b',(al()-.5)*100,(al()-.5)*68,6,3.5);
    if(t=='bourg')for(let k=0;k<16;k++)R('#c08d6466',(al()-.5)*100,(al()-.5)*68,7,3,1);
    if(t=='terril')for(let k=0;k<18;k++)O('#5a53605c',(al()-.5)*100,(al()-.5)*68,4,2.2);
    g.restore()}
  // éléments debout, du fond vers l'avant
  const m=Object.keys(T.m||{})[0],[mx,my]=m?centreZone(e,m):[999,999];
  const met=(t,x,y)=>{const v=al(),z=.86+al()*.3;if(Math.hypot(x-mx,(y-my)/KY)<25)return;
    if(t=='bois'){const c=v<.35?['#2f7d48','#3b9156']:v<.8?['#3f8c3f','#57a64d']:['#c9862c','#e0a23c'];obj.push([y,()=>{O('#1e4a2a40',x+3,y+1,8*z,3.4*z);R('#6b4226',x-1.6,y-7*z,3.2,8*z);if(v<.35){F(c[0],[x-9*z,y-5*z],[x,y-28*z],[x+9*z,y-5*z]);F(c[1],[x-9*z,y-5*z],[x,y-28*z],[x+1*z,y-5*z])}else{O(c[0],x,y-14*z,9*z,10*z);O(c[1],x-2.5*z,y-16.5*z,6*z,6.5*z)}}])}
    if(t=='bourg'){const w=15*z,h=11*z,c=['#b5482f','#c75a3c','#a33d2c','#e8d9bf'][v*4|0],d=['#5b3140','#7a2f2a','#43495e'][al()*3|0];obj.push([y,()=>{F('#4a2c2038',[x-w/2,y],[x+w/2+9,y+2],[x+w/2,y-5]);R(c,x-w/2,y-h,w,h);R('#0002',x+w*.18,y-h,w*.32,h);F(d,[x-w/2-2,y-h],[x-w*.22,y-h-9*z],[x+w*.22,y-h-9*z],[x+w/2+2,y-h]);R(d,x+w*.2,y-h-13*z,3,7*z);R('#ffe08a',x-w*.32,y-h*.72,3.4,4.4);R('#5b3426',x+w*.05,y-h*.6,3.8,h*.6);if(v>.5)R('#ffe08a',x+w*.27,y-h*.72,3,4.4)}])}
    if(t=='terril'){const s=11+v*13;obj.push([y,()=>{O('#3d374338',x+4,y+1,s*1.05,s*.32);F('#5c5563',[x-s,y],[x-s*.18,y-s*1.12],[x+s*.12,y-s*1.12],[x+s,y]);F('#4a4451',[x+s*.12,y-s*1.12],[x+s,y],[x+s*.15,y]);if(v>.35)F('#6f9a58',[x-s*.62,y-s*.42],[x-s*.18,y-s*1.12],[x+s*.12,y-s*1.12],[x+s*.02,y-s*.7],[x-s*.26,y-s*.62])}])}
    if(t=='champ'&&v<.3)obj.push([y,()=>{if(v<.12){O('#0002',x+2,y+1,8,3);O('#c99a34',x,y-4,7,5.4);O('#e9c25c',x-1.6,y-4.6,4.6,3.6)}else if(v<.2){for(let k=0;k<4;k++)O(k%2?'#d8432f':'#fff',x+(k-1.5)*5,y-2+(k%2)*3,1.9)}else{R('#6b4226',x-1.2,y-8,2.4,9);O('#7fae45',x,y-13,6.5,7.5)}}]);
    if(t=='eau'&&v<.3)obj.push([y,()=>{if(v<.17)for(let k=0;k<4;k++){L('#5d8f3c',1.8,[x+k*3-5,y],[x+k*3.4-6,y-9-k%2*3]);O('#7a4a26',x+k*3.4-6,y-11-k%2*3,1.4,3)}else{O('#3f8fbd',x,y+1,9,3);O('#fff',x,y-2,6,3.4);L('#fff',2.4,[x+4,y-3],[x+6,y-8]);O('#ff8433',x+8,y-8,2,1.2)}}])};
  for(let i=0;i<6;i++){const t=e[i],n={bois:4,bourg:2,terril:1,champ:1,eau:1}[t];for(let k=0;k<n;k++){const a=(i*60+(al()-.5)*(n>1?48:26))*Math.PI/180,d=HR*(n==1?.55+al()*.12:.34+al()*.44);met(t,Math.cos(a)*d,Math.sin(a)*d*KY)}}
  if(ts.length==1||e.filter(x=>x==ts[0]).length>3)for(let k=0;k<(ts[0]=='bois'?3:ts[0]=='terril'?1:1);k++)met(ts[0],(al()-.5)*22,(al()-.5)*12);
  if(m)obj.push([my+3,()=>monument(g,m,T.m[m],mx,my)]);
  obj.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]())}
/* un repère apparaît quand la région grandit */
function monument(g,t,v,x,y){const{F,O,R,T:L}=outils(g);O('#0000002e',x+5,y+3,17,6);
  if(t=='champ'){F('#fff4e0',[x-10,y+3],[x-6,y-30],[x+6,y-30],[x+10,y+3]);F('#e3cfae',[x+2,y-30],[x+6,y-30],[x+10,y+3],[x+3,y+3]);F('#a8322a',[x-8,y-29],[x,y-41],[x+8,y-29]);R('#5b3426',x-3,y-6,6,9,3)}
  if(t=='bourg'){if(v==1){R('#c9775a',x-8,y-50,16,53);R('#a85c44',x+2,y-50,6,53);R('#8a4433',x-10,y-52,20,5);F('#43495e',[x-9,y-51],[x,y-76],[x+9,y-51]);O('#fff4e0',x,y-41,5);L('#2b2036',1.4,[x,y-44],[x,y-41],[x+2.5,y-41]);for(const k of[30,18])R('#ffe08a',x-2,y-k,4,7,2);R('#5b3426',x-3,y-6,6,9,3);L('#ffcf4a',2,[x,y-76],[x,y-82])}else{R('#e8d9bf',x-14,y-20,28,23);F('#5b3140',[x-17,y-19],[x,y-32],[x+17,y-19]);R('#e8d9bf',x-6,y-42,12,24);F('#5b3140',[x-8,y-41],[x,y-62],[x+8,y-41]);O('#5fb4e8',x,y-28,3.4);R('#5b3426',x-3.5,y-8,7,11,3.5);for(const k of[-10,7])R('#5fb4e8',x+k,y-13,4,8,2)}}
  if(t=='bois'){if(v==1){R('#6b4226',x-5,y-22,10,25,2);O('#2f7d48',x,y-36,24,20);O('#3f9a52',x-7,y-41,14,12);O('#57b05e',x-10,y-45,7,6);O('#d8432f',x+9,y-32,2.4);O('#d8432f',x-4,y-28,2.4)}else{R('#8a5a36',x-13,y-15,26,18,1);F('#4a2c20',[x-17,y-14],[x,y-30],[x+17,y-14]);R('#ffe08a',x-9,y-10,6,6);R('#3d2418',x+2,y-10,7,13,1);for(let k=0;k<3;k++)L('#6b4226',1,[x-13,y-11+k*5],[x+13,y-11+k*5])}}
  if(t=='eau'){if(v==1){F('#7c2a1c',[x-23,y-5],[x+23,y-5],[x+17,y+5],[x-19,y+5]);R('#fff4e0',x+4,y-15,14,10,1);R('#d8432f',x+2,y-17,18,3,1);R('#5fb4e8',x+7,y-12,4,4);for(let k=0;k<3;k++)O(['#d8432f','#ffcf4a','#fff'][k],x-13+k*6,y-7,2.6)}else{O('#a39b96',x,y+2,13,6);F('#fff4e0',[x-6,y+1],[x-4,y-40],[x+4,y-40],[x+6,y+1]);F('#d8432f',[x-5.6,y-8],[x-5,y-19],[x+5,y-19],[x+5.6,y-8]);F('#d8432f',[x-4.7,y-28],[x-4.2,y-36],[x+4.2,y-36],[x+4.7,y-28]);R('#ffe08a',x-4,y-48,8,8,1);F('#43495e',[x-6,y-47],[x,y-54],[x+6,y-47])}}
  if(t=='terril'){L('#8a3a2c',3.4,[x-12,y+3],[x+1,y-38]);L('#8a3a2c',3.4,[x+14,y+3],[x+1,y-38]);L('#8a3a2c',2,[x-7,y-12],[x+9,y-12]);L('#8a3a2c',2,[x-4,y-24],[x+5,y-24]);for(const k of[-6,7]){g.strokeStyle='#43303a';g.lineWidth=2.6;g.beginPath();g.arc(x+1+k,y-41,6,0,7);g.stroke()}R('#b5482f',x+8,y-13,19,16,1);F('#5b3140',[x+6,y-12],[x+17,y-20],[x+29,y-12]);R('#ffe08a',x+12,y-8,4,4)}}
function ailes(g,T,t){if(!T.m?.champ)return;const[x,y]=centreZone(T.e,'champ');for(let i=0;i<4;i++){const a=t*.7+T.g+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);g.strokeStyle='#5b3426';g.lineWidth=1.8;g.beginPath();g.moveTo(x,y-31);g.lineTo(x+c*25,y-31+s*25);g.stroke();g.fillStyle='#fffdf5';g.beginPath();g.moveTo(x+c*8,y-31+s*8);g.lineTo(x+c*25,y-31+s*25);g.lineTo(x+c*24-s*7,y-31+s*24+c*7);g.lineTo(x+c*8-s*5,y-31+s*8+c*5);g.fill()}}
const images=new Map;function imageTuile(T){const k=T.e.map(x=>x[0]+x[2]).join('')+T.g+Object.entries(T.m||{});let c=images.get(k);if(!c){c=document.createElement('canvas');c.width=CW*ZT;c.height=CH*ZT;const g=c.getContext('2d');g.scale(ZT,ZT);g.translate(CX,CY);peindre(g,T);images.set(k,c);if(images.size>900)images.delete(images.keys().next().value)}return c}
