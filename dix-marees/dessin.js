/* Dix Marées : les dessins (carte, port, bateau, chats) */
const SH=34,HX=Math.sqrt(3)*SH,HY=1.5*SH,MW=HX*(COL+.5)+40,MH=HY*(LIG-1)+SH*2+30;
const xy=i=>{const[c,l]=lc(i);return[20+HX*(c+.5+(l&1)*.5),SH+10+HY*l]};
const outils=g=>({F:(q,...p)=>{g.fillStyle=q;g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.fill()},O:(q,x,y,a,b=a)=>{g.fillStyle=q;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()},R:(q,x,y,w,h,r=0)=>{g.fillStyle=q;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},T:(q,l,...p)=>{g.strokeStyle=q;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.stroke()}});
const ENC='#10233f',MERS=['','#3fc0c6','#2495ba','#1b6b9e'];
const hexa=(g,x,y,r)=>{g.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;g[k?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}g.closePath()};
/* fond de carte : mer, terres et brume, redessiné seulement quand on découvre */
function fondCarte(P,z){const K=carteDe(P.g),c=document.createElement('canvas');c.width=MW*z;c.height=MH*z;const g=c.getContext('2d');g.scale(z,z);const{F,O,R,T}=outils(g),r=alea(P.g+'deco'),[tr,a1,a2,sa]=[['#6fbf62','#2f8a4e','#46a75f','#ffdf9e'],['#e3ad55','#b9482a','#ea8038','#ffe6b3'],['#f7fbff','#2d6b62','#4b9488','#a9cfe0'],['#a78fd6','#61439a','#8565bd','#ffdf9e']][(numMer(P)-1)%4];g.fillStyle=MERS[3];g.fillRect(0,0,MW,MH);
  for(const q of[2,1])for(let i=0;i<NC;i++)if(K.z[i]==q||K.terre[i]&&q==1){const[x,y]=xy(i);g.fillStyle=MERS[q];hexa(g,x,y,SH*1.08);g.fill()}
  for(let i=0;i<NC;i++){if(K.terre[i])continue;const[x,y]=xy(i);if(r()<.34){const a=x+(r()-.5)*24,b=y+(r()-.5)*24;T(K.z[i]==3?'#ffffff3d':'#ffffff52',2,[a-8,b+2],[a-3,b-1],[a+3,b+2],[a+9,b-1])}if(K.z[i]==3&&r()<.3)T('#ffffff70',2.500,[x-10,y+8],[x-4,y],[x+3,y+8])}
  const l=[];for(let i=0;i<NC;i++)if(K.terre[i])l.push(i);
  for(const i of l){const[x,y]=xy(i);O('#8fe0dd',x,y+3,SH*1.17,SH*1.1)}for(const i of l){const[x,y]=xy(i);O(sa,x,y,SH*1.02,SH*.95)}for(const i of l){const[x,y]=xy(i);O(tr,x,y-3,SH*.84,SH*.74)}
  for(const i of l)for(const v of VOIS[i])if(K.terre[v]&&v>i){const[a,b]=xy(i),[p,q]=xy(v);O(tr,(a+p)/2,(b+q)/2-3,SH*.66,SH*.6)}
  for(const i of l){const[x,y]=xy(i),k=r();if(k<.4)for(let n=0;n<3;n++){const a=x+(r()-.5)*36,b=y+(r()-.5)*26;R('#7a5638',a-1.5,b-4,3,8);O(a1,a,b-11,8,9);O(a2,a-2,b-13,4,5)}else if(k<.55){const q=['#ff6b4a','#fff','#ffd23a'][r()*3|0];R(q,x-9,y-8,18,13);F('#c8402c',[x-12,y-8],[x+12,y-8],[x,y-19]);R(ENC,x-3,y-2,6,7)}else if(k<.7){O('#8a97a3',x,y,12,8);O('#a8b4be',x-3,y-3,7,4)}}
  // brume
  const br=[];for(let i=0;i<NC;i++)if(!P.vu[i])br.push(i);for(const i of br){const[x,y]=xy(i);O('#b9d3df',x,y+5,SH*1.17)}for(const i of br){const[x,y]=xy(i);O('#e6f1f4',x,y,SH*1.13)}for(const i of br){const[x,y]=xy(i);if(has(i+'b')%3==0){O('#f7fbfc',x-6,y-4,15,9);O('#f7fbfc',x+7,y-1,12,7)}else if(has(i+'b')%7==1)T('#c5dbe4',2.500,[x-12,y+4],[x-4,y+1],[x+4,y+4],[x+12,y+1])}
  return c}
/* une chose à découvrir sur la carte */
function lieu(g,P,i,o,t,spr){const[x,y]=xy(i),{F,O,R,T}=outils(g),h=Math.sin(t*2+i)*2;
  if(o.t=='port'){O('#8fe0dd',x,y+10,29,13);R('#7a5638',x-25,y+3,50,9,2);for(const a of[-20,0,20])R('#553a25',x+a-2,y+10,4,8);const cs=['#ff6b4a','#fff','#ffd23a'];cs.forEach((q,k)=>{const a=x-22+k*15;R(q,a,y-14,14,18);F(ENC,[a-2,y-14],[a+16,y-14],[a+7,y-24]);R(ENC,a+4,y-9,5,5)});T(ENC,2.500,[x+25,y+4],[x+25,y-28]);F('#ff6b4a',[x+25,y-28],[x+41+h,y-23],[x+25,y-17]);return}
  if(o.t=='banc'){const s=stock(P,i);if(!s){O('#ffffff22',x,y,17,8);return}O('#ffffff30',x,y,23,12);if(o.r){O(ENC+'70',x+h*2,y,21,8);F(ENC+'70',[x-17+h*2,y],[x-29+h*2,y-8],[x-29+h*2,y+8]);for(let k=0;k<3;k++)O('#ffd23a',x-12+k*13,y-13+Math.sin(t*4+k)*3,2.600);return}
    for(let k=0;k<s;k++){const a=t*.7+k*6.283/s,px=x+Math.cos(a)*14,py=y+Math.sin(a)*7,d=Math.sin(a)>0?1:-1,q=['#fff','#fff2b8','#ffd23a'][o.z-1];O(q,px,py,5.500,2.900);F(q,[px+d*4,py],[px+d*9,py-3.500],[px+d*9,py+3.500])}return}
  if(P.pris[i]&&o.t!='phare')return;
  if(o.t=='epave'){O('#ffffff30',x,y+7,22,7);g.save();g.translate(x,y);g.rotate(-.25+h*.01);F('#7a5638',[-19,-3],[17,-3],[9,10],[-13,10]);F('#553a25',[-19,-3],[17,-3],[15,1],[-17,1]);T('#553a25',3,[0,-3],[2,-24]);F('#e6f1f4',[3,-23],[15,-13],[3,-9]);g.restore();O('#ffd23a',x-10,y-9,4);return}
  if(o.t=='phare'){O('#8a97a3',x,y+8,17,8);F('#fff',[x-7,y+7],[x+7,y+7],[x+4.500,y-19],[x-4.500,y-19]);F('#ff6b4a',[x-6.200,y+1],[x+6.200,y+1],[x+5.300,y-7],[x-5.300,y-7]);R(ENC,x-6,y-22,12,3);R(P.pris[i]?'#ffd23a':'#8a97a3',x-4,y-29,8,7);F('#ff6b4a',[x-6,y-29],[x+6,y-29],[x,y-36]);if(P.pris[i]){g.globalAlpha=.25+.12*Math.sin(t*2);F('#ffe98a',[x,y-26],[x+38,y-37],[x+38,y-15]);F('#ffe98a',[x,y-26],[x-38,y-37],[x-38,y-15]);g.globalAlpha=1}return}
  if(o.t=='bout'){O('#ffffff45',x,y+6,14,5);g.save();g.translate(x,y+h);g.rotate(.5);R('#7ed9a6',-5,-9,10,18,4);R('#7ed9a6',-2.500,-16,5,8,1);R('#c98a4e',-2.500,-19,5,4,1);R('#fff',-2.500,-5,5,10,1);g.restore();return}
  if(o.t=='ile'){O('#8fe0dd',x,y+7,25,11);R('#a9743f',x-19,y+2,38,8,3);T('#7a5638',2,[x-7,y+2],[x-7,y+10]);T('#7a5638',2,[x+6,y+2],[x+6,y+10]);T('#7a5638',2.500,[x+16,y+3],[x+16,y-20]);F('#fff',[x+16,y-20],[x+27+h,y-16],[x+16,y-11]);spr(NUT[o.e],x-2,y+4-Math.abs(h)*1.500,32);return}
  if(o.t=='leg'){for(let k=0;k<3;k++){g.strokeStyle=['#ffd23a','#fff','#ffd23a'][k];g.globalAlpha=.85-.2*k;g.lineWidth=3;g.beginPath();g.ellipse(x,y+2,10+k*8,(10+k*8)*.55,0,t*1.500+k*2,t*1.500+k*2+4.200);g.stroke()}g.globalAlpha=1;R(ENC,x-8,y-26+h,16,19,8);g.fillStyle='#ffd23a';g.font='16px "Bowlby One",Impact,sans-serif';g.textAlign='center';g.fillText('!',x,y-11+h)}}
/* les six chats capitaines */
const ROBES={poupoune:{c:'#9a7a5c',v:'#d8b48c',r:'#5a4030',y:'#5aa04c',t:'#c9743c'},poupette:{c:'#fbfbf7',v:'#fff',y:'#46b05c',p:1},pianka:{c:'#2b2733',v:'#2b2733',y:'#e6b52e',m:1,p:1},poupka:{c:'#33271f',v:'#fff',y:'#d9a02b',k:'#c9743c',m:1},gruszka:{c:'#262630',v:'#fff',y:'#a8c14a',b:1,m:1},toupie:{c:'#232129',v:'#232129',y:'#f0c33a'}};
function chat(g,id,x,y,w){const q=ROBES[id]||ROBES.poupoune,{O,T,F,R}=outils(g);g.save();g.translate(x,y);g.scale(w/74,w/74);T(q.c,q.p?13:9,[17,-6],[31,-10],[33,-26]);O(q.c,0,-17,19,18);if(q.p)for(const s of[-1,1])F(q.c,[s*15,-28],[s*25,-20],[s*16,-14]);O(q.v,0,-13,10,12);if(q.r)for(const b of[-27,-20,-13])for(const s of[-1,1])T(q.r,3,[s*18,b],[s*11,b+1]);
  O(q.c,0,-44,19,17);for(const s of[-1,1]){F(q.c,[s*18,-50],[s*15,-68],[s*4,-58]);F('#e2a79a',[s*14,-55],[s*13,-63],[s*7,-58])}if(q.k){O(q.k,-9,-50,8,7);O(q.k,12,-20,6,8);O(q.k,11,-37,6,5)}if(q.t)O(q.t,0,-52,6,4);if(q.r)T(q.r,2.600,[-7,-54],[-4,-59],[0,-54],[4,-59],[7,-54]);if(q.m&&id!='pianka')F('#fff',[0,-52],[8,-33],[-8,-33]);if(id=='pianka')O('#fff',0,-25,4,5);
  for(const s of[-1,1]){O('#fff',s*7.500,-45,5,5.400);O(q.y,s*7.500,-45,4,4.800);O('#1d1626',s*7.500,-45,1.600,4.200);T(id=='poupette'?'#b9b9b0':'#ffffff90',1.300,[s*12,-38],[s*24,-40]);T(id=='poupette'?'#b9b9b0':'#ffffff90',1.300,[s*12,-36],[s*23,-34])}F('#d9705f',[-2.600,-39],[2.600,-39],[0,-36]);const pa=q.b||q.m?'#fff':q.c;O(pa,-8,-2,6,4);O(pa,8,-2,6,4);
  O('#fff',0,-63,15,6);R('#1f5fa8',-15,-63,30,5,2);O('#fff',0,-68,13,5);O('#ff6b4a',0,-74,3.500);g.restore()}
/* le bateau change avec chaque amélioration */
function bateau(g,P,x,y,w,t,spr,f){const u=Object.fromEntries(Object.entries(P.up).map(([k,v])=>[k,Math.min(v,UP[k][1].length-1)])),{O,T,F,R}=outils(g),b=Math.sin(t*2.200)*1.500;g.save();g.translate(x,y+b);g.scale((f?-1:1)*w/100,w/100);g.rotate(Math.sin(t*1.700)*.025);
  O('#ffffff70',0,13,55+u.coque*4,9);const L=44+u.coque*6,q=['#ff6b4a','#1f5fa8',ENC][u.coque];
  // mât, longue-vue et sonar
  T('#7a5638',4,[6,-10],[6,-62-u.lunette*9]);if(u.lunette){R('#7a5638',-3,-60-u.lunette*9,18,9,2);R('#ffd23a',-3,-60-u.lunette*9,18,3)}F('#ffd23a',[6,-62-u.lunette*9],[-14,-57-u.lunette*9+b],[6,-51-u.lunette*9]);
  if(u.sonar){T(ENC,3,[-30,-20],[-30,-44]);O('#e6f1f4',-30,-47,9+u.sonar*2,5+u.sonar);O('#ff6b4a',-30,-47,3)}
  // cabine et cheminée
  R('#fff',-20,-34,24,28,4);R('#8fe0dd',-15,-29,14,10,2);R(ENC,-23,-37,30,5,2);for(let k=0;k<u.moteur;k++){R('#ffd23a',-19+k*9,-49,7,13,1);R(ENC,-19+k*9,-52,7,4,1);const a=(t*.8+k*.3)%1;g.globalAlpha=.7*(1-a);O('#fff',-16+k*9-a*14,-55-a*20,3+a*7);g.globalAlpha=1}
  // caisses et filet
  for(let k=0;k<u.cale*2;k++){R(k%2?'#c98a4e':'#a9743f',-40+(k%3)*2+(k%2)*11,-19-(k>>1)*10,11,10,1)}
  T(['#c98a4e','#ff6b4a','#ffd23a'][u.filet],3+u.filet,[L-10,-10],[L+8,-34]);g.strokeStyle='#e6f1f4';g.lineWidth=1.500;for(let k=0;k<4;k++){g.beginPath();g.moveTo(L+8,-34);g.lineTo(L+2+k*4,-6);g.stroke()}
  P.eq.forEach((n,k)=>{const s=30;g.save();if(f){g.scale(-1,1);spr(NUT[n],-(18+k*15),-5-(k%2)*3,s,true)}else spr(NUT[n],18+k*15,-5-(k%2)*3,s);g.restore()});
  chat(g,P.cap,-8,-34,34);
  F(q,[-L,-13],[L+6,-15],[L-12,12],[-L+10,12]);F('#fff',[-L,-13],[L+6,-15],[L+2,-9],[-L+2,-8]);if(u.coque>1)R('#ffd23a',-L+9,0,L*1.700,3);O('#fff',-L+14,3,3);O('#fff',-L+26,3,3);g.restore()}
const poisson=(n,c)=>{const s={1:.5,2:.62,3:.74,5:.88,8:1}[n]||.6;return`<svg viewBox="0 0 60 40" aria-hidden="true"><g transform="translate(30 20) scale(${s})"><path d="M14 0L28-13V13z" fill="${c}"/><ellipse rx="20" ry="12" fill="${c}"/><path d="M-4-11Q3-20 10-9z" fill="${c}"/><path d="M-6-8Q0 0-6 8" fill="none" stroke="#10233f" stroke-width="2" opacity=".45"/><circle cx="-12" cy="-3" r="3.500" fill="#fff"/><circle cx="-12.500" cy="-3" r="1.800" fill="#10233f"/></g></svg>`},COULP={1:'#ffb29e',2:'#ff9d5c',3:'#ffd23a',4:'#ffd23a',5:'#7ed9a6',8:'#ff6b4a'};
