// Model stana: zidovi, stolarija i nameštaj, u metrima.
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

/* Mere su u metrima. x: zapad→istok 0–6.2, z: sever→jug 0–8.2, y: visina. */
export const X=6.17,Z=7.84,ZS=8.21,H=2.65,PI=Math.PI;
/* tek=null pravi laku verziju (za turu u pregledaču); tek=teksture.js pravi punu, za render. */
export function build(tek){
const lite=!tek;let sd=7;const T=tek||new Proxy({rnd:()=>(sd=sd*16807%2147483647)/2147483647},{get:(o,k)=>o[k]||(()=>new THREE.Texture())});
const seg=(n,l)=>lite?l:n;

/* ---------- materijali ---------- */
const std=(color,rough=.8,o={})=>new THREE.MeshStandardMaterial({color,roughness:rough,...o});
const tex=(map,rough=.8,o={})=>new THREE.MeshStandardMaterial({map,roughness:rough,...o});
const fab=(c,a=14)=>{const map=T.noise(c,a);return tex(map,.95,{bumpMap:map,bumpScale:.6})};
const glass=(color,opacity)=>new THREE.MeshPhysicalMaterial({color,opacity,transparent:true,roughness:.04,metalness:0,depthWrite:false,side:2});
const m={
 wall:std('#f1eeea',.92),hall:std('#d3cdbf',.92),ceil:std('#f7f5f2',.95),white:std('#f6f4f1',.45),trim:std('#f7f6f4',.6),
 floor:tex(T.floor(),.5),paper:tex(T.wallpaper(),.85),bathW:tex(T.stoneTile(),.38),bathF:tex(T.stone('#cfc9c0','#bdb5aa','#a79e92',1.3,6),.32),terF:tex(T.deck(),.7),
 splash:tex(T.stone('#e6ddd2','#cdbba6','#a88d72',1.7,22),.16),slat:tex(T.wood('#bca58c','#6f5742'),.55),brass:std('#c2a06a',.25,{metalness:1}),relief:std('#eae6df',.95),taupe:fab('#8b8078'),branch:std('#6a5138',.9),bloom:std('#efe4d6',.9,{side:2}),
 oak:tex(T.wood('#ad9379','#6d5540'),.55),walnut:tex(T.woodH('#5c3527','#2a140d'),.45),darkwood:tex(T.wood('#4a3f37','#241c17'),.55),
 cab:std('#cbc6bf',.55),grey:std('#bdb8b1',.7),top:std('#e9dfd3',.35),black:std('#191817',.4),metal:std('#24221f',.35,{metalness:.7}),chrome:std('#dcdcdc',.15,{metalness:1}),
 ceramic:std('#ffffff',.12),hob:std('#0b0b0c',.08),tv:std('#08080a',.12),marble:tex(T.marble(),.18),
 rug:tex(T.rug(),1),berber:tex(T.berber(),1),sofa:fab('#d9d3ca',11),sofaD:fab('#a3968a'),chaise:fab('#8f8f90',20),blue:fab('#5a7389'),green:fab('#8d9067'),
 bed:fab('#cfc5bb'),linen:fab('#ebe7e2',5),pink:fab('#cdb7a8',9),knit:tex(T.knit(),1),slate:std('#4d5d68',.6),
 coffee:new THREE.MeshPhysicalMaterial({color:'#3a120b',roughness:.06,clearcoat:1}),
 glass:glass('#e6f0f2',.13),smoke:glass('#4a3a2c',.32),shower:glass('#dfeae8',.2),mirror:std('#ffffff',.02,{metalness:1}),
 leaf:std('#5d7f45',.8,{side:2}),leaf2:std('#7f9c60',.8,{side:2}),flower:std('#6d55a8',.7,{side:2}),soil:std('#6d5444',1),
 darkwood2:std('#4a3f37',.6,{side:2}),
 paperW:tex(T.print(),.7),bag:std('#5a3323',.5),
 frame:std('#f4f3f1',.35),doorO:std('#f4f3f1',.35),doorC:std('#f4f3f1',.35),shut:std('#d9d7d2',.5),band:std('#2b2723',.9,{side:2}),drape:fab('#a1968a',12),sheerO:std('#f3f0eb',.9,{side:2}),sheerC:std('#f3f0eb',.9,{side:2}),
 glassO:glass('#e6f0f2',.13),glassC:glass('#e6f0f2',.13),glassy:glass('#f2f5f5',.2),smokeS:glass('#6a5a4c',.4),smokeB:glass('#2c2622',.45),
 trimW:std('#f3f1ed',.6),ceilw:std('#f4f2ee',.5),trackB:std('#1d1b1a',.45),face:std('#fff',1,{emissive:'#fff1dc',emissiveIntensity:2}),faceW:std('#fff',1,{emissive:'#ffd9a0',emissiveIntensity:2}),
 beige:std('#b3a48f',.5),beigeD:std('#e9e4dc',.5),kit:std('#c9c3ba',.45),ktop:tex(T.travStone(),.3),kstone:tex(T.travStone(),.35),panel:std('#b8a999',.62),lacq:std('#171514',.3),
 steel:std('#b9b6b1',.3,{metalness:1}),steelD:std('#8f877d',.32,{metalness:1}),bronze:std('#6d4a30',.35,{metalness:.8}),bronzeD:std('#4b4038',.4,{metalness:.6}),
 gloss:std('#2a1812',.08),walV:tex(T.wood('#5e3c29','#2b170e'),.42),oakL:tex(T.woodH('#b49a7e','#7b6147'),.55),wicker:tex(T.wicker(),.8),wickerL:tex(T.wicker(),.85),
 opal:std('#fffaf2',.25,{emissive:'#ffe9c8',emissiveIntensity:1}),globe:std('#fffaf2',.25,{emissive:'#ffe9c8',emissiveIntensity:1.5}),tubeL:std('#fff',.4,{emissive:'#ffe2b4',emissiveIntensity:2}),fil:std('#ffb060',.4,{emissive:'#ffa040',emissiveIntensity:3}),fire:std('#ff9a40',1,{emissive:'#ff8a30',emissiveIntensity:3,side:2}),
 wax:std('#eadfce',.55),stoneV:std('#d8d0c4',.85),ethnic:tex(T.ethnic(),.8),bronzeV:std('#5a4636',.5),slate2:std('#4b4a4d',.6),paperS:std('#f1eee8',.8),amber:std('#4a2412',.15),
 sage:std('#66776d',.38),velvet:fab('#35433c',6),velT:fab('#a08d82',8),terra:fab('#8b6353',9),greenK:fab('#48594e',22),boucle:tex(T.boucle(),1),quilt:fab('#a38d81',8),herring:tex(T.herring(),1),
 leather:std('#4a3d34',.45),stoneT:tex(T.stone('#a89a88','#86786a','#6e6053',1.1,14),.35),gmar:tex(T.gmarble(),.1),mural:std('#d8c4ac',.8),grass:tex(T.grass(),.8),
 brown:std('#503a30',.5),marble2:tex(T.stone('#f1efec','#dcd8d2','#a9a39c',1.4,9),.15),bathS:tex(T.stoneTile(),.35),
 ledw:std('#fff',1,{emissive:'#fff1dc',emissiveIntensity:2}),
 led:std('#fff',1,{emissive:'#ffc98a',emissiveIntensity:2}),bulb:std('#fff',1,{emissive:'#ffe1b8',emissiveIntensity:1.5}),
};

/* ---------- graditelj: sve se spaja po materijalu ---------- */
const buckets=new Map();let M=new THREE.Matrix4();
function put(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,ownUV=false){
  let g=geo.index?geo.toNonIndexed():geo.clone();
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z));
  if(!ownUV){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
      u[i*2]=a>b&&a>=c?p.getZ(i):p.getX(i);u[i*2+1]=b>=a&&b>=c?p.getZ(i):p.getY(i)}
    g.setAttribute('uv',new THREE.BufferAttribute(u,2))}
  g.applyMatrix4(M);for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  if(!buckets.has(mat))buckets.set(mat,[]);buckets.get(mat).push(g);
}
const at=(x,z,ry,fn,y=0)=>{const o=M;M=o.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z));fn();M=o};
const box=(mat,x0,x1,y0,y1,z0,z1,r=0)=>{const w=x1-x0,h=y1-y0,d=z1-z0;put(r&&!lite?new RoundedBoxGeometry(w,h,d,5,Math.min(r,w/2.01,h/2.01,d/2.01)):new THREE.BoxGeometry(w,h,d),mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)};
const cyl=(mat,x,y0,y1,z,r,r2=r,s=seg(48,12))=>put(new THREE.CylinderGeometry(r2,r,y1-y0,s),mat,x,(y0+y1)/2,z);
const ball=(mat,x,y,z,a,b=a,c=a)=>put(new THREE.SphereGeometry(1,seg(48,a>.06?32:12),seg(32,a>.06?24:8)).scale(a,b,c),mat,x,y,z);

const wall=(x0,x1,z0,z1,y0=0,y1=H,mat=m.wall)=>{box(mat,x0,x1,y0,y1,z0,z1);};
const plane=(mat,w,h,x,y,z,ry)=>put(new THREE.PlaneGeometry(w,h),mat,x,y,z,0,ry);
const pillow=(mat,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{const n=seg(36,8),g=new THREE.BoxGeometry(2,2,2,n,n,2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),t=Math.pow(Math.max(0,(1-a**2)*(1-b**2)),.36),wr=.03*Math.sin(a*9+b*4)*(1-t)*t*4;
    p.setXYZ(i,a*(1-.07*(1-b*b))*w/2,b*(1-.07*(1-a*a))*h/2,c*(t*1.05+.03+wr)*d/2)}
  g.computeVertexNormals();put(g,mat,x,y,z,rx,ry,rz)};

// pomeranje i skaliranje grupe po x/z
const grp=(dx,dz,fn,sx=1)=>{const o=M;M=o.clone().multiply(new THREE.Matrix4().makeScale(sx,1,1).setPosition(dx,0,dz));fn();M=o};

/* ---------- zidovi ---------- */
const e=.25; // sve mere ispod su očitane sa tlocrta 4-11
wall(-e,0,-e,ZS);wall(X,X+e,-e,ZS);
wall(0,2.61,-e,0);wall(2.61,3.62,-e,0,2.2,H);wall(3.62,X,-e,0);                    // sever, ulaz 101/220
wall(0,2.09,8.02,ZS,0,1);wall(2.09,2.61,7.84,ZS);wall(2.09,2.47,7.72,7.84);          // ograda terase, stub
box(m.wall,2.61,4.42,0,.68,Z,ZS);wall(2.61,4.42,Z,ZS,2.3,H);wall(4.42,X,Z,ZS);              // prozor 180/160, parapet 70
wall(2.34,2.47,0,.77);wall(2.34,2.47,.77,1.58,2.2,H);wall(2.34,2.47,1.58,1.8);       // vrata kupatila 81/220
wall(1.7,2.34,1.66,1.8);wall(1.7,1.83,1.8,3.33);wall(1.83,2.47,3.21,3.33);wall(2.34,2.47,3.33,3.52); // plakar u hodniku
wall(0,1.7,2.57,2.69);
wall(2.34,2.47,3.52,4.43,2.2,H);wall(2.34,2.47,4.43,6.39);wall(2.09,2.47,6.39,6.82); // vrata sobe 91/220, TV zid
wall(2.09,2.47,6.82,7.72,2.3,H);                                                     // balkonska vrata 90/230
wall(0,.71,6.39,6.72);wall(.71,1.61,6.39,6.72,0,.7);wall(.71,1.61,6.39,6.72,2.3,H);wall(1.61,2.09,6.39,6.72); // prozor sobe 90/160

wall(0,.34,0,.66,0,H,m.wall);wall(5.83,X,0,.72);                                     // instalacioni šahtovi
// podovi
box(m.floor,-.02,X,-.1,0,2.62,6.5);box(m.floor,2.36,X,-.1,0,0,2.62);box(m.floor,2.28,X,-.1,0,6.5,Z);
box(m.bathF,0,2.4,-.1,.001,0,2.6);box(m.terF,0,2.28,-.1,-.002,6.5,8.02);
// obloge
plane(m.bathW,2,H,1.34,H/2,.004,0);plane(m.bathW,1.91,H,.004,H/2,1.615,PI/2);plane(m.bathW,.66,H,.344,H/2,.33,PI/2);plane(m.bathW,.34,H,.17,H/2,.664,0);
plane(m.bathW,1.7,H,.85,H/2,2.566,PI);plane(m.bathW,.77,H,2.336,H/2,.385,-PI/2);plane(m.bathW,.91,H,1.696,H/2,2.115,-PI/2);plane(m.bathW,.64,H,2.02,H/2,1.656,PI);
plane(m.hall,.07,H,2.505,H/2,.004,0);plane(m.hall,.11,H,3.745,H/2,.004,0);plane(m.hall,1.15,H-2.28,3.115,(H+2.28)/2,.004,0);plane(m.hall,.7,H,2.474,H/2,.35,PI/2);
// lajsne
for(const a of [[2.47,2.482,0,.7],[2.47,2.482,3.21,3.45],[2.47,2.482,4.5,4.55],[X-.012,X,4.52,Z],[2.47,X,Z-.012,Z],[0,2.34,6.378,6.39],[2.328,2.34,4.5,6.39],[1.7,2.34,3.33,3.342]])box(m.trim,a[0],a[1],0,.08,a[2],a[3]);
// okviri vrata
const jamb=(z0,z1,top)=>{for(const x of[2.32,2.47]){box(m.trim,x,x+.02,0,top+.07,z0-.07,z0+.013);box(m.trim,x,x+.02,0,top+.07,z1-.013,z1+.07);box(m.trim,x,x+.02,top-.013,top+.07,z0+.013,z1-.013)}
  box(m.trim,2.34,2.47,0,top,z0,z0+.015);box(m.trim,2.34,2.47,0,top,z1-.015,z1);box(m.trim,2.34,2.47,top-.015,top,z0+.015,z1-.015)};
jamb(.77,1.58,2.2);jamb(3.52,4.43,2.2);
const handle=(x,y,z,s)=>{put(new THREE.CylinderGeometry(.024,.024,.03,24),m.metal,x,y,z+s*.015,PI/2);box(m.metal,x-.01,x+.11,y-.01,y+.01,z+s*.03-.008,z+s*.03+.008,.006)};
const leaf=(w,h=2.18)=>{box(m.white,0,w,.01,h,-.02,.02);handle(w-.13,1.02,.02,1);handle(w-.13,1.02,-.02,-1)};
at(2.315,1.55,PI,()=>leaf(.77));
at(2.315,3.465,PI,()=>leaf(.87));
box(m.trim,2.54,2.61,0,2.2,0,.02);box(m.trim,3.62,3.69,0,2.2,0,.02);box(m.trim,2.54,3.69,2.2,2.27,0,.02);
box(m.trim,2.61,3.62,0,2.2,-.25,-.05);box(m.darkwood,2.61,3.62,0,.014,-.05,.015);at(2.615,-.03,0,()=>leaf(1.0,2.19));box(m.metal,3.09,3.13,1.5,1.54,-.01,0);

/* prozori: beli okviri kao na fasadi */
function windowX(x0,x1,y0,y1,z,n){const f=.055,F=(a,b,c,d)=>box(m.frame,a,b,c,d,z-.032,z+.032);
  F(x0,x1,y0,y0+f);F(x0,x1,y1-f,y1);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;F(Math.max(x0,x-f/2),Math.min(x1,x+f/2),y0+f,y1-f)}box(m.glass,x0+.02,x1-.02,y0+.02,y1-.02,z-.004,z+.004)}
windowX(.71,1.61,.7,2.3,6.58,1);windowX(2.61,4.42,.7,2.3,8.06,2);
box(m.white,.67,1.65,.68,.705,6.34,6.54);box(m.white,.69,1.63,.68,.705,6.615,6.75);box(m.white,2.57,4.46,.68,.705,7.79,8.02);box(m.white,2.57,4.46,.68,.705,8.1,ZS+.03);
// balkonska vrata: okvir, otvoreno krilo (doorO) ili zatvoreno (doorC)
for(const q of[[6.82,6.87],[7.67,7.72]])box(m.frame,2.2,2.26,0,2.25,q[0],q[1]);box(m.frame,2.2,2.26,2.25,2.3,6.82,7.72);box(m.terF,2.09,2.2,0,.004,6.82,7.72);box(m.chrome,2.2,2.3,0,.012,6.87,7.67);box(m.floor,2.3,2.47,-.01,.002,6.82,7.72);
const wing=(f,g)=>{box(f,0,.8,.02,.1,-.022,.022);box(f,0,.8,2.17,2.24,-.022,.022);box(f,0,.06,.1,2.17,-.022,.022);box(f,.74,.8,.1,2.17,-.022,.022);box(g,.05,.75,.09,2.18,-.004,.004);box(f,.755,.785,.98,1.14,-.05,.05,.008)};
at(2.26,7.64,.12,()=>wing(m.doorO,m.glassO));at(2.23,7.67,PI/2,()=>wing(m.doorC,m.glassC));
// roletne spolja (spuštene) i njihove kutije
const slats=(w,y0,y1)=>{const n=Math.round((y1-y0)/.052);for(let i=0;i<n;i++)box(m.shut,0,w,y0+i*(y1-y0)/n,y0+(i+.97)*(y1-y0)/n,-.008,.008,.004);box(m.shut,0,w,y0,y1,-.012,-.009)};
at(2.61,8.14,0,()=>slats(1.81,.706,2.3));at(.71,6.67,0,()=>slats(.9,.706,2.3));at(2.14,7.67,PI/2,()=>slats(.8,.02,2.25));
// zavese
const curtain=(x0,x1,z,y1,mt,wv=58,am=.03,y0=.015)=>{const n=seg(300,40),g=new THREE.PlaneGeometry(x1-x0,y1-y0,n,seg(14,2)),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)/(y1-y0)+.5),x=p.getX(i)+9;p.setZ(i,(Math.sin(x*wv+.5*Math.sin(x*7))*am+Math.sin(x*wv*.37)*am*.5)*(1.12-.35*t));}g.computeVertexNormals();put(g,mt,(x0+x1)/2,(y1+y0)/2,z)};
const drape=(x0,x1,z,s=1)=>{curtain(x0,x1,z,2.56,m.drape,64,.034);for(const y of[.98,1.08]){const n=seg(300,40),g=new THREE.PlaneGeometry(x1-x0,.014,n,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=y/2.56,x=p.getX(i)+9;p.setZ(i,(Math.sin(x*64+.5*Math.sin(x*7))*.034+Math.sin(x*64*.37)*.017)*(1.12-.35*t)+s*.0035)}g.computeVertexNormals();put(g,m.band,(x0+x1)/2,y,z)}};
drape(2.5,2.86,7.7,-1);drape(4.55,5.15,7.7,-1);curtain(2.62,2.96,7.775,2.56,m.sheerO,105,.02);curtain(4.25,4.6,7.775,2.56,m.sheerO,105,.02);curtain(2.6,4.62,7.775,2.56,m.sheerC,62,.02);
drape(.1,.52,6.27,-1);drape(1.72,2.1,6.27,-1);curtain(.5,.72,6.335,2.56,m.sheerO,105,.015);curtain(1.6,1.78,6.335,2.56,m.sheerO,105,.015);curtain(.46,1.8,6.335,2.56,m.sheerC,62,.016);
box(m.white,2.48,X-.002,2.56,H-.002,7.62,7.65);box(m.white,.002,2.335,2.56,H-.002,6.19,6.22);

/* ---------- pomoćni oblici ---------- */
// jastučasta kocka: zaobljene ivice i blago ispupčenje
function soft(mat,x0,x1,y0,y1,z0,z1,r=.05,puff=.02,wr=0){const w=x1-x0,h=y1-y0,d=z1-z0,n=seg(26,3),g=new THREE.BoxGeometry(w,h,d,n,Math.max(3,seg(14,2)),n),p=g.attributes.position,a=[w/2,h/2,d/2];r=Math.min(r,...a.map(v=>v*.98));
  for(let i=0;i<p.count;i++){let v=[p.getX(i),p.getY(i),p.getZ(i)];const u=v.map((q,k)=>q/a[k]);
    // gušće tačke ka ivici
    v=u.map((q,k)=>a[k]*Math.sin(q*PI/2)*.35+a[k]*q*.65);const c=v.map((q,k)=>Math.max(-a[k]+r,Math.min(a[k]-r,q))),e=v.map((q,k)=>q-c[k]),l=Math.hypot(...e)||1,o=c.map((q,k)=>q+e[k]/l*(l>1e-6?r:0));
    const f=(s,t)=>(1-u[s]**2)*(1-u[t]**2);const b=wr?wr*Math.sin(v[0]*31+v[2]*17)*Math.sin(v[2]*23-v[0]*9):0;
    if(Math.abs(u[1])>.999)o[1]+=Math.sign(u[1])*(puff*Math.pow(Math.max(0,f(0,2)),.5)+b);if(Math.abs(u[0])>.999)o[0]+=Math.sign(u[0])*puff*.6*Math.pow(Math.max(0,f(1,2)),.5);if(Math.abs(u[2])>.999)o[2]+=Math.sign(u[2])*puff*.6*Math.pow(Math.max(0,f(0,1)),.5);
    p.setXYZ(i,...o)}
  g.deleteAttribute('uv');const q=lite?g:mergeVertices(g,1e-4);q.computeVertexNormals();put(q,mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)}
// paspul oko gornje ivice
function piping(mat,x0,x1,y,z0,z1,r){if(lite)return;const pts=[];for(const[cx,cz,a]of[[x1-r,z1-r,0],[x0+r,z1-r,1],[x0+r,z0+r,2],[x1-r,z0+r,3]])for(let i=0;i<=6;i++){const t=(a+i/6)*PI/2;pts.push(new THREE.Vector3(cx+Math.cos(t)*r,y,cz+Math.sin(t)*r))}put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),160,.006,8,true),mat)}
// žljebljeni stub (elipsa a×b), širi dole za tp
function flute(mat,x,y0,y1,z,a,b,n,am,tp=1){const g=new THREE.CylinderGeometry(1,1,y1-y0,lite?20:n*8,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const X_=p.getX(i),Z_=p.getZ(i),r=Math.hypot(X_,Z_);if(r<.01)continue;const t=Math.atan2(Z_,X_),k=(p.getY(i)<0?tp:1),q=lite?1:1-am*Math.pow(Math.abs(Math.sin(t*n/2)),6);p.setXYZ(i,X_*a*k*q,p.getY(i),Z_*b*k*q)}g.computeVertexNormals();put(g,mat,x,(y0+y1)/2,z)}
const tube=(mat,pts,r,n=40,c=false)=>put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q)),c),lite?Math.min(n,12):n,r,seg(14,5),c),mat);
const oval=(mat,x,y,z,a,b,h)=>{const s=new THREE.Shape();s.absellipse(0,0,a,b,0,PI*2);put(new THREE.ExtrudeGeometry(s,{depth:h,bevelSize:.012,bevelThickness:.008,bevelSegments:seg(4,1),curveSegments:seg(72,48)}),mat,x,y,z,PI/2)};
const molding=(a0,a1,b0,b1)=>{const w=.022,F=(p,q,r,s)=>{box(m.trimW,p,q,r,s,0,.014,.005);};F(a0,a1,b1-w,b1);F(a0,a1,b0,b0+w);F(a0,a0+w,b0+w,b1-w);F(a1-w,a1,b0+w,b1-w)};
const spotC=(x,z)=>{cyl(m.ceilw,x,H-.12,H-.001,z,.043);cyl(m.face,x,H-.123,H-.1205,z,.033)};
// šina sa reflektorima
const track=(pts,heads)=>{for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]];box(m.trackB,Math.min(a[0],b[0])-.017,Math.max(a[0],b[0])+.017,H-.035,H-.001,Math.min(a[1],b[1])-.017,Math.max(a[1],b[1])+.017)}
  for(const[x,z,dx,dz]of heads)for(const s of[-.055,.055]){const px=x+(dz?s:0),pz=z+(dz?0:s),d=new THREE.Vector3(dx,-1.25,dz).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),d),e_=new THREE.Euler().setFromQuaternion(q);cyl(m.trackB,px,H-.075,H-.035,pz,.006);
    const c=new THREE.Vector3(px,H-.1,pz);put(new THREE.CylinderGeometry(.028,.028,.13,seg(28,8)),m.trackB,c.x,c.y,c.z,e_.x,e_.y,e_.z);const f=c.clone().addScaledVector(d,.0665);put(new THREE.CylinderGeometry(.021,.021,.002,seg(24,8)),m.faceW,f.x,f.y,f.z,e_.x,e_.y,e_.z)}};
const B=[ '#d9d3c9','#efe9df','#a49a8d','#cfc4b4','#7f766c','#e3dccf','#5b534b','#bdb2a3'];
const bk=B.map(c=>m['bk'+c]||(m['bk'+c]=std(c,.7)));
const books=(x,y,z,n,h,dp=.17,lean=0)=>{for(let i=0;i<n;i++){const t=.018+T.rnd()*.02,hh=h*(.82+T.rnd()*.2);box(bk[Math.floor(T.rnd()*8)],x,x+t,y,y+hh,z,z+dp*(.85+T.rnd()*.15),.002);if(!lite)box(m.linen,x+.002,x+t-.002,y+.002,y+hh-.003,z-.0,z+dp*.8);x+=t+.001}return x};
const stack=(x,y,z,n,w=.24,d=.17)=>{for(let i=0;i<n;i++){const t=.022+T.rnd()*.012,o=T.rnd()*.02;box(bk[(i*3+1)%8],x-w/2+o,x+w/2-o*.3,y,y+t,z-d/2,z+d/2,.002);y+=t}return y};
const lathe=(mat,x,y,z,pts,sx=1,sz=1)=>put(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),seg(56,12)).scale(sx,1,sz),mat,x,y,z);
const bottle=(x,y,z,h,mat)=>{lathe(mat,x,y,z,[[0,0],[h*.17,0],[h*.18,h*.05],[h*.18,h*.55],[h*.07,h*.72],[h*.06,h*.86],[0,h*.86]]);cyl(m.black,x,y+h*.86,y+h*.95,z,h*.07);box(m.black,x-.006,x+h*.2,y+h*.95,y+h,z-.007,z+.007,.003);cyl(m.paperS,x,y+h*.16,y+h*.45,z,h*.183)};

/* ---------- hodnik ---------- */
// plakar: bež fronte sa tankim lajsnama
box(m.beige,2.47,2.49,.06,2.62,1.802,3.208);box(m.black,2.465,2.4715,.0,.06,1.81,3.2);box(m.beige,2.47,2.488,2.622,H-.002,1.802,3.208);
for(let i=0;i<=8;i++)box(m.beige,2.49,2.497,.06,2.62,1.802+i*.1745,1.812+i*.1745,.002);box(m.black,2.489,2.4985,1.055,1.061,1.802,3.208);box(m.black,2.489,2.4975,.06,2.62,2.503,2.507);
box(m.white,1.83,2.44,2.25,2.28,1.8,3.21);box(m.bag,1.95,2.3,2.28,2.36,2.35,2.75,.02);
box(m.brass,2.476,2.49,.25,2.1,.1,.62,.004);box(m.mirror,2.49,2.4915,.265,2.085,.115,.605);
box(m.beige,3.795,3.9155,0,H-.002,.02,.695);box(m.beigeD,3.79,3.92,0,H-.001,.695,.715);
for(const q of[[3.1,.75],[3.1,1.75],[3.1,2.9]])spotC(...q);

/* ---------- kuhinja ---------- */
{ const A=3.92,E=5.52,K=1.95;
  box(m.kit,A,4.2,.69,.87,.02,.61);box(m.kit,A,E,.1,.69,.02,.63);box(m.kit,A,E,.69,.86,.61,.63);box(m.kit,4.78,E,.69,.87,.02,.61);box(m.kit,E+.02,X,.1,.87,.66,K);box(m.black,A,E+.06,0,.1,.02,.57);box(m.black,E+.07,X,0,.1,.02,2.55);
  box(m.ktop,A,4.23,.87,.905,0,.655);box(m.ktop,4.77,X,.87,.905,0,.655);box(m.ktop,4.23,4.77,.87,.905,0,.13);box(m.ktop,4.23,4.77,.87,.905,.55,.655);box(m.ktop,E-.01,X,.87,.905,.655,K-.002);
  box(m.black,4.23,4.77,.7,.72,.13,.55);for(const a of[[4.22,4.24,.12,.56],[4.76,4.78,.12,.56],[4.24,4.76,.12,.14],[4.24,4.76,.54,.56]])box(m.black,a[0],a[1],.7,.9,a[2],a[3]);cyl(m.chrome,4.5,.72,.724,.34,.03);
  for(const x of[4.38,4.96])box(m.black,x-.0015,x+.0015,.1,.835,.626,.6315);for(const z of[.88,1.49])box(m.black,E+.0185,E+.024,.1,.835,z-.0015,z+.0015);
  box(m.black,A,E,.835,.86,.6305,.632);box(m.black,E+.018,E+.0195,.835,.86,.66,K);
  box(m.kstone,A,5.815,.905,1.48,0,.014);box(m.kstone,X-.014,X,.905,1.48,.735,K);box(m.kstone,5.815,5.829,.905,1.48,.0,.734);box(m.kstone,5.829,X,.905,1.48,.72,.734);
  // gornji: sivo-bež do plafona
  box(m.cab,A,5.82,1.48,2.6,.0,.35,.003);for(const x of[4.4,4.88,5.36])box(m.black,x-.0015,x+.0015,1.48,2.6,.347,.3515);box(m.cab,A,5.82,2.6,H-.001,.0,.33);
  // vitrina od dimljenog stakla
  {const x0=5.83,z0=.735,z1=K-.005;box(m.oakL,X-.01,X-.001,1.48,2.6,z0,z1);for(const y of[1.48,2.585])box(m.black,x0,X-.01,y,y+.015,z0,z1);for(const z of[z0,(z0+z1)/2-.0075,z1-.015])box(m.black,x0,X-.01,1.495,2.585,z,z+.015);for(const y of[1.85,2.22])box(m.smokeS,x0+.02,X-.02,y,y+.008,z0+.015,z1-.015);
   for(const[a,b]of[[z0,(z0+z1)/2],[(z0+z1)/2,z1]]){for(const q of[[a,a+.018],[b-.018,b]])box(m.black,x0-.018,x0-.001,1.48,2.6,q[0],q[1]);for(const q of[[1.48,1.5],[2.58,2.6]])box(m.black,x0-.018,x0-.001,q[0],q[1],a+.018,b-.018);box(m.smoke,x0-.012,x0-.008,1.5,2.58,a+.018,b-.018)}
   for(const z of[z0+.03,z1-.04])box(m.led,X-.03,X-.02,1.5,2.58,z,z+.01);
   for(let i=0;i<6;i++){cyl(m.ceramic,6,1.495,1.6,z0+.12+i*.19,.035,.045);lathe(m.glassy,6,1.86,z0+.12+i*.19,[[.03,0],[.004,.01],[.004,.08],[.04,.13],[.034,.2]]);cyl([m.bag,m.sofaD][i%2],6,2.23,2.34,z0+.12+i*.19,.05)}box(m.cab,5.84,X,2.602,H-.001,.722,K-.003)}
  box(m.led,A+.02,5.8,1.472,1.479,.2,.215);box(m.led,X-.12,X-.105,1.472,1.479,.76,K-.03);
  // visoki frižider
  box(m.beige,E+.03,X,.1,1.05,K,2.55,.003);box(m.beige,E+.03,X,1.056,H-.001,K,2.55,.003);box(m.black,E+.05,X,1.05,1.056,K+.01,2.54);
  box(m.hob,5.6,6.08,.905,.911,.9,1.47,.003);for(const p of[[5.73,1.05],[5.73,1.33],[5.95,1.05],[5.95,1.33]])put(new THREE.RingGeometry(.065,.068,40),m.grey,p[0],.9125,p[1],-PI/2);
  box(m.hob,E+.012,E+.025,.17,.76,.89,1.48,.003);box(m.chrome,E-.012,E,.69,.702,.95,1.42,.003);
  cyl(m.black,4.5,.905,1.24,.08,.012);tube(m.black,[[4.5,1.22,.08],[4.5,1.3,.11],[4.5,1.31,.2],[4.5,1.22,.25]],.011,30);
  // aparat za espreso
  grp(5.32,.06,()=>{box(m.steel,-.17,.17,.915,.95,0,.36,.006);box(m.steel,-.17,.17,.95,1.27,0,.15,.01);box(m.steel,-.17,.17,1.17,1.29,.0,.3,.012);box(m.black,-.14,.14,.95,.957,.17,.34);cyl(m.black,0,1.1,1.17,.22,.032);cylX(m.black,-.012,.012,1.12,.32,.012);box(m.black,-.013,.013,1.11,1.13,.24,.38,.006);for(let i=0;i<4;i++)cyl(m.chrome,-.1+i*.066,1.29,1.293,.15,.02);cyl(m.ceramic,0,.957,1.02,.22,.028,.036);box(m.hob,-.13,.13,1.2,1.26,.3,.303);cyl(m.darkwood,.1,1.29,1.33,.1,.05,.07)});
  cyl(m.ceramic,4.08,.905,1.0,.2,.045,.055);plant(4.08,1.03,.2,.09,70);
  box(m.walnut,5.7,5.98,.905,.922,1.6,1.88,.006);ball(m.leaf,5.8,.96,1.7,.038);ball(m.leaf2,5.87,.96,1.77,.038);
  for(const q of[[4.35,1.05],[5.15,1.05],[4.75,1.9]])spotC(...q);
}
/* ---------- trpezarija ---------- */
{ const tx=4.72,tz=3.5;
  oval(m.gloss,tx,.755,tz,.92,.47,.022);oval(m.walnut,tx,.735,tz,.88,.43,.012);flute(m.walV,tx,.0,.722,tz,.36,.2,44,.05,1.06);
  for(const[a,b,r]of[[-.36,-.68,PI],[.36,-.68,PI],[-.36,.68,0],[.36,.68,0]])at(tx+a,tz+b,r,chair);
  // knjige, sveće, flaša
  at(tx+.05,tz,.12,()=>{let y=stack(0,.757,0,3,.3,.21);for(const[x,h]of[[-.05,.32],[.05,.13]]){for(let i=0;i<5;i++)cyl(m.wax,x,y+h*(i*.2),y+h*(i*.2+.2),0,.03-i*.005,.029-i*.005,20)}});
  lathe(m.glassy,tx-.3,.757,tz+.08,[[0,0],[.038,0],[.04,.02],[.04,.16],[.014,.23],[.014,.27]]);cyl(m.chrome,tx-.3,1.025,1.045,tz+.08,.017);for(const q of[[-.42,.02],[-.36,.17]])lathe(m.glassy,tx+q[0],.757,tz+q[1],[[0,.004],[.03,.0],[.034,.08]]);
  // luster od opalnih kugli
  cyl(m.bronze,tx,H-.05,H-.002,tz,.05,.065);cyl(m.bronze,tx,2.02,2.18,tz,.006);ball(m.bronze,tx,2.0,tz,.03);
  for(let i=0;i<10;i++){const a=i*PI*2/7+(i>6?.3:0),r=i>6?.13:.33,y=i>6?1.86:1.97+.02*(i%2),b=i>6?(i-7)*PI*2/3:a,x=tx+Math.cos(b)*r*1.15,z=tz+Math.sin(b)*r;ball(m.opal,x,y,z,.105);cyl(m.bronze,x,y+.1,y+.115,z,.014);if(!lite)tube(m.bronze,[[x,y+.11,z],[(x+tx)/2,(y+.11+H-.05)/2,(z+tz)/2],[tx,H-.05,tz]],.0016,4)}
  // biblioteka na istočnom zidu
  at(X,2.56,-PI/2,()=>{const D=.31,L=1.94,xs=[0,.42,.68,1.1,1.36,1.78],ys=[.09,.52,.99,1.72,2.05,2.6];
    box(m.wicker,0,L,.02,H-.005,.001,.008);box(m.black,.02,L-.02,0,.05,.02,D-.05);
    for(const x of[...xs,L-.018])box(m.beige,x,x+.018,.05,H-.002,.008,D,.002);
    for(let i=0;i<xs.length;i++){const a=xs[i]+.018,b=(xs[i+1]??L-.018);for(const y of ys.slice(0,5))box(m.oakL,a,b,y-.016,y,.008,D-.012,.002);box(m.led,b-.012,b-.005,.1,2.6,.012,.018)}
    const v1=[[0,0],[.05,0],[.075,.05],[.07,.1],[.025,.15],[.022,.22],[.03,.25]],v2=[[0,0],[.045,0],[.085,.09],[.085,.15],[.05,.21],[.05,.23]];
    books(.04,.09,.05,8,.3);books(.05,.52,.05,7,.31);books(.06,.99,.05,8,.32);lathe(m.stoneV,.2,2.05,.15,v1);lathe(m.black,.2,1.72,.16,[[0,0],[.03,0],[.032,.06],[.012,.08]]);for(let i=0;i<7;i++)tube(m.black,[[.2,1.79,.16],[.2+(i-3)*.02,1.96,.16+(i%3-1)*.02]],.0015,2);
    lathe(m.ethnic,.55,.09,.15,v2);ball(m.stoneV,.55,.59,.15,.05,.07,.05);lathe(m.stoneV,.55,.99,.15,[[0,0],[.06,0],[.06,.02],[.02,.04],[.03,.16],[.05,.24],[.0,.3]],1,.6);lathe(m.stoneV,.56,1.72,.15,[[0,0],[.05,0],[.055,.07]]);lathe(m.stoneV,.55,2.05,.15,[[0,0],[.03,0],[.03,.05],[.045,.1],[.04,.16],[0,.18]],1,1.1);
    books(.72,.09,.05,9,.33);{books(.72,.52,.05,6,.3);stack(.97,.52,.16,3,.18,.2)}
    lathe(m.ceramic,.8,.99,.16,[[0,0],[.04,0],[.045,.02],[.022,.08],[.022,.13],[.075,.2],[.085,.3],[.075,.36],[.066,.36]],1,.85);books(.93,.99,.05,5,.33);stack(.89,1.72,.15,3,.27,.19);books(.72,2.05,.05,5,.3);lathe(m.stoneV,.98,2.05,.15,v2.map(([a,b])=>[a*1.1,b*1.15]));
    lathe(m.ethnic,1.23,.09,.15,v2.map(([a,b])=>[a*1.15,b*1.3]));books(1.15,.52,.05,6,.28);lathe(m.bronze,1.23,.99,.15,[[0,0],[.045,0],[.045,.14],[.03,.17],[.03,.22]]);for(const[x,h]of[[1.18,.2],[1.27,.15]])cyl(m.stoneV,x,1.72,1.72+h,.16,.032,.003);box(m.stoneV,1.15,1.31,2.05,2.13,.08,.22,.006);
    books(1.42,.09,.05,9,.32);stack(1.57,.52,.15,4,.26,.19);for(const[x,h,r]of[[1.48,.14,.055],[1.62,.25,.045]])cyl(m.bronzeD,x,.99,.99+h,.16,r,r*.55);stack(1.57,1.72,.15,2,.3,.2);
    ball(m.stoneV,1.55,1.86,.15,.1,.055,.05);ball(m.stoneV,1.66,1.87,.15,.045,.035,.032);for(const x of[1.49,1.61])for(const z of[.13,.17])cyl(m.stoneV,x,1.777,1.84,z,.012);
    books(1.42,2.05,.05,7,.33);ball(m.stoneV,1.7,2.24,.16,.055,.08,.065);cyl(m.stoneV,1.7,2.05,2.19,.15,.045,.03);
    books(1.8,.99,.05,4,.3);books(1.8,.52,.05,4,.3);lathe(m.stoneV,1.86,2.05,.15,v1);
  });
}
// stolica: lakirani žalfija-zeleni ram, tamnozeleni pliš
function chair(){const g=m.sage,a=.285;
  for(const s of[-1,1]){box(g,s*a-.022,s*a+.022,0,.66,-.27,-.215,.008); // prednja noga
    const p=new THREE.Shape(),w=.045,R_=.11; // naslon za ruku: savija iza leđa
    p.moveTo(a+.022,-.27);p.lineTo(a+.022,.27-R_);p.quadraticCurveTo(a+.022,.27,a+.022-R_,.27);p.lineTo(.035,.27);p.lineTo(.035,.27-w);p.lineTo(a-.022-R_+w,.27-w);p.quadraticCurveTo(a-.022,.27-w,a-.022,.27-R_-.01);p.lineTo(a-.022,-.27);p.closePath();
    const e_=new THREE.ExtrudeGeometry(p,{depth:.05,bevelSize:.006,bevelThickness:.006,bevelSegments:seg(3,1),curveSegments:seg(16,4)}).rotateX(PI/2);if(s<0){e_.scale(-1,1,1);const i=e_.index?e_.toNonIndexed():e_,q=i.attributes.position,n=i.attributes.normal;for(let k=0;k<q.count;k+=3)for(const at_ of[q,n]){const x=[at_.getX(k),at_.getY(k),at_.getZ(k)];at_.setXYZ(k,at_.getX(k+1),at_.getY(k+1),at_.getZ(k+1));at_.setXYZ(k+1,...x)}put(i,g,0,.695,0)}else put(e_,g,0,.695,0);
    box(g,s*.062-.028,s*.062+.028,0,.66,.222,.27,.008)}
  for(const y of[.1,.36])box(g,-.05,.05,y,y+.07,.226,.266,.006);
  box(g,-a+.02,a-.02,.36,.4,-.262,-.225,.006);for(const s of[-1,1])box(g,s*a-.018,s*a+.018,.36,.4,-.215,.1,.006);box(g,-.02,.02,.37,.4,-.23,.24,.006);
  soft(m.velvet,-.265,.265,.4,.485,-.255,.215,.04,.018);
  {const n=seg(40,8),q=new THREE.BoxGeometry(2,2,2,n,seg(16,4),3),p=q.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),d=p.getZ(i),k=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(v),3.2))),x=u*(.15+.105*k),t=Math.pow(Math.max(0,(1-u**6)*(1-v**4)),.4);p.setXYZ(i,x,v*.105,.165-x*x*1.1+d*(.006+.03*t))}q.deleteAttribute('uv');const z=lite?q:mergeVertices(q,1e-4);z.computeVertexNormals();put(z,m.velvet,0,.755,.01)}
  for(const s of[-1,1])ball(g,s*.17,.672,.277,.009,.009,.005)}
function vase(x,y,z,h,mat){lathe(mat,x,y,z,[[0,0],[.05,0],[.085,.25],[.09,.45],[.06,.75],[.035,.9],[.045,1],[.035,1],[.025,.9]].map(([a,b])=>[a*h/.3,b*h]))}
function branches(x,y,z,h,n,mat,s){if(lite)return;for(let i=0;i<n;i++){const a=i*2.4+T.rnd(),l=h*(.6+T.rnd()*.4),b=.18+T.rnd()*.3,P=k=>new THREE.Vector3(x+Math.cos(a)*l*b*k*k*1.3,y+l*k*(1-.12*k),z+Math.sin(a)*l*b*k*k*1.3);
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0,.3,.65,1].map(P)),14,.0022,6),m.branch);
  for(let q=0;q<26;q++){const p=P(.3+.7*T.rnd()),c=new THREE.CircleGeometry(1,7).scale(s*(.6+T.rnd()*.5),s*(1+T.rnd()*.8),1);put(c,mat,p.x+(T.rnd()-.5)*.05,p.y+(T.rnd()-.5)*.04,p.z+(T.rnd()-.5)*.05,T.rnd()*3,T.rnd()*6,T.rnd()*3)}}}
function plant(x,y,z,r,n,h=1){if(lite)return;const g=new THREE.CircleGeometry(1,5);for(let i=0;i<n;i++){const a=T.rnd()*7,b=Math.sqrt(T.rnd())*r,s=.018+T.rnd()*.022;
  put(g.clone().scale(s*.55,s*1.5,1),i%3?m.leaf:m.leaf2,x+Math.cos(a)*b,y+(T.rnd()-.35)*r*1.5*h,z+Math.sin(a)*b,T.rnd()*3,T.rnd()*6,T.rnd()*3)}}
function cylX(mat,x0,x1,y,z,r){put(new THREE.CylinderGeometry(r,r,x1-x0,seg(20,6)),mat,(x0+x1)/2,y,z,0,0,PI/2)}

/* ---------- dnevna soba ---------- */
{ put(new THREE.PlaneGeometry(2.5,2.95),m.rug,4.3,.0125,6.0,-PI/2,0,0,true);box(m.linen,3.052,5.548,0,.011,4.527,7.473);
  // TV zid: taupe paneli sa vertikalnim lajsnama i skrivenim svetlom
  at(2.47,5.655,PI/2,()=>{const w=1.1,y0=.62,y1=2.2,c=[-w,-.82,-.27,-.12,.08,.46,.84,w];
    box(m.panel,-w,w,y0,y1,.045,.06);box(m.black,-w+.05,w-.05,y0+.06,y1-.06,.0,.045);
    for(let i=0;i<7;i++){box(m.panel,c[i]+(i?.012:0),c[i+1]-.002,y0,y1,.06,.082,.003);if(i)box(m.panel,c[i],c[i]+.009,y0,y1,.06,.09,.002)}
    box(m.led,-w+.06,w-.06,y1-.05,y1-.04,.02,.035);box(m.led,-w+.06,w-.06,y0+.04,y0+.05,.02,.035);
    box(m.tv,-.62,.62,1.02,1.73,.1,.13,.004);box(m.black,-.625,.625,1.015,1.735,.095,.126,.003);
    // komoda i biokamin
    box(m.lacq,-1.12,1.12,.03,.27,.005,.38,.003);for(const x of[-.56,0,.56])box(m.black,x-.0015,x+.0015,.03,.27,.379,.3812);box(m.black,-1.1,1.1,0,.03,.02,.35);
    box(m.steelD,-.42,.42,.27,.295,.13,.29,.003);box(m.hob,-.36,.36,.295,.297,.19,.23);for(const z of[.145,.272])box(m.glassy,-.4,.4,.295,.45,z,z+.004);
    if(!lite)for(let i=0;i<26;i++){const x=-.33+i*.0264,h=.05+T.rnd()*.08,s=new THREE.Shape(),k=.012+T.rnd()*.008,b=(T.rnd()-.5)*.03;s.moveTo(-k,0);s.quadraticCurveTo(-k*1.4+b,h*.5,b,h);s.quadraticCurveTo(k*1.2+b*.4,h*.5,k,0);put(new THREE.ShapeGeometry(s,8),m.fire,x,.297,.21+(T.rnd()-.5)*.02,0,(T.rnd()-.5)*1.2,0)}
    for(let i=0;i<2;i++){box(m.slate2,.66,.94,.272+i*.066,.334+i*.066,.1,.3,.004);box(m.paperS,.72,.79,.285+i*.066,.32+i*.066,.3,.302)}
    stack(-.72,.27,.2,2,.22,.17);put(new THREE.CylinderGeometry(.06,.06,.045,seg(40,12)),m.brass,-.72,.4,.2,PI/2);put(new THREE.CircleGeometry(.053,40),m.paperS,-.72,.4,.2235);for(const s of[-1,1])ball(m.brass,-.72+s*.04,.465,.2,.022,.016,.02);box(m.black,-.722,-.718,.4,.435,.224,.226);box(m.black,-.72,-.695,.398,.402,.224,.226);
    for(let i=0;i<4;i++){const z=.13+i*.032;tube(m.bag,[[-.85,.285,z],[-.85,.42,z],[-.88,.47,z],[-.93,.42,z],[-.93,.34,z],[-.98,.29,z],[-1.03,.34,z],[-1.03,.5,z]],.019,60)}
  });
  // zid iza garniture: lajsne, tekstilna traka i cevasta lampa
  at(X,4.52,-PI/2,()=>{molding(.12,1.5,.3,2.42);molding(.3,1.32,.3,2.26);box(m.wickerL,1.66,2.06,.08,H-.005,.0,.006);molding(2.22,3.05,.3,2.42);molding(2.38,2.9,.3,2.26);
    cyl(m.tubeL,1.86,1.12,1.94,.075,.018);for(const y of[1.105,1.94])cyl(m.steelD,1.86,y,y+.015,.075,.02);box(m.steelD,1.835,1.885,1.45,1.61,.006,.03,.004);cylX(m.steelD,1.83,1.89,1.53,.05,.012)});
  // ugaona garnitura
  { const s=m.sofa,x0=5.16,x1=6.06,zc=[4.86,5.72,6.6];
    box(m.bronzeD,5.2,6.1,.1,.135,4.86,7.52,.006);box(m.bronzeD,4.22,5.25,.1,.135,6.62,7.52,.006);for(const[a,b]of[[5.24,4.95],[6.02,4.95],[5.24,5.75],[4.3,6.7],[4.3,7.44],[5.1,7.44],[6.02,7.44]])cyl(m.bronzeD,a,0,.1,b,.013);
    soft(s,6.0,6.15,.14,.7,4.88,7.54,.05,.01);soft(s,5.2,6.15,.14,.68,7.42,7.56,.05,.01);
    for(let i=0;i<2;i++){soft(s,x0,x1,.14,.43,zc[i],zc[i]+.855,.075,.022);piping(s,x0+.012,x1-.03,.392,zc[i]+.012,zc[i]+.843,.07);}
    soft(s,x0,x1,.14,.43,6.6,7.44,.075,.022);soft(s,4.18,5.155,.14,.43,6.6,7.5,.08,.026);piping(s,4.195,5.14,.39,6.615,7.485,.075);
    for(const z of[5.29,6.15,7.0])pillow(s,5.93,.7,z,.8,.5,.27,0,-PI/2,.0);pillow(s,5.5,.69,7.33,.72,.46,.24,-.14);
    pillow(m.terra,5.72,.62,4.98,.46,.44,.17,-.24,-PI/2+.35);pillow(m.terra,5.68,.61,5.36,.44,.42,.17,-.26,-PI/2-.12);pillow(m.terra,5.6,.61,6.98,.44,.42,.17,-.24,-PI/2-.65);ball(m.greenK,5.68,.545,6.14,.105);
    // ćebe riblja kost preko ležaljke
    {const nx=seg(90,10),nz=seg(60,8),g=new THREE.PlaneGeometry(1,1,nx,nz).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getZ(i)+.5;let t=u*1.5,x,y;const L=.985,wv=.007*Math.sin(v*21+u*5)+.005*Math.sin(u*26-v*7);
      if(t<.3){x=4.155-.012*Math.sin(t*9)+wv*.6;y=.16+t*.93;}else{x=4.155+(t-.3);y=.462+wv+.014*Math.sin((x-4.18)*3.1);if(t<.38){const k=(t-.3)/.08;y=.439+k*.023+wv*k}}const z=6.72+v*.6+(u-.5)*.1;p.setXYZ(i,x,y,z)}g.computeVertexNormals();put(g,m.herring)}
    // kožni stočić uz garnituru
    box(m.leather,5.42,6.1,.12,.15,4.55,4.84,.01);box(m.leather,5.62,6.08,.15,.5,4.62,4.8,.02);box(m.leather,5.36,6.1,.5,.53,4.53,4.85,.012);for(const q of[[5.46,4.58],[6.05,4.58]])cyl(m.black,q[0],0,.12,q[1],.01);
  }
  // dva okrugla stočića
  { const a=4.12,b=5.42;flute(m.walV,a,.0125,.3,b+.0,.17,.17,22,.05,1.45);lathe(m.lacq,a,.3,b,[[0,0],[.35,0],[.37,.012],[.375,.045],[.368,.047],[.36,.028],[0,.028]]);
    at(a-.04,b+.05,.4,()=>{stack(0,.329,0,1,.3,.21);for(const[x,z,k]of[[-.05,.02,1],[.06,-.02,.85]]){lathe(m.glassy,x,.36,z,[[0,.002],[.035,.002],[.055,.035],[.05,.075],[.036,.092]].map(q=>[q[0]*k,q[1]*k]));cyl(m.wax,x,.363,.39,z,.02);ball(m.fire,x,.4,z,.004,.01,.004)}});
    flute(m.walV,4.42,.0125,.43,6.12,.14,.14,20,.05,1.25);lathe(m.stoneT,4.42,.43,6.12,[[0,0],[.25,0],[.272,.012],[.276,.032],[.268,.036],[.26,.027],[0,.027]]);}
  // svetla
  track([[5.35,4.75],[5.35,7.3],[3.5,7.3]],[[5.35,5.25,.6,0],[5.35,6.6,.6,0],[4.1,7.3,0,.5]]);
  for(const q of[[3.05,4.15],[3.05,5.4],[3.05,6.6]])spotC(...q);
}

/* ---------- spavaća soba ---------- */
{ put(new THREE.PlaneGeometry(2.05,2.6),m.rug,1.25,.0125,4.75,-PI/2,0,0,true);box(m.linen,.23,2.27,0,.011,3.455,6.045);
  // uzglavlje zid: mural i taupe paneli
  put(new THREE.PlaneGeometry(1.13,H),m.mural,.006,H/2,3.915,0,PI/2,0,true);
  {const y=[0,.42,.94,1.46,1.98,2.47,H-.002];for(let i=0;i<6;i++)box(m.panel,.001,.022,y[i]+(i?.003:0),y[i+1]-.003,4.482,6.385,.002);box(m.black,.0,.012,.0,H-.003,4.481,6.386)}
  for(const y of[1.12,1.3]){ball(m.globe,.11,y,3.78,.068);put(new THREE.CylinderGeometry(.03,.03,.05,24),m.brass,.03,y,3.78,0,0,PI/2)}
  // krevet od bukle tkanine
  { const z0=4.0,z1=5.64,b=m.boucle;
    soft(b,.05,2.0,.04,.33,z0,z1,.13,.012);
    {const n=seg(40,8),g=new THREE.BoxGeometry(2,2,2,4,n,n),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),w=p.getZ(i),f=Math.pow(Math.max(0,1-Math.pow(Math.abs(w),14)),.12),t=Math.pow(Math.max(0,(1-Math.pow(Math.abs(w),10))*(1-Math.pow(Math.max(0,v),10))),.3);
      p.setXYZ(i,.125+u*(.02+.075*t)-Math.max(0,v)*.02,.56+v*.54*(v>0?f:1),(z0+z1)/2+w*(.86-.035*Math.max(0,v)))}g.deleteAttribute('uv');const q=lite?g:mergeVertices(g,1e-4);q.computeVertexNormals();put(q,b)}
    soft(m.linen,.18,1.93,.27,.52,z0+.07,z1-.07,.09,.02,.004);
    sheet();
    for(const z of[4.42,5.22])at(0,z,PI/2,()=>{pillow(m.linen,0,.7,.34,.74,.46,.2,-.42);pillow(m.velT,(z<5?-.02:.02),.68,.52,.7,.44,.21,-.6)});
  }
  // stočići od zelenog mermera
  for(const z of[3.71,5.93]){grp(.3,z,()=>{oval(m.gmar,0,.5,0,.21,.19,.05);for(const[a,r]of[[-.1,.085],[.1,.085]])cyl(m.gmar,a,0,.45,-.07,r);cyl(m.gmar,.0,0,.45,.08,.095);stack(.0,.508,0,2,.23,.17)})}
  // viseće cevaste lampe
  for(const[x,z,y]of[[.33,5.82,1.05],[.24,6.02,1.24]]){cyl(m.tubeL,x,y,y+.42,z,.016);for(const q of[y-.03,y+.42])cyl(m.steelD,x,q,q+.03,z,.018);cyl(m.black,x,y+.45,H-.02,z,.002);cyl(m.black,x,H-.02,H-.001,z,.02);lathe(m.bronzeD,x,y+.12,z,[[.018,0],[.024,.05],[.045,.085],[.095,.1],[.095,.112],[.045,.127],[.024,.162],[.018,.21]])}
  // TV i lajsne naspram kreveta
  at(2.34,5.42,-PI/2,()=>{molding(-.86,.78,.24,2.42);molding(-.7,.62,.4,2.26);box(m.tv,-.48,.48,.98,1.54,.03,.055,.004);box(m.black,-.484,.484,.976,1.544,.02,.05,.003)});
  track([[.55,3.75],[1.95,3.75],[1.95,6.0]],[[.95,3.75,0,-.4],[1.95,4.4,.4,0],[1.95,5.5,.4,0]]);for(const q of[[2.0,3.52]])spotC(...q);
  // garderober: tekstilne fronte i dimljeno staklo
  { const F=3.35,x1=1.15;box(m.grey,0,x1,0,.08,2.7,F-.02);box(m.grey,0,.02,.08,H-.01,2.7,F-.02);box(m.grey,x1-.02,x1,0,H-.002,2.7,F-.021);box(m.grey,.02,x1-.02,H-.03,H-.002,2.7,F-.02);
    box(m.oakL,.02,x1-.02,.08,H-.03,2.7,2.715);
    const X0=.42,X1=.88;for(const x of[X0-.02,X1])box(m.grey,x,x+.02,.08,H-.03,2.715,F-.03);
    for(const y of[.45,1.95])box(m.oakL,X0,X1,y,y+.02,2.715,F-.05);cylX(m.steelD,X0,X1,1.88,3.02,.011);box(m.led,X0+.005,X0+.014,.1,2.58,F-.06,F-.05);
    const cl=[m.linen,m.taupe,m.sofaD,m.black,m.linen,m.bag,m.taupe,m.slate];for(let i=0;i<8;i++)soft(cl[i],X0+.035+i*.05,X0+.07+i*.05,i%3?.85:.65,1.85,2.82,3.2,.015,.004);stack(X0+.23,.47,2.98,3,.34,.26);box(m.linen,X0+.06,X0+.38,1.97,2.13,2.78,3.15,.03);
    for(const[a,b]of[[.002,.2],[.202,.4],[.9,x1-.002]])for(const[c,d]of[[.03,.9],[.906,H-.005]])box(m.grass,a,b,c,d,F-.02,F,.003);
    for(const[a,b]of[[.402,.649],[.651,.898]]){for(const q of[[a,a+.014],[b-.014,b]])box(m.black,q[0],q[1],.03,H-.005,F-.02,F);for(const q of[[.03,.05],[H-.025,H-.005]])box(m.black,a+.014,b-.014,q[0],q[1],F-.02,F);box(m.smoke,a+.014,b-.014,.05,H-.025,F-.012,F-.008)}box(m.black,.636,.664,.5,1.35,F,F+.022,.004)}
  // niša pored vrata: police
  { box(m.beige,1.17,1.685,.0,.9,2.7,3.18,.003);box(m.black,1.17,1.685,.448,.452,3.178,3.1815);box(m.oakL,1.165,1.69,.9,.92,2.7,3.19);for(const y of[1.45,1.95])box(m.oakL,1.165,1.69,y,y+.02,2.7,2.95);lathe(m.stoneV,1.42,.92,2.95,[[0,0],[.06,0],[.1,.1],[.095,.17],[.05,.25],[.055,.28]]);books(1.2,1.47,2.72,6,.27);lathe(m.ethnic,1.53,1.47,2.83,[[0,0],[.04,0],[.075,.08],[.07,.13],[.04,.18]]);stack(1.42,1.97,2.82,3,.26,.18)}
}
// posteljina i štepani prekrivač
function sheet(){const f=(mat,x0,x1,y,o,q)=>{const nx=seg(130,10),nz=seg(130,12),z0=4.03,z1=5.61,dr=.2,g=new THREE.PlaneGeometry(1,1,nx,nz).rotateX(-PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getZ(i)+.5,W=(z1-z0)+2*dr;let x=x0+(x1-x0)*u,s=v*W-dr,z,h=y+o*(Math.sin(x*9+s*4)*.5+Math.sin(x*4-s*11)*.4+Math.sin(x*21+s*13)*.22);
    if(q){h=y+.016*Math.pow(Math.abs(Math.sin((x-x0)*PI/.085)),.5)*Math.pow(Math.abs(Math.sin(s*PI/.21)),.35)}
    const e_=.05;if(s<e_){const k=(e_-s)/(e_+dr);z=z0+e_-Math.sin(Math.min(1,k*3)*PI/2)*(e_+.018)-.004*Math.sin(x*26)*k;h-=Math.max(0,k*(dr+e_)-.03)+.01*Math.min(1,k*4)}else if(s>z1-z0-e_){const k=(s-(z1-z0-e_))/(e_+dr);z=z1-e_+Math.sin(Math.min(1,k*3)*PI/2)*(e_+.018)+.004*Math.sin(x*24)*k;h-=Math.max(0,k*(dr+e_)-.03)+.01*Math.min(1,k*4)}else z=z0+s;
    if(x>1.86&&!q){const k=x-1.86;x=1.86+Math.min(k,.085)+.004*Math.sin(z*25);h-=Math.max(0,k-.05)}
    p.setXYZ(i,x,h,z)}g.computeVertexNormals();put(g,mat)};
  m.linen2=m.linen2||fab('#eeeae6',5);m.linen2.side=2;m.quilt.side=2;f(m.linen2,.78,2.1,.548,.007);f(m.quilt,1.22,1.82,.562,.004,1)}

/* ---------- kupatilo ---------- */
{ // geberit, konzolna šolja
  box(m.bathS,.001,.18,0,1.2,.67,1.62);box(m.ktop,.0,.19,1.2,1.22,.67,1.62);cyl(m.wax,.1,1.22,1.32,.82,.03);bottle(.1,1.22,.95,.17,m.amber);
  {const n=seg(48,10),g=new THREE.SphereGeometry(1,n,seg(32,8)),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=y<0?1-.42*y*y:1;x=Math.sign(x)*Math.pow(Math.abs(x),.72);z=Math.sign(z)*Math.pow(Math.abs(z),.85);p.setXYZ(i,(x*k+(x<0?0:0))*.27-(y<0?.05*y*y:0),y>0?y*.02:y*.27,z*k*.18)}g.computeVertexNormals();put(g,m.ceramic,.44,.4,1.14)}
  {const s=new THREE.Shape();s.moveTo(-.24,-.17);s.lineTo(-.02,-.18);s.bezierCurveTo(.2,-.18,.28,-.1,.28,0);s.bezierCurveTo(.28,.1,.2,.18,-.02,.18);s.lineTo(-.24,.17);s.closePath();put(new THREE.ExtrudeGeometry(s,{depth:.018,bevelSize:.006,bevelThickness:.006,bevelSegments:3,curveSegments:24}),m.ceramic,.44,.45,1.14,PI/2)}
  box(m.steelD,.18,.188,.98,1.12,1.03,1.25,.003);for(const z of[1.14])box(m.black,.188,.189,.98,1.12,z-.001,z+.001);
  // lavabo
  box(m.led,.8,1.56,.42,.427,.06,.075);
  box(m.brown,.75,1.62,.43,.63,.002,.47,.004);box(m.brown,.75,1.62,.636,.83,.002,.445);for(let i=0;i<29;i++)cyl(m.brown,.765+i*.03,.64,.826,.448,.0135,.0135,seg(16,5));box(m.marble2,.73,1.64,.83,.87,.0,.49,.003);
  {const a=.93,b=1.44,c=.08,d=.42;box(m.ceramic,a,b,.87,.885,c,d);for(const q of[[a,a+.014,c,d],[b-.014,b,c,d],[a+.014,b-.014,c,c+.014],[a+.014,b-.014,d-.014,d]])box(m.ceramic,q[0],q[1],.875,1.0,q[2],q[3],.005);cyl(m.chrome,1.185,.885,.888,.25,.022)}
  cyl(m.chrome,1.185,.87,1.13,.04,.018);box(m.chrome,1.172,1.198,1.09,1.112,.04,.17,.006);box(m.chrome,1.178,1.192,1.13,1.142,.02,.1,.004);bottle(.83,.87,.2,.19,m.amber);bottle(1.53,.87,.17,.17,m.black);
  {const s=(k)=>{const q=new THREE.Shape(),n=seg(96,24);for(let i=0;i<=n;i++){const t=i/n*PI*2,c=Math.cos(t),d=Math.sin(t),e_=2/2.7;const x=Math.sign(c)*Math.pow(Math.abs(c),e_)*.36*k,y=Math.sign(d)*Math.pow(Math.abs(d),e_)*(.43*k);i?q.lineTo(x,y):q.moveTo(x,y)}return q};put(new THREE.ExtrudeGeometry(s(.95),{depth:.018,bevelEnabled:false}),m.led,1.185,1.68,.006);put(new THREE.ExtrudeGeometry(s(1),{depth:.006,bevelEnabled:false}),m.mirror,1.185,1.68,.028)}
  // lampe od dimljenog stakla
  for(const[x,z,y]of[[1.4,.33,1.62],[1.52,.24,1.38]]){ball(m.smokeB,x,y,z,.085);cyl(m.black,x,y+.08,y+.1,z,.035);cyl(m.black,x,y+.1,H-.015,z,.003);cyl(m.black,x,H-.015,H-.001,z,.045);ball(m.fil,x,y+.0,z,.015,.022,.015);cyl(m.brass,x,y+.02,y+.08,z,.011)}
  // visoki žljebljeni ormar (krije bojler i mašinu)
  box(m.brown,1.68,2.33,.02,H-.003,.004,.6);for(let i=0;i<22;i++)for(const[a,b]of[[.03,1.0],[1.006,1.25],[1.256,H-.01]])cyl(m.brown,1.695+i*.0295,a,b,.6,.0135,.0135,seg(16,5));for(const y of[1.0,1.25])box(m.black,1.68,2.33,y,y+.006,.6,.603);
  // sušač peškira
  for(let i=0;i<13;i++)if(i%5!==4)box(m.steelD,.4,.68,.95+i*.075,.972+i*.075,.055,.068,.003);for(const x of[.4,.68])box(m.steelD,x-.012,x+.012,.9,1.95,.035,.056,.003);
  // tuš kabina: staklo, hromirani profili, police
  box(m.shower,.0,.88,.05,2.05,1.655,1.663);for(const x of[.008,.89,1.68])box(m.chrome,x-.012,x+.012,.03,2.07,1.647,1.671,.003);box(m.chrome,0,.9,.03,.05,1.65,1.668);box(m.chrome,0,1.7,2.05,2.07,1.652,1.666);
  {const o=M;M=o.clone().multiply(new THREE.Matrix4().makeRotationY(-PI+.95).setPosition(1.66,0,1.69));box(m.shower,0,.72,.05,2.03,-.004,.004);cylX(m.chrome,.655,.695,1.05,0,.014);box(m.chrome,.665,.685,1.03,1.07,-.05,.05,.006);M=o}
  box(m.ceramic,.002,1.698,.001,.035,1.672,2.566,.004);box(m.chrome,.3,1.05,1.12,1.22,2.5,2.564,.003);box(m.led,.32,1.03,1.114,1.12,2.54,2.55);
  box(m.chrome,.02,.045,1.15,1.95,2.18,2.205,.003);box(m.chrome,.045,.075,1.5,1.74,2.175,2.21,.008);box(m.chrome,.005,.06,1.05,1.09,2.05,2.33,.012);tube(m.chrome,[[.05,1.05,2.19],[.08,.7,2.2],[.1,.62,2.24],[.08,.8,2.24],[.06,1.5,2.2]],.006,60);cyl(m.chrome,.32,2.12,2.135,2.12,.11);box(m.chrome,.005,.32,2.135,2.155,2.11,2.13);
  for(const q of[[.55,1.1],[1.9,1.1],[.85,2.12],[1.6,.95]])spotC(...q);
}

/* ---------- terasa ---------- */
{ box(m.white,0,2.09,0,.42,7.68,8.02);box(m.soil,.03,2.06,.42,.43,7.71,7.99);
  for(let i=0;i<7;i++)plant(.17+i*.29,.68,7.86,.17,180,1.15);const g=new THREE.CircleGeometry(.018,5);for(let i=0;i<90;i++)put(g,m.flower,.8+T.rnd()*.5,.62+T.rnd()*.28,7.7+T.rnd()*.25,T.rnd()*3,T.rnd()*3);
  box(m.darkwood,0,.012,0,H,6.73,8.0);for(let i=0;i<28;i++)box(m.slat,.012,.036,0,H,6.735+i*.0455,6.768+i*.0455);box(m.metal,.036,.06,1.75,1.95,7.36,7.44,.004);box(m.ledw,.04,.056,1.742,1.75,7.37,7.43);
  at(.45,7.12,PI/2+.35,()=>{box(m.slate,-.24,.24,.42,.48,-.23,.23,.03);for(let i=0;i<13;i++)cyl(m.metal,-.24+i*.04,.48,.86,-.25,.006,.006,8);cylX(m.metal,-.26,.26,.86,-.25,.011);for(const x of[-.25,.25])for(const z of[-.24,.22])cyl(m.metal,x,0,.45,z,.011,.011,8);for(const x of[-.25,.25]){cyl(m.metal,x,.45,.86,-.24,.011,.011,8);cyl(m.metal,x,.45,.66,.21,.011,.011,8);box(m.metal,x-.012,x+.012,.65,.67,-.25,.22)}});
  cyl(m.slate,1.08,0,.44,7.42,.18,.18,48);at(1.08,7.42,.4,()=>{box(m.linen,-.1,.1,.44,.455,-.13,.13);box(m.bag,-.05,.07,.455,.47,-.08,.06)});
  box(m.metal,0,2.09,1.0,1.03,8.08,8.15);
}


return {buckets,m,parts:{sheerC:m.sheerC,sheerO:m.sheerO,shut:m.shut,doorC:m.doorC,doorO:m.doorO,glassO:m.glassO,glassC:m.glassC}};
}
