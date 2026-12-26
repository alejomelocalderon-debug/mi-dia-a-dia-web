// Paisaje en 3D detrás de la página: cerros, neblina y luces de ciudad, con la luz de la hora real.
// Pasada 1 (al cargar y cada pocos minutos): relieve por trazado de rayos, guarda color y distancia.
// Pasada 2 (cada cuadro): cielo, nubes, neblina en movimiento, luces y profundidad al mover el cursor.
(()=>{
const lienzo=document.getElementById('escena'),gl=lienzo&&lienzo.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
window.Escena={hora:12,sol:[.4,.7],ok:false,pide(){}};
if(!gl)return;
const quieta=matchMedia('(prefers-reduced-motion:reduce)');
const VS='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const COM=`precision highp float;varying vec2 u;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
const mat2 R=mat2(.8,-.6,.6,.8);
vec3 cielo(vec3 d,vec3 s,float e){ // e: altura del sol
 float dia=smoothstep(-.02,.45,e),cre=exp(-pow((e-.03)*6.5,2.)),y=max(d.y,0.);
 vec3 noc=mix(vec3(.050,.034,.098),vec3(.008,.006,.024),pow(y,.45));
 vec3 di=mix(vec3(.50,.46,.62),vec3(.115,.095,.29),pow(y,.42));
 vec3 at=mix(vec3(.92,.47,.23),vec3(.13,.065,.27),pow(y,.34));
 vec3 c=mix(noc,di,dia);c=mix(c,at,cre*.86);
 float m=max(dot(d,s),0.);
 c+=vec3(1.,.66,.32)*(pow(m,6.)*.22+pow(m,48.)*.38)*smoothstep(-.16,.06,e);
 return c;}
`;
const F1=COM+`uniform vec2 r;uniform vec3 s;uniform float e;uniform float pasos;
float ter(vec2 p,int n){float a=0.,b=1.;vec2 d=vec2(0.);p*=.115;
 for(int i=0;i<11;i++){if(i>=n)break;vec2 q=floor(p),f=fract(p);vec2 w=f*f*f*(f*(f*6.-15.)+10.),dw=30.*f*f*(f*(f-2.)+1.);
  float A=h1(q),B=h1(q+vec2(1,0)),C=h1(q+vec2(0,1)),D=h1(q+vec2(1,1));
  d+=dw*vec2((B-A)+(A-B-C+D)*w.y,(C-A)+(A-B-C+D)*w.x);
  a+=b*(A+(B-A)*w.x+(C-A)*w.y+(A-B-C+D)*w.x*w.y)/(1.+dot(d,d));b*=.5;p=R*p*2.;}
 return a;}
float H(vec2 p,int n){vec2 z=p+vec2(31.4,-6.3);float g1=1.-abs(2.*ns(z*.17+7.)-1.),g2=1.-abs(2.*ns(z*.37+vec2(3.,11.)+g1*.4)-1.);float v=ter(z,n)*3.1+g1*g1*2.0+g2*g2*.85*g1;float valle=smoothstep(9.,27.,p.y+2.5*sin(p.x*.16));
 float lad=smoothstep(2.,19.,abs(p.x-1.));return v*mix(.34+.5*lad*smoothstep(4.,12.,p.y),1.22,valle)-1.6+valle*.9;}
void main(){
 vec2 q=(u*2.-1.)*vec2(r.x/r.y,1.);if(r.x<r.y)q*=.82;
 vec3 o=vec3(0.,3.15,-3.),d=normalize(vec3(q.x,q.y*1.-.13,1.85));
 float t=1.2,dt,ha=0.;bool ok=false;
 for(int i=0;i<230;i++){if(float(i)>pasos)break;vec3 p=o+d*t;if(p.y>7.5&&d.y>0.)break;ha=p.y-H(p.xz,7);if(ha<.0008*t){ok=true;break;}t+=max(ha*.36,.0032*t);if(t>95.)break;}
 if(ok){float t0=t-max(ha*4.,.05*t),t1=t;for(int i=0;i<9;i++){float tm=.5*(t0+t1);vec3 z=o+d*tm;if(z.y<H(z.xz,8))t1=tm;else t0=tm;}t=t1;}
 if(!ok){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec3 p=o+d*t;float ep=.0016*t+.002;
 vec3 n=normalize(vec3(H(p.xz-vec2(ep,0),11)-H(p.xz+vec2(ep,0),11),2.*ep,H(p.xz-vec2(0,ep),11)-H(p.xz+vec2(0,ep),11)));
 float sh=1.,k=.12;vec3 l=normalize(vec3(s.x,max(s.y,.10),s.z*.35-.42));
 for(int i=0;i<30;i++){vec3 z=p+l*k;float g=z.y-H(z.xz,5);sh=min(sh,12.*g/k);k+=clamp(g,.08,.9);if(sh<.01||z.y>7.)break;}
 sh=clamp(sh,0.,1.);
 float roc=smoothstep(.36,.66,n.y+.16*(ns(p.xz*5.)-.5)),alt=smoothstep(1.4,3.8,p.y);
 vec3 bosque=mix(vec3(.012,.036,.024),vec3(.046,.082,.040),ns(p.xz*9.)*ns(p.xz*2.3));
 vec3 piedra=mix(vec3(.050,.050,.058),vec3(.115,.108,.104),ns(p.xz*3.+p.y*7.));
 vec3 al=mix(piedra,bosque,roc*(1.-alt*.3));
 float cre=exp(-pow((e-.03)*6.,2.)),dia=smoothstep(-.03,.4,e),luz=smoothstep(-.1,.07,e);
 vec3 cs=mix(vec3(1.,.90,.80)*2.7,vec3(1.,.50,.21)*3.4,cre)*luz;
 float dif=max(dot(n,l),0.)*sh,cie=.5+.5*n.y,reb=max(dot(n,normalize(vec3(-l.x,0.,-l.z))),0.);
 vec3 c=al*(cs*dif+cie*mix(vec3(.10,.082,.24),mix(vec3(.55,.52,.92),vec3(.46,.26,.62),cre),max(dia,cre*.7))*1.05+reb*cs*.12);
 c+=al*vec3(.30,.27,.56)*(1.-luz)*max(dot(n,normalize(vec3(-.45,.75,-.4))),0.)*1.1; // luna
 // Ciudad encendida en el valle
 float noche=1.-smoothstep(-.16,.04,e);
 float zona=smoothstep(1.5,.55,p.y)*smoothstep(.72,.93,n.y)*smoothstep(3.5,8.,t)*(1.-smoothstep(26.,46.,t));
 if(noche>0.&&zona>0.){float L=0.;vec3 C=vec3(0.);
  for(int i=0;i<3;i++){float f=i==0?4.6:i==1?8.5:15.;vec2 g=p.xz*f+float(i)*17.3,id=floor(g),v=fract(g)-.5;float a=h1(id+3.1);vec2 j=(vec2(h1(id+1.7),h1(id+7.9))-.5)*.6;
   float den=smoothstep(.36,.68,ns(p.xz*.55+4.));float br=step(.60-den*.34,a)*den;float rr=.052+.0035*f*t*.11;float w=exp(-dot(v-j,v-j)/(rr*rr));
   C+=br*w*mix(vec3(1.,.58,.22),mix(vec3(1.,.86,.66),vec3(.45,1.,.74),step(.93,h1(id+5.))),h1(id+9.))*(1.9-.35*float(i));}
  float av=smoothstep(.055,.0,abs(fract(p.x*.42+.18*sin(p.z*.5))-.5))+smoothstep(.05,.0,abs(fract(p.z*.31)-.5))*.7;
  C+=vec3(1.,.54,.2)*(.055+av*.24)*smoothstep(.3,.7,ns(p.xz*.55+4.));c+=C*zona*noche;}
 gl_FragColor=vec4(sqrt(clamp(c*.42,0.,1.)),clamp(t/96.,0.,.985));}`;
const F2=COM+`uniform sampler2D T;uniform vec2 r,m;uniform vec3 s;uniform float e,t,sc;
float fb(vec2 p){float a=0.,b=.5;for(int i=0;i<5;i++){a+=b*ns(p);p=R*p*2.03;b*=.5;}return a;}
void main(){
 vec2 uv=u;vec4 a=texture2D(T,uv);
 for(int i=0;i<3;i++){float z=a.a*96.;uv=u+m*.016*(1.-smoothstep(3.,40.,z))*vec2(1.,.55);uv=(uv-.5)*.965+.5;a=texture2D(T,uv);}
 vec2 q=(uv*2.-1.)*vec2(r.x/r.y,1.);if(r.x<r.y)q*=.82;vec3 d=normalize(vec3(q.x,q.y-.13,1.85));
 vec3 S=normalize(s);float cre=exp(-pow((e-.03)*6.,2.)),dia=smoothstep(-.03,.4,e),noche=1.-smoothstep(-.16,.08,e);
 vec3 ci=cielo(d,S,e),c;float z=a.a*96.;
 if(a.a>.99){c=ci;
  // Nubes en dos alturas, iluminadas por el sol
  vec2 w=d.xz/(d.y+.11);float n1=fb(w*vec2(.55,1.05)+vec2(t*.006,0.)),n2=fb(w*vec2(.55,1.05)+vec2(t*.006,0.)+S.xz*vec2(.22,.1)+.05);
  float f=fb(w*1.9+vec2(-t*.004,3.)+n1*1.3),co=smoothstep(.44,.80,n1*.8+f*.28)*smoothstep(.0,.16,d.y),bd=clamp((n1-n2)*3.2+.5,0.,1.);
  float ms=max(dot(d,S),0.);
  vec3 lu=mix(vec3(.92,.86,.98),vec3(1.,.55,.28)*1.25,cre)*(.40+.9*pow(ms,5.))+vec3(1.,.72,.42)*pow(ms,30.)*.7,so=mix(vec3(.23,.19,.38),vec3(.17,.085,.24),cre);
  vec3 nb=mix(so,lu,bd*.85);nb=mix(nb,mix(vec3(.030,.022,.060),vec3(.085,.066,.14),bd),noche);
  float di=smoothstep(.99955,.99982,dot(d,S));c+=vec3(1.,.90,.72)*di*2.6*smoothstep(-.1,.02,e);
  if(noche>0.){vec2 g=d.xy*r.y*.16,id=floor(g),v=fract(g)-.5;float b=h1(id);vec2 j=(vec2(h1(id+2.),h1(id+5.))-.5)*.7;
   c+=noche*step(.965,b)*exp(-dot(v-j,v-j)*70.)*(.35+.65*h1(id+8.))*(.72+.28*sin(t*1.3+b*900.))*vec3(.92,.88,1.)*smoothstep(.02,.3,d.y);
   vec3 lu2=normalize(r.x<r.y?vec3(.24,.60,1.85):vec3(-.36,.46,1.85));float ml=dot(d,lu2);c+=smoothstep(-.12,-.26,e)*(vec3(.95,.92,1.)*smoothstep(.99955,.99972,ml)*(.78+.3*fb(d.xy*46.))+vec3(.30,.25,.48)*pow(max(ml,0.),160.)*.34);}
  c=mix(c,nb,co*.86);
 }else{
  c=a.rgb*a.rgb/.42;
  float tit=.90+.10*sin(t*2.1+h1(floor(uv*r*.35))*40.);c*=mix(1.,tit,noche*smoothstep(.10,.5,c.r));
  vec3 p=vec3(0.,3.15,-3.)+d*z;
  // Aire: lo lejano toma el color del cielo; neblina baja que se mueve
  vec3 hz=cielo(normalize(vec3(d.x,.035,d.z)),S,e);hz=mix(hz,vec3(.045,.032,.09),noche*.5);
  float ai=1.-exp(-pow(z*.021,1.45));c=mix(c,hz*mix(.62,.9,noche),ai*.9);
  float nf=fb(p.xz*.20+vec2(t*.030,t*.008)),nd=fb(p.xz*.52+vec2(-t*.022,p.y*.8));
  float ba=smoothstep(2.5,.05,p.y+nd*1.1-.45)*smoothstep(4.,15.,z)*smoothstep(.30,.68,nf*.65+nd*.42);
  vec3 nc=mix(hz*1.02+vec3(.03,.02,.05),vec3(1.,.62,.36)*.8,cre*pow(max(dot(d,S),0.),4.)*.7);c=mix(c,nc,ba*mix(.62,.40,noche));
 }
 // Rayo suave del sol y revelado de foto
 float br=exp(-length((d.xy/d.z-S.xy/S.z)*vec2(1.,1.25))*2.6);c+=vec3(1.,.56,.26)*br*.17*smoothstep(-.12,.03,e)*(.6+cre);
 c*=mix(1.,.62,smoothstep(.42,.0,u.y));c*=1.-.34*pow(length((u-.5)*vec2(1.05,1.)),2.)*1.6;c*=mix(mix(.60,.52,dia*(1.-cre)),1.15,noche);float lm=dot(c,vec3(.3,.55,.15));c=max(mix(vec3(lm),c,1.22),0.);
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./1.72));
 c+=(h1(gl_FragCoord.xy+fract(t)*61.)-.5)*.016;
 c*=mix(1.,.6,sc);gl_FragColor=vec4(c,1.);}`;
const prog=f=>{const P=gl.createProgram();for(const[t,x]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(t);gl.shaderSource(s,x);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost()){console.warn(gl.getShaderInfoLog(s));return null}gl.attachShader(P,s)}gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);const U={};return{P,u:n=>n in U?U[n]:U[n]=gl.getUniformLocation(P,n)}};
const A=prog(F1),B=prog(F2);if(!A||!B)return;
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tx=gl.createTexture(),fb=gl.createFramebuffer();let cal=1,lentos=0,ant=0,w=0,h=0,sucio=true,ult=-1,raf=0,pt=0,mx=0,my=0,cx=0,cy=0,osc=0;const E=window.Escena;
const solar=()=>{// posición del sol en pantalla (0..1) a dirección; la altura sale de la hora
 const e=Math.sin((E.hora-6)/12*Math.PI)*.62,a=innerWidth/innerHeight,k=a<1?.82:1,x=(E.sol[0]*2-1)*a*k,y=(E.sol[1]*2-1)*k-.13;let v=[x,y,1.85];const n=Math.hypot(...v);v=v.map(q=>q/n);if(e<-.02)v[1]=Math.min(v[1],-.08);return{v,e}};
const talla=()=>{const m=innerWidth<800,k=(m?Math.min(devicePixelRatio||1,1.5):Math.min(1.25,1440/innerWidth))*cal,W=Math.round(innerWidth*k),H=Math.round(lienzo.clientHeight*k);if(W==w&&Math.abs(H-h)<90*k)return;w=lienzo.width=W;h=lienzo.height=H;gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);sucio=true};
const relieve=()=>{const{v,e}=solar();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);gl.useProgram(A.P);gl.uniform2f(A.u('r'),w,h);gl.uniform3f(A.u('s'),...v);gl.uniform1f(A.u('e'),e);gl.uniform1f(A.u('pasos'),innerWidth<800?170:230);gl.drawArrays(gl.TRIANGLES,0,3);sucio=false};
const cuadro=ms=>{if(sucio)relieve();const{v,e}=solar();cx+=(mx-cx)*.045;cy+=(my-cy)*.045;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.useProgram(B.P);gl.uniform2f(B.u('r'),w,h);gl.uniform2f(B.u('m'),cx,cy);gl.uniform3f(B.u('s'),...v);gl.uniform1f(B.u('e'),e);gl.uniform1f(B.u('t'),ms/1000+40);gl.uniform1f(B.u('sc'),osc);gl.drawArrays(gl.TRIANGLES,0,3)};
// Se anima solo mientras la portada está a la vista; más abajo queda quieto y no gasta batería.
const bucle=ms=>{raf=0;const d=Math.min(1,scrollY/(innerHeight*.55)),mueve=!quieta.matches&&!document.hidden&&d<1;if(ms-pt>31||!mueve){if(mueve&&ant&&ms-pt>58&&ms-pt<400){if(++lentos>24&&cal>.5){cal*=.75;lentos=0;w=0;talla()}}else if(lentos)lentos-=.5;ant=mueve;pt=ms;osc=d;cuadro(quieta.matches?0:ms)}if(mueve)raf=requestAnimationFrame(bucle)};
const pide=()=>{if(!raf)raf=requestAnimationFrame(bucle)};
E.pide=(hora,sol)=>{if(hora!=null){if(Math.abs(hora-ult)>.12||Math.abs(sol[0]-E.sol[0])>.02||Math.abs(sol[1]-E.sol[1])>.02)sucio=true;E.hora=hora;E.sol=sol;ult=sucio?hora:ult}pide()};
E.foto=(hora,sol,sg)=>{E.hora=hora;E.sol=sol;sucio=true;osc=0;cx=cy=0;cuadro(sg*1000)};
lienzo.addEventListener('webglcontextlost',e=>{e.preventDefault();document.documentElement.classList.remove('gl')});
addEventListener('scroll',pide,{passive:true});addEventListener('resize',()=>{talla();pide()});document.addEventListener('visibilitychange',pide);
addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2;pide()},{passive:true});
talla();E.ok=true;document.documentElement.classList.add('gl');pide();
})();
