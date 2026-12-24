// The home page: one long flight through 3D sets and real app screens. Scrolling moves the camera.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const $=i=>document.getElementById(i),html=document.documentElement,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},io=k=>k<.5?4*k*k*k:1-(2-2*k)**3/2;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=$('gl');
let gl=null;if(!still)try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){console.warn(e)}
window.journeyOn=!!gl;if(gl){html.classList.remove('no3d');start()}else{html.classList.add('no3d');$('open').hidden=true}

function start(){
  const small=()=>innerWidth<=820,touch=matchMedia('(pointer:coarse)').matches;
  gl.setPixelRatio(Math.min(devicePixelRatio,touch?1.6:2));gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.1;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.04,60),GAP=16,FOG=new T.Color('#2a1270');sc.fog=new T.Fog(FOG,9,19);
  {const st=new T.Scene();st.add(new T.Mesh(new T.SphereGeometry(12,24,12),new T.MeshBasicMaterial({color:'#33206e',side:T.BackSide})));const lamp=(c,k,w,h,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);st.add(o)};lamp('#fff',9,4,3,-3,6,5);lamp('#ff8fc8',5,2,6,6,1,2);lamp('#8fa0ff',5,2,6,-6,1,1);lamp('#fff',3,8,1,0,-5,4);sc.environment=new T.PMREMGenerator(gl).fromScene(st,.02).texture}
  const key=new T.DirectionalLight('#fff1e6',1.6);sc.add(key,key.target,new T.HemisphereLight('#cdbcff','#3a1a6e',.9));

  /* ---------- the sky: slow colours behind everything ---------- */
  const SKY=[['#ff4f9f','#4a22b8'],['#ff8a5c','#5a1f8c'],['#5a6bff','#3a1a8e'],['#ff4f9f','#3b1c9c'],['#8a5bff','#2b1a86'],['#2a2f9e','#170b45'],['#22a7e8','#33208f'],['#ff4fa3','#5a22a8'],['#ff9a5c','#4a1c7c'],['#ff6fb0','#3c1c96'],['#5a7bff','#3a1f9e'],['#ff4f9f','#5a24c0']].map(a=>a.map(c=>new T.Color(c)));
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},t:{value:0},r:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`varying vec2 u;uniform vec3 a,b;uniform float t,r;
float bl(vec2 p,vec2 c,float s){p-=c;p.x*=r;return exp(-dot(p,p)/s);}
float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 d=mix(vec3(.022,.008,.075),b*.55,u.y*.55+.2);d+=a*.5*bl(u,vec2(.72+.1*sin(t*.21),.62+.08*cos(t*.17)),.11);d+=b*.7*bl(u,vec2(.2+.08*cos(t*.13),.3+.1*sin(t*.19)),.16);d+=a*.16*bl(u,vec2(.15,1.05),.2);d*=1.-.35*pow(length(u-.5)*1.3,2.);d+=(n(u*937.)-.5)*.012;gl_FragColor=vec4(d,1.);
#include <colorspace_fragment>
}`}));sky.frustumCulled=false;sky.renderOrder=-9;sc.add(sky);

  /* ---------- things to build with ---------- */
  const pictures=new T.TextureLoader(),screens={},screen=n=>screens[n]??=(t=>{t.generateMipmaps=true;t.anisotropy=8;return t})(pictures.load(`screens/${n}.jpg`));
  const rr=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return s};
  const PW=1.5,PH=3.13,bodyG=new T.ExtrudeGeometry(rr(PW,PH,.22),{depth:.09,bevelSize:.028,bevelThickness:.028,bevelSegments:5,curveSegments:18}),SW=PW-.05,SH=PH-.05,scrG=new T.ShapeGeometry(rr(SW,SH,.2),18),islG=new T.ShapeGeometry(rr(.42,.115,.0575),12);bodyG.translate(0,0,-.118);
  {const p=scrG.attributes.position,u=scrG.attributes.uv,asp=(SH/SW)/(844/390);for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/SW+.5,1-(1-(p.getY(i)/SH+.5))*asp)}
  const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,metalness:0,...o}),glow=(c,k=1.6,o={})=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),toneMapped:false,...o});
  const metal=std('#5b45a8',{metalness:.9,roughness:.26}),black=new T.MeshBasicMaterial({color:'#050210'}),btnG=new T.BoxGeometry(.03,.32,.05);
  const add=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
  function phone(names){const g=new T.Group();add(bodyG,metal,g);add(btnG,metal,g,PW/2+.034,.35,-.07);
    const m=new T.ShaderMaterial({transparent:true,uniforms:{a:{value:screen(names[0])},b:{value:screen(names[0])},k:{value:1},o:{value:1},g:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 u;uniform sampler2D a,b;uniform float k,o,g;void main(){float e=(u.x+u.y)*.5*1.24-.12,w=smoothstep(-.12,.12,k*1.24-.12-e);vec3 c=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,w);c+=vec3(1.,.6,.85)*exp(-pow((k*1.24-.12-e)*14.,2.))*step(.001,k)*step(k,.999)*.7;c+=vec3(1.,.9,1.)*.07*smoothstep(.02,0.,abs(u.x-u.y*.5-g));gl_FragColor=vec4(c,o);}'});
    add(scrG,m,g,0,0,.002);add(islG,black,g,0,PH/2-.155,.006);g.userData={m,names,now:0,k:1};return g}
  const show=(g,i,dt)=>{const d=g.userData,u=d.m.uniforms;if(i!==d.now&&d.k>=1){u.a.value=screen(d.names[d.now]);u.b.value=screen(d.names[i]);d.now=i;d.k=0}d.k=Math.min(1,d.k+dt*2.1);u.k.value=d.k};
  const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const FL=-1.62; // where the floor is
  const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=24)=>new T.CylinderGeometry(a,b,h,n);
  const soft=(w,h,d,r)=>{const g=new T.ExtrudeGeometry(rr(w-r,h-r,Math.min(w,h)*.28),{depth:d-r,bevelSize:r/2,bevelThickness:r/2,bevelSegments:4,curveSegments:8});g.translate(0,0,-(d-r)/2);return g};
  // A wall with an open door in the middle; the camera leaves through it.
  function room(wall,floorA,floorB,frame){const g=new T.Group(),s=rr(13,6.4,.1),d=new T.Path(),x=.98,y0=FL-1.6+.02,y1=1.2;d.moveTo(-x,y0+1.6);d.lineTo(-x,y1-.98);d.absarc(0,y1-.98,.98,Math.PI,0,true);d.lineTo(x,y0+1.6);d.closePath();s.holes.push(d);
    const w=add(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:24}),std(wall,{roughness:.85}),g,0,1.6+0,-.2);w.position.y=0;
    const pl=paint(1024,1024,c=>{c.fillStyle=floorA;c.fillRect(0,0,1024,1024);for(let i=0;i<16;i++)for(let j=0;j<4;j++){c.fillStyle=(i*7+j*5)%3?floorA:floorB;c.fillRect(i*64,((j*256+(i%2)*128)%1024),64,256);c.fillStyle='#00000030';c.fillRect(i*64,0,2,1024);c.fillRect(i*64,((j*256+(i%2)*128)%1024),64,2)}});pl.wrapS=pl.wrapT=T.RepeatWrapping;pl.repeat.set(2,1.2);
    const f=add(new T.PlaneGeometry(13,8.4),new T.MeshStandardMaterial({map:pl,roughness:.32,metalness:.05}),g,0,FL,4);f.rotation.x=-Math.PI/2;
    const pts=[new T.Vector3(-1.02,FL,.02)];for(let i=0;i<=24;i++){const a=Math.PI-i/24*Math.PI;pts.push(new T.Vector3(Math.cos(a)*1.02,y1-.98+Math.sin(a)*1.02,.02))}pts.push(new T.Vector3(1.02,FL,.02));const cu=new T.CurvePath();for(let i=1;i<pts.length;i++)cu.add(new T.LineCurve3(pts[i-1],pts[i]));add(new T.TubeGeometry(cu,120,.035,8),glow(frame,1.8),g);return g}
  function clock(p,x,y){const t=paint(256,256,c=>{c.fillStyle='#fff';c.beginPath();c.arc(128,128,126,0,7);c.fill();c.strokeStyle='#1b1740';c.lineCap='round';for(let i=0;i<12;i++){c.lineWidth=i%3?5:10;const a=i*Math.PI/6;c.beginPath();c.moveTo(128+Math.sin(a)*104,128-Math.cos(a)*104);c.lineTo(128+Math.sin(a)*114,128-Math.cos(a)*114);c.stroke()}const h=(a,l,w,k)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(128,128);c.lineTo(128+Math.sin(a)*l,128-Math.cos(a)*l);c.stroke()};h(8.92*Math.PI/6,58,13,'#1b1740');h(55*Math.PI/30,88,9,'#e02a7f')});add(new T.CircleGeometry(.36,40),new T.MeshBasicMaterial({map:t,toneMapped:false}),p,x,y,.06);const r=add(new T.TorusGeometry(.37,.035,12,48),std('#ec3a8b'),p,x,y,.06);return r}
  function mirrors(p){for(const s of[-1,1]){add(box(2.5,2.3,.05),std('#c9c0ff',{metalness:1,roughness:.12,envMapIntensity:1.1}),p,s*2.65,.05,.03);add(new T.TorusGeometry(1,.001,3,4),black,p,s*2.65,-9,0);for(const x of[-1.25,1.25])add(box(.05,2.36,.09),std('#fff'),p,s*2.65+x,.05,.04);const b=add(cyl(.035,.035,2.7),std('#e8b98a',{roughness:.4}),p,s*2.65,-.62,.36);b.rotation.z=Math.PI/2;for(const x of[-1,1]){const h=add(cyl(.022,.022,.34),metal,p,s*2.65+x,-.62,.19);h.rotation.x=Math.PI/2}}}
  const beamG=new T.ConeGeometry(1.15,5.4,40,1,true);beamG.translate(0,-2.7,0);
  const beam=(p,x,z,c,rz)=>{const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(c)},o:{value:1}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform vec3 c;uniform float o;void main(){float a=pow(abs(dot(n,v)),1.6)*pow(u.y,1.5)*.42*o;gl_FragColor=vec4(c,a);}'}),o=add(beamG,m,p,x,3.6,z);o.rotation.z=rz;o.userData.beam=rz;return o};
  const tripod=p=>{const g=new T.Group();for(let i=0;i<3;i++){const l=add(cyl(.018,.018,1.35),std('#1b1740',{metalness:.6,roughness:.3}),g,Math.sin(i*2.094)*.22,-.62,Math.cos(i*2.094)*.22);l.rotation.set(-Math.cos(i*2.094)*.33,0,Math.sin(i*2.094)*.33)}const f=phone(['watch']);f.scale.setScalar(.4);f.position.y=.62;g.add(f);p.add(g);return g};
  const outG=(()=>{const s=rr(2.5,4.7,.5),pts=s.getPoints(16).map(p=>new T.Vector3(p.x,p.y,0)),c=new T.CatmullRomCurve3(pts,true,'catmullrom',.1);return new T.TubeGeometry(c,150,.022,6,true)})();

  /* ---------- the stops ---------- */
  const stops=[...document.querySelectorAll('.stop')].map((el,i)=>{const d=el.dataset,g=new T.Group(),o={el,i,g,z:-i*GAP,side:d.side==='r'?1:d.side==='l'?-1:0,kind:d.kind,txt:el.querySelector('.txt'),steps:[...el.querySelectorAll('.steps li')],beams:[],float:[],phones:[]};g.position.z=o.z;sc.add(g);
    o.crew=d.crew?d.crew.split('|').map(c=>{const[w,x,z,s,m]=c.split(',');return{w,x:+x,z:+z,s:+s,m}}):[];
    if(d.kind==='phone'||d.kind==='fan'){o.main=phone(d.shots.split(','));o.main.position.y=.08;g.add(o.main);o.phones.push(o.main)}
    if(d.kind==='fan')['home','watch','mind','compare','how','warm'].forEach((n,k)=>{const f=phone([n]),s=k%2?1:-1,q=(k>>1)+1;f.scale.setScalar(1-.13*q);f.position.set(s>0?.5+q*.62:-.3-q*1.05,-.02-q*.1,-q*(s>0?1.0:.75));f.rotation.y=-s*(.2+q*.13);f.userData.home=f.position.clone();g.add(f);o.phones.push(f)});
    if(d.kind==='studio'){const r=room('#6a45c4','#c98a5a','#b87a4c','#ff7dbd');g.add(r);mirrors(r);clock(r,0,1.62);const sp=add(soft(.5,.95,.42,.06),std('#1b1740'),r,3.5,FL+.48,1.1);sp.rotation.y=-.4;for(const y of[-.2,.2]){const c=add(new T.CircleGeometry(.15,32),std('#ec3a8b'),sp,0,y,.24);c.renderOrder=1}add(soft(.8,.42,.42,.16),std('#ec3a8b'),r,-3.3,FL+.22,1.5).rotation.y=.5}
    if(d.kind==='film'){const r=room('#8a3f9e','#a9714f','#996443','#8fa0ff');g.add(r);mirrors(r);const t=tripod(r);t.position.set(.05,FL+1.28,2.6);t.rotation.y=.12;o.tri=t}
    if(d.kind==='room'){const r=room('#e07a5f','#8a5a3c','#7c4f34','#ffd98a');g.add(r);const so=new T.Group(),k=std('#5b3fc0',{roughness:.9});add(soft(2.3,.5,.95,.18),k,so,0,.3,0);add(soft(2.3,.8,.3,.18),k,so,0,.72,-.4);for(const s of[-1,1])add(soft(.34,.72,.98,.16),k,so,s*1.16,.4,0);for(const s of[-1,1])add(soft(.6,.5,.2,.16),std(s>0?'#ec3a8b':'#ffd23f',{roughness:.9}),so,s*.72,.72,-.12).rotation.set(-.2,0,s*.12);so.position.set(-2.15,FL,.8);so.rotation.y=.28;r.add(so);
      const rug=add(new T.CircleGeometry(1.7,56),std('#f3b4d2',{roughness:1}),r,.55,FL+.012,1.4);rug.rotation.x=-Math.PI/2;const r2=add(new T.RingGeometry(1.36,1.46,56),std('#ec3a8b',{roughness:1}),r,.55,FL+.018,1.4);r2.rotation.x=-Math.PI/2;
      const la=new T.Group();add(cyl(.2,.22,.05),metal,la,0,.03,0);add(cyl(.02,.02,2),metal,la,0,1,0);add(cyl(.2,.33,.42,32),glow('#ffe0a0',1.15),la,0,2.1,0);la.position.set(2.75,FL,.7);r.add(la);const pt=new T.PointLight('#ffcf8a',7,6);pt.position.set(2.75,.5,1.2);r.add(pt);
      const po=new T.Group();add(cyl(.24,.18,.42),std('#fff'),po,0,.21,0);for(let i=0;i<9;i++){const l=add(new T.SphereGeometry(.2,14,10),std('#3fae7c',{roughness:.7}),po,Math.sin(i*2.4)*.24,.62+i*.085,Math.cos(i*2.4)*.2);l.scale.set(.55,1.5,.22);l.rotation.set(Math.cos(i*2.4)*.7,i*2.4,Math.sin(i*2.4)*-.7)}po.position.set(3.7,FL,1.1);r.add(po);
      const f=paint(256,320,c=>{const q=c.createLinearGradient(0,0,256,320);q.addColorStop(0,'#3a33a8');q.addColorStop(1,'#f23a92');c.fillStyle=q;c.fillRect(0,0,256,320);c.fillStyle='#fff';c.font='800 74px Poppins,Arial';c.textAlign='center';c.fillText('5 6',128,150);c.fillText('7 8',128,230)});add(box(.92,1.14,.06),std('#fff'),r,-2.1,.95,.04);add(new T.PlaneGeometry(.8,1.02),new T.MeshBasicMaterial({map:f,toneMapped:false}),r,-2.1,.95,.08)}
    if(d.kind==='stage'){const s=new T.Group();add(cyl(3.1,3.25,.16,72),std('#5a34c0',{metalness:.5,roughness:.25}),s,0,FL-.09,.7);const n=add(new T.TorusGeometry(3.12,.03,10,120),glow('#ff5fae',1.8),s,0,FL-.02,.7);n.rotation.x=Math.PI/2;const n2=add(new T.TorusGeometry(2.2,.014,8,120),glow('#8fa0ff',1.6),s,0,FL+.005,.7);n2.rotation.x=Math.PI/2;const l=paint(1024,1024,c=>{});g.add(s);l.dispose()}
    if(d.kind!=='room')for(const[x,c,r]of[[-2.6,'#ff6fb8',.32],[2.6,'#8f8bff',-.32],...(d.kind==='stage'?[[-1,'#ffd0f0',.12],[1,'#b5c0ff',-.12]]:[])])o.beams.push(beam(g,x,-.4,c,r));
    (d.icons?d.icons.split(','):[]).forEach((n,k)=>{const t=pictures.load(`i3-${n}.png`);t.colorSpace=T.SRGBColorSpace;const p=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,toneMapped:false}));p.scale.setScalar(.62);p.userData.h=[-o.side*(k?1.2:1.12),k?-.95:1.15,k?.5:.25];g.add(p);o.float.push(p)});
    return o});
  const N=stops.length;
  // Photos hang along the way in glowing frames; the camera flies past them
  const photos=[];stops.forEach(o=>o.el.dataset.photos&&o.el.dataset.photos.split('|').forEach(d=>{const[n,x,y,z,w,r]=d.split(','),W=+w,Hh=W*r,big=W>8,g=rr(W,Hh,big?.5:.16),geo=new T.ShapeGeometry(g,12),p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/W+.5,p.getY(i)/Hh+.5);const t=pictures.load(`photo-${n}.jpg`);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,fog:false})),q=new T.Group();q.add(m);if(!big){const c=new T.CatmullRomCurve3(g.getPoints(12).map(v=>new T.Vector3(v.x,v.y,0)),true,'catmullrom',.1);q.add(new T.Mesh(new T.TubeGeometry(c,140,.02,6,true),new T.MeshBasicMaterial({color:new T.Color('#ff7dbd').multiplyScalar(1.6),transparent:true,toneMapped:false,fog:false})))}q.position.set(+x,+y,o.z+ +z);q.rotation.y=big?0:-Math.sign(+x)*.5;q.userData={big,x:+x,y:+y,i:o.i};sc.add(q);photos.push(q)}));
  // Between two stops: glowing frames in the shape of a phone, and dust
  const rings=[];for(let i=0;i<N-1;i++)for(let k=0;k<4;k++){const m=new T.MeshBasicMaterial({color:new T.Color(['#ff5fae','#a98bff','#7fb0ff'][(i+k)%3]).multiplyScalar(1.5),transparent:true,toneMapped:false,fog:false}),o=new T.Mesh(outG,m);o.position.z=-i*GAP-2.1-k*2.15;o.userData={k,i};sc.add(o);rings.push(o)}
  {const n=touch?700:1500,p=new Float32Array(n*3),c=new Float32Array(n*3),q=new T.Color;let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const a=rnd()*6.283,r=1.7+rnd()*5;p.set([Math.cos(a)*r,Math.sin(a)*r*.8,8-rnd()*(N*GAP+6)],i*3);q.set(['#ff9ad0','#c5b3ff','#ffffff','#9ac0ff'][i%4]);c.set([q.r,q.g,q.b],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));
    const t=paint(64,64,x=>{const y=x.createRadialGradient(32,32,0,32,32,32);y.addColorStop(0,'#fff');y.addColorStop(.35,'#ffffffaa');y.addColorStop(1,'#fff0');x.fillStyle=y;x.fillRect(0,0,64,64)});sc.add(new T.Points(g,new T.PointsMaterial({size:.055,map:t,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})))}

  /* ---------- the two coaches: they live in their own pictures and are placed into the 3D world ---------- */
  const CW=440,CH=580,FR=6.2,VH=2*FR*Math.tan(14*Math.PI/180),crew={};
  import('./coach.js').then(({createCoach})=>{for(const w of['neo','mia']){const c=createCoach($(w).firstElementChild,{});c.girl(w==='mia');c.name(w==='mia'?'MIA':'NEO');c.stage(false);c.frame(FR,.9);c.play(false);crew[w]={c,el:$(w),on:false,at:-1}}}).catch(e=>console.warn('coach',e));
  const v3=new T.Vector3;
  function placeCrew(cz){for(const w in crew){const k=crew[w];let st=null,a=null;for(const o of stops){const q=o.crew.find(x=>x.w===w);if(q&&cz-(o.z+q.z)>.5){st=o;a=q;break}}
      const d=a?cz-(st.z+a.z):99,op=a?ss(13.5,10.5,d)*ss(.7,1.9,d):0,on=op>.01;if(on!==k.on){k.on=on;k.c.play(on);k.el.style.visibility=on?'visible':'hidden'}if(!on)continue;
      if(k.at!==st.i){k.at=st.i;if(a.m==='mix')k.c.mix(w==='neo'?['hiphop','robot','clap','slide','groove']:['salsa','show','roll','clap','ballet']);else k.c.dance(a.m)}
      const sm=small(),x=a.x*(sm?st.kind==='phone'?.74:.8:1),s=a.s*(sm?st.kind==='phone'?.8:.88:1);v3.set(x,FL+.9*s,st.z+a.z).project(cam);const h=VH*s*cam.projectionMatrix.elements[5]/d*innerHeight*.5,z=h/CH,H=cv.clientHeight;
      k.el.style.transform=`translate3d(${((v3.x*.5+.5)*innerWidth-CW*z/2).toFixed(1)}px,${((.5-v3.y*.5)*H-CH*z/2).toFixed(1)}px,0) scale(${z.toFixed(4)})`;k.el.style.opacity=op.toFixed(3)}}

  /* ---------- scrolling ---------- */
  let tops=[],W=0,H=0,s=null,mx=0,my=0,px=0,py=0;const rail=[...document.querySelectorAll('#rail a')];let railAt=-1;
  const size=()=>{W=innerWidth;H=cv.clientHeight;gl.setSize(W,H,false);cam.aspect=W/H;tops=stops.map(o=>[o.el.offsetTop,o.el.offsetHeight])};addEventListener('resize',size);size();document.fonts?.ready.then(size);
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/W-.5;my=e.clientY/H-.5},{passive:true});
  const want=()=>{const y=scrollY;let i=N-1;while(i>0&&tops[i][0]>y)i--;return i+cl((y-tops[i][0])/tops[i][1],0,i===N-1?.5:1)};
  let last=performance.now(),seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(!seen)for(const w in crew){crew[w].c.play(false);crew[w].on=false;crew[w].el.style.visibility='hidden'}}).observe(stops[0].el.parentElement);
  function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;const end=document.querySelector('.after').getBoundingClientRect().top<=0;if(end&&s!==null){for(const w in crew)if(crew[w].on){crew[w].on=false;crew[w].c.play(false);crew[w].el.style.visibility='hidden'}return}
    const t=now/1000,go=want();s=s===null?go:Math.abs(go-s)>2.5?go+(s<go?-1:1)*.6:s+(go-s)*(1-Math.exp(-dt*8));px+=(mx-px)*(1-Math.exp(-dt*4));py+=(my-py)*(1-Math.exp(-dt*4));
    const i=Math.min(N-1,Math.floor(s)),u=s-i,A=stops[i],B=stops[Math.min(N-1,i+1)],k=ss(.5,.97,u),dive=mix(k,io(cl((u-.5)/.47)),.5),sm=small(),far=o=>(sm?(o.kind==='phone'?8.2:9.4):(o.kind==='phone'?6.1:o.kind==='fan'?7:o.kind==='room'?8:7.7))*(sm?1:Math.max(1,1.45/cam.aspect));
    const cz=mix(A.z+far(A)-cl(u/.5)*.5,B.z+far(B),B===A?0:dive),near=Math.min(...stops.map(o=>Math.abs(cz-o.z)));
    // The picture moves aside for the text while standing still, and to the middle while flying through
    const aside=1-ss(.02,.38,dive)+ss(.72,1,dive),who=dive>.5?B:A,wide=who.kind==='phone'?.225:.19;const hx=sm?0:who.side*wide*aside,hy=sm?(who.kind==='phone'||who.kind==='fan'?.2:.13)*aside:0;
    const tw=Math.sin(Math.PI*dive);cam.position.set(px*.5+Math.sin(cz*.32)*.0,-py*.3+(sm?0:.02),cz);cam.rotation.set(-py*.035,-px*.05,Math.sin(Math.PI*2*dive)*.07*(i%2?1:-1)*(tw>0?1:0));
    cam.setViewOffset(W,H,-hx*W,hy*H,W,H);cam.updateMatrixWorld();key.position.set(-3,4,cz+3);key.target.position.set(0,0,cz-7);
    const c0=SKY[i%SKY.length],c1=SKY[(i+1)%SKY.length],su=sky.material.uniforms;su.a.value.lerpColors(c0[0],c1[0],dive);su.b.value.lerpColors(c0[1],c1[1],dive);su.t.value=t;su.r.value=cam.aspect;
    for(const o of stops){const d=cz-o.z;o.g.visible=d<19&&d>-1.4;if(!o.g.visible)continue;const fade=ss(18,11,d),stand=ss(3.4,5.6,d);
      if(o.main){const m=o.main,ph=t*.7+o.i,low=o.i?.08:.62;m.rotation.y=(-o.side*(sm?.2:.34)+Math.sin(ph)*.07+px*.35)*stand;m.rotation.x=(Math.sin(ph*.8)*.03+py*.2)*stand;m.position.y=.08+Math.sin(ph)*.035*stand-low*(1-stand);const n=m.userData.names.length;if(o===A||o===B){const q=o===A?u:0,x=Math.min(n-1,Math.floor(cl(q/.56,0,.999)*n));show(m,x,dt);if(o.steps.length&&o.stepAt!==x){o.stepAt=x;o.steps.forEach((l,j)=>l.classList.toggle('on',j===x))}}}
      o.phones.forEach((f,j)=>{f.userData.m.uniforms.o.value=fade;f.userData.m.uniforms.g.value=((t*.16+j*.3)%2.4)-.9;if(j&&f.userData.home){const h=f.userData.home,op=ss(17,8,d);f.position.set(h.x*op,h.y+Math.sin(t+j)*.03,h.z)}});
      o.float.forEach((p,j)=>{const h=p.userData.h;p.position.set(h[0]*(sm?.8:1),h[1]+Math.sin(t*1.1+j*2)*.08,h[2]);p.material.opacity=fade*stand;p.material.rotation=Math.sin(t*.8+j)*.12});
      o.beams.forEach((b,j)=>{b.rotation.z=b.userData.beam+Math.sin(t*.5+j*1.9)*.16;b.material.uniforms.o.value=fade*ss(.5,3,d)})}
    for(const r of rings){const d=cz-r.position.z,q=r.userData;r.visible=d>-.1&&d<13&&(q.i===i?dive>.02:false);if(r.visible){r.material.opacity=ss(13,8,d)*ss(0,.9,d)*ss(.02,.2,dive)*.9;const g=(sm?.86:1.25)+q.k*.05;r.scale.set(g,g,1);r.rotation.z=(q.k-1.5)*.07+(1-dive)*.22}}
    photos.forEach((q,j)=>{const d=cz-q.position.z,o=q.userData;q.visible=d>-.5&&d<(o.big?20:13)&&(o.big||(i===o.i&&dive>.02));if(!q.visible)return;const a=o.big?ss(17,12,d)*.55:ss(12,8.5,d)*ss(0,.7,d)*ss(.02,.15,dive);q.children.forEach(c=>c.material.opacity=a);if(!o.big){q.position.x=o.x*(sm?.52:1);q.scale.setScalar(sm?.55:1);q.position.y=o.y+Math.sin(t*.8+j)*.05}});
    $('flash').style.opacity=(Math.exp(-((near*1.5)**2))*.5).toFixed(3);
    for(const o of stops){const r=o.el.firstElementChild.getBoundingClientRect(),q=Math.abs(r.top)/H;if(q>1.2){if(o.op!==0){o.op=0;o.txt.style.opacity=0;o.txt.style.visibility='hidden'}continue}const x=o.i===N-1&&r.top<0?1:1-ss(.05,.32,q);o.op=x;o.txt.style.opacity=x.toFixed(3);o.txt.style.visibility=x<.02?'hidden':''}
    const ra=dive>.5?B.i:i;if(ra!==railAt){railAt=ra;rail.forEach((a,j)=>j===ra?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
    gl.render(sc,cam);placeCrew(cz);html.dataset.s=s.toFixed(2)}
  // Prepare the pictures early, so nothing jumps while scrolling
  stops.forEach(o=>o.phones.forEach(f=>f.userData.names.forEach(screen)));requestAnimationFrame(frame);
  intro()}

/* ---------- the logo animation from the app opens the website, once per visit ---------- */
async function intro(){const o=$('open');let told;try{told=sessionStorage.dcOpen}catch{}if(told||scrollY>40||location.hash){o.hidden=true;return}o.hidden=false;let op=null,done=false;const bye=()=>{if(done)return;done=true;try{sessionStorage.dcOpen=1}catch{}o.classList.add('bye');removeEventListener('wheel',bye);removeEventListener('touchmove',bye);removeEventListener('keydown',bye);setTimeout(()=>{op?.stop();o.hidden=true},650)};o.onclick=bye;for(const e of['wheel','touchmove','keydown'])addEventListener(e,bye,{passive:true});
  const late=setTimeout(bye,6000);try{const m=await import('./opening.js');if(done)return;op=await m.createOpening(o);if(done)return op.stop();clearTimeout(late);op.play();setTimeout(bye,3500)}catch(e){console.warn(e);bye()}}
