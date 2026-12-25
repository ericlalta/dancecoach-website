// Ocho, the FAME DanceCoach mascot. A small 3D character with hand-set dance poses, blended on the beat.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// The sculpted body comes from sculpt.js; phones get a lighter one.
const LITE=matchMedia('(pointer:coarse)').matches;
const BODY=await(async()=>{const r=await fetch(new URL('coach-body-lite.bin',import.meta.url));if(!r.ok)throw new Error('body '+r.status);const data=await r.arrayBuffer(),n=new DataView(data).getUint32(0,true);return{data,at:4+n,head:JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n)))}})();
const R=Math.PI/180, C=T.MathUtils.clamp;
// Arms: [out, forward, elbow bend, elbow up]. Legs: [forward, out, knee, turn-out, pointed foot]. Left first, then right.
const D={sw:0,ry:0,lean:0,pit:0,tw:0,ht:0,hy:0,hn:0,hop:0,al:[14,8,18,0],ar:[14,8,18,0],ll:[4,5,8,12,0],lr:[4,5,8,12,0]};
const p=o=>({...D,...o});
const MOVES={
 // Filming the teacher: turned to the front of the class, phone up in both hands
 filmL:{bpm:44,sharp:1,f:'happy',k:[p({ry:128,sw:.02,ht:5,hn:2,al:[18,80,34,-26],ar:[18,80,34,-26],ll:[6,8,12,14,0],lr:[6,8,12,14,0]}),p({ry:132,sw:-.02,ht:-4,hn:2,al:[18,84,32,-26],ar:[18,84,32,-26],ll:[9,8,18,14,0],lr:[9,8,18,14,0]})]},
 filmR:{bpm:48,sharp:1,f:'happy',k:[p({ry:-132,sw:-.02,ht:-5,hn:2,al:[18,82,34,-26],ar:[18,82,34,-26],ll:[6,8,12,14,0],lr:[6,8,12,14,0]}),p({ry:-128,sw:.02,ht:4,hn:2,al:[18,85,32,-26],ar:[18,85,32,-26],ll:[9,8,18,14,0],lr:[9,8,18,14,0]})]},
 idle:{bpm:56,sharp:1,f:'happy',k:[p({sw:.02,ht:4,al:[16,8,24,0],ar:[16,8,24,0]}),p({sw:-.02,ht:-4,al:[20,4,18,0],ar:[20,4,18,0],ll:[8,5,16,12,0],lr:[8,5,16,12,0]})]},
 wave:{bpm:150,sharp:.9,f:'happy',k:[p({ht:8,ar:[150,0,0,-25]}),p({ht:12,ar:[150,0,0,35]}),p({ht:8,ar:[150,0,0,-25]}),p({ht:12,ar:[150,0,0,35]})]},
 laugh:{bpm:190,sharp:.8,f:'laugh',k:[p({pit:18,al:[8,48,95,0],ar:[8,48,95,0],ll:[22,6,44,12,0],lr:[22,6,44,12,0]}),p({pit:-6,hop:.1,al:[10,44,90,0],ar:[10,44,90,0]})]},
 cheer:{bpm:140,sharp:.6,f:'happy',k:[p({al:[30,10,70,0],ar:[30,10,70,0],ll:[34,10,66,20,0],lr:[34,10,66,20,0]}),p({hop:.28,al:[155,0,0,12],ar:[155,0,0,12],ll:[0,16,10,20,40],lr:[0,16,10,20,40]})]},
 // Cheers and short dances that take turns while the dancer practises
 clap:{bpm:210,sharp:.6,f:'laugh',k:[p({sw:.03,al:[-4,62,62,-34],ar:[-4,62,62,-34],ll:[12,8,24,14,0],lr:[12,8,24,14,0]}),p({sw:.03,pit:4,al:[34,62,62,0],ar:[34,62,62,0]}),p({sw:-.03,al:[-4,62,62,-34],ar:[-4,62,62,-34],ll:[12,8,24,14,0],lr:[12,8,24,14,0]}),p({sw:-.03,pit:4,al:[34,62,62,0],ar:[34,62,62,0]})]},
 pump:{bpm:150,sharp:.5,f:'laugh',k:[p({lean:-5,ar:[150,10,96,0],al:[40,-10,84,0],ll:[26,14,50,20,0],lr:[26,14,50,20,0]}),p({lean:4,hop:.06,ar:[166,0,4,0],al:[40,-10,84,0],lr:[4,12,8,20,20]}),p({lean:5,al:[150,10,96,0],ar:[40,-10,84,0],ll:[26,14,50,20,0],lr:[26,14,50,20,0]}),p({lean:-4,hop:.06,al:[166,0,4,0],ar:[40,-10,84,0],ll:[4,12,8,20,20]})]},
 point:{bpm:120,sharp:.45,f:'happy',k:[p({tw:-10,ar:[6,84,4,0],al:[44,-20,96,0],ll:[20,12,38,20,0],lr:[20,12,38,20,0]}),p({tw:-14,pit:6,hn:6,ar:[2,92,0,0],al:[44,-20,96,0]}),p({tw:10,al:[6,84,4,0],ar:[44,-20,96,0],ll:[20,12,38,20,0],lr:[20,12,38,20,0]}),p({tw:14,pit:6,hn:6,al:[2,92,0,0],ar:[44,-20,96,0]})]},
 groove:{bpm:112,sharp:.7,f:'cool',k:[p({sw:-.09,lean:-6,ht:-8,al:[24,40,84,0],ar:[30,-14,60,0],ll:[24,10,46,18,0],lr:[8,18,12,18,20]}),p({sw:-.03,pit:8,al:[26,14,84,0],ar:[26,14,84,0],ll:[34,12,64,18,0],lr:[34,12,64,18,0]}),p({sw:.09,lean:6,ht:8,ar:[24,40,84,0],al:[30,-14,60,0],lr:[24,10,46,18,0],ll:[8,18,12,18,20]}),p({sw:.03,pit:8,al:[26,14,84,0],ar:[26,14,84,0],ll:[34,12,64,18,0],lr:[34,12,64,18,0]})]},
 robot:{bpm:108,sharp:.22,f:'cool',k:[p({al:[86,0,0,-88],ar:[86,0,0,88],hy:-30}),p({al:[86,0,0,88],ar:[86,0,0,-88],hy:30}),p({ry:-24,al:[10,2,90,0],ar:[10,80,10,0],hy:-10,ll:[20,8,38,14,0],lr:[20,8,38,14,0]}),p({ry:-24,ar:[10,2,90,0],al:[10,80,10,0],hy:10}),p({ry:24,pit:24,hn:10,al:[14,20,4,0],ar:[14,20,4,0]}),p({ry:24,al:[86,0,0,88],ar:[86,0,0,88],hy:20,ll:[20,8,38,14,0],lr:[20,8,38,14,0]}),p({ry:0,al:[86,0,0,-88],ar:[86,0,0,-88],ht:14}),p({al:[86,0,0,0],ar:[86,0,0,0],ht:-14,ll:[20,8,38,14,0],lr:[20,8,38,14,0]})]},
 roll:{bpm:190,sharp:1,f:'laugh',k:[p({sw:-.05,al:[4,66,60,-28],ar:[4,30,84,-28],ll:[26,12,50,18,0],lr:[26,12,50,18,0]}),p({sw:-.02,al:[4,48,96,-28],ar:[4,48,44,-28]}),p({sw:.05,al:[4,30,84,-28],ar:[4,66,60,-28],ll:[26,12,50,18,0],lr:[26,12,50,18,0]}),p({sw:.02,al:[4,48,44,-28],ar:[4,48,96,-28]})]},
 slide:{bpm:104,sharp:.6,f:'cool',k:[p({sw:-.12,lean:-10,ht:8,al:[96,0,0,0],ar:[40,40,96,0],ll:[34,10,64,20,0],lr:[2,36,4,24,0]}),p({sw:0,al:[30,10,60,0],ar:[30,10,60,0],ll:[4,2,8,14,30],lr:[4,2,8,14,30]}),p({sw:.12,lean:10,ht:-8,ar:[96,0,0,0],al:[40,40,96,0],lr:[34,10,64,20,0],ll:[2,36,4,24,0]}),p({ry:360,hop:.05,al:[34,60,60,0],ar:[34,60,60,0],ll:[4,2,8,20,50],lr:[20,2,44,20,50]})]},
 hiphop:{bpm:98,sharp:.45,f:'happy',k:[
  p({sw:-.1,lean:-8,tw:18,ht:-10,al:[70,20,20,80],ar:[30,30,70,0],ll:[42,22,78,24,0],lr:[26,24,48,24,0]}),
  p({sw:.1,lean:8,tw:-18,ht:10,al:[30,30,70,0],ar:[70,20,20,80],ll:[26,24,48,24,0],lr:[42,22,78,24,0]}),
  p({pit:16,al:[-18,72,40,0],ar:[-18,72,40,0],ll:[50,24,92,26,0],lr:[50,24,92,26,0]}),
  p({pit:-8,hn:-8,al:[92,0,0,-10],ar:[92,0,0,-10],ll:[10,20,16,24,0],lr:[10,20,16,24,0]}),
  p({sw:.08,ry:-28,tw:-20,al:[20,80,10,0],ar:[60,-30,40,0],ll:[66,4,80,10,0],lr:[14,10,28,16,0]}),
  p({ry:0,al:[84,0,0,88],ar:[84,0,0,-88],ll:[34,24,62,26,0],lr:[34,24,62,26,0]}),
  p({sw:-.08,ry:28,tw:20,ar:[20,80,10,0],al:[60,-30,40,0],lr:[66,4,80,10,0],ll:[14,10,28,16,0]}),
  p({ry:0,al:[84,0,0,-88],ar:[84,0,0,88],ll:[34,24,62,26,0],lr:[34,24,62,26,0]})]},
 ballet:{bpm:72,sharp:1,f:'calm',k:[
  p({al:[22,34,20,-14],ar:[22,34,20,-14],ll:[30,16,60,70,0],lr:[30,16,60,70,0]}),
  p({hn:-10,al:[148,10,0,42],ar:[148,10,0,42],ll:[0,5,0,60,58],lr:[0,5,0,60,58]}),
  p({al:[84,14,10,8],ar:[84,14,10,8],ll:[0,2,0,50,55],lr:[78,10,122,78,50]}),
  p({ry:360,al:[36,64,34,-24],ar:[36,64,34,-24],ll:[0,2,0,50,58],lr:[78,10,122,78,50]}),
  p({pit:26,hn:-24,ry:-52,al:[118,46,0,6],ar:[84,-14,0,0],ll:[26,0,4,20,0],lr:[-74,4,4,30,50]}),
  p({ry:-52,pit:20,hn:-20,al:[126,40,0,6],ar:[90,-10,0,0],ll:[22,0,10,20,0],lr:[-80,4,2,30,50]}),
  p({ry:0,al:[90,10,8,6],ar:[90,10,8,6],ll:[30,14,58,70,0],lr:[4,40,2,60,45]}),
  p({al:[148,10,0,42],ar:[84,14,8,6],ll:[0,5,0,60,58],lr:[0,8,0,60,58],ht:10})]},
 salsa:{bpm:176,sharp:.7,f:'happy',k:[
  p({sw:-.1,lean:7,tw:12,al:[30,30,84,0],ar:[36,14,92,0],ll:[30,3,24,14,0],lr:[4,4,6,14,0]}),
  p({sw:.1,lean:-7,tw:-10,al:[36,20,92,0],ar:[30,30,84,0],ll:[8,3,22,14,0],lr:[6,4,4,14,0]}),
  p({sw:0,al:[34,22,90,0],ar:[34,22,90,0],ll:[8,4,14,14,0],lr:[8,4,14,14,0]}),
  p({sw:.05,al:[34,22,90,0],ar:[34,22,90,0]}),
  p({sw:.1,lean:-7,tw:-12,al:[36,14,92,0],ar:[30,30,84,0],ll:[4,4,6,14,0],lr:[-26,3,22,14,0]}),
  p({sw:-.1,lean:7,tw:10,al:[140,10,20,30],ar:[36,20,92,0],ll:[4,4,4,14,0],lr:[8,3,22,14,0]}),
  p({ry:360,al:[150,6,10,24],ar:[40,30,80,0],ll:[4,3,10,14,30],lr:[18,3,34,14,30]}),
  p({sw:0,al:[92,0,0,8],ar:[36,20,90,0]})]},
 show:{bpm:124,sharp:.5,f:'happy',k:[
  p({al:[132,0,0,8],ar:[132,0,0,8],ll:[0,20,4,20,0],lr:[0,20,4,20,0]}),
  p({pit:-6,al:[92,0,0,0],ar:[92,0,0,0],ll:[4,4,6,20,0],lr:[104,4,4,10,50]}),
  p({pit:10,al:[26,10,100,0],ar:[26,10,100,0],ll:[40,14,78,20,0],lr:[40,14,78,20,0]}),
  p({pit:-6,al:[92,0,0,0],ar:[92,0,0,0],lr:[4,4,6,20,0],ll:[104,4,4,10,50]}),
  p({ry:-30,lean:10,al:[150,0,0,0],ar:[50,0,0,-70],ll:[4,4,4,20,0],lr:[10,30,8,20,30],ht:12}),
  p({ry:30,lean:-10,ar:[150,0,0,0],al:[50,0,0,-70],lr:[4,4,4,20,0],ll:[10,30,8,20,30],ht:-12}),
  p({ry:360,hop:.12,al:[34,60,60,0],ar:[34,60,60,0],ll:[4,2,8,20,50],lr:[30,2,60,20,50]}),
  p({hop:.22,al:[128,0,0,10],ar:[128,0,0,10],ll:[0,38,0,30,50],lr:[0,38,0,30,50]})]},
 modern:{bpm:64,sharp:1,f:'calm',k:[
  p({pit:34,hn:24,al:[10,30,10,0],ar:[10,30,10,0],ll:[44,10,76,20,0],lr:[44,10,76,20,0]}),
  p({lean:22,sw:.1,ht:18,al:[164,0,0,-6],ar:[70,10,0,-20],ll:[0,38,0,20,40],lr:[30,12,56,30,0]}),
  p({pit:-18,hn:-22,al:[112,-20,0,0],ar:[112,-20,0,0],ll:[4,14,10,20,0],lr:[4,14,10,20,0]}),
  p({lean:-22,sw:-.1,ht:-18,ar:[164,0,0,-6],al:[70,10,0,-20],lr:[0,38,0,20,40],ll:[30,12,56,30,0]}),
  p({ry:360,pit:12,al:[80,40,20,0],ar:[120,-10,0,20],ll:[10,2,18,20,40],lr:[30,20,64,40,50]}),
  p({pit:20,al:[40,80,0,0],ar:[40,80,0,0],ll:[56,16,96,30,0],lr:[-30,8,24,20,40]})]},
 // Warm-up: slow, small and easy to follow
 wWalk:{bpm:104,sharp:.9,f:'happy',k:[p({sw:.03,al:[14,34,50,0],ar:[14,-22,40,0],ll:[4,4,6,12,0],lr:[46,4,74,10,0]}),p({sw:-.03,al:[14,-22,40,0],ar:[14,34,50,0],ll:[46,4,74,10,0],lr:[4,4,6,12,0]})]},
 wArms:{bpm:96,sharp:1,f:'happy',k:[[88,34],[112,2],[88,-24],[64,2]].map(([a,b],i)=>p({al:[a,b,6,0],ar:[a,b,6,0],ll:[8,7,16,12,0],lr:[8,7,16,12,0]}))},
 wNeck:{bpm:34,sharp:1,f:'calm',k:[p({ht:20}),p({ht:0,hn:14}),p({ht:-20}),p({hn:2})]},
 wSide:{bpm:32,sharp:.8,f:'happy',k:[p({lean:20,sw:.05,al:[162,0,0,14],ar:[50,0,0,-70],ll:[2,14,4,14,0],lr:[2,14,4,14,0]}),p({al:[90,0,0,0],ar:[60,0,0,-30],ll:[4,14,8,14,0],lr:[4,14,8,14,0]}),p({lean:-20,sw:-.05,ar:[162,0,0,14],al:[50,0,0,-70],ll:[2,14,4,14,0],lr:[2,14,4,14,0]}),p({ar:[90,0,0,0],al:[60,0,0,-30],ll:[4,14,8,14,0],lr:[4,14,8,14,0]})]},
 wHips:{bpm:100,sharp:1,f:'happy',k:[[.12,0,-8],[0,8,0],[-.12,0,8],[0,-6,0]].map(([w,t,l])=>p({sw:w,pit:t,lean:l,al:[50,0,0,-70],ar:[50,0,0,-70],ll:[10,12,20,14,0],lr:[10,12,20,14,0]}))},
 wTwist:{bpm:60,sharp:1,f:'happy',k:[p({tw:32,al:[70,10,40,0],ar:[70,10,40,0],ll:[10,12,20,14,0],lr:[10,12,20,14,0]}),p({tw:-32,al:[70,10,40,0],ar:[70,10,40,0],ll:[10,12,20,14,0],lr:[10,12,20,14,0]})]},
 wKnees:{bpm:48,sharp:1,f:'happy',k:[p({al:[14,78,8,0],ar:[14,78,8,0],pit:14,ll:[46,18,80,28,0],lr:[46,18,80,28,0]}),p({ll:[2,14,4,28,0],lr:[2,14,4,28,0]})]},
 wLunge:{bpm:40,sharp:.9,f:'happy',k:[p({sw:-.12,pit:8,al:[24,46,80,0],ar:[24,46,80,0],ll:[42,20,76,28,0],lr:[2,36,2,14,0]}),p({al:[24,30,70,0],ar:[24,30,70,0],ll:[12,24,24,22,0],lr:[12,24,24,22,0]}),p({sw:.12,pit:8,al:[24,46,80,0],ar:[24,46,80,0],lr:[42,20,76,28,0],ll:[2,36,2,14,0]}),p({al:[24,30,70,0],ar:[24,30,70,0],ll:[12,24,24,22,0],lr:[12,24,24,22,0]})]},
 wHeels:{bpm:52,sharp:1,f:'calm',k:[p({al:[60,20,10,0],ar:[60,20,10,0],ll:[0,4,0,12,46],lr:[0,4,0,12,46]}),p({al:[24,10,14,0],ar:[24,10,14,0],ll:[4,4,8,12,0],lr:[4,4,8,12,0]})]},
 wShake:{bpm:230,sharp:1,f:'laugh',k:[p({sw:.03,ht:6,tw:8,al:[34,26,50,20],ar:[26,14,30,-20],ll:[14,8,28,12,0],lr:[8,8,16,12,0]}),p({sw:-.03,ht:-6,tw:-8,al:[26,14,30,-20],ar:[34,26,50,20],ll:[8,8,16,12,0],lr:[14,8,28,12,0]})]},
};
export function createCoach(canvas,{still=false,color='#7440cf',dpr=2,film=null,seen=null}={}){
  const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  gl.setPixelRatio(Math.min(devicePixelRatio,dpr));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,40);
  // A photo studio around him: soft lamps that show up as reflections in the helmet and the glass
  {const st=new T.Scene();st.add(new T.Mesh(new T.SphereGeometry(12,32,16),new T.MeshBasicMaterial({color:'#2a2148',side:T.BackSide})));
    const lamp=(c,k,w,h,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,1,0);st.add(o)};
    lamp('#fff4ea',9,4,2.6,-2.6,6,4.4);lamp('#fff',5,1.1,5,5.6,2.6,3.4);lamp('#ff7fbd',4,1.6,6,5.4,2,-4);lamp('#8fa0ff',4.5,1.6,6,-5.6,2,-3.6);lamp('#ffd9ee',2.2,9,9,0,9,-1);lamp('#a992ff',.7,10,10,0,-5,0);
    sc.environment=new T.PMREMGenerator(gl).fromScene(st,.015).texture}
  const key=new T.SpotLight('#fff6ee',74,14,.5,.8);key.position.set(-1.5,4.6,3.9);key.target.position.set(0,.8,0);key.castShadow=true;key.shadow.mapSize.set(LITE?1024:2048,LITE?1024:2048);key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=7;sc.add(key,key.target);
  const rimA=new T.PointLight('#ff5fae',13,9),rimB=new T.PointLight('#7d8bff',15,9);rimA.position.set(1.9,2.1,-1.5);rimB.position.set(-1.9,1.8,-1.4);sc.add(rimA,rimB);
  const podium=new T.Group();podium.visible=false;sc.add(podium);
  const floor=new T.Mesh(new T.CircleGeometry(3,64),new T.ShadowMaterial({opacity:.5}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;sc.add(floor);
  // A soft pool of light under the feet
  const pool=new T.Mesh(new T.PlaneGeometry(3.6,3.6),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=clamp(1.-length(u),0.,1.);gl_FragColor=vec4(mix(vec3(.75,.2,.6),vec3(1.,.62,.85),r),r*r*r*.85);}'}));pool.rotation.x=-Math.PI/2;pool.position.y=.002;sc.add(pool);

  /* Materials */
  const plain=(c,r,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,...o});
  // Knitted cloth: little V-stitches, drawn once, laid over the body from three sides so there are no seams
  const kc=document.createElement('canvas');kc.width=kc.height=256;{const g=kc.getContext('2d'),im=g.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=(x/32)%1,v=(y/32)%1,s=Math.abs(u-.5)*2,w=((v+s*.55)%1+1)%1,t=Math.pow(Math.sin(w*Math.PI),.7)*(1-Math.pow(Math.abs(s*2-1),3)),n=235*t+20*Math.random(),i=(y*256+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=Math.min(255,n);im.data[i+3]=255}g.putImageData(im,0,0)}
  const knit=new T.CanvasTexture(kc);knit.wrapS=knit.wrapT=T.RepeatWrapping;knit.anisotropy=8;
  const tc=document.createElement('canvas');tc.width=512;tc.height=160;const print=new T.CanvasTexture(tc);print.generateMipmaps=false;print.minFilter=T.LinearFilter;
  // The name on the chest, as large as fits: at most four characters
  let shirt='',pops=[];const inkIt=n=>{const g=tc.getContext('2d'),f=z=>g.font=`900 ${z}px Poppins,Arial Black,sans-serif`;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,512,160);g.fillStyle='#fff';g.textAlign='center';f(150);let m=g.measureText(shirt);const z=150*Math.min(1,480/m.width,148/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));f(z);m=g.measureText(shirt);
      const y=80+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,cs=[...shirt];let x=256-m.width/2,busy=false;cs.forEach((c,i)=>{const a=cs.slice(0,i).join(''),l=g.measureText(a).width,w=g.measureText(a+c).width-l,k=C((n-(pops[i]||-1e9))/420,0,1),e=1+2.2*(k-1)**3+1.2*(k-1)**2;if(k<1)busy=true;if(e<=.02)return;g.setTransform(e,0,0,e,x+l+w/2,80);g.fillText(c,0,y-80)});g.setTransform(1,0,0,1,0,0);print.needsUpdate=true;return busy};
  const letter=(t,show)=>{const old=[...shirt];shirt=[...String(t||'FAME').trim()].slice(0,4).join('').toLocaleUpperCase();const n=performance.now();pops=[...shirt].map((c,i)=>show&&c!==old[i]?n:show?pops[i]||0:0);inkIt(n)};letter();
  document.fonts?.load('900 150px Poppins').then(()=>inkIt(performance.now()),()=>{});
  const cloth=(c,{size=26,deep=1,con='.72,1.1',sheen=.6,extra='',rough=.92}={})=>{const o=plain(c,rough,{sheen,sheenRoughness:.55,sheenColor:new T.Color(c).lerp(new T.Color('#fff'),.45),envMapIntensity:.75});
    o.onBeforeCompile=q=>{q.uniforms.uK={value:knit};q.uniforms.uP={value:print};
      q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;varying vec3 vR,vRn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;vR=position;vRn=normal;');
      q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
        uniform sampler2D uK,uP;varying float vAo;varying vec3 vR,vRn;
        float knitAt(vec3 p){vec3 w=pow(abs(normalize(vRn)),vec3(5.));w/=w.x+w.y+w.z;return texture2D(uK,p.zy).r*w.x+texture2D(uK,p.xz).r*w.y+texture2D(uK,p.xy).r*w.z;}`)
       .replace('#include <color_fragment>',`#include <color_fragment>
        float kn=knitAt(vR*${size.toFixed(1)});float far=1.-smoothstep(.04,.3,fwidth(vR.y)*${size.toFixed(1)}*4.);
        ${extra}
        diffuseColor.rgb*=mix(1.,mix(${con},kn),far);diffuseColor.rgb*=mix(vec3(.4,.32,.52),vec3(1.),smoothstep(.1,.95,vAo));`)
       .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec2 dh=vec2(dFdx(kn),dFdy(kn))*${(.0011*deep).toFixed(5)}*far;normal=normalize(abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2));}`)};
    o.customProgramCacheKey=()=>'cloth'+size+deep+con+extra;return o};
  const shade=(o,to='vec3(.42,.36,.58)')=>{o.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;').replace('#include <color_fragment>',`#include <color_fragment>\ndiffuseColor.rgb*=mix(${to},vec3(1.),smoothstep(.15,.95,vAo));`)};o.customProgramCacheKey=()=>'shade'+to;return o};
  const HOOD=color,PINK='#f0297f',NAVY='#383069';
  const hood=cloth(HOOD,{size:52,deep:.3,con:'.9,1.05',extra:`if(vR.z>.09&&vRn.z>.1){vec2 u=(vR.xy-vec2(0.,1.1))/vec2(.27,.078)+.5;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float ink=texture2D(uP,u).a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.98,.95,1.),ink*.96);}}`}),
    trim=cloth(PINK,{size:34,deep:.8});
  const panel=(c,r,o,lines,color='')=>{const m=plain(c,r,o);m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;varying vec3 vR,vRn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;vR=position;vRn=normal;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
      varying float vAo;varying vec3 vR,vRn;float gap=0.;
      float ln(float d){return 1.-smoothstep(.0011,.0011+max(.0016,fwidth(d)*1.2),abs(d));} float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}`)
     .replace('#include <color_fragment>',`#include <color_fragment>
      {vec3 p=vR;${color}${lines}}
      diffuseColor.rgb*=mix(vec3(.3,.26,.42),vec3(1.),smoothstep(.1,.95,vAo));diffuseColor.rgb*=1.-.82*clamp(gap,0.,1.);`)
     .replace('#include <clearcoat_normal_fragment_begin>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec2 dh=-vec2(dFdx(gap),dFdy(gap))*.0012;normal=normalize(abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2));}
      #include <clearcoat_normal_fragment_begin>`)};m.customProgramCacheKey=()=>'panel'+lines+color;return m};
  const shell0=()=>finger,satin={clearcoat:.55,clearcoatRoughness:.28,envMapIntensity:.9},gloss={clearcoat:1,clearcoatRoughness:.07,envMapIntensity:.85};
  const shell=panel('#f3f1f6',.26,gloss,`float e=length(vec2(p.x/.345,p.z/.318));
      if(p.z>-.05)gap=max(gap,ln(abs(p.x)-.115-.05*abs(p.y))*step(.15,abs(p.y)));gap=max(gap,ln(p.z+.05)*step(.0,e));`),
    white=panel('#f3f1f6',.3,gloss,`if(vRn.x>.2)gap=max(gap,ln(length(vec2(p.y+.215,p.z))-.034));gap=max(gap,ln(p.y+.285));`),
    finger=plain('#f3f1f6',.3,gloss),
    pelv=panel(NAVY,.4,satin,`gap=max(gap,ln(abs(p.x)-.062-(p.y-.8)*.35)*step(0.,vRn.z));`),
    thighM=panel(NAVY,.4,satin,`if(p.z>0.){float b=box(vec2(p.x-.05,p.y+.045),vec2(.052,.075),.02);gap=max(gap,ln(b));float k=box(vec2(p.x,p.y+.31),vec2(.042+(-p.y-.31)*.3,.045),.012);gap=max(gap,ln(k));}else gap=max(gap,ln(p.y+.16+.3*abs(p.x)));gap=max(gap,ln(p.z)*step(.0,p.x)*step(p.y,-.12));`),
    kneeM=panel(NAVY,.34,satin,`float r=length(p.yz);if(abs(p.x)>.07)gap=max(gap,max(ln(r-.036),ln(r-.05)));`),
    shinM=panel(NAVY,.4,satin,`if(p.z>0.){float k=box(vec2(p.x,p.y+.085),vec2(.04+(p.y+.085)*.3,.04),.012);gap=max(gap,ln(k));}gap=max(gap,ln(p.y+.215-.25*abs(p.z)));gap=max(gap,ln(p.z)*step(p.y,-.1)*step(0.,p.x));`),
    leather=panel('#f4f1f7',.5,{clearcoat:.22,clearcoatRoughness:.45,envMapIntensity:.85},`float t=p.z+.35*abs(p.y+.05)-.098;if(p.y<.02)gap=max(gap,.6*ln(t));float h=p.z+.02+.5*p.y;gap=max(gap,.6*ln(h)*step(p.y,.036));gap=max(gap,.5*ln(abs(p.x)-.046)*step(.03,p.z)*step(p.z,.115)*step(-.02,p.y));`,
      `float pk=max(smoothstep(.0375,.0395,p.y),(1.-smoothstep(.0385,.0405,abs(p.x)))*step(.02,p.z)*smoothstep(-.016,-.013,p.y)*step(p.z,.118));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.03,.2),pk);`),
    rubber=shade(plain(PINK,.5,{clearcoat:.2,clearcoatRoughness:.4,envMapIntensity:.8})),lace=shade(plain('#f7f4fb',.8)),
    pink=plain(PINK,.42,{clearcoat:.5,clearcoatRoughness:.3,envMapIntensity:.9}),soft=plain('#e02a78',.6,{clearcoat:.25,clearcoatRoughness:.5,envMapIntensity:.8}),pad=plain('#141019',.55,{envMapIntensity:.6}),metal=plain('#cfccd6',.24,{metalness:1,envMapIntensity:1.15}),glow=new T.MeshBasicMaterial({color:new T.Color('#ff8fd0').multiplyScalar(1.3)});

  /* A round show stage under the feet, for the home screen */
  {const lathe=(p,m)=>{const o=new T.Mesh(new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),96),m);o.receiveShadow=true;podium.add(o);return o};
    const top=plain('#5a2fc4',.3,{clearcoat:1,clearcoatRoughness:.12}),rim=plain('#7d5bd8',.4),side=plain('#3a1c92',.35,{clearcoat:1,clearcoatRoughness:.15}),neon=new T.MeshBasicMaterial({color:'#ff5fc0',toneMapped:false});
    lathe([[.94,-.004],[.001,-.004]],top);lathe([[1,-.035],[.995,-.012],[.98,-.002],[.955,.002],[.94,-.004]],rim);lathe([[1,-.075],[1,-.035]],side);lathe([[1.004,-.1],[1.012,-.0875],[1.004,-.075]],neon);lathe([[1.02,-.125],[1.015,-.105],[1,-.1]],side);
    const ring=new T.Mesh(new T.TorusGeometry(.8,.006,8,120),neon);ring.rotation.x=Math.PI/2;podium.add(ring)}

  /* Skeleton: the same joints as his dances, with an extra half-way joint in each bend so cloth folds softly */
  const mesh=(g,mt,par,x=0,y=0,z=0)=>{const o=new T.Mesh(g,mt);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o};
  const grp=(par,x=0,y=0,z=0)=>{const g=new T.Bone();g.position.set(x,y,z);par.add(g);return g};
  const geo=(k,flip)=>{const e=BODY.head[k],g=new T.BufferGeometry(),b=BODY.data,at=BODY.at;const ps=new Float32Array(e.n*3),src=new Int16Array(b,at+e.p,e.n*3);for(let i=0;i<src.length;i++)ps[i]=src[i]/20000;g.setAttribute('position',new T.BufferAttribute(ps,3));g.setAttribute('normal',new T.BufferAttribute(new Int16Array(b,at+e.g,e.n*3),3,true));g.setAttribute('ao',new T.BufferAttribute(new Uint8Array(b,at+e.o,e.n),1,true));
    if(e.j){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,at+e.j,e.n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,at+e.w,e.n*4),4,true))}g.setIndex(new T.BufferAttribute(new Uint16Array(b,at+e.x,e.i),1));return g};
  const root=grp(sc),hips=grp(root,0,.8,0),spine=grp(hips,0,.06,0),chest=grp(hips,0,.06,0),neck=grp(chest,0,.47,0),head=grp(neck,0,.35,0);
  const arm=s=>{const m=grp(chest,s*.225,.38,0),u=grp(chest,s*.225,.38,0),lm=grp(u,0,-.265,0),l=grp(u,0,-.265,0),h=grp(l,0,-.19,0);return{m,u,lm,l,h}};
  const leg=s=>{const m=grp(hips,s*.105,-.03,0),u=grp(hips,s*.105,-.03,0);u.rotation.order='YXZ';const lm=grp(u,0,-.345,0),l=grp(u,0,-.345,0),f=grp(l,0,-.33,0),a=grp(f,0,-.09,.19),b=grp(f,0,-.09,-.07);return{m,u,lm,l,f,a,b}};
  const AL=arm(-1),AR=arm(1),LL=leg(-1),LR=leg(1);
  const O=new T.Quaternion(),half=()=>{for(const q of[AL,AR,LL,LR]){q.m.quaternion.copy(O).slerp(q.u.quaternion,.5);q.lm.quaternion.copy(O).slerp(q.l.quaternion,.5)}spine.quaternion.copy(O).slerp(chest.quaternion,.5)};
  // REST: how he stood when he was sculpted (see sculpt.js)
  for(const[a,s]of[[AL,-1],[AR,1]])a.u.rotation.z=s*58*R;for(const[l,s]of[[LL,-1],[LR,1]])l.u.rotation.z=s*7*R;half();sc.updateMatrixWorld(true);
  const bones=[hips,spine,chest,AL.m,AL.u,AL.lm,AL.l,AR.m,AR.u,AR.lm,AR.l,LL.m,LL.u,LL.lm,LL.l,LR.m,LR.u,LR.lm,LR.l],sk=new T.Skeleton(bones);
  // At rest the half-way joints stand still; what counts is how far they turn from there
  for(const[k,mt]of[['hoodie',hood]]){const o=new T.SkinnedMesh(geo(k),mt);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;sc.add(o);o.bind(sk,new T.Matrix4())}
  // Ribbed waistband and cuffs
  const rib=(rx,rz,h,n,puff=.012)=>{const sg=n*8,rows=14,P=[],X=[],A=[];for(let j=0;j<=rows;j++)for(let i=0;i<=sg;i++){const t=j/rows,a=i/sg*Math.PI*2,e=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t*2-1),3.2))),w=Math.cos(a*n),d=puff*e+.0022*w*e-.004;P.push(Math.sin(a)*(rx+d),(t-.5)*h,Math.cos(a)*(rz+d));A.push(.62+.38*(w*.5+.5)*e)}for(let j=0;j<rows;j++)for(let i=0;i<sg;i++){const a=j*(sg+1)+i,b=a+sg+1;X.push(a,a+1,b,a+1,b+1,b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('ao',new T.Float32BufferAttribute(A,1));g.setIndex(X);g.computeVertexNormals();return g};
  const wr=rib(.06,.06,.05,20);mesh(rib(.2,.166,.062,54,.016),trim,spine,0,.02,0);
  // Pelvis, legs and the dark joints between the shells
  mesh(geo('pelvis'),pelv,hips,0,-.8,0);const gT=geo('thigh'),gK=geo('knee'),gN=geo('shin'),ball=new T.SphereGeometry(1,32,24),rod=new T.CylinderGeometry(1,1,1,32);
  const put=(g,mt,par,x,y,z,a,b=a,c=a)=>{const o=mesh(g,mt,par,x,y,z);o.scale.set(a,b,c);return o};
  for(const[l,s]of[[LL,-1],[LR,1]]){put(ball,pad,l.u,0,-.012,0,.079);put(rod,pad,l.u,0,-.17,0,.06,.3,.06);put(rod,pad,l.l,0,-.17,0,.055,.3,.055);for(const[g,mt,par]of[[gT,thighM,l.u],[gK,kneeM,l.l],[gN,shinM,l.l]])mesh(g,mt,par).scale.x=s}
  // Neck: dark rings
  {const p=[];for(let i=0;i<=40;i++)p.push(new T.Vector2(.078+.004*Math.cos(i/40*Math.PI*10),i/40*.13));mesh(new T.LatheGeometry(p,48),pad,neck,0,-.04,0);put(rod,shell0(),chest,0,.4,.045,.09,.03,.05)}
  // Closes a small gap in the back of the hood, which you only see from behind
  put(ball,plain(color,.92,{sheen:.6,sheenRoughness:.55,envMapIntensity:.75}),chest,0,.375,-.13,.125,.075,.07);
  // Robot hands: three shells per finger with dark joints, slightly curled
  const bit=(r1,r2,h)=>{const p=[[.001,0],[r1*.7,0],[r1*.93,-h*.06],[r1,-h*.2],[r2,-h*.8],[r2*.9,-h*.95],[r2*.6,-h],[.001,-h]];return new T.LatheGeometry(p.map(v=>new T.Vector2(...v)).reverse(),20)};
  const tip=(r,h)=>{const g=new T.CapsuleGeometry(r,h-r,8,20);g.translate(0,-(h+r)/2+r*.0,0);return g};
  const makeHand=()=>{const A=[],B=[],M=new T.Matrix4(),finger_=(o,dir,L,r,curl)=>{const f=new T.Object3D();f.position.set(...o);f.rotation.set(...dir);let par=f;const add=(g,l,y)=>{const n=new T.Object3D();n.position.y=y;par.add(n);f.updateMatrixWorld(true);l.push(g.applyMatrix4(M.copy(n.matrixWorld)))};
      L.forEach((h,i)=>{const k=new T.Object3D();if(i)k.position.y=-L[i-1]-.003;k.rotation.z=-curl[i]*R;par.add(k);par=k;const rr=r*(1-i*.07);add(new T.SphereGeometry(rr*.76,16,12),B,.001);add(i===L.length-1?tip(rr*.94,h):bit(rr,rr*.95,h),A,-.003)})};
    for(const[c,k,r,sp]of[[.0475,.92,.0205,-3],[.0158,1.06,.0212,-1],[-.0162,1,.0207,2],[-.0465,.8,.019,6]])finger_([.002,-.302,c],[sp*R,0,0],[.034*k,.028*k,.025*k],r,[6,20,20]);
    finger_([-.02,-.25,.072],[-38*R,0,-10*R],[.036,.032],.0225,[4,16]);return[mergeGeometries(A.map(plainG)),mergeGeometries(B.map(plainG))]};
  const plainG=g=>{const o=g.index?g.toNonIndexed():g;o.deleteAttribute('uv');return o};
  const [hA,hB]=makeHand();for(const[a,s]of[[AL,-1],[AR,1]]){mesh(wr,trim,a.l,0,-.182,0);put(rod,pad,a.h,0,.0,0,.036,.03,.036);const h=grp(a.h,0,.19,0);h.scale.x=s;mesh(geo('glove'),white,h);mesh(hA,finger,h);mesh(hB,pad,h)}
  for(const l of[LL,LR])put(rod,pad,l.l,0,-.29,0,.052,.08,.052);
  const gU=geo('upper'),gS=geo('sole'),gL=geo('laces');for(const l of[LL,LR]){const o=grp(l.f,0,.009,-.004);o.scale.set(1.12,1.1,1.1);mesh(gU,leather,o);mesh(gS,rubber,o);mesh(gL,lace,o)}
  // Head: a shell with a glass front, the face shines from behind the glass
  mesh(geo('helmet'),shell,head);
  const fc=document.createElement('canvas');fc.width=768;fc.height=450;const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;ft.anisotropy=8;
  const glassG=new T.SphereGeometry(1,72,48,Math.PI/2-1.14,2.28,.9,1.32);
  const vis=mesh(glassG,new T.MeshBasicMaterial({map:ft,toneMapped:false}),head);vis.scale.set(.327,.288,.302);vis.castShadow=false;
  const glass=mesh(glassG,new T.MeshPhysicalMaterial({color:'#000',transparent:true,opacity:.2,roughness:.03,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.1,depthWrite:false}),head);glass.scale.set(.341,.301,.3145);glass.castShadow=false;
  // A thin rubber seal around the glass
  {const P=[],hx=.968,hy=.558,r=.32;for(let i=0;i<96;i++){const a=i/96*Math.PI*2,c=Math.cos(a),n=Math.sin(a),az=Math.sign(c)*(hx-r)*Math.min(1,Math.abs(c)*6)+c*r,el=.01+Math.sign(n)*(hy-r)*Math.min(1,Math.abs(n)*6)+n*r;P.push(new T.Vector3(Math.sin(az)*Math.cos(el)*.345,Math.sin(el)*.304,Math.cos(az)*Math.cos(el)*.318).multiplyScalar(.995))}mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P,true,'centripetal'),240,.0085,12,true),pad,head)}
  // Headphones: a padded band, steel arms, leather cushions
  const arcAt=(a0,a1,n,kx=.405,ky=.395)=>new T.CatmullRomCurve3(Array.from({length:n},(_,i)=>{const a=(a0+(a1-a0)*i/(n-1))*R;return new T.Vector3(Math.cos(a)*kx,Math.sin(a)*ky,0)}));
  const strip=(w,t,k=.95)=>{const s=new T.Shape(),r=Math.min(w,t)*k;s.moveTo(-t+r,-w);s.lineTo(t-r,-w);s.quadraticCurveTo(t,-w,t,-w+r);s.lineTo(t,w-r);s.quadraticCurveTo(t,w,t-r,w);s.lineTo(-t+r,w);s.quadraticCurveTo(-t,w,-t,w-r);s.lineTo(-t,-w+r);s.quadraticCurveTo(-t,-w,-t+r,-w);return s};
  const bandG=(w,t,c,n)=>new T.ExtrudeGeometry(strip(w,t),{steps:n,extrudePath:c,curveSegments:10}),HY=.0;
  mesh(bandG(.038,.02,arcAt(27,153,30),90),pink,head,0,HY,-.012);
  for(const s of[0,1]){const f=a=>s?180-a:a;mesh(bandG(.026,.009,arcAt(f(9),f(29),10),24),metal,head,0,HY,-.012);mesh(bandG(.041,.0235,arcAt(f(26.5),f(29.5),4),6),metal,head,0,HY,-.012);mesh(bandG(.0395,.0212,arcAt(f(52),f(52.8),3),3),pad,head,0,HY,-.012)}
  const turn=(pts,n=56)=>new T.LatheGeometry(new T.SplineCurve(pts.reverse().map(p=>new T.Vector2(...p))).getPoints(48),n);
  const cup=turn([[.001,.056],[.05,.056],[.088,.052],[.108,.04],[.115,.018],[.112,-.008],[.1,-.018],[.001,-.018]]),cush=new T.TorusGeometry(.079,.036,24,56),face8=turn([[.001,.0615],[.045,.061],[.062,.0585],[.066,.054]]),groove=new T.TorusGeometry(.0705,.0022,8,56);
  for(const s of[-1,1]){const e=grp(head,s*.372,-.004,-.012);e.rotation.z=-s*Math.PI/2;mesh(cup,pink,e);const c=mesh(cush,soft,e,0,-.03,0);c.rotation.x=Math.PI/2;c.scale.z=1.05;mesh(groove,pad,e,0,.0545,0).rotation.x=Math.PI/2;mesh(face8,pink,e);
    const y=mesh(new T.ExtrudeGeometry(strip(.05,.017,.9),{depth:.006,bevelSize:.002,bevelThickness:.002,bevelSegments:2}),metal,head,s*.43-(s<0?.006:0),.048,-.012);y.rotation.y=Math.PI/2;y.position.x=s*.4245+(s>0?0:-.006);mesh(new T.SphereGeometry(.008,16,12),pad,y,0,-.03,s>0?.007:-.001).scale.z=.4}
  // Drawstrings that swing with him
  const cord=plain('#f4efff',.7,{sheen:.6,sheenColor:new T.Color('#fff')}),strings=[-1,1].map(s=>{const a=grp(chest,s*.066,.408,.186),b=grp(a,0,-.05,.002);a.rotation.x=-.2;mesh(new T.TorusGeometry(.011,.0035,10,24),metal,a,0,.004,0);mesh(new T.CapsuleGeometry(.0078,.042,6,12),cord,a,0,-.026,.002).rotation.x=-.19;mesh(new T.CapsuleGeometry(.0078,.034,6,12),cord,b,0,-.02,0);mesh(new T.CapsuleGeometry(.0095,.016,6,14),metal,b,0,-.048,0);return{a,b,x:0,z:0,vx:0,vz:0,p:null}});
  // The girl: pigtails, a bow and a pleated skirt on the same body
  const hers=[],wp=new T.Vector3();let girl=false;
  const hairM=panel('#ff74a6',.3,{clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:.8},`gap=max(gap,.75*ln(p.y-.13-.25*(abs(p.x)-.5)));gap=max(gap,.75*ln(p.y+.12+.2*(abs(p.x)-.5)));if(vRn.z>.2){float x=abs(p.x);gap=max(gap,.8*ln(length(vec2(x-.47,p.y-.2))-.008));gap=max(gap,.8*ln(length(vec2(x-.55,p.y-.06))-.008));gap=max(gap,.8*ln(length(vec2(x-.52,p.y+.2))-.008));}`);
  const lock=(s,P,Rr,bones_)=>{const N=LITE?30:46,K=LITE?14:22,c=new T.CatmullRomCurve3(P.map(([x,y,z])=>new T.Vector3(x*s,y,z)),false,'centripetal'),rc=new T.CatmullRomCurve3(Rr.map((r,i)=>new T.Vector3(i,r,0)),false,'centripetal'),pos=[],ao=[],si=[],sw=[],X=[],zz=new T.Vector3(0,0,1),nn=new T.Vector3();
    for(let j=0;j<=N;j++){const t=j/N,o=c.getPoint(t),tg=c.getTangent(t),r=Math.max(.0005,rc.getPoint(t).y);nn.crossVectors(tg,zz).normalize();for(let i=0;i<K;i++){const a=i/K*Math.PI*2,k=r*(1+.045*Math.cos(a*5+.6)),cx=Math.cos(a)*k,cz=Math.sin(a)*k*.82;pos.push(o.x+nn.x*cx,o.y+nn.y*cx,o.z+cz);ao.push(1);const b=C((.24-o.y)/.5,0,1)*2,f=Math.min(1,Math.floor(b));si.push(f,f+1,0,0);sw.push(1-(b-f),b-f,0,0)}}
    for(let j=0;j<N;j++)for(let i=0;i<K;i++){const a=j*K+i,b=j*K+(i+1)%K;X.push(a,a+K,b,b,a+K,b+K)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('ao',new T.Float32BufferAttribute(ao,1));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(X);g.computeVertexNormals();const m=new T.SkinnedMesh(g,hairM);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;head.add(m);m.updateMatrixWorld(true);m.bind(bones_);hers.push(m)};
  const tails=[-1,1].map(s=>{const a=grp(head,s*.3,.25,-.06),b=grp(a,s*.23,-.17,0),c=grp(b,-s*.01,-.22,0);head.updateMatrixWorld(true);const sk2=new T.Skeleton([a,b,c]);
    lock(s,[[.29,.25,-.06],[.37,.315,-.06],[.48,.29,-.06],[.54,.13,-.06],[.53,-.06,-.06],[.5,-.22,-.055],[.5,-.33,-.05],[.555,-.405,-.045]],[.03,.066,.092,.1,.096,.076,.045,.001],sk2);
    lock(s,[[.3,.25,-.07],[.4,.31,-.08],[.51,.25,-.08],[.565,.08,-.08],[.565,-.1,-.075],[.555,-.24,-.07],[.585,-.325,-.065],[.65,-.35,-.06]],[.02,.05,.075,.078,.07,.052,.03,.001],sk2);
    lock(s,[[.3,.25,-.04],[.39,.29,-.03],[.47,.22,-.03],[.5,.06,-.02],[.487,-.1,-.015],[.46,-.25,-.015],[.445,-.34,-.015],[.475,-.4,-.01]],[.02,.045,.062,.07,.066,.048,.026,.001],sk2);
    const tie=mesh(new T.TorusGeometry(.036,.021,16,32),soft,head,s*.305,.262,-.06);tie.rotation.set(0,Math.PI/2,0);tie.rotation.z=0;tie.rotateX(0);tie.lookAt(tie.getWorldPosition(new T.Vector3()).add(new T.Vector3(s*.8,.55,0)));hers.push(tie);return{s,a,b,c,x:0,z:0,vx:0,vz:0,p:null}});
  {const bow=new T.Group(),sh=new T.Shape();sh.moveTo(.006,.01);sh.bezierCurveTo(.02,.03,.045,.05,.066,.044);sh.bezierCurveTo(.078,.03,.078,-.03,.066,-.044);sh.bezierCurveTo(.045,-.05,.02,-.03,.006,-.01);sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:.014,bevelSize:.008,bevelThickness:.009,bevelSegments:6,curveSegments:16});g.translate(0,0,-.007);
    for(const s of[-1,1]){const o=mesh(g,pink,bow);o.rotation.set(0,s<0?Math.PI:0,0);o.rotateY(-.22);const f=mesh(new T.CapsuleGeometry(.0035,.026,4,10),soft,bow,s*.034,0,.021);f.rotation.z=Math.PI/2;f.scale.set(1,1,.6)}
    mesh(new T.SphereGeometry(.017,20,16),soft,bow,0,0,.006).scale.set(.85,1.1,.9);bow.position.set(.212,.218,.176);head.add(bow);bow.lookAt(bow.getWorldPosition(new T.Vector3()).add(new T.Vector3(.5,.72,.75)));bow.rotateZ(-.34);hers.push(bow)}
  // Skirt: every pleat keeps its shape and follows the thigh it lies on
  const PL=22,SC=PL*6,SR=9,skG=new T.BufferGeometry(),rest=new Float32Array((SR+1)*SC*3),dirs=[];{const ao=[],X=[];for(let j=0;j<=SR;j++)for(let i=0;i<SC;i++){const t=j/SR,a=i/SC*Math.PI*2,u=(i%6)/6,w=u<.67?u/.67:1-(u-.67)/.33,e=.004+t*.02,fl=Math.pow(t,.85),rx=.196+.098*fl+(w-.5)*e*1.6,rz=.163+.105*fl+(w-.5)*e*1.6,n=(j*SC+i)*3;rest[n]=Math.sin(a)*rx;rest[n+1]=.056-.232*t;rest[n+2]=Math.cos(a)*rz;if(!j)dirs.push([Math.sin(a),Math.cos(a)]);ao.push(.42+.58*w+.1*t-(t<.12?.25*(1-t/.12):0));if(j<SR){const p=j*SC+i,r=j*SC+(i+1)%SC;X.push(p,p+SC,r,r,p+SC,r+SC)}}
    skG.setAttribute('position',new T.BufferAttribute(rest.slice(),3));skG.setAttribute('ao',new T.Float32BufferAttribute(ao,1));skG.setIndex(X);skG.computeVertexNormals()}
  const skM=shade(plain('#f2608f',.86,{sheen:.7,sheenRoughness:.5,sheenColor:new T.Color('#ffc0d8'),envMapIntensity:.7,side:T.DoubleSide}),'vec3(.62,.38,.52)'),skirt=mesh(skG,skM,hips);skirt.frustumCulled=false;hers.push(skirt);
  const dn=new T.Vector3(0,-1,0),lq=[new T.Quaternion(),new T.Quaternion()],lh=[[0,0],[0,0]],pv=new T.Vector3(),S01=(x,a,b)=>{x=C((x-a)/(b-a),0,1);return x*x*(3-2*x)};let flare=0,ryWas=0;
  const drape=d=>{const ps=skG.attributes.position.array,w=Math.abs(((cur.ry-ryWas+540)%360)-180)*R/Math.max(d,.001);ryWas=cur.ry;if(d>0)flare+=(C(w*.035,0,.34)-flare)*(1-Math.exp(-d*6));
    [LL,LR].forEach((l,k)=>{pv.copy(dn).applyQuaternion(l.u.quaternion);const m=Math.hypot(pv.x,pv.z)+.1;lh[k]=[pv.x/m,pv.z/m];lq[k].setFromUnitVectors(dn,pv)});
    for(let i=0;i<SC;i++){const[nx,nz]=dirs[i],W2=[0,1].map(k=>{const sd=k?1:-1;return S01(nx*sd,-.55,.6)*(.12+.88*S01(nx*lh[k][0]+nz*lh[k][1],-.25,.5))});for(let j=1;j<=SR;j++){const n=(j*SC+i)*3,t=j/SR,g=S01(t,0,.5),x=rest[n]+nx*flare*t*.24,y=rest[n+1]+flare*t*.09,z=rest[n+2]+nz*flare*t*.24;let ox=x,oy=y,oz=z;for(let k=0;k<2;k++){const f=W2[k]*g;if(f<.002)continue;const jx=k?.105:-.105;pv.set(x-jx,y+.03,z).applyQuaternion(lq[k]);ox+=(pv.x+jx-x)*f;oy+=(pv.y-.03-y)*f;oz+=(pv.z-z)*f}ps[n]=ox;ps[n+1]=oy;ps[n+2]=oz}}
    skG.attributes.position.needsUpdate=true;skG.computeVertexNormals()};
  const ga=new T.Vector3(),hq=new T.Quaternion(),swing=d=>{if(d<=0)return;head.getWorldQuaternion(hq).invert();for(const q of tails){q.a.getWorldPosition(wp);const o=q.p??={v:wp.clone(),s:new T.Vector3()};ga.subVectors(wp,o.v).divideScalar(d).clampLength(0,4);const v=ga.clone();ga.sub(o.s).divideScalar(d).clampLength(0,26);o.v.copy(wp);o.s.copy(v);ga.multiplyScalar(-1);ga.y-=9.8;ga.applyQuaternion(hq);const st=Math.min(d,.03),tx=ga.x/12,tz=ga.z/12;q.vx+=((tx-q.x)*90-q.vx*9)*st;q.vz+=((tz-q.z)*90-q.vz*9)*st;q.x+=q.vx*st;q.z+=q.vz*st;const inn=C(q.x*q.s,-.1,.75)*q.s;if(inn!==q.x){q.x=inn;q.vx*=.4}q.z=C(q.z,-.6,.35);
      q.a.rotation.set(-q.z*.35,0,q.x*.3);q.b.rotation.set(-q.z*.5,0,q.x*.5);q.c.rotation.set(-q.z*.6,0,q.x*.65)}};
  const dress=on=>{girl=!!on;for(const o of hers)o.visible=girl;drawn=''};
  // Loose parts follow a moment later: strings, hands
  const cq=new T.Quaternion(),sway=d=>{if(d<=0)return;for(const q of strings){q.a.getWorldPosition(wp);const o=q.p??={v:wp.clone(),s:new T.Vector3()};const vx=C((wp.x-o.v.x)/d,-4,4),vz=C((wp.z-o.v.z)/d,-4,4),vy=C((wp.y-o.v.y)/d,-4,4);const ax=(vx-o.s.x)/d,az=(vz-o.s.z)/d;o.v.copy(wp);o.s.set(vx,vy,vz);
      const st=Math.min(d,.03);q.vx+=(-q.x*150-q.vx*7-C(ax,-40,40)*1.6)*st;q.vz+=(-q.z*150-q.vz*7-C(az,-40,40)*1.6)*st;q.x=C(q.x+q.vx*st,-.7,.7);q.z=C(q.z+q.vz*st,-.12,.9);
      q.a.rotation.set(-.2-q.z*.6-Math.min(0,chest.rotation.x)*0-Math.max(0,chest.rotation.x)*.8,0,q.x*.6);q.b.rotation.set(-q.z*.5,0,q.x*.7)}
    for(const a of[AL,AR]){const v=a.l.rotation.x,w=a.u.rotation.z;a.hv??=[v,w];const k=1-Math.exp(-d*11);a.hv[0]+=(v-a.hv[0])*k;a.hv[1]+=(w-a.hv[1])*k;a.h.rotation.set(C((a.hv[0]-v)*.55,-.6,.6),0,C((a.hv[1]-w)*.4,-.5,.5))}};
  // Face
  let face='normal',drawn='',blink=0,nb=2;
  const drawFace=(f,b)=>{const k=f+b+girl;if(k===drawn)return;drawn=k;const g=fc.getContext('2d');g.setTransform(1.5,0,0,1.5,0,0);g.fillStyle='#000';g.fillRect(0,0,512,300);g.shadowColor='#ff2fc4';g.shadowBlur=34;g.strokeStyle=g.fillStyle='#ff6ddb';g.lineCap='round';g.lineWidth=20;
    for(const s of[-1,1]){const x=256+s*92,y=128;g.beginPath();
      if(girl){const shut=b||f==='calm',arc=f==='laugh';g.lineWidth=9;const lash=(a,yy,l)=>{g.beginPath();g.moveTo(x+s*a,yy);g.quadraticCurveTo(x+s*(a+l*.75),yy-l*.1,x+s*(a+l),yy-l*.8);g.stroke()};
        if(arc){lash(30,110,22);lash(20,97,20);g.lineWidth=19;g.beginPath();g.arc(x,y+16,33,Math.PI*1.1,Math.PI*1.9);g.stroke()}
        else if(shut){lash(27,136,20);lash(12,146,17);g.lineWidth=17;g.beginPath();g.arc(x,y-8,31,Math.PI*.12,Math.PI*.88);g.stroke()}
        else{lash(24,112,26);lash(15,98,24);g.beginPath();g.ellipse(x,y,33,38,0,0,7);g.fill();if(f==='happy'||f==='cool'){g.save();g.shadowBlur=0;g.fillStyle='#000';g.beginPath();g.ellipse(x,y+58,52,27,0,0,7);g.fill();g.restore()}}continue}
      if(b&&f!=='happy'&&f!=='laugh'){g.moveTo(x-28,y);g.lineTo(x+28,y);g.stroke()}else if(f==='happy'||f==='laugh'){g.arc(x,y+18,34,Math.PI*1.1,Math.PI*1.9);g.stroke()}else if(f==='calm'){g.arc(x,y-12,32,Math.PI*.12,Math.PI*.88);g.stroke()}else if(f==='cool'){g.roundRect(x-34,y-14,68,34,14);g.fill()}else{g.ellipse(x,y,25,36,0,0,7);g.fill()}}
    if(girl){for(const s of[-1,1]){const x=256+s*140,h=g.createRadialGradient(x,196,2,x,196,34);h.addColorStop(0,'#ff5fb0a8');h.addColorStop(1,'#ff5fb000');g.save();g.shadowBlur=0;g.fillStyle=h;g.fillRect(x-36,160,72,72);g.restore()}}
    g.strokeStyle=g.fillStyle='#ff6ddb';g.lineWidth=17;g.beginPath();if(f==='laugh'){g.arc(256,186,42,0,Math.PI);g.closePath();g.fill()}else if(f==='cool'){g.moveTo(232,208);g.quadraticCurveTo(268,216,288,194);g.stroke()}else{g.arc(256,168,f==='happy'?46:34,Math.PI*.2,Math.PI*.8);g.stroke()}ft.needsUpdate=true};
  // The phone in their hands; its screen shows the picture that `film` gives
  let held=null,filmT=null;if(film){const w=.4,h=.7,r=.055,s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
    held=new T.Group();sc.add(held);const b=mesh(new T.ExtrudeGeometry(s,{depth:.02,bevelSize:.006,bevelThickness:.006,bevelSegments:3}),plain('#1b1740',.3,{metalness:.6}),held,0,0,-.01);filmT=new T.CanvasTexture(film);filmT.colorSpace=T.SRGBColorSpace;const q=new T.Mesh(new T.PlaneGeometry(w-.025,h-.03),new T.MeshBasicMaterial({map:filmT,toneMapped:false}));q.position.z=-.0175;q.rotation.y=Math.PI;held.add(q)}
  const pa=new T.Vector3(),pb=new T.Vector3(),hold=()=>{if(!held)return;held.visible=mv.startsWith('film');if(!held.visible)return;AL.h.localToWorld(pa.set(0,-.12,0));AR.h.localToWorld(pb.set(0,-.12,0));held.position.copy(pa).add(pb).multiplyScalar(.5);held.position.y+=.16;held.rotation.set(0,(cur.ry+Math.sign(cur.ry)*20)*R,0);held.rotateX(-.08);filmT.needsUpdate=true};
  // Movement
  let yaw=0;
  let ext=null,extBpm=120,mv='idle',base='idle',t0=0,until=0,cur=structuredClone(D),from=null,fromT=0,clock=0,speed=1,frame={z:7,y:.88};
  const mix=(a,b,k)=>typeof a==='number'?a+(b-a)*k:a.map((v,i)=>v+(b[i]-v)*k);
  const blend=(a,b,k)=>{const o={};for(const q in D)o[q]=mix(q==='ry'?a[q]%360:a[q],b[q],k);return o};
  const ease=k=>k*k*(3-2*k);
  const start=n=>{if(!MOVES[n])return;from=structuredClone(cur);from.ry%=360;if(from.ry>180)from.ry-=360;fromT=clock;mv=n;t0=clock;face=MOVES[n].f};
  const apply=o=>{
    hips.position.x=o.sw;hips.rotation.set(0,0,o.lean*R*.45);root.rotation.y=(o.ry+yaw)*R;
    chest.rotation.set(o.pit*R,o.tw*R,-o.lean*R*1.1);neck.rotation.set((o.hn-o.pit*.6)*R,(o.hy-o.tw*.7)*R,(o.ht+o.lean*.4)*R*-1);
    for(const[a,q,s]of[[AL,o.al,-1],[AR,o.ar,1]]){a.u.rotation.set(-q[1]*R,0,s*q[0]*R);a.l.rotation.set(-q[2]*R,0,s*q[3]*R)}
    for(const[l,q,s]of[[LL,o.ll,-1],[LR,o.lr,1]]){l.u.rotation.set((-q[0]-0)*R,s*q[3]*R,s*q[1]*R-hips.rotation.z);l.l.rotation.x=q[2]*R;l.f.rotation.x=(C(q[0]-q[2],-60,60)+q[4])*R}
    root.position.y=0;root.updateMatrixWorld(true);const v=new T.Vector3();let mn=9;for(const l of[LL,LR])for(const g of[l.a,l.b])mn=Math.min(mn,g.getWorldPosition(v).y);root.position.y=-mn+o.hop;half()};
  const pose=()=>{const M=MOVES[mv],n=M.k.length,b=ext!==null&&mv!=='idle'?ext*2**Math.round(Math.log2(M.bpm/extBpm))+n*4096:(clock-t0)*M.bpm/60,i=Math.max(0,Math.floor(b)||0),f=ease(C((b-i)/M.sharp||0,0,1));let o=blend(M.k[(i+n-1)%n],M.k[i%n],f);const q=(clock-fromT)/.45;if(from&&q<1)o=blend(from,o,ease(q));else from=null;
    const br=Math.sin(clock*2.2);o.hop=Math.max(0,o.hop);chest.scale.setScalar(1+br*.008);return o};
  // A mix: every dance gets its whole routine, then the next one follows
  let list=null,li=0;const stay=()=>{const M=MOVES[mv],l=M.k.length*60/M.bpm;return l*Math.max(1,Math.round(5/l))};
  const following=()=>{li=(li+1)%list.length;base=list[li];start(base)};
  let raf,last=performance.now(),W=0,H=0,run=true;
  let aim=null;
  const look=()=>{cam.aspect=W/H;const narrow=Math.min(1,cam.aspect/.72);cam.position.set(Math.sin((frame.turn||0)*R)*frame.z/narrow,frame.y+.25,Math.cos((frame.turn||0)*R)*frame.z/narrow);cam.lookAt(0,frame.y,0);cam.updateProjectionMatrix()};
  const size=()=>{const r=canvas.parentElement?.getBoundingClientRect();if(!r||!r.width)return;const w=Math.round(canvas.parentElement.clientWidth),h=Math.round(canvas.parentElement.clientHeight);if(w!==W||h!==H){W=w;H=h;gl.setSize(w,h,false);look()}};
  const tick=n=>{raf=requestAnimationFrame(tick);const d=Math.max(0,Math.min(.05,(n-last)/1000));last=n;if(!run||!canvas.isConnected||!canvas.offsetParent)return;size();if(aim&&W){const k=1-Math.exp(-d*5);frame.z+=(aim.z-frame.z)*k;frame.y+=(aim.y-frame.y)*k;look()}if(!still||clock===0)clock+=d*speed;if(until&&clock>until){until=0;if(list)following();else start(base)}else if(list&&!until&&clock-t0>stay())following();
    if(clock>nb){blink=1;if(clock>nb+.13){blink=0;nb=clock+2+Math.random()*3}}drawFace(face,blink);cur=pose();apply(cur);root.updateMatrixWorld(true);sway(d*speed);if(girl){swing(d*speed);drape(d*speed)}if(pops.length&&n-Math.max(...pops)<600)inkIt(n);hold();pool.scale.setScalar(1+.06*Math.sin(clock*MOVES[mv].bpm/60*Math.PI*2));gl.render(sc,cam);seen?.(canvas)};
  raf=requestAnimationFrame(tick);
  dress(false);
  return{name:letter,girl:dress,stage(on){podium.visible=on;floor.visible=!on},yaw(n){yaw=n},dance(n){list=null;base=n;until=0;start(n)},mix(l){l=l.filter(n=>MOVES[n]);if(!l.length)return;list=l;li=0;base=l[0];until=0;start(base)},once(n,s=2.2){start(n);until=clock+s},beat(b,bpm=120){ext=b;extBpm=bpm},play(on){run=on},speed(x){speed=x},frame(z,y,turn=0){aim=null;frame={z,y,turn};W=0},
    // Move the camera softly to another view
    glide(z,y){if(still){frame.z=z;frame.y=y;W=0}else aim={z,y}},
    // A small portrait picture of either robot, for the choice at the start
    shot(on,px=240){const was=girl,f0=frame,p0=podium.visible;dress(on);podium.visible=false;drawFace(on?'normal':'happy',0);apply(structuredClone(D));root.updateMatrixWorld(true);if(on)drape(0);frame={z:3,y:1.6};W=H=px;gl.setSize(px,px,false);look();gl.render(sc,cam);const u=canvas.toDataURL('image/png');frame=f0;podium.visible=p0;W=0;dress(was);return u},get move(){return mv}};
}
