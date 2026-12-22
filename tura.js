/* Tura: 360° renderi (pano/STANJE/N.webp) projektovani na geometriju stana, pa prelaz između tačaka izgleda kao hod.
   STANJE su tri cifre: zavese navučene, roletne spuštene, svetla upaljena. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {build,X,ZS,H} from './model.js';
const $=i=>document.getElementById(i),PI=Math.PI,EYE=1.5,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// tačke snimanja [x, z, soba]; moraju da se poklope sa renderom
const spots=[[3.1,.8,'Ulaz'],[3.05,1.65,'Ulaz'],[4.6,1.35,'Kuhinja'],[3.05,2.9,'Trpezarija'],[3,4.35,'Dnevna soba'],[4.7,2.15,'Kuhinja'],[3.25,5.5,'Dnevna soba'],[3.35,7.15,'Dnevna soba'],[1.6,7.1,'Terasa'],[2.1,3.85,'Spavaća soba'],[1.3,3.7,'Spavaća soba'],[1.95,1.2,'Kupatilo'],[1.15,1.15,'Kupatilo']];
const TER=8;
// prolazi između susednih tačaka (nijedan ne ide kroz nameštaj)
const links=[[0,1],[1,2],[1,3],[1,11],[11,12],[2,5],[3,5],[3,4],[4,6],[4,9],[9,10],[6,7],[7,8]];
// dugmad: soba, tačka, pravac pogleda (x, z)
const rooms=[['Ulaz',0,4.1,6],['Kuhinja',5,4.95,.3],['Trpezarija',3,5.6,4.4],['Dnevna soba',4,4.9,7],['Terasa',TER,.9,12],['Spavaća soba',9,.3,5.1],['Kupatilo',11,.6,.35]];
// odakle se gleda pogled odozgo (ista kamera kao u renderu)
const TOP={p:[9.09,15.73,11.42],t:[2.95,.3,4.14],fov:37,asp:1.25};

const next=spots.map(()=>[]);for(const[a,b]of links){next[a].push(b);next[b].push(a)}
const canvas=$('view'),gl=new THREE.WebGLRenderer({canvas,antialias:true});
gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.outputColorSpace=THREE.LinearSRGBColorSpace; // slike su već obrađene
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,200);cam.rotation.order='YXZ';

/* geometrija stana, samo kao oblik na koji padaju slike */
const {buckets,m,parts}=build(null),skip=new Set([m.glass,m.smoke,m.shower,m.smokeB,m.glassy,...Object.values(parts)]),solidG=[];
for(const[k,g]of buckets)if(!skip.has(k))solidG.push(...g);
const mat=new THREE.ShaderMaterial({side:2,uniforms:{a:{value:null},b:{value:null},da:{value:null},db:{value:null},pa:{value:new THREE.Vector3()},pb:{value:new THREE.Vector3()},k:{value:0},kind:{value:0},dir:{value:1}},
 vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D a,b;uniform samplerCube da,db;uniform vec3 pa,pb;uniform float k,dir;uniform int kind;varying vec3 w;
 vec3 s(sampler2D t,vec3 d){d=normalize(d);float u=atan(d.x,-d.z)/6.2831853+.5;return textureLod(t,vec2(u,asin(clamp(d.y,-1.,1.))/3.14159265+.5),0.).rgb;}
 // da li tačka snimanja stvarno vidi ovo mesto
 float sees(samplerCube c,vec3 d){float l=length(d);vec3 n=d/l,e=normalize(abs(n.y)>.9?cross(n,vec3(1,0,0)):cross(n,vec3(0,1,0)))*.007,f=cross(n,e);
  float m=min(textureLod(c,n,0.).r,min(min(textureLod(c,n+e,0.).r,textureLod(c,n-e,0.).r),min(textureLod(c,n+f,0.).r,textureLod(c,n-f,0.).r)));
  // na kosim površinama ivični uzorci su prirodno bliži, zato je prag širi
  return 1.-smoothstep(.05,.14,l-m-.03*l);}
 // presek pogleda sa ravni prozora; vraća položaj u pravougaoniku (0..1) ili -1
 vec2 hit(vec3 d,float z0,vec4 r){float t=(z0-pa.z)/d.z;if(t<=0.||t>1.01)return vec2(-1);vec3 p=pa+d*t;vec2 q=(p.xy-r.xy)/(r.zw-r.xy);return q.x<0.||q.x>1.||q.y<0.||q.y>1.?vec2(-1):q;}
 vec2 hitx(vec3 d,float x0,vec4 r){float t=(x0-pa.x)/d.x;if(t<=0.||t>1.01)return vec2(-1);vec3 p=pa+d*t;vec2 q=(p.zy-r.xy)/(r.zw-r.xy);return q.x<0.||q.x>1.||q.y<0.||q.y>1.?vec2(-1):q;}
 void main(){vec3 d=w-pa;vec3 c=s(a,d);
  if(kind==1){float g=k; // hod
   if(k>0.){float va=sees(da,d),vb=sees(db,w-pb);float x=(1.-k)*(va+.002),y=k*(vb+.002);g=y/(x+y);c=mix(c,s(b,w-pb),g);}}
  else if(kind>1){float g=smoothstep(0.,1.,k);
   if(kind==3){vec2 q=hit(d,8.06,vec4(2.61,.7,4.42,2.3));if(q.x<0.)q=hit(d,6.58,vec4(.71,.7,1.61,2.3));if(q.x<0.)q=hitx(d,2.2,vec4(6.82,0.,7.72,2.3));
    if(q.x>=0.){float e=1.-q.y;g=dir>0.?1.-smoothstep(k*1.04-.02,k*1.04,e):smoothstep((1.-k)*1.04-.04,(1.-k)*1.04-.02,e);}}
   if(kind==4){vec2 q=hit(d,7.775,vec4(2.6,.0,4.62,2.56));if(q.x<0.)q=hit(d,6.335,vec4(.46,.0,1.8,2.56));
    if(q.x>=0.){float e=1.-abs(q.x*2.-1.);g=dir>0.?1.-smoothstep(k*1.1-.1,k*1.1,e):smoothstep((1.-k)*1.1-.1,(1.-k)*1.1,e);}}
   c=mix(c,s(b,d),g);}
  gl_FragColor=vec4(c,1.);}`});
const flat=new THREE.Mesh(mergeGeometries(solidG),mat),roof=new THREE.Mesh(new THREE.BoxGeometry(X+.5,.2,ZS+.25).translate(X/2,H+.1,(ZS-.25)/2),mat),out=new THREE.Mesh(new THREE.SphereGeometry(60,48,24).translate(3,1.5,4),mat);
const world=new THREE.Group();world.add(flat,roof,out);scene.add(world);
// zavese, roletne i krilo terasnih vrata: oblik zavisi od stanja
const part=(k,on)=>{const q=new THREE.Mesh(mergeGeometries(buckets.get(k)),mat);q.userData.on=on;world.add(q);return q};
const movable=[part(parts.sheerO,()=>!S.zavese),part(parts.sheerC,()=>S.zavese),part(parts.shut,()=>S.roletne),part(parts.doorO,()=>!S.roletne),part(parts.doorC,()=>S.roletne)];
const shape=v=>movable.forEach(q=>q.visible=v&&!!q.userData.on());
// daljine iz tačke snimanja, da se pri hodu slika ne razvlači preko nameštaja
const distM=new THREE.ShaderMaterial({side:2,uniforms:{o:{value:new THREE.Vector3()}},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 o;varying vec3 w;void main(){gl_FragColor=vec4(length(w-o),0.,0.,1.);}'});
const dist=new Map(); // najviše tri kocke, ponovo se koriste
function depth(n){const i=n+'/'+S.zavese+S.roletne;let c=dist.get(i);if(c){dist.delete(i);dist.set(i,c);return c.texture}
  if(dist.size>2){const[k,o]=dist.entries().next().value;dist.delete(k);c=o}else c=new THREE.WebGLCubeRenderTarget(512,{type:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  const cc=new THREE.CubeCamera(.03,150,c);cc.position.copy(v3(n));distM.uniforms.o.value.copy(cc.position);const vis=marks.map(g=>g.visible);marks.forEach(g=>g.visible=false);scene.overrideMaterial=distM;cc.update(gl,scene);scene.overrideMaterial=null;marks.forEach((g,j)=>g.visible=vis[j]);dist.set(i,c);return c.texture}

/* krugovi na podu */
const ringM=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.8,depthWrite:false}),fillM=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.22,depthWrite:false});
const marks=spots.map(([x,z],i)=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.RingGeometry(.125,.15,48),ringM),new THREE.Mesh(new THREE.CircleGeometry(.125,48),fillM));g.rotation.x=-PI/2;g.position.set(x,.03,z);g.visible=false;scene.add(g);return g});

/* stanje stana */
const S={zavese:0,roletne:0,svetla:1};
const code=i=>`${S.zavese}${i===TER?0:S.roletne}${S.svetla}`,key=i=>code(i)+'/'+i;

/* slike: prvo manja, pa puna; dekodiranje je van glavne niti */
const loader=new THREE.ImageBitmapLoader();loader.setOptions({imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});
const plain=new THREE.TextureLoader(); // rezerva za starije pregledače
const cache=new Map();
const load=u=>new Promise((ok,no)=>loader.load(u,b=>{const t=new THREE.Texture(b);t.flipY=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=THREE.RepeatWrapping;t.needsUpdate=true;ok(t)},undefined,()=>plain.load(u,t=>{t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=THREE.RepeatWrapping;ok(t)},undefined,no)));
const still=async()=>{while(move||fade)await new Promise(r=>setTimeout(r,60))};
function pano(q){let o=cache.get(q);if(!o){o={};o.ready=load(`pano/${q}-m.webp`).then(t=>{if(!o.t)o.t=t;else free(t)});o.ready.catch(()=>cache.delete(q));cache.set(q,o)}return o}
const free=t=>{t.dispose();t.image?.close?.()};
function sharp(q){const o=pano(q);o.full??=o.ready.then(()=>load(`pano/${q}.webp`)).then(async t=>{await still();if(cache.get(q)!==o)return free(t);gl.initTexture(t);const old=o.t;o.t=t;o.big=1;if(cur===q){mat.uniforms.a.value=mat.uniforms.b.value=t;dirty=1}free(old)}).catch(()=>{o.full=null});return o.full}
// u memoriji ostaju samo trenutna tačka i susedi
function trim(){if(move||fade)return;const keep=new Set([cur,...next[at].map(key)]);for(const[q,o]of cache)if(!keep.has(q)&&o.t){free(o.t);cache.delete(q)}}

let at=-1,cur='',yaw=0,pitch=0,yawT=null,move=null,fade=null,dirty=1,gy=0,gp=0,spin=0,zoom=1,zoomT=1,token=0,idle=0;
const yawTo=(x,z,a,b)=>Math.atan2(x-a,z-b),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const v3=i=>new THREE.Vector3(spots[i][0],EYE,spots[i][1]);

function label(){$('room').textContent=at<0?'Klikni na mesto u stanu gde želiš da uđeš':spots[at][2];
  document.querySelectorAll('#rooms button').forEach((b,i)=>b.setAttribute('aria-pressed',at>=0&&rooms[i][0]===spots[at][2]));
  canvas.classList.toggle('in',at>=0);$('top').hidden=$('kuca').hidden=at<0;marks.forEach((g,i)=>g.visible=at>=0&&!move&&next[at].includes(i));
  $('svetla').textContent=S.svetla?'Ugasi svetla':'Upali svetla';$('zavese').textContent=S.zavese?'Skloni zavese':'Navuci zavese';$('roletne').textContent=S.roletne?'Podigni roletne':'Spusti roletne';$('roletne').disabled=at===TER;dirty=1}
function settle(i){at=i;cur=key(i);const u=mat.uniforms;u.a.value=u.b.value=pano(cur).t;u.pa.value.copy(v3(i));u.k.value=0;u.kind.value=0;shape(true);cam.position.copy(v3(i));label();
  clearTimeout(idle);idle=setTimeout(()=>{if(at<0||move||fade)return;trim();sharp(cur)?.then?.(()=>{if(at===i&&!move&&innerWidth>900)next[i].forEach(n=>sharp(key(n)))});next[i].forEach(n=>pano(key(n)));if(!move)depth(i)},120)}
const fail=()=>{$('room').textContent='Slika se nije učitala, probaj ponovo'};
async function enter(i,look){const my=++token;cover(true);$('msg').textContent='Ulazim…';if(i===TER)S.roletne=0;try{await pano(key(i)).ready}catch{if(my===token){cover(false);fail()}return}if(my!==token)return;
  zoom=zoomT=1;yaw=gy=look;pitch=gp=-.1;yawT=null;spin=0;settle(i);size();cover(false)}
const cover=v=>$('load').classList.toggle('off',!v);
function path(a,b){const q=[a],from={[a]:-1};for(const c of q)for(const n of next[c])if(!(n in from)){from[n]=c;q.push(n)}const r=[];for(let c=b;c!==a;c=from[c])r.push(c);return r.reverse()}

/* hod: jedna neprekidna putanja kroz tačke; novi klik u hodu samo menja ostatak puta */
async function go(i,look=null){if(at<0)return enter(i,look??0);const my=++token;
  while(fade)await new Promise(r=>setTimeout(r,30));if(my!==token||at<0)return;
  if(i===TER&&S.roletne){await change('roletne');if(my!==token||at<0)return}
  if(move){const q=move.q.slice(0,move.n+2);move.q=[...q,...path(q[q.length-1],i)];move.look=look;move.free=0;move.q.forEach(n=>pano(key(n)));return}
  const p=path(at,i);if(!p.length){if(look!==null)yawT=look;return}
  p.forEach(n=>pano(key(n)));try{await pano(key(p[0])).ready}catch{return fail()}if(my!==token||move||fade||at<0)return;
  move={q:[at,...p],n:0,s:0,v:0,look};segment()}
function segment(){const M=move,a=M.q[M.n],b=M.q[M.n+1],u=mat.uniforms;M.A=v3(a);M.B=v3(b);M.L=M.A.distanceTo(M.B);u.a.value=pano(key(a)).t;u.pa.value.copy(M.A);u.b.value=pano(key(b)).t;u.pb.value.copy(M.B);u.da.value=depth(a);u.db.value=depth(b);u.kind.value=1;marks.forEach(g=>g.visible=false)}
function step(dt){const M=move;let rem=M.L-M.s;for(let j=M.n+1;j<M.q.length-1;j++)rem+=v3(M.q[j]).distanceTo(v3(M.q[j+1]));
  if(M.look!==null&&!M.free&&!calm){ // pogled prati put malo unapred, a pred kraj se okreće ka sobi
    if(rem<1)yawT=M.look;else{let a=M.s+.9,j=M.n,L=M.L;while(a>L&&j+2<M.q.length){a-=L;j++;L=v3(M.q[j]).distanceTo(v3(M.q[j+1]))}const P=v3(M.q[j]).lerp(v3(M.q[j+1]),Math.min(1,a/L)),C=cam.position;if(Math.hypot(P.x-C.x,P.z-C.z)>.25)yawT=yawTo(C.x,C.z,P.x,P.z)}}
  M.v=Math.min(M.v+1.5*dt,M.q.length>2?1.7:1.05,Math.sqrt(2*1.1*Math.max(0,rem))+.03);M.s+=calm?99:M.v*dt;
  if(M.s>=M.L){const over=M.s-M.L;if(M.n+2<M.q.length){const nx=pano(key(M.q[M.n+2]));if(!nx.t){M.s=M.L;M.v=0;if(!M.w){M.w=1;nx.ready.then(()=>{M.w=0},()=>{M.w=0;if(move===M)M.q=M.q.slice(0,M.n+2);fail()})}}else{M.n++;M.s=Math.min(over,.1);segment()}}
    else{const e=M.q[M.n+1],look=M.look;move=null;settle(e);if(look!==null&&!M.free)yawT=look;return}}
  const k=Math.min(1,M.s/M.L);cam.position.lerpVectors(M.A,M.B,k);mat.uniforms.k.value=k;dirty=1}

/* svetla, zavese i roletne */
const KIND={svetla:2,roletne:3,zavese:4};
async function change(n){if(fade||busy)return;busy=1;try{while(move)await new Promise(r=>setTimeout(r,40));if(at<0||(n==='roletne'&&at===TER))return;
  const i=at,old=cur,was=S[n];S[n]=+!was;const q=key(i),o=pano(q);label();try{await o.ready}catch{S[n]=was;label();return fail()}
  if(cache.get(old)?.big)await Promise.race([sharp(q),new Promise(r=>setTimeout(r,1500))]);
  if(at!==i||move){return}
  const u=mat.uniforms;u.b.value=o.t;u.pb.value.copy(v3(i));u.dir.value=was?-1:1;u.kind.value=KIND[n];shape(false);await new Promise(ok=>fade={t:0,dur:calm?.01:n==='svetla'?.4:1.3,ok});if(at===i)settle(i)}finally{busy=0}}
let busy=0;for(const n in KIND)$(n).onclick=()=>change(n);
function leave(){token++;move=null;if(fade){const f=fade;fade=null;at=-1;f.ok()}at=-1;cur='';yawT=null;zoom=zoomT=1;label();size()}

/* pogled odozgo */
const topT=new Promise((ok,no)=>new THREE.TextureLoader().load('pano/odozgo.jpg',ok,undefined,no)),plate=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({toneMapped:false}));const over=new THREE.Scene(),ortho=new THREE.OrthographicCamera(-1,1,1,-1,0,2);plate.position.z=-1;over.add(plate);over.background=new THREE.Color('#fff');
const topCam=new THREE.PerspectiveCamera(TOP.fov,TOP.asp,.1,100);topCam.position.set(...TOP.p);topCam.lookAt(...TOP.t);topCam.updateMatrixWorld();
let pw=1,ph=1,py=0;
function lens(){const a=cam.aspect;cam.fov=Math.min(76,2*Math.atan(Math.tan(44*PI/180)/a)*180/PI)*zoom;cam.updateProjectionMatrix();dirty=1}
function size(){const w=innerWidth,h=innerHeight;gl.setSize(w,h,false);cam.aspect=w/h;lens();
  const room=h-170,k=Math.min(room,w/TOP.asp*1.06);ph=k/h;pw=k*TOP.asp/w;py=6/h;plate.scale.set(2*pw,2*ph,1);plate.position.y=py;dirty=1}

/* kontrole */
const ray=new THREE.Raycaster(),ptr=new Map();let moved=0,pinch=0,downAt=0,lastAt=0,speed=0;const FL=new THREE.Plane(new THREE.Vector3(0,1,0),-.03);
const toFloor=(cx,cy)=>{const x=cx/innerWidth*2-1,y=1-cy/innerHeight*2;if(at<0){if(Math.abs(x/pw)>1||Math.abs((y-py)/ph)>1)return null;ray.setFromCamera(new THREE.Vector2(x/pw,(y-py)/ph),topCam);return ray.intersectObject(flat,false)[0]?.point}
  ray.setFromCamera(new THREE.Vector2(x,y),cam);for(const i of next[at]){const q=ray.ray.intersectPlane(FL,new THREE.Vector3());if(q&&Math.hypot(q.x-spots[i][0],q.z-spots[i][1])<.24&&!ray.intersectObject(flat,false).some(h=>h.distance<q.distanceTo(cam.position)-.1))return q}
  return ray.intersectObjects([flat,roof],false)[0]?.point};
const zone=(x,z)=>x<2.4&&z<2.63?'Kupatilo':x<2.4&&z<6.5?'Spavaća soba':x<2.3?'Terasa':null;
function near(x,z){const r=zone(x,z);let b=0,bd=1e9;spots.forEach(([a,c,n],i)=>{const inside=['Kupatilo','Spavaća soba','Terasa'].includes(n)?n:null;if(inside!==r)return;const d=Math.hypot(a-x,c-z);if(d<bd){bd=d;b=i}});return b}
const wantYaw=(i,x,z)=>{const r=rooms.find(r=>r[0]===spots[i][2]);return Math.hypot(x-spots[i][0],z-spots[i][1])>1?yawTo(spots[i][0],spots[i][1],x,z):yawTo(spots[i][0],spots[i][1],r[2],r[3])};
const slop=e=>e.pointerType==='mouse'?5:10;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=ptr.size>1?99:0;pinch=0;speed=0;downAt=e.timeStamp;gy=yaw;gp=pitch};
canvas.onpointermove=e=>{const o=ptr.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);if(at<0||moved<slop(e))return;
  if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)setZoom(zoomT*pinch/d);pinch=d;return}
  const s=cam.fov*PI/180/innerHeight;yawT=null;spin=0;if(move)move.free=1;const g=.85*s,dt=Math.max(4,e.timeStamp-lastAt);lastAt=e.timeStamp;speed=dt>60?0:speed*.6+.4*dx*g/dt;gy+=dx*g;gp=Math.max(-1.2,Math.min(1.2,gp+dy*g));dirty=1};
canvas.onpointercancel=e=>ptr.delete(e.pointerId);
canvas.onpointerup=e=>{if(!ptr.delete(e.pointerId)||ptr.size)return;
  if(moved>=slop(e)){if(e.timeStamp-lastAt<50&&!calm)gy+=Math.max(-.07,Math.min(.07,speed*70));return} // samo kratko, meko zaustavljanje
  if(move||fade||e.timeStamp-downAt>450)return;const p=toFloor(e.clientX,e.clientY);if(!p)return;
  if(at<0){const i=near(p.x,p.z);enter(i,wantYaw(i,p.x,p.z));return}
  // klik na pod je tačno jedan korak u tom pravcu; klik na zid ili nameštaj ne radi ništa
  if(p.y>.12)return;const n=next[at].find(n=>Math.hypot(p.x-spots[n][0],p.z-spots[n][1])<.24)??ahead(yawTo(spots[at][0],spots[at][1],p.x,p.z),.7);if(n!==null)go(n)};
const setZoom=z=>{zoomT=Math.max(.6,Math.min(1.1,z));dirty=1};
canvas.addEventListener('wheel',e=>{e.preventDefault();if(at>=0)setZoom(zoomT*(1+Math.max(-60,Math.min(60,e.deltaY))*.0007))},{passive:false});
function ahead(a,lim=1.1){let b=null,bd=lim;for(const n of next[at]){const d=Math.abs(turn(a,yawTo(spots[at][0],spots[at][1],spots[n][0],spots[n][1])));if(d<bd){bd=d;b=n}}return b}
const keys=new Set();
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||at<0)return;const c=e.code;if(c==='Escape')return leave();const t={ArrowLeft:1,KeyA:1,ArrowRight:-1,KeyD:-1}[c],f={ArrowUp:0,KeyW:0,ArrowDown:PI,KeyS:PI}[c];
  if(t){keys.add(t);yawT=null;spin=0;if(move)move.free=1;e.preventDefault()}else if(f!==undefined){e.preventDefault();if(!move&&!fade&&!e.repeat){const n=ahead(yaw+f);if(n!==null)go(n)}}});
addEventListener('keyup',e=>{const t={ArrowLeft:1,KeyA:1,ArrowRight:-1,KeyD:-1}[e.code];keys.delete(t)});addEventListener('blur',()=>keys.clear());
$('rooms').innerHTML=rooms.map((r,i)=>`<button data-i="${i}">${r[0]}</button>`).join('');
$('rooms').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=rooms[b.dataset.i],s=spots[r[1]];go(r[1],yawTo(s[0],s[1],r[2],r[3]));b.scrollIntoView({block:'nearest',inline:'center'})};
$('top').onclick=leave;

let last=0;
function frame(t){const dt=Math.min(.05,(t-last)/1000);last=t;
  if(keys.size&&at>=0){for(const k of keys)gy+=k*1.1*dt;dirty=1}
  if(yawT!==null){const d=turn(yaw,yawT);if(calm){yaw=yawT;yawT=null}else{spin+=(Math.max(-1.3,Math.min(1.3,d*2.4))-spin)*Math.min(1,dt*6);yaw+=spin*dt;pitch+=(-.1-pitch)*Math.min(1,dt*1.5);if(Math.abs(d)<.004&&Math.abs(spin)<.02&&!move){yawT=null;spin=0}}gy=yaw;gp=pitch;dirty=1}
  else if(Math.abs(gy-yaw)+Math.abs(gp-pitch)>1e-4){const k=1-Math.exp(-dt*(calm?200:20));yaw+=(gy-yaw)*k;pitch+=(gp-pitch)*k;dirty=1}
  if(Math.abs(zoomT-zoom)>1e-4){zoom+=(zoomT-zoom)*(1-Math.exp(-dt*12));lens()}
  if(move)step(dt);
  if(fade){fade.t=Math.min(1,fade.t+dt/fade.dur);const k=fade.t;mat.uniforms.k.value=k*k*(3-2*k);dirty=1;if(k===1){const f=fade;fade=null;f.ok()}}
  if(dirty){dirty=0;if(at<0)gl.render(over,ortho);else{cam.rotation.set(pitch,yaw,0);gl.render(scene,cam)}}
  requestAnimationFrame(frame)}
addEventListener('resize',size);
topT.then(t=>{plate.material.map=t;plate.material.needsUpdate=true;label();size();cover(false);requestAnimationFrame(frame);[0,4].forEach(i=>pano(key(i)))}).catch(()=>{$('msg').textContent='Tura nije mogla da se učita. Osveži stranicu.'});
window.tura={get at(){return at},get yaw(){return yaw},get cur(){return cur},get moving(){return !!(move||fade||busy)},get fov(){return cam.fov},set yaw(v){yaw=gy=v;yawT=null;spin=0;dirty=1},get pos(){return cam.position},spots,links,topCam,toFloor,S};
