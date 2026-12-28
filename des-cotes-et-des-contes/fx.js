/* Cartes vivantes : petits effets glissés entre les calques du relief. Chaque effet rend du GLSL par étage :
   dN = déforme le calque N avant lecture, lN = retouche sa couleur, aN = se pose juste après lui. */
const FX=(()=>{
const n=x=>{const s=(+x).toFixed(4);return s},v=(x,y)=>`vec2(${n(x)},${n(y)})`,c3=h=>`vec3(${[1,3,5].map(i=>n(parseInt(h.slice(i,i+2),16)/255)).join(',')})`;
const DZ=[-118,-92,-68,-46,-30,-13,0,12,22],Q=i=>`(p+T*${n(DZ[i])}*R)`;
const COMMUN=`
float fb(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 v){return fb(v)*.55+fb(v*2.1+7.)*.3+fb(v*4.3+3.)*.15;}
float flo(vec2 q,float cel,float vit,float r,float s){q.y-=H*vit;q.x+=sin(H*.7+q.y*.009+s)*16.;vec2 g=q/cel,i=floor(g),k=fract(g)-.5;float e=h1(i+s);k-=(vec2(h1(i+s+3.),h1(i+s+7.))-.5)*.6;return step(e,.72)*smoothstep(r*(.6+e),r*(.6+e)*.6,length(k)*cel);}
float plu(vec2 q,float cel,float vit,float s){q.x+=q.y*.2;q.y-=H*vit;vec2 g=q/vec2(cel,cel*4.5),i=floor(g),k=fract(g)-.5;float e=h1(i+s);return step(e,.6)*smoothstep(2.4,.6,abs(k.x-(h1(i+s+2.)-.5)*.7)*cel)*smoothstep(.28,.12,abs(k.y));}
vec4 cof(vec2 q,float cel,float vit,float s){q.y-=H*vit;q.x+=sin(H*1.1+q.y*.012+s)*22.;vec2 g=q/cel,i=floor(g),k=fract(g)-.5;float e=h1(i+s),a=H*(1.+e*2.)+e*6.;k-=(vec2(h1(i+s+3.),h1(i+s+7.))-.5)*.5;k=mat2(cos(a),sin(a),-sin(a),cos(a))*k*cel;float o=abs(cos(H*3.2+e*9.));return vec4(mix(arc(e*3.),vec3(1.),.12),step(e,.62)*smoothstep(8.5,7.,abs(k.x))*smoothstep(6.*o+1.5,5.*o+.3,abs(k.y)));}
vec4 feu_(vec2 q,float cel,float vit,float s){q.y-=H*vit;q.x+=sin(H*.8+q.y*.01+s)*46.;vec2 g=q/cel,i=floor(g),k=fract(g)-.5;float e=h1(i+s),a=sin(H*1.3+e*6.)*1.2+e*6.;k-=(vec2(h1(i+s+3.),h1(i+s+7.))-.5)*.4;k=mat2(cos(a),sin(a),-sin(a),cos(a))*k*cel;float d=abs(k.y)/(9.*max(.2,abs(cos(H*1.7+e*8.))))+k.x*k.x/300.;vec3 c=mix(vec3(.78,.32,.1),vec3(.96,.72,.22),h1(i+s+5.));return vec4(c*(.86+.14*step(1.2,abs(k.y))),step(e,.5)*smoothstep(1.,.9,d));}
float bra(vec2 q,vec2 o,float w,float ht,float vit){float s=0.;for(int i=0;i<15;i++){float f=float(i),e=h1(vec2(f,3.)),x=H*vit*(.7+.6*e)+h1(vec2(f,9.)),u=fract(x);vec2 d=q-o-vec2((h1(vec2(f,5.+mod(floor(x),50.)))-.5)*w+sin(H*1.7+f*2.)*22.*u,-u*ht);float r=dot(d,d);s+=(exp(-r/(9.+22.*e))+.22*exp(-r/220.))*(1.-u)*smoothstep(0.,.08,u);}return s;}
float glint(vec2 d,float f,float t){float w=pow(max(0.,sin(H*1.15+f*2.4)),14.)*t;vec2 a=abs(d);return w*(exp(-a.x*.42-a.y*.055)+exp(-a.y*.42-a.x*.055)+.7*exp(-dot(d,d)/70.));}
float rond_(vec2 q,vec2 o,float t){float s=0.;vec2 d=q-o;float L=length(d);for(int i=0;i<3;i++){float u=t-float(i)*.2;if(u>0.&&u<1.)s+=exp(-pow((L-40.-u*430.)/9.,2.))*(1.-u)*(1.-u);}return s;}
float vac(float s){return .72+.28*sin(H*7.3+s*3.)*sin(H*4.1+s*5.)+.12*sin(H*13.+s);}
vec3 art(vec2 q,float w){vec3 s=vec3(0.);for(int i=0;i<3;i++){float f=float(i),x=H*.36+f*.333,m=mod(floor(x),64.),u=fract(x);vec2 o=vec2(110.+530.*h1(vec2(m,f+1.)),170.+w*h1(vec2(f+2.,m+4.)));vec2 d=q-o;d.y-=u*u*50.;float r=165.*(1.-exp(-4.5*u))*(.7+.5*h1(vec2(m+2.,f))),L=length(d),ca=abs(fract(atan(d.y,d.x)*18./6.2832)-.5)*2.;float ln=L*(1.-ca)*.35;float tr=smoothstep(6.,1.2,ln)*smoothstep(r*.3,r,L)*smoothstep(r+6.,r-2.,L)*smoothstep(4.,14.,L);float te=exp(-(pow(L-r,2.)+ln*ln*1.2)/80.);s+=mix(arc(h1(vec2(m,f+8.))),vec3(1.),.3)*(tr*1.15+te*2.1)*pow(1.-u,1.2);s+=vec3(1.,.95,.85)*exp(-dot(q-o,q-o)/2600.)*exp(-u*16.);}return s;}
float arc_(vec2 q,vec2 a,vec2 b,float s){vec2 e=b-a;float L=length(e);e/=L;vec2 d=q-a;float t=dot(d,e)/L;if(t<0.||t>1.)return 0.;float k=floor(H*14.);float o=(fb(vec2(t*9.,k+s*7.))-.5)*46.*sin(t*3.1416)+(fb(vec2(t*26.,k+s*3.))-.5)*16.*sin(t*3.1416);float y=abs(dot(d,vec2(-e.y,e.x))-o);float on=step(.52,h1(vec2(mod(floor(H*2.3+s*.37),90.),s)));return on*(exp(-y*y/5.)*1.3+.4*exp(-y*.09));}
float eau_(vec2 q){vec2 u=mod(q/330.*6.2832,6.2832)-250.,i=u;float c=1.;for(int k=0;k<4;k++){float t=H*.5*(1.-3.5/float(k+1));i=u+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(u.x/(sin(i.x+t)/.005),u.y/(cos(i.y+t)/.005)));}c/=4.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.)*.9,0.,1.);}
float coe(vec2 k){k.y=-k.y;k.x=abs(k.x);float a=k.x*k.x+k.y*k.y-1.;return a*a*a-k.x*k.x*k.y*k.y*k.y;}
`;
/* --- les effets --- */
const E={
 neige:(t=1,vit=1)=>({a2:`C=mix(C,vec3(1.),.8*flo(${Q(2)},62.,${n(38*vit)},${n(4.2*t)},1.));`,a4:`C=mix(C,vec3(1.),.92*flo(${Q(4)},104.,${n(62*vit)},${n(6.4*t)},2.));`,a7:`{float s=flo(p+T*40.*R,205.,${n(96*vit)},${n(10.5*t)},3.);C=mix(C,vec3(1.),.94*s);F=mix(F,.1,s);}`}),
 pluie:(f=1)=>({a2:`C+=vec3(.45,.55,.7)*.4*${n(f)}*plu(${Q(2)},34.,620.,1.);`,a4:`C+=vec3(.6,.7,.85)*.5*${n(f)}*plu(${Q(4)},58.,860.,2.);`,a7:`C=mix(C,vec3(.86,.93,1.),.42*${n(f)}*plu(p+T*40.*R,120.,1240.,3.));`}),
 braises:(x,y,w=300,h=560,col='#ffa640',vit=.13)=>({a4:`C+=${c3(col)}*1.1*bra(${Q(4)}+31.,${v(x,y)},${n(w)},${n(h)},${n(vit)});`,a7:`C+=${c3(col)}*1.25*bra(p+T*40.*R,${v(x,y)},${n(w*.8)},${n(h*.85)},${n(vit*1.25)});`}),
 flamme:(pts,r=70,col='#ffb050',amp=1)=>({d7:pts.map(([x,y],i)=>`{vec2 k=q-${v(x,y)};float m=exp(-dot(k,k)/${n(r*r)})*${n(amp)};q+=vec2(sin(k.y*.055+H*6.5+${n(i*1.7)})*7.5*smoothstep(${n(r*.6)},${n(-r)},k.y),sin(k.x*.07+H*5.+${n(i)})*4.5)*m;}`).join(''),
   a7:pts.map(([x,y],i)=>`{vec2 k=${Q(7)}-${v(x,y)};C+=${c3(col)}*.3*(vac(${n(i*1.3)})-.45)*exp(-dot(k,k)/${n(r*r*3.2)})*C;C+=${c3(col)}*.10*vac(${n(i*1.3)})*exp(-dot(k,k)/${n(r*r*4)});}`).join('')}),
 halo:(pts,r=130,col='#ffe08a',f=1)=>({a7:pts.map(([x,y],i)=>`{vec2 k=${Q(7)}-${v(x,y)};C+=(1.-C)*${c3(col)}*${n(.34*f)}*(.55+.45*sin(H*1.7+${n(i*2.1)}))*exp(-dot(k,k)/${n(r*r)});}`).join('')}),
 eclair:()=>({eclair:1,a1:`{float s=mod(floor(H/7.5),97.),u=mod(H,7.5);if(u<.55){vec2 q=${Q(1)};float x=130.+490.*h1(vec2(s,1.)),a=0.,g=120.,w=.007;for(int i=0;i<4;i++){a+=(fb(vec2(q.y*w,s+float(i)*9.))-.5)*g;g*=.48;w*=2.4;}float cx=x+a+(q.y-100.)*(h1(vec2(s,4.))-.5)*.5,d=abs(q.x-cx);float br=abs(q.x-cx-(q.y-240.)*.75*(h1(vec2(s,6.))>.5?1.:-1.)-a*.3);float f=exp(-u*6.)*(u<.09||u>.15?1.:.25);C+=vec3(.86,.9,1.)*f*((smoothstep(5.5,1.,d)*1.4+.6*exp(-d*.045))*step(q.y,640.)+(smoothstep(3.,.4,br)+.25*exp(-br*.08))*step(240.,q.y)*step(q.y,430.));}}`}),
 onde:(pts,sync=0,col='#ffe9a8')=>{const t=sync?`(mod(H,7.5)-.95)*.42`:`fract(H*.2)*1.5`;return{d7:pts.map(([x,y])=>`{vec2 k=q-${v(x,y)};q-=normalize(k+.01)*rond_(q,${v(x,y)},${t})*7.;}`).join(''),a4:pts.map(([x,y])=>`C+=${c3(col)}*.5*rond_(${Q(4)},${v(x,y)},${t});`).join(''),a7:pts.map(([x,y])=>`C+=${c3(col)}*.34*rond_(${Q(7)},${v(x,y)},${t});`).join('')}},
 branle:(pts,r=62)=>({d7:pts.map(([x,y],i)=>`{vec2 k=q-${v(x,y)};float u=max(0.,mod(H,7.5)-.85),a=sin(u*9.)*.34*exp(-u*.75)*smoothstep(0.,.1,u)*${i%2?'-1.':'1.'}*smoothstep(${n(r*1.25)},${n(r*.7)},length(k));q=${v(x,y)}+mat2(cos(a),sin(a),-sin(a),cos(a))*k;}`).join('')}),
 guirlande:(pts,z)=>({l7:`{vec2 z=vec2(0.);float dm=1e6;${pts.map(([x,y,r],i)=>`{vec2 k=q-${v(x,y)};float d=length(k)*${n(20/(r||(y>520&&x>360&&!z?19:15.5)))};if(d<dm){dm=d;z=vec2(${n(i)},1.);}}`).join('')}
 vec3 g=c.rgb/max(c.a,.01);float hi=max(g.r,max(g.g,g.b)),sa=hi-min(g.r,min(g.g,g.b));float on=smoothstep(-.25,.25,sin(H*2.6-z.x*2.1)),lp=smoothstep(21.,18.5,dm);
 c.rgb*=mix(1.,.40+.72*on,lp);c.rgb=min(c.rgb+c.rgb*on*lp*.12,vec3(c.a));gb=vec2(dm,on);}`,a7:`C+=textureLod(L7,(${Q(7)}+60.)/M,4.5).rgb*gb.y*.17*exp(-gb.x*gb.x/1500.);`,g:'vec2 gb=vec2(1e6,0.);'}),
 artifice:(h=230)=>({a1:`C+=art(${Q(1)},${n(h)});`}),
 confetti:()=>({a4:`{vec4 k=cof(${Q(4)},120.,95.,1.);C=mix(C,k.rgb,k.a);}`,a7:`{vec4 k=cof(p+T*40.*R,190.,150.,4.);C=mix(C,k.rgb,k.a);F=mix(F,.4,k.a);}`}),
 feuilles:()=>({a4:`{vec4 k=feu_(${Q(4)},170.,70.,1.);C=mix(C,k.rgb,k.a);}`,a7:`{vec4 k=feu_(p+T*40.*R,300.,110.,4.);C=mix(C,k.rgb,k.a);}`}),
 brume:(col='#e8f2f2',f=1)=>({a3:`{vec2 q=${Q(3)};C=mix(C,${c3(col)},${n(.6*f)}*smoothstep(.36,.78,fbm(q*vec2(.0036,.0085)+vec2(-H*.06,0.)))*smoothstep(240.,620.,q.y));}`,a4:`{vec2 q=${Q(4)};C=mix(C,${c3(col)},${n(.62*f)}*smoothstep(.36,.75,fbm(q*vec2(.0042,.0100)+vec2(H*.085,4.)))*smoothstep(430.,900.,q.y));}`,a7:`{vec2 q=p+T*36.*R;C=mix(C,${c3(col)},${n(.7*f)}*smoothstep(.38,.74,fbm(q*vec2(.0048,.0120)+vec2(-H*.12,9.)))*smoothstep(690.,900.,q.y));}`}),
 vitrail:(x,y)=>({a4:`{vec2 k=${Q(4)}-${v(x,y)};float a=atan(k.y,k.x)*14./6.2832+H*.16,j=floor(a),L=length(k),f=fract(a);C+=mix(arc(h1(vec2(mod(j,14.),2.))),vec3(1.),.12)*.34*smoothstep(0.,.22,f)*smoothstep(1.,.78,f)*smoothstep(150.,300.,L)*exp(-L*.0011);}`,a7:`{vec2 k=${Q(7)}-${v(x,y)};float a=atan(k.y,k.x)*14./6.2832+H*.16,j=floor(a),L=length(k),f=fract(a);C+=mix(arc(h1(vec2(mod(j,14.),2.))),vec3(1.),.2)*.12*smoothstep(0.,.22,f)*smoothstep(1.,.78,f)*smoothstep(100.,300.,L);}`,l2:`{vec2 k=q-${v(x,y)};c.rgb*=.92+.2*sin(H*1.4+k.x*.017+sin(k.y*.013+H*.6)*2.);}`}),
 phare:(x,y,vit=.75)=>({a3:`{vec2 k=${Q(3)}-${v(x,y)};float th=H*${n(vit)},c=cos(th),s=sin(th),L=length(k),w=.075+.42*s*s,a=atan(k.y,abs(k.x));float I=exp(-pow(a/w,2.))*pow(abs(c),.6)*step(0.,k.x*c)*exp(-L*.0016);C+=vec3(1.,.95,.72)*(.62*I+1.1*exp(-L*L/1500.)*(.35+.65*pow(max(0.,s),10.))+.5*exp(-L*L/16000.)*pow(max(0.,s),10.));}`}),
 sable:(x,y)=>({a7:`{vec2 q=p+T*30.*R;float s=0.;for(int i=0;i<30;i++){float f=float(i),e=h1(vec2(f,2.)),u=fract(H*.17*(.8+.4*e)+h1(vec2(f,6.)));vec2 o=${v(x,y)}+vec2(-(10.+150.*e)*u+sin(H*1.3+f)*13.*u,-120.*u*(1.-e*.6)+(560.+150.*e)*u*u);vec2 d=q-o;float r=dot(d,d);s+=(exp(-r/(8.+20.*e))*1.25+.2*exp(-r/190.))*smoothstep(0.,.06,u)*smoothstep(1.,.75,u)*(.65+.35*sin(H*9.+f*3.));}C=mix(C,vec3(1.,.86,.36),min(1.,s));}`}),
 eclats:(pts,col='#ffffff',f=1)=>({a7:pts.map(([x,y],i)=>`C+=${c3(col)}*glint(${Q(7)}-${v(x,y)},${n(i)},${n(f)});`).join('')}),
 aura:(col,f=1)=>({a6:`{vec2 q=(${Q(7)}+60.)/M;float a=0.;for(int i=0;i<8;i++){float g=float(i)*.785;a+=textureLod(L7,q+vec2(cos(g),sin(g))*vec2(.036,.027),4.5).a+.6*textureLod(L7,q+vec2(cos(g+.4),sin(g+.4))*vec2(.075,.056),5.).a;}a/=12.8;C=mix(C,${c3(col)},min(.9,a*${n(f)}*(.42+.3*sin(H*1.7))));}`,l7:`c.rgb=min(c.rgb*(1.+.1*sin(H*1.7)),vec3(c.a));`}),
 flotte:(amp=7,y0=0)=>({d7:`q.y+=sin(H*1.25)*${n(amp)};q.x+=sin(q.y*.022-H*2.3)*${n(amp*1.3)}*smoothstep(${n(y0)},${n(y0+230)},q.y);`}),
 eau:(f=1,y0=-90)=>({a1:`C+=vec3(.55,.85,.95)*${n(.32*f)}*eau_(${Q(1)})*smoothstep(${n(y0)},${n(y0+30)},${Q(1)}.y);`,a4:`C+=vec3(.55,.85,.95)*${n(.2*f)}*eau_(${Q(4)}+90.);`,l7:`c.rgb=min(c.rgb+vec3(.6,.9,1.)*c.a*${n(.3*f)}*eau_(q)*smoothstep(900.,300.,q.y),vec3(c.a));`}),
 bulles:(f=1,y0=-90)=>({a4:`{vec2 q=${Q(4)};q.y=1050.-q.y;vec2 u=q;float s=flo(u,120.,95.,9.,1.)-.72*flo(u,120.,95.,6.6,1.);C+=vec3(.75,.95,1.)*.6*${n(f)}*max(0.,s)*step(${n(y0)},p.y);}`,a7:`{vec2 q=p+T*36.*R;q.y=1050.-q.y;float s=flo(q,230.,150.,15.,5.)-.75*flo(q,230.,150.,12.,5.);C+=vec3(.8,.97,1.)*.65*${n(f)}*max(0.,s)*step(${n(y0)},p.y);}`}),
 arcs:(prs,col='#bfe6ff')=>({a7:prs.map(([a,b,c,d],i)=>`C+=${c3(col)}*arc_(${Q(7)},${v(a,b)},${v(c,d)},${n(i+1)});`).join('')}),
 filante:()=>({a0:`{float x=H/4.6,s=mod(floor(x),71.),u=fract(x)*4.6;if(u<1.1){vec2 q=${Q(0)},e=normalize(vec2(h1(vec2(s,1.))>.5?1.:-1.,.42)),o=vec2(e.x>0.?90.+200.*h1(vec2(s,3.)):660.-200.*h1(vec2(s,3.)),110.+170.*h1(vec2(s,5.)))+e*u*520.;vec2 d=q-o;float t=-dot(d,e),y=abs(dot(d,vec2(-e.y,e.x)));float f=smoothstep(1.1,.6,u)*smoothstep(0.,.1,u);C+=vec3(1.,.97,.85)*f*(exp(-dot(d,d)/36.)*1.6+.3*exp(-dot(d,d)/500.)+step(0.,t)*exp(-t*.016)*smoothstep(3.4,.4,y+t*.012));}}`}),
 coeurs:(x,y,h=300,t=1)=>({a7:`{vec2 q=p+T*30.*R;for(int i=0;i<6;i++){float f=float(i),u=fract(H*.14+f/6.),e=h1(vec2(f,3.));vec2 d=(q-${v(x,y)}-vec2(sin(H*1.2+f*2.3)*20.+(e-.5)*90.*u,-u*${n(h)}))/(${n(11*t)}*(.7+.6*e)*smoothstep(0.,.18,u));float a=smoothstep(.06,-.06,coe(d))*smoothstep(1.,.65,u);C=mix(C,mix(vec3(.9,.27,.37),vec3(1.,.55,.66),e),a);}}`}),
 fumee:(pts,col='#e8d8e0',h=170)=>({a1:pts.map(([x,y],k)=>`{vec2 q=${Q(1)};for(int i=0;i<6;i++){float f=float(i),u=fract(H*.09+f/6.+${n(k*.09)});vec2 d=q-${v(x,y)}-vec2(sin(f*2.+u*3.)*16.+u*u*46.,-u*${n(h)});float r=11.+u*30.;C=mix(C,${c3(col)},smoothstep(r,r-3.,length(d))*.72*(1.-u)*smoothstep(0.,.1,u));}}`).join('')}),
 lucioles:(col='#eaff7a')=>({a4:`{vec2 q=${Q(4)};for(int i=0;i<9;i++){float f=float(i);vec2 o=vec2(90.+570.*h1(vec2(f,1.)),330.+530.*h1(vec2(f,4.)))+vec2(sin(H*.5+f*2.1)+.5*sin(H*1.1+f),cos(H*.43+f*1.7)+.4*sin(H*.9+f*3.))*46.;vec2 d=q-o;float r=dot(d,d);C+=${c3(col)}*pow(.5+.5*sin(H*1.6+f*2.6),2.)*(exp(-r/16.)*1.3+.34*exp(-r/520.));}}`,a7:`{vec2 q=p+T*36.*R;for(int i=0;i<5;i++){float f=float(i)+20.;vec2 o=vec2(70.+610.*h1(vec2(f,1.)),420.+430.*h1(vec2(f,4.)))+vec2(sin(H*.6+f*2.1),cos(H*.5+f*1.7))*60.;vec2 d=q-o;float r=dot(d,d);C+=${c3(col)}*pow(.5+.5*sin(H*1.9+f*2.6),2.)*(exp(-r/28.)*1.3+.34*exp(-r/800.));}}`}),
};
/* --- qui a quoi --- */
const L={
 18:()=>[E.flamme([[470,300],[34,520]],86,'#5ab8ff'),E.braises(470,250,60,240,'#6ac4ff',.2)],
 20:()=>[E.brume('#e4eef0',.95)],
 60:()=>[E.eclats([[80,476],[370,435],[342,710],[660,731],[695,460],[500,470]],'#fff0a8'),E.braises(375,980,640,820,'#ffd070',.07)],
 84:()=>[E.flamme([[70,520],[110,680],[560,460],[590,650],[400,830],[200,760],[640,770]],100,'#ff9a3a',1.1),E.braises(380,860,560,700,'#ffa040',.14)],
 87:()=>[E.eau(.9),E.bulles(.8)],
 98:()=>[E.confetti()],
 102:()=>[E.eclats([[600,885],[560,850],[650,850]],'#ffffff',1.2),E.halo([[600,885]],95,'#ffffff',1.6)],
 116:()=>[E.filante()],
 150:()=>[E.eclair(),E.pluie(.8)],
 193:()=>[E.flamme([[70,310],[690,310],[385,270],[130,850],[250,870]],100,'#ff9a3a'),E.braises(375,900,620,820,'#ffb04a',.12)],
 199:()=>[E.neige()],
 220:()=>[E.lucioles()],
 222:()=>[E.coeurs(385,235,150,.8)],
 232:()=>[E.artifice(150)],
 244:()=>[E.neige()],
 253:()=>[E.phare(660,418),E.pluie(.9)],
 264:()=>[E.pluie(1.1)],
 280:()=>[E.filante(),E.halo([[370,640]],120,'#ffffff',1.1)],
 293:()=>[E.arcs([[165,330,165,590],[600,335,600,590],[190,630,360,730],[575,630,410,730],[180,300,265,440],[590,310,500,450]])],
 296:()=>[E.phare(-20,560,.55),E.onde([[690,560]],0,'#a8d8ff')],
 297:()=>[E.eclats([[395,170],[185,400],[610,400],[90,520],[700,520],[400,700],[90,690],[700,690]],'#e8d0ff'),E.halo([[395,705]],110,'#c89aff',1.3)],
 308:()=>[E.halo([[385,290],[385,740]],190,'#f4ff8a',1.4),E.lucioles('#f0ff70')],
 338:()=>[E.neige(.9)],
 360:()=>[E.eau(.8),E.bulles()],
 371:()=>[E.braises(655,645,40,330,'#ffd060',.42),E.halo([[655,640],[90,520]],130,'#ffb040',1.2)],
 385:()=>[E.feuilles()],
 390:()=>[E.flamme([[60,440],[190,460],[290,430],[370,380],[430,370]],78,'#5affc0',1.2),E.braises(250,420,380,300,'#6affc8',.2),E.brume('#a8d8cc',.55)],
 391:()=>[E.flamme([[386,625]],58,'#ffb050'),E.halo([[386,600]],300,'#ffc870',.8),E.braises(386,600,24,420,'#ffd070',.12)],
 394:()=>[E.fumee([[170,350],[605,300]]),E.halo([[480,720],[330,730]],130,'#ff8a3a',.8)],
 397:()=>[E.eau(1,300),E.bulles(.9,325)],
 398:()=>[E.pluie(.8),E.flamme([[87,400],[183,470],[385,395],[585,470],[682,400]],66,'#6ae8ff',1.2),E.braises(385,400,640,260,'#8af0ff',.2)],
 400:()=>[E.guirlande([[751,213],[681,233],[621,250],[561,263],[209,474],[293,479],[125,494],[545,563],[517,633],[615,633],[685,647],[461,689],[391,717],[531,731],[461,787],[601,800],[377,815],[517,857],[419,884]]),E.neige(.7,.8)],
 401:()=>[E.guirlande([[1,213],[261,227],[522,229],[61,241],[711,241],[322,244],[191,247],[591,247],[451,246],[121,263],[661,262],[386,264],[518,598,56],[190,683],[302,697],[416,703],[21,721],[275,731],[387,740],[246,759],[-45,759],[77,768],[360,787]],1),E.neige(.7,.8)],
 404:()=>[E.neige(.8),E.coeurs(590,680,330)],
 408:()=>[E.confetti()],
 411:()=>[E.neige(.8),E.eclats([[90,600],[700,610],[380,650],[200,770],[560,780]],'#dff4ff')],
 416:()=>[E.flamme([[25,640],[80,745],[180,745],[620,745],[735,740]],46,'#ffc060',.9),E.halo([[80,740],[180,740],[620,740],[735,740]],170,'#ffd070',.9)],
 419:()=>[E.flamme([[265,355],[165,425],[105,520],[90,610],[100,710],[50,830],[150,830]],74,'#ffa040',1.15),E.braises(130,780,220,700,'#ffb04a',.17)],
 425:()=>[E.neige(1.15,.8)],
 448:()=>[E.vitrail(384,330)],
 450:()=>[E.flamme([[390,620],[300,720],[480,720],[65,500],[180,500]],104,'#ff9a3a',1.1),E.braises(390,640,240,620,'#ffb04a',.2)],
 454:()=>[E.artifice(330),E.flamme([[382,590]],66,'#ffa040',1.2),E.braises(382,640,30,-190,'#ffd070',.5)],
 464:()=>[E.eclair(),E.branle([[165,665],[600,665]],84),E.onde([[165,665],[600,665]],1)],
 476:()=>[E.braises(655,680,40,330,'#ffc04a',.45),E.flamme([[180,640]],70,'#ff9a3a'),E.halo([[190,640]],150,'#ff9040',1)],
 477:()=>[E.eclats([[80,190],[230,270],[350,190],[560,210],[690,250],[270,470],[100,620]],'#e0ffff',1.15),E.halo([[655,455]],150,'#a8f0ff',1.5)],
 485:()=>[E.halo([[637,535]],190,'#ffd870',1.3),E.lucioles('#ffd070')],
 487:()=>[E.sable(672,375)],
 494:()=>[E.brume('#e4ecea',1)],
 495:()=>[E.eclair(),E.neige(1.5,6)],
 498:()=>[E.flotte(8,2000),E.aura('#4af0a0',.95),E.brume('#a8e8d0',.6)],
 499:()=>[E.flotte(6,760),E.aura('#8ad8ff',.9),E.eclats([[645,205],[290,290],[375,290],[455,290]],'#fff4c0'),E.lucioles('#ffe08a')]};
const M={};const num=k=>{const f=fic(k);return f.length>1?+f.slice(1):0};
return{COMMUN,get(k){if(k in M)return M[k];const f=L[num(k)];if(!f)return M[k]=null;const o={eclair:0,d:{},l:{},a:{}};for(const e of f())for(const c in e){if(c==='eclair')o.eclair=1;else if(c==='g')o.g=(o.g||'')+e.g;else o[c[0]][c[1]]=(o[c[0]][c[1]]||'')+e[c]}return M[k]=o},a:k=>k==='c'||!!L[num(k)],nb:Object.keys(L).length+1}
})();
