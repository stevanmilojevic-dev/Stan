/* Tura: 360° renderi (pano/STANJE/N.webp) projektovani na geometriju stana, pa prelaz između tačaka izgleda kao hod.
   STANJE su tri cifre: zavese navučene, roletne spuštene, svetla upaljena. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {build,X,ZS,H} from './model.js';
const $=i=>document.getElementById(i),PI=Math.PI,EYE=1.5,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// tačke snimanja [x, z, soba]; moraju da se poklope sa renderom
const spots=[[3.3,1.55,'Ulaz'],[3.3,2.7,'Ulaz'],[4.4,2.92,'Hodnik'],[5.2,2.92,'Hodnik'],[6.0,2.92,'Hodnik'],[6.9,2.92,'Hodnik'],[7.9,2.92,'Hodnik'],[8.95,2.92,'Trpezarija'],[8.95,1.75,'Kuhinja'],[9.9,1.05,'Kuhinja'],[10.95,1.05,'Kuhinja'],[10.2,3.45,'Trpezarija'],[8.72,3.9,'Dnevna soba'],[8.68,4.95,'Dnevna soba'],[8.66,5.83,'Dnevna soba'],[9.6,6.05,'Dnevna soba'],[6.62,4.05,'Dečija soba'],[6.55,4.98,'Dečija soba'],[2.6,2.9,'Hodnik'],[2.62,3.95,'Spavaća soba'],[2.6,5.0,'Spavaća soba'],[2.55,6.0,'Spavaća soba'],[1.3,2.6,'Kupatilo'],[6.1,1.55,'Gostinsko kupatilo'],[8.6,7.4,'Terasa'],[9.65,7.75,'Terasa'],[7.45,7.85,'Terasa'],[6.3,7.9,'Terasa'],[5.2,8.1,'Terasa'],[4.05,8.2,'Terasa'],[2.9,8.1,'Terasa']];
const TER=24,isTer=i=>i>=24; // terasa: tamo se roletne ne spuštaju
const DARK=new Set([2,3,22,23]); // odavde se ne vidi nijedan prozor, pa zavese ne menjaju sliku
// prolazi između susednih tačaka, svaki je jedan korak (nijedan ne ide kroz nameštaj)
const links=[[0,1],[1,2],[1,18],[2,3],[3,4],[4,5],[4,23],[5,6],[5,16],[6,7],[7,8],[8,9],[9,10],[7,11],[7,12],[12,13],[13,14],[14,15],[14,24],[16,17],[18,19],[19,20],[20,21],[18,22],[24,25],[24,26],[26,27],[27,28],[28,29],[29,30]];
// dugmad: soba, tačka, pravac pogleda (x, z)
const rooms=[['Ulaz',0,4.27,1.81],['Kuhinja',8,10.7,.5],['Trpezarija',7,11,1.9],['Dnevna soba',12,11.6,5.6],['Terasa',TER,3.5,8.3],['Spavaća soba',19,.3,5.6],['Dečija soba',16,4.1,5.4],['Kupatilo',22,.3,2.69],['Gostinsko kupatilo',23,7.1,1.73]];
// odakle se gleda pogled odozgo (ista kamera kao u renderu)
const TOP={p:[9.3,17,15],t:[5.95,.3,4.6],fov:36,asp:1.5};

const next=spots.map(()=>[]);for(const[a,b]of links){next[a].push(b);next[b].push(a)}
const canvas=$('view'),gl=new THREE.WebGLRenderer({canvas,antialias:true});
gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.outputColorSpace=THREE.LinearSRGBColorSpace; // slike su već obrađene
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,200);cam.rotation.order='YXZ';

/* geometrija stana, samo kao oblik na koji padaju slike */
const {buckets,m,parts}=build(null),skip=new Set([m.glass,m.smoke,m.shower,m.smokeB,m.glassy,...Object.values(parts)]),solidG=[],openG=[];
for(const[k,g]of buckets)if(!skip.has(k)){solidG.push(...g);if(k!==m.lintel&&k!==m.railC)openG.push(...g)}
const mat=new THREE.ShaderMaterial({side:2,uniforms:{a:{value:null},b:{value:null},da:{value:null},db:{value:null},pa:{value:new THREE.Vector3()},pb:{value:new THREE.Vector3()},k:{value:0},kind:{value:0},dir:{value:1},sheer:{value:0}},
 vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D a,b;uniform samplerCube da,db;uniform vec3 pa,pb;uniform float k,dir,sheer;uniform int kind;varying vec3 w;
 vec3 s(sampler2D t,vec3 d){d=normalize(d);float u=atan(d.x,-d.z)/6.2831853+.5;return textureLod(t,vec2(u,asin(clamp(d.y,-1.,1.))/3.14159265+.5),0.).rgb;}
 // da li tačka snimanja stvarno vidi ovo mesto
 float sees(samplerCube c,vec3 d){float l=length(d);vec3 n=d/l,e=normalize(abs(n.y)>.9?cross(n,vec3(1,0,0)):cross(n,vec3(0,1,0)))*.007,f=cross(n,e);
  float m=min(textureLod(c,n,0.).r,min(min(textureLod(c,n+e,0.).r,textureLod(c,n-e,0.).r),min(textureLod(c,n+f,0.).r,textureLod(c,n-f,0.).r)));
  // na kosim površinama ivični uzorci su prirodno bliži, zato je prag širi
  return 1.-smoothstep(.05,.14,l-m-.03*l);}
 // mesto koje ne vidi nijedna tačka: uzmi najbliži susedni deo iste površine umesto pogrešnog predmeta
 bool fill(sampler2D t,samplerCube c,vec3 d,float o,inout vec3 r){float sn=sin(o),cs=cos(o),l=length(d);vec3 e=vec3(d.x*cs-d.z*sn,d.y,d.x*sn+d.z*cs);float q=textureLod(c,e/l,0.).r;if(abs(q-l)>.05+.12*l)return false;r=s(t,e);return true;}
 // presek pogleda sa ravni prozora na dubini z0; xy = 0..1 u pravougaoniku r, ili -1
 vec2 hit(vec3 d,float z0,vec4 r,bool thru){float t=(z0-pa.z)/d.z;if(t<=0.||(t>1.01&&!thru))return vec2(-1);vec3 p=pa+d*t;vec2 q=(p.xy-r.xy)/(r.zw-r.xy);return q.x<0.||q.x>1.||q.y<0.||q.y>1.?vec2(-1):q;}
 bool find(vec3 d,float z0,float pad,float y0,float y1,int n,bool thru,out vec2 q,out vec4 r){vec2 W[4];W[0]=vec2(1.27,3.09);W[1]=vec2(5.25,7.07);W[2]=vec2(9.4,11.22);W[3]=vec2(8.15,9.02);
  for(int i=0;i<n;i++){r=vec4(W[i].x-pad,y0,W[i].y+pad,y1);q=hit(d,z0,r,thru);if(q.x>=0.)return true;}return false;}
 vec3 F(vec3 d){return dir>0.?s(b,d):s(a,d);} // slika u kojoj je zastor zatvoren
 vec3 O(vec3 d){return dir>0.?s(a,d):s(b,d);}
 // presek pogleda sa ramom krila zakrenutim za th; l je mesto na krilu (0..širina, visina, debljina)
 bool wing(vec3 d,float hx,float sg,float th,bool dr,inout float tb,out vec3 l,out vec3 nn){float cs=cos(th),sn=sin(th);vec2 ax=vec2(sg*cs,sn),az=vec2(-sn,sg*cs);if(sg<0.)az=-az;az*=sg;vec2 o=pa.xz-vec2(hx,dr?6.68:6.72);
  vec3 ro=vec3(dot(o,ax),pa.y,dot(o,az)),rd=vec3(dot(d.xz,ax),d.y,dot(d.xz,az)),iv=1./(rd+vec3(1e-6));bool hit_=false;float W=dr?.77:.905,Y0=dr?.02:.017,Y1=dr?2.245:2.295,Q=dr?.06:.055,T=dr?.024:.034;
  for(int j=0;j<4;j++){vec3 A=j==0?vec3(0,Y0,-T):j==1?vec3(W-Q,Y0,-T):j==2?vec3(Q,Y0,-T):vec3(Q,Y1-Q,-T),B=j==0?vec3(Q,Y1,T):j==1?vec3(W,Y1,T):j==2?vec3(W-Q,Y0+Q,T):vec3(W-Q,Y1,T);
   vec3 p=(A-ro)*iv,q=(B-ro)*iv,lo=min(p,q),hi=max(p,q);float t0=max(lo.x,max(lo.y,lo.z)),t1=min(hi.x,min(hi.y,hi.z));if(t0<t1&&t0>0.&&t0<tb){tb=t0;l=ro+rd*t0;nn=step(vec3(t0-1e-6),lo);if(nn.x>0.||nn.y>0.)nn.z=0.;hit_=true;}}
  return hit_;}
 void main(){vec3 d=w-pa;vec3 c=s(a,d);
  if(kind==1){float g=k; // hod
   if(k>0.){float va=sees(da,d),vb=sees(db,w-pb);float x=(1.-k)*(va+.002),y=k*(vb+.002);g=y/(x+y);c=mix(c,s(b,w-pb),g);
    if(max(va,vb)<.5){vec3 h=c;for(int i=1;i<6;i++){float o=float(i*i)*.012+.03;if(k<.5?(fill(a,da,d,o,h)||fill(a,da,d,-o,h)):(fill(b,db,w-pb,o,h)||fill(b,db,w-pb,-o,h)))break;}c=mix(h,c,smoothstep(.0,.5,max(va,vb)));}}}
  else if(kind>1){c=mix(c,s(b,d),k);vec2 q;vec4 r;float z=dir>0.?k:1.-k; // z: koliko je zastor zatvoren
   bool thru=sheer>.5&&abs(w.z-6.455)<.05; // roletna iza navučene zavese: meka senka kroz tkaninu
   if(kind==3&&find(d,6.83,-.016,.012,2.3,thru?3:4,thru,q,r)){ // lamele klize naniže zajedno sa donjom ivicom
    float h=r.w-r.y,sl=h/44.,e=1.-z,aa=thru?.05:.004+.6*fwidth(q.y);vec3 p=vec3(mix(r.x,r.z,q.x),r.y+q.y*h-mod(e*h,sl),6.83);
    float on=smoothstep(e-aa,e+aa,q.y),rail=smoothstep(.022+aa,.022-aa,abs(q.y-e-.018))*step(.002,z)*step(.002,e)*(thru?0.:1.);
    vec3 o=O(d),f=thru?F(d):F(p-pa)*(1.-.4*rail);vec3 v=mix(o,f,mix(on,z,thru?.35:0.));vec2 m=min(q,1.-q);c=thru?mix(c,v,smoothstep(0.,.07,m.x)*smoothstep(0.,.07,m.y)):v;}
   if(kind==5){ // krilo prozora se okreće oko šarki
    float tc=1.005,to=1.005,tm=1.005;vec3 l,n,lm;float sd=1.,hx=0.;bool edge=false,door=false;
    for(int i=0;i<4;i++){bool dr=i==3;float sg=i==0?-1.:1.,h=i==0?3.085:i==1?5.255:i==2?9.405:8.205,th=dr?-1.6208:1.5708;if(wing(d,h,sg,0.,dr,tc,l,n))tc=min(tc,1.);if(wing(d,h,sg,th,dr,to,l,n))to=min(to,1.);if(wing(d,h,sg,z*th,dr,tm,l,n)){lm=l;sd=sg;hx=h;door=dr;edge=abs(n.z)<.5;}}
    if(tm<1.005){vec3 pc=vec3(hx+sd*lm.x,lm.y,6.72+sd*lm.z)-pa,po=vec3(hx-lm.z,lm.y,6.72+lm.x)-pa;pc.z=6.72+sign(pa.z-6.72)*.034-pa.z;if(door){pc.z=6.68+sign(pa.z-6.68)*.024-pa.z;po=vec3(8.205-.05*lm.x+.99875*lm.z,lm.y,6.68-.99875*lm.x-.05*lm.z)-pa;}c=mix(O(pc)*(edge?.92:1.),F(po),(edge?z*z*z:z)*sees(da,po));}
    else if(tc<1.005)c=F(d);else if(to<1.005)c=O(d);}
   if(kind==4&&find(d,6.455,.03,.015,2.56,3,false,q,r)){ // tkanina klizi sa obe strane ka sredini, nabori se šire
    float u=1.-abs(q.x*2.-1.),mid=sin(3.14159*z),v=1.-q.y,cw=mix(.17,1.,z)-dir*mid*.05*v*v+mid*.01*sin(z*16.+v*4.);cw=max(cw,.17*step(z,.999)+step(.999,z));
    float un=min(u/cw,1.),qx=q.x<.5?un*.5:1.-un*.5;vec3 p=vec3(mix(r.x,r.z,qx),r.y+q.y*(r.w-r.y),6.455)-pa,own=F(d);float hw=(r.z-r.x)*.5;
    vec3 f=mix(own,F(p),sees(da,p));f*=1.-.16*mid*smoothstep(.09/hw,0.,cw-u);
    float aa=.006+fwidth(u),on=smoothstep(cw+aa,cw-aa,u)*smoothstep(0.,.1,z);c=mix(O(d),f,max(on,step(.999,z)));}}
  gl_FragColor=vec4(c,1.);}`});
const flat=new THREE.Mesh(mergeGeometries(solidG),mat),flatTop=new THREE.Mesh(mergeGeometries(openG),mat),roof=new THREE.Mesh(new THREE.BoxGeometry(X+.5,.2,ZS+.25).translate(X/2,H+.1,(ZS-.25)/2),mat),out=new THREE.Mesh(new THREE.SphereGeometry(60,48,24).translate(6,1.5,4.5),mat);
const world=new THREE.Group();world.add(flat,roof,out);scene.add(world);
// zavese i roletne: oblik zavisi od stanja
const part=(k,on)=>{const q=new THREE.Mesh(mergeGeometries(buckets.get(k)),mat);q.userData.on=on;world.add(q);return q};
const movable=[part(parts.sheerO,()=>!S.zavese),part(parts.sheerC,()=>S.zavese),part(parts.shut,()=>S.roletne),part(parts.winC,()=>!S.prozori),part(parts.winO,()=>S.prozori)];
const shape=v=>movable.forEach(q=>q.visible=v&&!!q.userData.on());
// daljine iz tačke snimanja, da se pri hodu slika ne razvlači preko nameštaja
const distM=new THREE.ShaderMaterial({side:2,uniforms:{o:{value:new THREE.Vector3()}},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 o;varying vec3 w;void main(){gl_FragColor=vec4(length(w-o),0.,0.,1.);}'});
const dist=new Map(); // najviše tri kocke, ponovo se koriste
function depth(n){const i=n+'/'+S.zavese+S.roletne+S.prozori;let c=dist.get(i);if(c){dist.delete(i);dist.set(i,c);return c.texture}
  if(dist.size>2){const[k,o]=dist.entries().next().value;dist.delete(k);c=o}else c=new THREE.WebGLCubeRenderTarget(512,{type:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  const cc=new THREE.CubeCamera(.03,150,c);cc.position.copy(v3(n));distM.uniforms.o.value.copy(cc.position);const vis=marks.map(g=>g.visible);marks.forEach(g=>g.visible=false);scene.overrideMaterial=distM;cc.update(gl,scene);scene.overrideMaterial=null;marks.forEach((g,j)=>g.visible=vis[j]);dist.set(i,c);return c.texture}

/* krugovi na podu */
const ringM=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.8,depthWrite:false}),fillM=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.22,depthWrite:false});
const marks=spots.map(([x,z],i)=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.RingGeometry(.125,.15,48),ringM),new THREE.Mesh(new THREE.CircleGeometry(.125,48),fillM));g.rotation.x=-PI/2;g.position.set(x,.03,z);g.visible=false;scene.add(g);return g});

/* stanje stana */
const S={zavese:0,roletne:0,svetla:1,prozori:0};
const code=i=>`${DARK.has(i)?0:S.zavese}${isTer(i)?0:S.roletne}${S.svetla}${S.prozori&&!DARK.has(i)?'w':''}`,key=i=>code(i)+'/'+i;

/* slike: prvo manja, pa puna; dekodiranje je van glavne niti */
const loader=new THREE.ImageBitmapLoader();loader.setOptions({imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});
const plain=new THREE.TextureLoader(); // rezerva za starije pregledače
const cache=new Map();
// računar: 4K u hodu, 8K kad staneš; telefon: 2K u hodu, 4K kad staneš
const BIG=gl.capabilities.maxTextureSize>=8192&&!matchMedia('(pointer:coarse)').matches,WALK=BIG?'-m':'-s',REST=BIG?'':'-m';
const load=u=>new Promise((ok,no)=>loader.load(u,b=>{const t=new THREE.Texture(b);t.flipY=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=THREE.RepeatWrapping;t.needsUpdate=true;ok(t)},undefined,()=>plain.load(u,t=>{t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=THREE.RepeatWrapping;ok(t)},undefined,no)));
const still=async()=>{while(move||fade)await new Promise(r=>setTimeout(r,60))};
function pano(q){let o=cache.get(q);if(!o){o={};o.ready=load(`pano/${q}${WALK}.webp`).then(t=>{if(!o.t)o.t=t;else free(t)});o.ready.catch(()=>cache.delete(q));cache.set(q,o)}return o}
const free=t=>{t.dispose();t.image?.close?.()};
function sharp(q){const o=pano(q);o.full??=o.ready.then(()=>load(`pano/${q}${REST}.webp`)).then(async t=>{await still();if(cache.get(q)!==o)return free(t);gl.initTexture(t);const old=o.t;o.t=t;o.big=1;if(cur===q){mat.uniforms.a.value=mat.uniforms.b.value=t;dirty=1}free(old)}).catch(()=>{o.full=null});return o.full}
// u memoriji ostaju samo trenutna tačka i susedi
function trim(){if(move||fade)return;const keep=new Set([cur,...next[at].map(key)]);for(const[q,o]of cache)if((!keep.has(q)||o.big&&q!==cur)&&o.t){free(o.t);cache.delete(q);if(keep.has(q))pano(q)}}

let at=-1,cur='',yaw=0,pitch=0,yawT=null,move=null,fade=null,dirty=1,gy=0,gp=0,spin=0,zoom=1,zoomT=1,token=0,idle=0;
const yawTo=(x,z,a,b)=>Math.atan2(x-a,z-b),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const v3=i=>new THREE.Vector3(spots[i][0],EYE,spots[i][1]);

function label(){$('room').textContent=at<0?'Klikni na mesto u stanu gde želiš da uđeš':spots[at][2];
  document.querySelectorAll('#rooms button').forEach((b,i)=>b.setAttribute('aria-pressed',at>=0&&rooms[i][0]===spots[at][2]));
  canvas.classList.toggle('in',at>=0);$('top').hidden=$('kuca').hidden=at<0;marks.forEach((g,i)=>g.visible=at>=0&&!move&&next[at].includes(i));
  $('svetla').textContent=S.svetla?'Ugasi svetla':'Upali svetla';$('zavese').textContent=S.zavese?'Skloni zavese':'Navuci zavese';$('roletne').textContent=S.roletne?'Podigni roletne':'Spusti roletne';$('roletne').disabled=isTer(at);$('prozori').textContent=S.prozori?'Zatvori prozore':'Otvori prozore';dirty=1}
function settle(i){at=i;cur=key(i);const u=mat.uniforms;u.a.value=u.b.value=pano(cur).t;u.pa.value.copy(v3(i));u.k.value=0;u.kind.value=0;shape(true);cam.position.copy(v3(i));label();
  clearTimeout(idle);idle=setTimeout(()=>{if(at<0||move||fade)return;trim();sharp(cur);next[i].forEach(n=>pano(key(n)));if(!move)depth(i)},120)}
const fail=()=>{$('room').textContent='Slika se nije učitala, probaj ponovo'};
async function enter(i,look){const my=++token;cover(true);$('msg').textContent='Ulazim…';if(isTer(i))S.roletne=0;try{await pano(key(i)).ready}catch{if(my===token){cover(false);fail()}return}if(my!==token)return;
  zoom=zoomT=1;yaw=gy=look;pitch=gp=-.1;yawT=null;spin=0;settle(i);size();cover(false)}
const cover=v=>$('load').classList.toggle('off',!v);
function path(a,b){const q=[a],from={[a]:-1};for(const c of q)for(const n of next[c])if(!(n in from)){from[n]=c;q.push(n)}const r=[];for(let c=b;c!==a;c=from[c])r.push(c);return r.reverse()}

/* hod: jedna neprekidna putanja kroz tačke; novi klik u hodu samo menja ostatak puta */
async function go(i,look=null){if(at<0)return enter(i,look??0);const my=++token;
  while(fade||busy)await new Promise(r=>setTimeout(r,30));if(my!==token||at<0)return;
  // na terasu i sa nje se ide kroz balkonska vrata: prvo se podigne roletna, pa se otvore
  if(isTer(i)!==isTer(move?move.q[move.q.length-1]:at)&&(!S.prozori||S.roletne)){await press('prozori');if(my!==token||at<0||!S.prozori)return}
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
const KIND={svetla:2,roletne:3,zavese:4,prozori:5};
async function change(n){if(fade||busy)return;busy=1;try{while(move)await new Promise(r=>setTimeout(r,40));if(at<0||(n==='roletne'&&isTer(at)))return;
  const i=at,old=cur,was=S[n];S[n]=+!was;const q=key(i),o=pano(q);label();try{await o.ready}catch{S[n]=was;label();return fail()}
  if(cache.get(old)?.big)await Promise.race([sharp(q),new Promise(r=>setTimeout(r,600))]);
  if(at!==i||move)return;if(q===old){settle(i);return}
  const u=mat.uniforms;u.b.value=o.t;u.pb.value.copy(v3(i));u.da.value=depth(i);u.dir.value=was?-1:1;u.kind.value=KIND[n];u.sheer.value=S.zavese;shape(true);if(n==='zavese')movable[0].visible=movable[1].visible=false;if(n==='roletne')movable[2].visible=false;if(n==='prozori')movable[3].visible=movable[4].visible=false;await new Promise(ok=>fade={t:0,dur:calm?.01:{svetla:.4,roletne:3,zavese:2.4,prozori:2}[n],motor:n==='roletne',ok});if(at===i)settle(i)}finally{busy=0}}
// prozor ne može da se otvori kroz spuštenu roletnu ili navučenu zavesu, pa se one prvo sklone (i obrnuto)
async function press(n){if(fade||busy)return;if(n==='prozori'&&!S.prozori){if(S.zavese)await change('zavese');if(S.roletne)await change('roletne');if(S.zavese||S.roletne)return}if((n==='zavese'||n==='roletne')&&S.prozori&&!S[n]){await change('prozori');if(S.prozori)return}await change(n)}
let busy=0;for(const n in KIND)$(n).onclick=()=>press(n);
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
const toFloor=(cx,cy)=>{const x=cx/innerWidth*2-1,y=1-cy/innerHeight*2;if(at<0){if(Math.abs(x/pw)>1||Math.abs((y-py)/ph)>1)return null;ray.setFromCamera(new THREE.Vector2(x/pw,(y-py)/ph),topCam);return ray.intersectObject(flatTop,false)[0]?.point}
  ray.setFromCamera(new THREE.Vector2(x,y),cam);for(const i of next[at]){const q=ray.ray.intersectPlane(FL,new THREE.Vector3());if(q&&Math.hypot(q.x-spots[i][0],q.z-spots[i][1])<.24&&!ray.intersectObject(flat,false).some(h=>h.distance<q.distanceTo(cam.position)-.1))return q}
  return ray.intersectObjects([flat,roof],false)[0]?.point};
const zone=(x,z)=>z>6.7?'Terasa':z>3.45?(x<3.91?'Spavaća soba':x<7.85?'Dečija soba':null):x<1.99?'Kupatilo':x>4.66&&x<7.33&&z<2.38?'Gostinsko kupatilo':null;
function near(x,z){const r=zone(x,z);let b=0,bd=1e9;spots.forEach(([a,c],i)=>{if(zone(a,c)!==r)return;const d=Math.hypot(a-x,c-z);if(d<bd){bd=d;b=i}});return b}
const wantYaw=(i,x,z)=>{const r=rooms.find(r=>r[0]===spots[i][2]);return !r||Math.hypot(x-spots[i][0],z-spots[i][1])>1?yawTo(spots[i][0],spots[i][1],x,z):yawTo(spots[i][0],spots[i][1],r[2],r[3])};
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

// roletna: kratko ubrza, ide ravnomerno, pa meko stane
const motor=t=>{const e=.12,v=1/(1-e);return t<e?v*t*t/(2*e):t>1-e?1-v*(1-t)*(1-t)/(2*e):v*(t-e/2)};
let last=0;
function frame(t){const dt=Math.min(.05,(t-last)/1000);last=t;
  if(keys.size&&at>=0){for(const k of keys)gy+=k*1.1*dt;dirty=1}
  if(yawT!==null){const d=turn(yaw,yawT);if(calm){yaw=yawT;yawT=null}else{spin+=(Math.max(-1.3,Math.min(1.3,d*2.4))-spin)*Math.min(1,dt*6);yaw+=spin*dt;pitch+=(-.1-pitch)*Math.min(1,dt*1.5);if(Math.abs(d)<.004&&Math.abs(spin)<.02&&!move){yawT=null;spin=0}}gy=yaw;gp=pitch;dirty=1}
  else if(Math.abs(gy-yaw)+Math.abs(gp-pitch)>1e-4){const k=1-Math.exp(-dt*(calm?200:20));yaw+=(gy-yaw)*k;pitch+=(gp-pitch)*k;dirty=1}
  if(Math.abs(zoomT-zoom)>1e-4){zoom+=(zoomT-zoom)*(1-Math.exp(-dt*12));lens()}
  if(move)step(dt);
  if(fade){fade.t=Math.min(1,fade.t+dt/fade.dur);const k=fade.t;mat.uniforms.k.value=fade.motor?motor(k):k*k*(3-2*k);dirty=1;if(k===1){const f=fade;fade=null;f.ok()}}
  if(dirty){dirty=0;if(at<0)gl.render(over,ortho);else{cam.rotation.set(pitch,yaw,0);gl.render(scene,cam)}}
  requestAnimationFrame(frame)}
addEventListener('resize',size);
topT.then(t=>{plate.material.map=t;plate.material.needsUpdate=true;label();size();cover(false);requestAnimationFrame(frame);[0,12].forEach(i=>pano(key(i)))}).catch(()=>{$('msg').textContent='Tura nije mogla da se učita. Osveži stranicu.'});
window.tura={get k(){return fade?.t??1},get at(){return at},get yaw(){return yaw},get cur(){return cur},get moving(){return !!(move||fade||busy)},get fov(){return cam.fov},set yaw(v){yaw=gy=v;yawT=null;spin=0;dirty=1},get pos(){return cam.position},spots,links,topCam,toFloor,S,go};
