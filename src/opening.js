// The opening: the FAME logo built in real 3D, then an explosion of cheers and clapping hands.
import * as T from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),back=k=>1+2.4*(k-1)**3+1.4*(k-1)**2,out3=k=>1-(1-k)**3;
export async function createOpening(box,{still=false,say=t=>t}={}){
  const paths=new SVGLoader().parse((await(await fetch('logo-a-family.svg')).text()).replace(/url\(#\w+\)/g,'#fff')).paths;
  const gl=new T.WebGLRenderer({antialias:true,alpha:true});gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.toneMapping=T.LinearToneMapping;gl.toneMappingExposure=1;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  const cv=gl.domElement;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';cv.setAttribute('role','img');cv.setAttribute('aria-label','FAME DanceCoach');box.append(cv);
  // Studio light
  const st=new T.Scene();st.background=new T.Color('#5a3f96');const lamp=(c,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);st.add(m)};
  lamp('#fff',8,5,2.4,-2.5,5,4);lamp('#fff',5,1,5,5.5,2,3);lamp('#ff9ad0',5,2,6,5,0,-3);lamp('#9aa6ff',5,2,6,-5.5,0,-2);const pm=new T.PMREMGenerator(gl),env=pm.fromScene(st,.02);
  const sc=new T.Scene();sc.environment=env.texture;const sun=new T.DirectionalLight('#fff',2.9);sun.position.set(-4,7,14);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;sun.shadow.radius=6;Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,far:40});sc.add(sun);
  const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.34,clearcoat:.7,clearcoatRoughness:.08,envMapIntensity:.72,...o});
  // Logo parts from the real logo file, turned upright and given depth
  const S=.01,root=new T.Group();sc.add(root);
  const solid=(sh,d,b)=>{const g=new T.ExtrudeGeometry(sh,{depth:d/S,bevelSize:b/S,bevelThickness:b/S,bevelOffset:-b/S,bevelSegments:6,curveSegments:20});g.translate(-317,-340,-d/S/2);g.rotateX(Math.PI);g.scale(S,S,S);return g};
  const part=(g,m,z,par=root)=>{g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3());g.translate(-c.x,-c.y,0);const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.position.set(c.x,c.y,z);o.userData.home=o.position.clone();par.add(o);return o};
  const [pt,pl,pb,px]=paths;
  const grad=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,256,256,38);g.addColorStop(0,'#3a33a8');g.addColorStop(.72,'#f23a92');x.fillStyle=g;x.fillRect(0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
  const tg=solid(SVGLoader.createShapes(pt),.7,.16);{const p=tg.attributes.position,u=tg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+3)/6,(p.getY(i)-.27+3)/6)}
  const tile=part(tg,M('#fff',{map:grad}),-.35),white=M('#fbf8ff');
  const letters=SVGLoader.createShapes(pl).map(s=>part(solid([s],.42,.05),white,.28)).sort((a,b)=>Math.sign(b.position.y-a.position.y)*(Math.abs(b.position.y-a.position.y)>1)||a.position.x-b.position.x);
  const badge=new T.Group();root.add(badge);part(solid(SVGLoader.createShapes(pb),.5,.12),M('#1b1740'),.25,badge);part(solid(px.toShapes(true),.08,.012),white,.665,badge);
  // Cheers: words in the brand colours and clapping hands, as flat pictures
  await Promise.race([document.fonts?.load('900 90px Poppins'),new Promise(r=>setTimeout(r,900))]).catch(()=>{});
  const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t},pic=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return{t:tex(c),r:w/h}};
  const COL=[['#ffffff','#d92577'],['#ffd23f','#3a1a8a'],['#22c7ff','#1b1740'],['#ff2f8e','#ffffff'],['#2fe08c','#1b1740'],['#7a45ff','#ffffff'],['#ff7a2b','#ffffff'],['#1b1740','#ff7ad1']];
  const word=(s,i)=>{const f='900 92px Poppins,Arial Black,sans-serif',m=document.createElement('canvas').getContext('2d');m.font=f;const w=Math.ceil(m.measureText(s).width)+104;return pic(w,176,g=>{g.fillStyle=COL[i%8][0];g.beginPath();g.roundRect(8,14,w-16,148,74);g.fill();g.font=f;g.fillStyle=COL[i%8][1];g.textAlign='center';g.textBaseline='alphabetic';g.fillText(s,w/2,121)})};
  const hands=['👏','🙌'].map(e=>pic(256,256,g=>{g.font='190px "Apple Color Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(e,128,138)}));
  const words=['Yeah!','Let’s practice!','Awesome!','I’m improving!','Wow!','One more time!','Bravo!','I did it!'].map((s,i)=>word(say(s),i));
  let seed=8;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)rnd();
  const plane=new T.PlaneGeometry(1,1);
  // Every cheer gets its own direction all around, its own depth and its own moment to fade
  const N=46,notes=Array.from({length:N},(_,i)=>{const w=i%2===0,q=w?words[(i/2)%8]:hands[i%4===1?0:1],m=new T.Mesh(plane,new T.MeshBasicMaterial({map:q.t,transparent:true,depthWrite:false,toneMapped:false}));m.renderOrder=2+i;m.visible=false;sc.add(m);return{m,w,q:q.r,a:i*2.39996+rnd()*.4,r:.85+rnd()*.7,z:i%3?.2+rnd()*.3:.5+rnd()*.16,s:w?.62+rnd()*.3:1.05+rnd()*.7,tilt:(rnd()-.5)*(w?.5:.8),d:i<26?rnd()*.12:.3+rnd()*.55,life:1.5+rnd()*.7}});
  const flash=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){float r=length(u),g=exp(-pow((r-k*.85)*9.,2.))*pow(1.-k,.6)+pow(max(0.,1.-r),2.)*pow(1.-k,1.5)*1.4;gl_FragColor=vec4(1.,.86,.95,min(g,1.)*.85);}'}));flash.position.z=-1.2;flash.visible=false;sc.add(flash);
  const cam=new T.PerspectiveCamera(30,1,.1,120);let W=0,H=0,vw=8,vh=16,dist=30;
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||w===W&&h===H)return;W=w;H=h;gl.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(15*Math.PI/180);dist=Math.max(4.1/t/cam.aspect,4.9/t);vh=dist*t;vw=vh*cam.aspect;cam.position.set(0,0,dist);cam.updateProjectionMatrix()};
  const HIT=1.42;
  const draw=t=>{size();const e=t-HIT;
    // The tile swings in, dips a little when each letter lands, and jumps on the big beat
    const k=cl(t/.5);let bump=0;for(let i=0;i<4;i++){const q=t-(.32+i*.28);if(q>0)bump+=Math.exp(-q*14)*Math.sin(q*34)*.3}
    const boom=e>0?Math.exp(-e*4.2)*Math.sin(e*13):0;root.position.set(0,.15,-9*(1-out3(k))-bump+boom*1.6);root.scale.setScalar(.5+.5*back(k));
    root.rotation.set(-.12*(1-k)+boom*.1+(e>0?.05*Math.sin(e*1.3):0),-1.9*(1-out3(k))+(e>0?.3*Math.sin(e*1.25):0)*cl(e),.25*(1-k));
    letters.forEach((o,i)=>{const q=cl((t-i*.28)/.36),f=1-out3(q),h=o.userData.home,sx=i%2?1:-1,sy=i<2?1:-1;o.visible=q>0;o.position.set(h.x+sx*f*vw*.7,h.y+sy*f*vh*.35,h.z+f*dist*.55);o.rotation.set(sy*f*2.4,sx*f*3,sx*f*1.2);const l=t-i*.28-.36,sq=l>0?1+.16*Math.exp(-l*11)*Math.cos(l*30):1;o.scale.set(sq,sq,1)});
    const b=cl((t-1.3)/.3);badge.visible=b>0;badge.scale.setScalar(Math.max(.001,back(b)));badge.position.z=(1-out3(b))*4;
    flash.visible=e>0&&e<.9;if(flash.visible){flash.material.uniforms.k.value=out3(e/.9);flash.scale.setScalar(vw*3.4)}
    // Out from behind the logo in all directions, on towards the viewer, then fading in full flight. Nothing falls.
    for(const n of notes){const q=(e-n.d)/n.life;n.m.visible=q>0&&q<1;if(!n.m.visible)continue;const g=.72*(1-Math.exp(-q*6))+.28*q+.25*q*q,z=-1.6+(n.z*dist+1.6)*q**1.3,R=n.r*g*(1-z/dist);
      n.m.position.set(Math.cos(n.a)*R*vw,.15+Math.sin(n.a)*R*vh,z);const big=n.s*back(cl(q*6))*Math.min(1.15,vw/4.4),clap=n.w?1:1+.16*Math.sin(e*26+n.a*9);n.m.scale.set(Math.max(.001,big*n.q*clap),Math.max(.001,big*(n.w?1:2-clap)),1);n.m.rotation.set(0,0,n.tilt+(n.w?0:.12*Math.sin(e*26+n.a*9)));const f=cl((1-q)/.42);n.m.material.opacity=f*f*(3-2*f)}
    gl.render(sc,cam)};
  let raf,t0,dead=false;const loop=()=>{if(dead)return;draw((performance.now()-t0)/1000);raf=requestAnimationFrame(loop)};
  // Prepare everything once, so the first second runs smoothly
  notes.forEach(n=>n.m.visible=true);flash.visible=true;size();gl.compile(sc,cam);draw(2.2);draw(0);
  const free=()=>{sc.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});[...words,...hands].forEach(x=>x.t.dispose());grad.dispose();env.dispose();pm.dispose();gl.dispose();gl.forceContextLoss();cv.remove()};
  return{at:draw,play(){cancelAnimationFrame(raf);if(still)return draw(9);t0=performance.now();loop()},stop(){if(dead)return;dead=true;cancelAnimationFrame(raf);free()}};
}
