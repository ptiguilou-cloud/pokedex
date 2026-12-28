/* Relief de papier découpé : 9 calques empilés, chacun à sa profondeur, avec ombre portée et tranche visible. */
const Relief=(()=>{
const N=9,PROF=[-118,-92,-68,-46,-30,-13,0,12,22],FOIL=[1,.85,.5,.4,.35,.75,.3,.1,.16];
const VS=`#version 300 es
in vec2 a;out vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5)*vec2(750.,1050.);gl_Position=vec4(a,0.,1.);}`;
const couche=(i,x)=>`{float z=D[${i}]*R;vec2 q=p+T*z+vec2(${i===1?'sin(H*.21)*9.':'0.'},0.);${x.d[i]||''}vec4 c=texture(L${i},(q+60.)/M);
${i===7?`if(Q>0.){vec3 ir=arc(dot(q,vec2(.0016,.0023))+dot(T,vec2(1.7,-1.3))+H*.03+sin(q.x*.013+q.y*.009)*.12);float lu=dot(c.rgb,vec3(.3,.5,.2))/max(c.a,.01);c.rgb=mix(c.rgb,min(c.rgb*(.8+.38*ir),vec3(c.a)),Q*.75*smoothstep(.7,.88,lu));}`:''}
${x.l[i]||''}${i?`float g=(z-D[${i-1}]*R);vec2 o=-(vec2(5.,9.)+T*26.)*(.35+g*.035);float B=clamp(1.6+g*.055,1.6,4.6);
float s=(textureLod(L${i},(q+o+60.)/M,B).a*2.+textureLod(L${i},(q+o*1.7+vec2(5.,-2.)+60.)/M,B+.6).a+textureLod(L${i},(q+o*.45+60.)/M,max(B-1.,0.)).a)*.25;
C*=1.-s*(1.-c.a)*.5*vec3(.92,1.,.88);
vec4 e=max(texture(L${i},(q-T*2.5+60.)/M),texture(L${i},(q-T*5.+60.)/M));e=max(e,texture(L${i},(q-T*7.5+60.)/M));
float ed=e.a*(1.-c.a);vec3 ec=mix(e.rgb/max(e.a,.01),vec3(1.,.97,.9),.62)*(.8+.5*clamp(dot(normalize(T+1e-4),vec2(-.5,-.85)),-.5,.5));
C=mix(C,ec,ed);F=mix(F,.9*ed,ed);`:''}
C=c.rgb+C*(1.-c.a);F=mix(F,FO[${i}],c.a);${i===1?'C+=vec3(.30,.34,.5)*Z*c.a;':i===2?'C+=vec3(.16,.18,.3)*Z*c.a;':''}}${x.a[i]||''}`;
const NUL={d:{},l:{},a:{}};const FS=(x,com='')=>`#version 300 es
precision highp float;in vec2 p;out vec4 S;uniform vec2 T;uniform float R,H,Y,Z,K,Q,G,W;uniform float D[9];uniform float FO[9];
${[...Array(N)].map((_,i)=>`uniform sampler2D L${i};`).join('')}
const vec2 M=vec2(870.,1170.);
float h1(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
vec3 arc(float t){return clamp(abs(fract(t+vec3(0.,.67,.33))*6.-3.)-1.,0.,1.);}
float star(vec2 u,float r){u=abs(u);return smoothstep(r,r*.55,sqrt(u.x)*sqrt(u.y)*2.4+max(u.x,u.y)*.62);}
float motif(vec2 q){
 if(K<.5){float w=sin(q.x*.012+sin(q.y*.011)*1.7)*26.;float b=abs(fract((q.y+w)/46.)-.5)*2.;return smoothstep(.45,.85,b);}
 if(K<1.5){vec2 c=q-vec2(250.,560.);float an=atan(c.y,c.x);float ray=smoothstep(.2,.7,abs(fract(an*28./6.2832)-.5)*2.);float cer=smoothstep(.75,.95,abs(fract(length(c)/84.)-.5)*2.);return max(ray*.8,cer);}
 if(K>3.5){float z=abs(fract(q.y/92.)-.5)*2.;float b=abs(fract((q.x+z*54.)/62.)-.5)*2.;return max(smoothstep(.7,.95,b),.15);}
 if(K>2.5){vec2 a=q/58.;float v=0.;for(int i=0;i<2;i++){vec2 id=floor(a),f=fract(a)-.5;f-=(vec2(h1(id),h1(id+5.))-.5)*.5;float d=length(f),r=.12+.2*h1(id+2.);v=max(v,smoothstep(.05,.0,abs(d-r))+.7*smoothstep(r*.6,0.,d));a=a*1.7+3.3;}return max(v,.14);}
 vec2 g=q/64.;vec2 id=floor(g);vec2 f=fract(g)-.5;float r=.2+.26*h1(id+3.);f-=(vec2(h1(id),h1(id+9.))-.5)*.4;return max(star(f,r),.16);}
${com}
void main(){
 vec2 b=abs(p-vec2(375.,525.))-vec2(375.,525.)+36.;float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-36.;float A=1.-smoothstep(-1.2,.4,sd);
 vec3 C=vec3(0.);float F=0.;${x.g||''}
 ${[...Array(N)].map((_,i)=>couche(i,x)).join('\n')}
 if(G<0.){float pb=smoothstep(.42,.72,C.r-C.b)*smoothstep(.86,1.,C.r);C+=vec3(.2,.16,.02)*pb*-G*(.5+.5*sin(H*2.7+p.y*.012+sin(p.x*.02)));}
 if(G>0.){float pm=smoothstep(.14,.32,C.g-C.r)*smoothstep(.76,.93,C.g);C+=vec3(.5,.42,.5)*pm*G*(.5+.5*sin(H*2.1+p.x*.004));}
 vec2 n=p/vec2(750.,1050.);
 float lum=dot(T,vec2(-.55,-.7));C*=1.+lum*.22;
 float gl=exp(-pow((dot(n-.5,vec2(.8,.6))+dot(T,vec2(1.5,1.2)))*3.2,2.));C+=gl*.05;
 if(Y>0.){
  float m=motif(p+T*-24.);float ph=dot(n,vec2(.9,1.25))*1.15+dot(T,vec2(2.3,-1.9))+m*.16;
  vec3 r=mix(vec3(1.),arc(ph),.78);vec3 or_=mix(vec3(1.,.62,.16),vec3(1.,.96,.72),.5+.5*sin(ph*9.));r=mix(r,or_,W);float gr=dot(C,vec3(.35,.5,.15));C=mix(C,mix(vec3(.30,.13,.02),vec3(1.,.86,.45),smoothstep(.05,.95,gr)),W*.62*min(1.,F*1.25));
  float bande=.5+.5*sin((dot(n,vec2(.75,1.))*2.1+dot(T,vec2(3.4,2.6)))*6.2832);
  float I=(.16+.62*pow(bande,1.6))*(.3+.7*m);
  vec2 cg=floor(p/7.);float k=h1(cg);float ti=pow(max(0.,sin(k*63.+dot(T,vec2(31.,23.))*(.6+k))),26.)*step(.62,h1(cg+7.));
  vec2 cf=fract(p/7.)-.5;ti*=smoothstep(.5,.1,length(cf));
  float w=F*Y;vec3 sc=1.-(1.-C)*(1.-r*I);C=mix(C,sc,w);C+=r*ti*w*.9;
  C+=(1.-C)*gl*.2*Y;}
 S=vec4(clamp(C,0.,1.)*A,A);}`;
let cv,gl,tex={},ok=false,img={},plat={},perdu=false,usage={},horloge=0,enCours={};const MAXI=4;
const charge=u=>new Promise((o,n)=>{const i=new Image;i.onload=()=>o(i);i.onerror=n;i.src=u});
let base,progs={},par=null;
function lance(x,com){const f=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},g=gl.createProgram(),a=f(gl.VERTEX_SHADER,VS),b=f(gl.FRAGMENT_SHADER,FS(x,com));gl.attachShader(g,a);gl.attachShader(g,b);gl.bindAttribLocation(g,0,'a');gl.linkProgram(g);return{g,b,etat:0}}
function finit(P){if(P.etat)return P.etat>0;if(!gl.getProgramParameter(P.g,gl.LINK_STATUS)){if(!gl.isContextLost())console.warn(gl.getShaderInfoLog(P.b)||gl.getProgramInfoLog(P.g));P.etat=-1;return false}
  P.U={};for(const u of['T','R','H','Y','Z','K','Q','G','W','D','FO'])P.U[u]=gl.getUniformLocation(P.g,u);
  gl.useProgram(P.g);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);for(let i=0;i<N;i++)gl.uniform1i(gl.getUniformLocation(P.g,'L'+i),i);gl.uniform1fv(P.U.D,PROF);gl.uniform1fv(P.U.FO,FOIL);P.etat=1;return true}
/* le programme d'une carte vivante se prépare en coulisse ; en attendant, la carte s'affiche sans son effet */
function prog(id,vif){const x=vif&&FX.get(id);if(!x)return base;const P=progs[id]=progs[id]||lance(x,FX.COMMUN);if(P.etat>0)return P;if(P.etat<0)return base;if(par&&!gl.getProgramParameter(P.g,par.COMPLETION_STATUS_KHR))return base;return finit(P)?P:base}
function gpu(){
  cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});
  if(!gl||gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)<N)return false;
  par=gl.getExtension('KHR_parallel_shader_compile');progs={};
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  try{base=lance(NUL,'');if(!finit(base))throw Error('programme')}catch(e){console.warn(e);return false}
  cv.addEventListener('webglcontextlost',()=>{perdu=true;ok=false;tex={}});
  return true}
function menage(garde){const l=Object.keys(tex).filter(k=>tex[k]&&k!==garde).sort((a,b)=>(usage[a]||0)-(usage[b]||0));while(l.length>MAXI-1){const k=l.shift();tex[k].forEach(t=>gl.deleteTexture(t));delete tex[k]}}
function envoie(id){
  if(!ok||tex[id])return;
  tex[id]=img[id].map((im,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t})}
return{
  init(){ok=gpu();return ok},get actif(){return ok},
  carte(id,pas){if(ok&&FX.get(id)&&!matchMedia('(prefers-reduced-motion:reduce)').matches)try{prog(id,true)}catch(e){}return enCours[id]=enCours[id]||this.lit(id,pas).finally(()=>delete enCours[id])},
  async lit(id,pas){
    if(!ok){plat[id]=plat[id]||await charge(await Images.url('p',fic(id)));pas&&pas(1);return}
    if(tex[id]){usage[id]=++horloge;return}let k=0;{pas&&pas(.2);const g=await charge(await Images.url('a',fic(id)));pas&&pas(.8);img[id]=[...Array(N)].map((_,i)=>{const c=document.createElement('canvas');const w=g.width/3,h=g.height/3;c.width=w;c.height=h;c.getContext('2d').drawImage(g,i%3*w,(i/3|0)*h,w,h,0,0,w,h);return c});pas&&pas(1)}envoie(id);img[id]=null;menage(id)},
  prete:id=>!!(tex[id]||plat[id]),
  /* o : {id,motif,tx,ty,relief,t,brille,eclair} */
  dessine(cible,o){
    const w=cible.width,h=cible.height,c=cible.getContext('2d');
    if(!ok){if(!plat[o.id]){if(perdu)Images.url('p',fic(o.id)).then(charge).then(i=>plat[o.id]=i);return}c.clearRect(0,0,w,h);c.save();c.beginPath();c.roundRect(0,0,w,h,w*.048);c.clip();c.drawImage(plat[o.id],0,0,w,h);c.restore();return}
    const t=tex[o.id];if(!t)return;
    if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}
    gl.viewport(0,cv.height-h,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,cv.height-h,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    t.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});
    const P=prog(o.id,o.vif&&o.t>0),U=P.U,ec=P!==base&&FX.get(o.id).eclair?(u=>u<.9?Math.exp(-u*5)*Math.min(1,u*14):0)(o.t%7.5):o.eclair||0;gl.useProgram(P.g);
    gl.uniform2f(U.T,o.tx,o.ty);gl.uniform1f(U.R,o.relief);gl.uniform1f(U.H,o.t);gl.uniform1f(U.Y,Math.min(1,o.brille));gl.uniform1f(U.W,Math.max(0,Math.min(1,o.brille-1)));gl.uniform1f(U.Z,ec);gl.uniform1f(U.K,o.motif);gl.uniform1f(U.Q,o.nacre||0);gl.uniform1f(U.G,o.lueur||0);usage[o.id]=++horloge;
    gl.drawArrays(gl.TRIANGLES,0,3);c.clearRect(0,0,w,h);c.drawImage(cv,0,0,w,h,0,0,w,h)}
}})();
