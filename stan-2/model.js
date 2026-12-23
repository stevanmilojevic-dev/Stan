// Model stana: zidovi, stolarija i nameštaj, u metrima.
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

/* Mere su u metrima. x: zapad→istok 0–12.1, z: sever→jug 0–9, terasa je na jugu, y: visina. */
export const X=12.07,ZS=9.05,H=2.65,PI=Math.PI;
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
 oak:tex(T.wood('#ad9379','#6d5540'),.55),walnut:tex(T.woodH('#5e4534','#2c1d14'),.45),darkwood:tex(T.wood('#4a3f37','#241c17'),.55),
 cab:std('#cbc6bf',.55),grey:std('#bdb8b1',.7),top:std('#e9dfd3',.35),black:std('#191817',.4),metal:std('#24221f',.35,{metalness:.7}),chrome:std('#dcdcdc',.15,{metalness:1}),
 ceramic:std('#ffffff',.12),hob:std('#0b0b0c',.08),tv:std('#08080a',.12),marble:tex(T.marble(),.18),
 rug:tex(T.rug(),1),berber:tex(T.berber(),1),sofa:fab('#cbc6be',11),sofaD:fab('#a3968a'),chaise:fab('#8f8f90',20),blue:fab('#5a7389'),green:fab('#8d9067'),
 bed:fab('#cfc5bb'),linen:fab('#ebe7e2',5),pink:fab('#cdb7a8',9),knit:tex(T.knit(),1),slate:std('#4d5d68',.6),
 coffee:new THREE.MeshPhysicalMaterial({color:'#3a120b',roughness:.06,clearcoat:1}),
 glass:glass('#e6f0f2',.13),smoke:glass('#4a3a2c',.32),shower:glass('#dfeae8',.2),mirror:std('#ffffff',.02,{metalness:1}),
 leaf:std('#5d7f45',.8,{side:2}),leaf2:std('#7f9c60',.8,{side:2}),flower:std('#6d55a8',.7,{side:2}),soil:std('#6d5444',1),
 darkwood2:std('#4a3f37',.6,{side:2}),
 paperW:tex(T.print(),.7),bag:std('#5a3323',.5),
 frame:std('#f4f3f1',.35),doorO:std('#f4f3f1',.35),doorC:std('#f4f3f1',.35),shut:std('#d9d7d2',.5),band:std('#2b2723',.9,{side:2}),drape:fab('#a1968a',12),sheerO:std('#f3f0eb',.9,{side:2}),sheerC:std('#f3f0eb',.9,{side:2}),
 glassO:glass('#e6f0f2',.13),glassC:glass('#e6f0f2',.13),glassy:glass('#f2f5f5',.2),smokeS:glass('#6a5a4c',.4),smokeB:glass('#2c2622',.45),
 trimW:std('#f3f1ed',.6),ceilw:std('#f4f2ee',.5),trackB:std('#1d1b1a',.45),face:std('#fff',1,{emissive:'#fff1dc',emissiveIntensity:2}),faceW:std('#fff',1,{emissive:'#ffd9a0',emissiveIntensity:2}),
 beige:std('#b3a48f',.5),beigeD:std('#e9e4dc',.5),kit:tex(T.woodH('#9d8b79','#6f5e4e'),.5),ktop:tex(T.stone('#e4dcd2','#d6cabc','#b9aa99',1.4,8),.2),kstone:tex(T.stone('#e4dcd2','#d6cabc','#b9aa99',1.4,8),.25),panel:std('#b8a999',.62),lacq:std('#171514',.3),
 steel:std('#b9b6b1',.3,{metalness:1}),steelD:std('#8f877d',.32,{metalness:1}),bronze:std('#6d4a30',.35,{metalness:.8}),bronzeD:std('#4b4038',.4,{metalness:.6}),
 gloss:std('#2a1812',.08),walV:tex(T.wood('#5e3c29','#2b170e'),.42),oakL:tex(T.woodH('#b49a7e','#7b6147'),.55),wicker:tex(T.wicker(),.8),wickerL:tex(T.wicker(),.85),
 opal:std('#fffaf2',.25,{emissive:'#ffe9c8',emissiveIntensity:1}),globe:std('#fffaf2',.25,{emissive:'#ffe9c8',emissiveIntensity:1.5}),tubeL:std('#fff',.4,{emissive:'#ffe2b4',emissiveIntensity:2}),fil:std('#ffb060',.4,{emissive:'#ffa040',emissiveIntensity:3}),fire:std('#ff9a40',1,{emissive:'#ff8a30',emissiveIntensity:3,side:2}),
 wax:std('#eadfce',.55),stoneV:std('#d8d0c4',.85),ethnic:tex(T.ethnic(),.8),bronzeV:std('#5a4636',.5),slate2:std('#4b4a4d',.6),paperS:std('#f1eee8',.8),amber:std('#4a2412',.15),
 sage:std('#66776d',.38),velvet:fab('#35433c',6),velT:fab('#94887b',8),terra:fab('#8b6353',9),greenK:fab('#48594e',22),boucle:tex(T.boucle(),1),quilt:fab('#9c8c7d',8),herring:tex(T.herring(),1),
 leather:std('#4a3d34',.45),stoneT:tex(T.stone('#a89a88','#86786a','#6e6053',1.1,14),.35),gmar:tex(T.gmarble(),.1),mural:std('#d8c4ac',.8),grass:tex(T.grass(),.8),
 brown:std('#503a30',.5),marble2:tex(T.stone('#f1efec','#dcd8d2','#a9a39c',1.4,9),.15),bathS:tex(T.stoneTile(),.35),
 lintel:std('#f1eeea',.92),winC:std('#f4f3f1',.35),winO:std('#f4f3f1',.35),winCh:std('#8f877d',.32,{metalness:1}),winOh:std('#8f877d',.32,{metalness:1}),winCg:glass('#e6f0f2',.13),winOg:glass('#e6f0f2',.13),railC:std('#f6f4f1',.45),red:std('#b04038',.9),darkwood3:tex(T.wood('#2f2722','#120d0a'),.45),leatherB:std('#1d1b1a',.5),marbleT:tex(T.marble(),.12),mirrorB:std('#c9a98a',.04,{metalness:1}),sageD:std('#2e3d2c',.3),navy:std('#2c3f4e',.42),sky:std('#8fa9b2',.4),check:tex(T.check(),.95),berberR:tex(T.berber(),1),slate2F:fab('#6b6c70',16),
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

/* ---------- zidovi (sa tlocrta 2-68, okrenut tako da je terasa na jugu) ---------- */
const e=.25,FI=6.52,FO=6.9;
const lights={spot:[],track:[]};
wall(-e,0,.97,FO);wall(X,X+e,-e,FO);
wall(-e,2.78,.72,.97);wall(2.78,3.77,.72,.97,2.2,H,m.lintel);wall(3.77,5.33,.72,.97);wall(5.33,5.53,-e,.97);wall(5.53,X,-e,0);
// fasada sa četiri izlaza
const WN=[[1.27,3.09,2],[5.25,7.07,2],[8.15,9.02,1],[9.4,11.22,2]];
{let x=0;for(const[a,b]of WN){wall(x,a,FI,FO);wall(a,b,FI,FO,2.3,H,m.lintel);x=b}wall(x,X,FI,FO)}
// pregrade
wall(3.85,3.97,3.51,FI);wall(7.8,7.91,3.4,FI);
wall(0,2.17,3.4,3.51);wall(2.17,3.07,3.4,3.51,2.2,H,m.lintel);wall(3.07,6.17,3.4,3.51);wall(6.17,7.07,3.4,3.51,2.2,H,m.lintel);wall(7.07,7.8,3.4,3.51);
wall(1.91,2.07,.97,2.48);wall(1.91,2.07,2.48,3.29,2.2,H,m.lintel);wall(1.91,2.07,3.29,3.4);
wall(4.6,4.72,.97,2.43);wall(4.72,5.58,2.32,2.43);wall(5.58,6.39,2.32,2.43,2.2,H,m.lintel);wall(6.39,7.4,2.32,2.43);wall(7.27,7.4,0,2.32);
// instalacioni šahtovi
wall(0,.43,.97,1.83);wall(6.78,7.27,.85,1.43);wall(11.41,X,0,.45);wall(11.77,X,2.33,3.1);
// podovi
box(m.floor,2.0,X,-.1,0,2.4,FI);box(m.floor,0,2.0,-.1,0,3.45,FI);box(m.floor,2.0,4.66,-.1,0,.95,2.4);box(m.floor,7.33,X,-.1,0,-.02,2.4);
box(m.bathF,0,2.0,-.1,.001,.95,3.45);box(m.bathF,4.66,7.33,-.1,.001,-.02,2.4);box(m.terF,-.02,X+.02,-.1,-.002,FO-.02,8.6);
for(const[a,b]of WN)box(m.terF,a,b,-.02,.004,6.6,FO-.02),box(m.floor,a,b,-.02,.003,FI,6.6);
// kamen u kupatilima
const clad=(w,x,z,ry)=>plane(m.bathW,w,H,x,H/2,z,ry);
clad(1.91,.955,3.396,PI);clad(1.57,.004,2.615,PI/2);clad(.86,.434,1.4,PI/2);clad(.43,.215,1.834,0);clad(1.48,1.17,.974,0);clad(1.51,1.906,1.725,-PI/2);
clad(1.74,6.4,.004,0);clad(.97,5.534,.485,PI/2);clad(.8,5.13,.974,0);clad(1.35,4.724,1.645,PI/2);clad(.86,5.15,2.316,PI);clad(.88,6.83,2.316,PI);clad(.85,7.266,.425,-PI/2);clad(.89,7.266,1.875,-PI/2);clad(.58,6.776,1.14,-PI/2);clad(.49,7.025,.846,PI);clad(.49,7.025,1.434,0);
// lajsne uz pod
const SK=(x0,x1,z0,z1)=>box(m.trim,x0,x1,0,.08,z0,z1);
SK(0,2.1,3.51,3.522);SK(0,.012,3.522,FI);SK(0,1.27,FI-.012,FI);SK(3.09,3.85,FI-.012,FI);SK(3.97,6.1,3.51,3.522);SK(3.97,3.982,3.522,FI);SK(3.97,5.25,FI-.012,FI);SK(7.07,7.8,FI-.012,FI);
SK(3.14,6.1,3.388,3.4);SK(7.14,7.91,3.388,3.4);SK(7.91,7.922,3.4,FI);SK(7.922,8.15,FI-.012,FI);SK(9.02,9.4,FI-.012,FI);SK(11.22,X,FI-.012,FI);SK(X-.012,X,3.1,FI);SK(11.758,11.77,2.33,3.1);SK(6.46,7.4,2.43,2.442);SK(2.7,2.71,.97,.982);SK(3.84,4.6,.97,.982);SK(4.588,4.6,.97,2.43);

const handle=(x,y,z,s)=>{put(new THREE.CylinderGeometry(.024,.024,.03,24),m.metal,x,y,z+s*.015,PI/2);box(m.metal,x-.01,x+.11,y-.01,y+.01,z+s*.03-.008,z+s*.03+.008,.006)};
const leaf=(w,h=2.18)=>{box(m.white,0,w,.01,h,-.02,.02);handle(w-.13,1.02,.02,1);handle(w-.13,1.02,-.02,-1)};
// okvir: otvor 0..w po lokalnom x, zid od z=0 do z=-t
const jamb=(x,z,ry,w,t,top=2.2)=>at(x,z,ry,()=>{for(const q of[0,-t-.018]){box(m.trim,-.07,.013,0,top+.07,q,q+.018);box(m.trim,w-.013,w+.07,0,top+.07,q,q+.018);box(m.trim,.013,w-.013,top-.013,top+.07,q,q+.018)}
  box(m.trim,0,.015,0,top,-t,0);box(m.trim,w-.015,w,0,top,-t,0);box(m.trim,.015,w-.015,top-.015,top,-t,0)});
jamb(2.17,3.51,0,.9,.11);jamb(6.17,3.51,0,.9,.11);jamb(5.58,2.43,0,.81,.11);jamb(1.91,2.48,-PI/2,.81,.16);
at(3.045,3.535,-PI/2,()=>leaf(.86));at(7.045,3.535,-PI/2,()=>leaf(.86));at(5.57,2.476,PI,()=>leaf(.77));at(1.885,3.265,PI,()=>leaf(.77));
// ulazna vrata
box(m.trim,2.71,2.78,0,2.2,.97,.988);box(m.trim,3.77,3.84,0,2.2,.97,.988);box(m.trim,2.71,3.84,2.2,2.27,.97,.988);box(m.trim,2.78,3.77,0,2.2,.72,.915);box(m.darkwood,2.78,3.77,0,.014,.915,.985);at(2.785,.94,0,()=>leaf(.98,2.19));box(m.metal,3.255,3.295,1.5,1.54,.958,.97);

/* prozorska vrata do poda */
// jedno krilo se otvara ka terasi: winC je zatvoreno, winO otvoreno; sd=1 šarke levo, -1 desno
function windowX(x0,x1,y0,y1,z,sd){const f=.06,M=(x0+x1)/2,F=(mt,a,b,c,d)=>box(mt,Math.min(a,b),Math.max(a,b),c,d,z-.034,z+.034),e0=sd>0?x0:x1,e1=sd>0?x1:x0,g=f/2;
  // nepokretni okvir: pun na fiksnoj strani, tanji oko krila
  F(m.frame,e1,e1-sd*f,y0,y1);F(m.frame,M,e1-sd*f,y0,y0+f);F(m.frame,M,e1-sd*f,y1-f,y1);F(m.frame,M,M+sd*.055,y0+f,y1-f);F(m.frame,e0,e0+sd*g,y0,y1);F(m.frame,e0+sd*g,M,y0,y0+g);F(m.frame,e0+sd*g,M,y1-g,y1);
  box(m.glass,Math.min(M+sd*.03,e1-sd*.02),Math.max(M+sd*.03,e1-sd*.02),y0+.02,y1-.02,z-.004,z+.004);box(m.steelD,M+sd*.028-.008,M+sd*.028+.008,.98,1.12,z-.06,z-.034,.004);
  F(m.winC,e0+sd*g,e0+sd*f,y0+g,y1-g);F(m.winC,M,M-sd*.055,y0+g,y1-g);F(m.winC,e0+sd*f,M-sd*.055,y0+g,y0+f);F(m.winC,e0+sd*f,M-sd*.055,y1-f,y1-g);
  box(m.winCg,Math.min(e0+sd*.04,M-sd*.03),Math.max(e0+sd*.04,M-sd*.03),y0+.04,y1-.04,z-.004,z+.004);box(m.winCh,M-sd*.028-.008,M-sd*.028+.008,.98,1.12,z-.06,z-.034,.004);
  const w=(x1-x0)/2-.005,q=.055,B=(mt,a,b,c,d,h=.034)=>box(mt,e0+sd*.005-h,e0+sd*.005+h,c,d,z+a,z+b);B(m.winO,0,q,y0+.005,y1-.005);B(m.winO,w-q,w,y0+.005,y1-.005);B(m.winO,q,w-q,y0+.005,y0+.005+q);B(m.winO,q,w-q,y1-.005-q,y1-.005);B(m.winOg,q-.01,w-q+.01,y0+q,y1-q,.004);
  {const x=e0+sd*.005,o=-sd*.034;box(m.winOh,Math.min(x+o,x+o-sd*.026),Math.max(x+o,x+o-sd*.026),.98,1.12,z+w-.036,z+w-.02,.004)}}
WN.forEach(([a,b,n],i)=>{if(n>1)windowX(a,b,.012,2.3,6.72,i?1:-1)});
// izlaz na terasu: krilo se otvara ka unutra, zajedno sa prozorima (winC zatvoreno, winO otvoreno)
{const[a,b]=WN[2];box(m.frame,a,a+.05,0,2.3,6.686,6.754);box(m.frame,b-.05,b,0,2.3,6.686,6.754);box(m.frame,a+.05,b-.05,2.25,2.3,6.686,6.754);box(m.steelD,a+.05,b-.05,.003,.014,6.69,6.75);
 const wing=(f,g)=>{const w=.77;box(f,0,w,.02,.1,-.024,.024);box(f,0,w,2.17,2.245,-.024,.024);box(f,0,.06,.1,2.17,-.024,.024);box(f,w-.06,w,.1,2.17,-.024,.024);box(g,.05,w-.05,.09,2.18,-.004,.004);box(f,w-.045,w-.015,.98,1.14,-.055,.055,.008)};
 at(a+.055,6.68,0,()=>wing(m.winC,m.winCg));at(a+.055,6.68,PI/2+.05,()=>wing(m.winO,m.winOg))}
// roletne: lamele spolja, vođice i kutija
const slats=(w,y0,y1)=>{const n=Math.round((y1-y0)/.052);for(let i=0;i<n;i++)box(m.shut,0,w,y0+i*(y1-y0)/n,y0+(i+.965)*(y1-y0)/n,-.008,.008,.004);box(m.shut,0,w,y0,y1,.009,.012)};
for(const[a,b]of WN){at(a+.012,6.83,0,()=>slats(b-a-.024,.012,2.3));for(const x of[a,b-.014])box(m.frame,x,x+.014,.01,2.3,6.8,6.86)}
// zavese: providne na šini i teže sa strane
const curtain=(x0,x1,z,y1,mt,wv=58,am=.03,y0=.015)=>{const n=seg(300,40),g=new THREE.PlaneGeometry(x1-x0,y1-y0,n,seg(14,2)),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)/(y1-y0)+.5),x=p.getX(i)+9;p.setZ(i,(Math.sin(x*wv+.5*Math.sin(x*7))*am+Math.sin(x*wv*.37)*am*.5)*(1.12-.35*t));}g.computeVertexNormals();put(g,mt,(x0+x1)/2,(y1+y0)/2,z)};
const drape=(x0,x1,z,s=1)=>{curtain(x0,x1,z,2.56,m.drape,64,.034);for(const y of[.98,1.08]){const n=seg(300,40),g=new THREE.PlaneGeometry(x1-x0,.014,n,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=y/2.56,x=p.getX(i)+9;p.setZ(i,(Math.sin(x*64+.5*Math.sin(x*7))*.034+Math.sin(x*64*.37)*.017)*(1.12-.35*t)+s*.0035)}g.computeVertexNormals();put(g,m.band,(x0+x1)/2,y,z)}};
for(const[a,b]of[[.84,1.24],[3.1,3.5],[4.84,5.22],[7.08,7.44],[7.93,8.09],[9.06,9.36],[11.24,11.66]])drape(a,b,6.365,-1);
for(const[a,b,n]of WN)if(n>1){const x0=a-.03,x1=b+.03,q=(x1-x0)*.5*.17;curtain(x0,x0+q,6.455,2.56,m.sheerO,150,.016);curtain(x1-q,x1,6.455,2.56,m.sheerO,150,.016);curtain(x0,x1,6.455,2.56,m.sheerC,62,.02)}
for(const[a,b]of[[.002,3.848],[3.972,7.798],[7.912,X-.002]])box(m.railC,a,b,2.56,H-.002,6.285,6.31);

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

function vase(x,y,z,h,mat){lathe(mat,x,y,z,[[0,0],[.05,0],[.085,.25],[.09,.45],[.06,.75],[.035,.9],[.045,1],[.035,1],[.025,.9]].map(([a,b])=>[a*h/.3,b*h]))}
function branches(x,y,z,h,n,mat,s){if(lite)return;for(let i=0;i<n;i++){const a=i*2.4+T.rnd(),l=h*(.6+T.rnd()*.4),b=.18+T.rnd()*.3,P=k=>new THREE.Vector3(x+Math.cos(a)*l*b*k*k*1.3,y+l*k*(1-.12*k),z+Math.sin(a)*l*b*k*k*1.3);
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0,.3,.65,1].map(P)),14,.0022,6),m.branch);
  for(let q=0;q<26;q++){const p=P(.3+.7*T.rnd()),c=new THREE.CircleGeometry(1,7).scale(s*(.6+T.rnd()*.5),s*(1+T.rnd()*.8),1);put(c,mat,p.x+(T.rnd()-.5)*.05,p.y+(T.rnd()-.5)*.04,p.z+(T.rnd()-.5)*.05,T.rnd()*3,T.rnd()*6,T.rnd()*3)}}}
function cylX(mat,x0,x1,y,z,r){put(new THREE.CylinderGeometry(r,r,x1-x0,seg(20,6)),mat,(x0+x1)/2,y,z,0,0,PI/2)}
function plant(x,y,z,r,n,h=1){if(lite)return;const g=new THREE.CircleGeometry(1,5);for(let i=0;i<n;i++){const a=T.rnd()*7,b=Math.sqrt(T.rnd())*r,s=.018+T.rnd()*.022;
  put(g.clone().scale(s*.55,s*1.5,1),i%3?m.leaf:m.leaf2,x+Math.cos(a)*b,y+(T.rnd()-.35)*r*1.5*h,z+Math.sin(a)*b,T.rnd()*3,T.rnd()*6,T.rnd()*3)}}
/* ---------- zajednički komadi ---------- */
const lampAt=(x,z)=>{spotC(x,z);lights.spot.push([x,z])};
const rail=(pts,heads)=>{track(pts,heads);lights.track.push(...heads)};
const rrect=(w,d,r)=>{const s=new THREE.Shape(),a=w/2,b=d/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s};
const slab=(mat,x,y,z,w,d,h,r)=>put(new THREE.ExtrudeGeometry(rrect(w,d,r),{depth:h,bevelSize:.006,bevelThickness:.006,bevelSegments:seg(3,1),curveSegments:seg(16,4)}),mat,x,y,z,PI/2);
// prekrivač koji pada sa obe strane kreveta (glava kreveta je uz x=0)
function cover(mat,x0,x1,z0,z1,y,dr,am=.007,rib=0,end=0){const nx=seg(110,8),nz=seg(110,10),g=new THREE.PlaneGeometry(1,1,nx,nz).rotateX(-PI/2),p=g.attributes.position,W=z1-z0+2*dr,E=.05;
  for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,s=(p.getZ(i)+.5)*W-dr;let x=x0+(x1-x0+(end?dr:0))*u,z,h=y+am*(Math.sin(x*9+s*4)*.5+Math.sin(x*4-s*11)*.4+Math.sin(x*21+s*13)*.22);
    if(rib)h+=.012*Math.pow(Math.abs(Math.sin((x-x0)*PI/rib)),.5);
    const L=z1-z0;let k=0;if(s<E){k=(E-s)/(E+dr);z=z0+E-Math.sin(Math.min(1,k*3)*PI/2)*(E+.018)-.005*Math.sin(x*26)*k}else if(s>L-E){k=(s-L+E)/(E+dr);z=z1-E+Math.sin(Math.min(1,k*3)*PI/2)*(E+.018)+.005*Math.sin(x*24)*k}else z=z0+s;
    if(k)h-=Math.max(0,k*(dr+E)-.03)+.01*Math.min(1,k*4);if(end&&x>x1-E){const q=x-x1+E;x=x1-E+Math.min(q,E+.02)+.004*Math.sin(z*25);h-=Math.max(0,q-.05)}
    p.setXYZ(i,x,Math.max(h,.03),z)}g.computeVertexNormals();put(g,mat)}
for(const k of['velT','herring','knit','quilt','blue','linen'])m[k].side=2;
// okrugla trpezarijska stolica od crnog jasena
function rchair(){const g=m.darkwood3;lathe(m.leatherB,0,.43,0,[[0,0],[.2,0],[.225,.012],[.225,.035],[.2,.055],[0,.06]]);cyl(g,0,.395,.43,0,.215,.215);
  for(const[a,h]of[[.75,.7],[2.39,.7],[3.9,.4],[5.52,.4]]){const x=Math.cos(a)*.195,z=Math.sin(a)*.195;tube(g,[[x*1.12,0,z*1.12],[x,.4,z],[x*(h>.5?1.24:1),h,z*(h>.5?1.2:1)]],.013,16)}
  const P=[];for(let i=0;i<=20;i++){const a=-.35+i*(PI+.7)/20;P.push([Math.cos(a)*.265,.7+.035*Math.sin(Math.max(0,Math.min(PI,a))),Math.sin(a)*.245])}
  const c=new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(...q)));const n=seg(60,12),r=seg(12,5),t=new THREE.TubeGeometry(c,n,1,r),pp=t.attributes.position;for(let i=0;i<=n;i++){const o=c.getPointAt(i/n);for(let j=0;j<=r;j++){const k=i*(r+1)+j;pp.setXYZ(k,o.x+(pp.getX(k)-o.x)*.013,o.y+(pp.getY(k)-o.y)*.034,o.z+(pp.getZ(k)-o.z)*.013)}}t.computeVertexNormals();put(t,g)}
// zaobljena fotelja: školjka od pliša na drvenom ramu; sedi se ka -z
function barrel(mt=m.velT){const g=m.darkwood3;soft(mt,-.3,.3,.24,.45,-.36,.24,.09,.03);
  const n=seg(64,14),k=seg(12,4),G=new THREE.BoxGeometry(2,2,2,n,k,3),p=G.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),d=p.getZ(i),a=PI/2+u*1.95,c=Math.cos(Math.min(1,Math.abs(u))*PI/2),top=.6+.17*Math.pow(c,.8),f=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),12)),.3),q=Math.pow(Math.max(0,1-v**6),.35),r=.35+d*(.022+.03*q*f)+(v+1)*.018;p.setXYZ(i,Math.cos(a)*r,.24+(v+1)/2*(top-.24),Math.sin(a)*r*.98-.02)}
  G.deleteAttribute('uv');const q=lite?G:mergeVertices(G,1e-4);q.computeVertexNormals();put(q,mt);
  for(const s of[-1,1])for(const z of[-.3,.26])tube(g,[[s*.33,0,z*1.12],[s*.3,.24,z]],.017,8);const P=[];for(let i=0;i<=24;i++){const a=PI/2+(i/12-1)*2.05;P.push([Math.cos(a)*.415,.245,Math.sin(a)*.405-.02])}tube(g,P,.016,60);pillow(mt,0,.58,.16,.44,.32,.13,-.2)}
// baštenska stolica
const gchair=(fabr=m.blue)=>{soft(fabr,-.23,.23,.42,.49,-.23,.22,.03,.014);for(let i=0;i<13;i++)cyl(m.metal,-.24+i*.04,.48,.86,-.25,.006,.006,8);cylX(m.metal,-.26,.26,.86,-.25,.011);for(const x of[-.25,.25]){for(const z of[-.24,.22])cyl(m.metal,x,0,.45,z,.011,.011,8);cyl(m.metal,x,.45,.86,-.24,.011,.011,8);cyl(m.metal,x,.45,.66,.21,.011,.011,8);box(m.metal,x-.012,x+.012,.65,.67,-.25,.22)}soft(fabr,-.21,.21,.5,.83,-.235,-.19,.02,.012)};
// konzolna šolja na zidanom ormariću (leđa na z=0, gleda ka +z)
function wc(w0,w1,top=1.2){box(m.bathS,w0,w1,0,top,.0,.17);box(m.ktop,w0,w1,top,top+.02,.0,.18);at(0,.17,-PI/2,()=>{
  {const n=seg(48,10),g=new THREE.SphereGeometry(1,n,seg(32,8)),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=y<0?1-.42*y*y:1;x=Math.sign(x)*Math.pow(Math.abs(x),.72);z=Math.sign(z)*Math.pow(Math.abs(z),.85);p.setXYZ(i,x*k*.27-(y<0?.05*y*y:0),y>0?y*.02:y*.27,z*k*.18)}g.computeVertexNormals();put(g,m.ceramic,.26,.4,0)}
  {const s=new THREE.Shape();s.moveTo(-.24,-.17);s.lineTo(-.02,-.18);s.bezierCurveTo(.2,-.18,.28,-.1,.28,0);s.bezierCurveTo(.28,.1,.2,.18,-.02,.18);s.lineTo(-.24,.17);s.closePath();put(new THREE.ExtrudeGeometry(s,{depth:.018,bevelSize:.006,bevelThickness:.006,bevelSegments:3,curveSegments:24}),m.ceramic,.26,.45,0,PI/2)}});
  box(m.steelD,-.11,.11,.98,1.12,.17,.178,.003);box(m.black,-.001,.001,.98,1.12,.178,.179)}
// lavabo na ormariću sa ogledalom, širina w, dubina d
function vanity(w,d,led=1){const a=-w/2,b=w/2;box(m.led,a+.05,b-.05,.42,.427,.06,.075);box(m.brown,a,b,.43,.83,.002,d-.025,.004);const n=Math.round(w/.03);for(let i=0;i<n;i++)cyl(m.brown,a+w/n*(i+.5),.436,.826,d-.024,.0135,.0135,seg(16,5));box(m.marble2,a-.015,b+.015,.83,.87,0,d,.003);
  const p=Math.min(.24,w/2-.04),c=.07,q=d-.05;box(m.ceramic,-p,p,.87,.885,c,q);for(const r of[[-p,-p+.014,c,q],[p-.014,p,c,q],[-p+.014,p-.014,c,c+.014],[-p+.014,p-.014,q-.014,q]])box(m.ceramic,r[0],r[1],.875,1.0,r[2],r[3],.005);cyl(m.chrome,0,.885,.888,.22,.022);
  cyl(m.chrome,0,.87,1.13,.035,.016);box(m.chrome,-.013,.013,1.09,1.112,.035,.16,.006);box(m.chrome,-.007,.007,1.13,1.142,.015,.09,.004);
  const s=k=>{const r=new THREE.Shape(),n=seg(96,24);for(let i=0;i<=n;i++){const t=i/n*PI*2,c=Math.cos(t),d=Math.sin(t),e_=2/2.7,x=Math.sign(c)*Math.pow(Math.abs(c),e_)*(w/2-.05)*k,y=Math.sign(d)*Math.pow(Math.abs(d),e_)*.44*k;i?r.lineTo(x,y):r.moveTo(x,y)}return r};
  put(new THREE.ExtrudeGeometry(s(.95),{depth:.018,bevelEnabled:false}),m.led,0,1.68,.006);put(new THREE.ExtrudeGeometry(s(1),{depth:.006,bevelEnabled:false}),m.mirror,0,1.68,.028);bottle(a+.045,.87,.12,.16,m.amber)}
const towelRail=()=>{for(let i=0;i<13;i++)if(i%5!==4)box(m.steelD,-.15,.15,.85+i*.075,.872+i*.075,.055,.068,.003);for(const x of[-.15,.15])box(m.steelD,x-.012,x+.012,.8,1.85,.035,.056,.003);soft(m.linen,-.13,.13,1.0,1.42,.05,.085,.012,.004)};
const picture=(w,h,mat,fr=m.darkwood3)=>{box(fr,-w/2,w/2,-h/2,h/2,.002,.03,.003);put(new THREE.PlaneGeometry(w-.03,h-.03),mat,0,0,.031,0,0,0,true)};
const planter=(x0,x1,z0,z1)=>{box(m.white,x0,x1,0,1.02,z0,z1);box(m.soil,x0+.04,x1-.04,1.0,1.025,z0+.04,z1-.04);const w=x1-x0,d=z1-z0,n=Math.max(1,Math.round(Math.max(w,d)/.26));for(let i=0;i<n;i++){const t=(i+.5)/n;plant(w>d?x0+w*t:(x0+x1)/2,1.17,w>d?(z0+z1)/2:z0+d*t,.17,170,1.0)}if(lite){box(m.leaf,x0+.03,x1-.03,1.025,1.36,z0+.05,z1-.05);return}const f=new THREE.CircleGeometry(.018,5);for(let i=0;i<w*d*70;i++)put(f,m.flower,x0+T.rnd()*w,1.12+T.rnd()*.22,z0+T.rnd()*d,T.rnd()*3,T.rnd()*3)};

/* ---------- hodnik ---------- */
at(2.70,2.45,PI/2,()=>{const L=1.47;box(m.beige,0,L,0,H-.002,-.626,-.02);for(let i=0;i<3;i++){const a=i*L/3;box(m.beige,a+.002,a+L/3-.002,.06,H-.01,-.02,0,.003);for(const x of[.01,L/6,L/3-.012])box(m.beige,a+x,a+x+.01,.06,H-.012,0,.008,.002);box(m.black,a+L/3-.045,a+L/3-.03,.95,1.35,0,.02,.004)}box(m.black,0,L,0,.06,-.03,-.02)});
// zelena konzola sa lampom, ogledalo iznad
at(4.598,1.72,-PI/2,()=>{oval(m.gmar,0,.8,.17,.52,.165,.03);for(const x of[-.3,.3])flute(m.sageD,x,0,.77,.17,.1,.1,18,.06);cyl(m.brass,.33,.8,.83,.17,.06);cyl(m.brass,.33,.83,1.0,.17,.008);ball(m.globe,.33,1.07,.17,.075);stack(-.05,.8,.17,2,.26,.19);lathe(m.stoneV,-.33,.8,.17,[[0,0],[.05,0],[.08,.06],[.075,.12],[.03,.18],[.026,.24],[.034,.26]]);
  oval(m.brass,0,1.62,.0,.001,.001,.001);{const s=new THREE.Shape();s.absellipse(0,0,.36,.52,0,PI*2);put(new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false,curveSegments:72}),m.brass,0,1.62,.004);const q=new THREE.Shape();q.absellipse(0,0,.345,.505,0,PI*2);put(new THREE.ShapeGeometry(q,72),m.mirror,0,1.62,.0255)}});
at(6.83,2.43,0,()=>{for(const x of[-.19,.23]){box(m.wickerL,x-.17,x+.17,1.25,1.72,.003,.02,.003);box(m.paperS,x-.14,x+.14,1.28,1.69,.02,.022);put(new THREE.PlaneGeometry(.2,.3),m.paperW,x,1.485,.023,0,0,0,true)}});
for(const q of[[3.3,1.5],[3.3,2.75],[4.7,2.92],[6.1,2.92],[7.3,2.92]])lampAt(...q);

/* ---------- veliko kupatilo (sa tušem) ---------- */
at(0.435,2.27,PI/2,()=>{});
at(.004,2.27,PI/2,()=>{wc(-.4,.42);box(m.oak,-.4,.42,1.62,2.5,.002,.2,.004);box(m.black,.008,.012,1.62,2.5,.2,.2015);box(m.led,-.36,.38,1.612,1.62,.05,.065);cyl(m.wax,-.3,1.22,1.31,.09,.03);vase(.26,1.22,.09,.16,m.stoneV)});
at(.004,3.03,PI/2,()=>vanity(.66,.46));
at(1.906,2.25,-PI/2,towelRail);
box(m.ceramic,.434,1.906,.001,.03,.974,1.84,.004);box(m.shower,.434,1.16,.04,2.05,1.84,1.848);for(const x of[.446,1.16])box(m.chrome,x-.01,x+.01,.03,2.07,1.832,1.856,.003);box(m.chrome,.434,1.906,2.05,2.07,1.836,1.852);
at(1.89,1.844,PI+.0,()=>{});at(1.16,.0,0,()=>{});
{const o=M;M=o.clone().multiply(new THREE.Matrix4().makeRotationY(-PI+1.2).setPosition(1.895,0,1.86));box(m.shower,0,.71,.05,2.03,-.004,.004);cylX(m.chrome,.63,.67,1.05,0,.014);M=o}
at(.434,1.4,PI/2,()=>{box(m.chrome,-.012,.012,1.1,2.15,.004,.028,.004);cyl(m.chrome,0,2.13,2.145,.33,.125);box(m.chrome,-.01,.01,2.145,2.165,.01,.34);box(m.chrome,-.16,.16,1.06,1.1,.004,.06,.01);box(m.chrome,.09,.12,1.45,1.7,.03,.06,.008);tube(m.chrome,[[.1,1.08,.06],[.17,.72,.1],[.2,.62,.12],[.17,.8,.12],[.105,1.46,.06]],.006,60);box(m.chrome,-.35,-.2,1.2,1.215,.004,.11,.003);bottle(-.31,1.215,.06,.15,m.amber);bottle(-.24,1.215,.06,.13,m.black)});
for(const q of[[1.15,2.75],[1.15,1.4],[.4,2.3]])lampAt(...q);

/* ---------- gostinsko kupatilo ---------- */
at(7.266,1.88,-PI/2,()=>vanity(.78,.44));
at(7.266,.42,-PI/2,()=>{wc(-.415,.42);bottle(-.25,1.22,.09,.16,m.amber);cyl(m.wax,.24,1.22,1.32,.09,.032);cyl(m.wax,.31,1.22,1.29,.1,.028)});
at(7.264,.42,-PI/2,()=>at(0,.0,0,()=>picture(.46,.6,m.paperW),1.78));
// orah niša sa dve bele mašine
box(m.walnut,4.726,5.4,.94,H-.003,.976,2.314);box(m.walnut,4.726,5.4,0,.94,.976,1.006);box(m.walnut,4.726,5.4,0,.94,2.284,2.314);box(m.walnut,4.726,4.74,0,.94,1.006,2.284);box(m.black,5.4,5.4015,.95,H-.01,1.643,1.647);box(m.led,5.3,5.315,.934,.9405,1.03,2.26);
for(const z of[1.02,1.655]){at(4.76,z+.3075,PI/2,()=>{box(m.ceramic,-.3,.3,.01,.86,0,.59,.012);box(m.steel,-.28,.28,.755,.835,.59,.594,.002);box(m.hob,-.02,.14,.775,.815,.594,.596);put(new THREE.CylinderGeometry(.03,.03,.02,28),m.chrome,.2,.795,.602,PI/2);put(new THREE.TorusGeometry(.175,.024,seg(18,6),seg(56,16)),m.chrome,0,.43,.595);put(new THREE.CylinderGeometry(.165,.165,.012,seg(56,16)),m.hob,0,.43,.594,PI/2)})}
at(5.534,.42,PI/2,towelRail);
for(const q of[[6.1,1.75],[6.1,.6],[6.95,1.88]])lampAt(...q);

/* ---------- kuhinja ---------- */
{ // visoki blok levo: ugradni orman, vitrina sa posuđem, frižider
  at(8.05,2.42,PI/2,()=>{const a=1.02,b=2.42;box(m.beige,0,b,.0,1.0,-.645,-.03);box(m.beige,a,b,1.0,H-.002,-.645,-.03);box(m.beige,0,a,1.0,H-.002,-.645,-.31);box(m.beige,0,.018,1.0,H-.002,-.31,-.03);box(m.black,0,b,0,.08,-.03,-.022);for(const[p,q]of[[a,a+.6],[a+.6,b-.02]]){box(m.beige,p+.002,q-.002,.085,1.9,-.03,0,.003);box(m.beige,p+.002,q-.002,1.905,H-.01,-.03,0,.003)}
    for(const p of[0,.51])box(m.beige,p+.002,p+.508,.085,.98,-.03,0,.003);box(m.led,.03,a-.03,1.045,1.053,-.02,-.01);
    // vitrina
    box(m.oakL,.0,a,1.0,1.04,-.03,.0);for(const p of[0,.5,a-.02])box(m.black,p,p+.02,1.04,H-.01,-.03,.0);for(const y of[1.04,H-.03])box(m.black,.02,a-.02,y,y+.02,-.03,0)}) }
{ // otvor vitrine je ispred korpusa: police sa posuđem i dimljeno staklo
  at(8.05,2.42,PI/2,()=>{const z=-.17;box(m.oakL,.018,1.02,1.04,H-.012,-.31,-.3);for(const y of[1.45,1.85,2.25])box(m.oakL,.018,1.02,y,y+.014,-.3,-.04,.002);box(m.smoke,.02,1.0,1.06,H-.03,-.018,-.013);
    for(const[x,y]of[[.14,1.464],[.27,1.464],[.4,1.464]])for(let i=0;i<5;i++)cyl(m.ceramic,x,y+i*.012,y+i*.012+.007,z,.055,.062);for(let i=0;i<6;i++)cyl([m.ceramic,m.stoneV][i%2],.58+i*.07,1.464,1.55,z,.026,.031);for(let i=0;i<7;i++)lathe(m.glassy,.12+i*.13,1.864,z,[[.03,0],[.004,.01],[.004,.08],[.04,.13],[.034,.2]]);for(const x of[.2,.36])for(let i=0;i<4;i++)cyl(m.stoneV,x,1.05+i*.02,1.066+i*.02,z,.05,.07);vase(.75,1.04,z,.26,m.bronzeV);stack(.25,2.264,z,3,.26,.16);vase(.55,2.264,z,.2,m.stoneV);bowl(.82,2.264,z);
    for(const x of[.024,1.006])box(m.led,x,x+.009,1.06,H-.03,-.045,-.035)}) }
{ const A=8.05,E=11.41,D=.6;
  box(m.black,A,E,0,.1,.02,D-.04);box(m.kit,A,8.72,.1,.87,.02,D);box(m.kit,9.26,E,.1,.87,.02,D);box(m.kit,8.72,9.26,.1,.68,.02,D);box(m.kit,8.72,9.26,.68,.87,D-.03,D);
  box(m.ktop,A,8.75,.87,.905,0,.63);box(m.ktop,9.23,E,.87,.905,0,.63);box(m.ktop,8.75,9.23,.87,.905,0,.13);box(m.ktop,8.75,9.23,.87,.905,.53,.63);box(m.black,8.75,9.23,.7,.72,.13,.53);for(const a of[[8.74,8.76,.12,.54],[9.22,9.24,.12,.54],[8.76,9.22,.12,.14],[8.76,9.22,.52,.54]])box(m.black,a[0],a[1],.7,.9,a[2],a[3]);cyl(m.chrome,8.99,.72,.724,.33,.03);
  for(const x of[8.7,9.28,9.88,10.52,10.96])box(m.black,x-.0015,x+.0015,.1,.835,D,D+.0015);box(m.black,A,E,.835,.86,D,D+.0015);for(const[a,b]of[[9.28,9.88],[10.52,E]])box(m.black,a,b,.468,.471,D,D+.0015);
  box(m.kstone,A,E,.905,1.48,0,.014);box(m.cab,A,E,1.48,2.6,0,.35,.003);for(let i=1;i<6;i++){const x=A+i*(E-A)/6;box(m.black,x-.0015,x+.0015,1.48,2.6,.35,.3515)}box(m.cab,A,E,2.6,H-.001,0,.33);box(m.led,A+.02,E-.02,1.472,1.479,.2,.215);
  // ploča, rerna, slavina, aparat
  box(m.hob,9.9,10.48,.905,.911,.06,.54,.003);for(const p of[[10.05,.18],[10.33,.18],[10.05,.42],[10.33,.42]])put(new THREE.RingGeometry(.065,.068,40),m.grey,p[0],.9125,p[1],-PI/2);box(m.hob,9.89,10.51,.17,.76,D,D+.018,.003);box(m.chrome,9.97,10.43,.69,.702,D+.018,D+.032,.003);box(m.led,10.0,10.4,.24,.244,D+.018,D+.0185);
  cyl(m.black,8.99,.905,1.24,.07,.012);tube(m.black,[[8.99,1.22,.07],[8.99,1.3,.1],[8.99,1.31,.19],[8.99,1.22,.24]],.011,30);
  grp(11.05,.06,()=>{box(m.steel,-.17,.17,.915,.95,0,.36,.006);box(m.steel,-.17,.17,.95,1.27,0,.15,.01);box(m.steel,-.17,.17,1.17,1.29,.0,.3,.012);box(m.black,-.14,.14,.95,.957,.17,.34);cyl(m.black,0,1.1,1.17,.22,.032);cylX(m.black,-.012,.012,1.12,.32,.012);box(m.black,-.013,.013,1.11,1.13,.24,.38,.006);for(let i=0;i<4;i++)cyl(m.chrome,-.1+i*.066,1.29,1.293,.15,.02);cyl(m.ceramic,0,.957,1.02,.22,.028,.036);box(m.hob,-.13,.13,1.2,1.26,.3,.303);cyl(m.darkwood,.1,1.29,1.33,.1,.05,.07)});
  cyl(m.ceramic,9.52,.905,1.0,.16,.045,.055);plant(9.52,1.03,.16,.09,70);box(m.walnut,8.25,8.53,.905,.922,.2,.48,.006);bottle(8.2,.905,.12,.2,m.black);
  // niska komoda i ram uz bočni zid
  at(X,1.39,-PI/2,()=>{const w=.92;box(m.walnut,-w,w,.16,.78,.002,.5,.004);for(const x of[-.31,.31])box(m.black,x-.0015,x+.0015,.17,.77,.5,.5015);box(m.black,-w+.1,w-.1,0,.16,.06,.44);box(m.gloss,-w,w,.78,.8,.002,.51,.003);
    vase(-.6,.8,.24,.36,m.stoneV);branches(-.6,1.14,.24,.6,7,m.bloom,.016);vase(-.33,.8,.27,.2,m.bronzeV);stack(.1,.8,.26,3,.3,.22);ball(m.stoneV,.1,.93,.26,.05);lathe(m.ethnic,.62,.8,.25,[[0,0],[.06,0],[.12,.12],[.12,.2],[.07,.29],[.07,.31]]);
    at(0,0,0,()=>picture(1.15,.8,m.mural),1.66);box(m.brass,-.3,.3,2.13,2.145,.03,.09,.003);box(m.led,-.28,.28,2.124,2.13,.05,.07)});
  for(const q of[[8.75,1.25],[9.9,1.05],[11.0,1.05]])lampAt(...q);
}
function bowl(x,y,z){lathe(m.bronzeV,x,y,z,[[0,0],[.03,0],[.05,.02],[.075,.07],[.07,.07],[.045,.028],[0,.012]])}
/* ---------- trpezarija ---------- */
{ const tx=10.42,tz=2.28,w=1.9,d=.84;slab(m.marble2,tx,.757,tz,w,d,.026,.12);
  {const g=new THREE.ShapeGeometry(rrect(w,d,.12),seg(16,4)),p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getX(i)/w+.5;u[i*2+1]=p.getY(i)/d*.6+.5}g.setAttribute('uv',new THREE.BufferAttribute(u,2));put(g,m.marbleT,tx,.7645,tz,-PI/2,0,0,true)}
  for(const s of[-1,1])flute(m.walV,tx+s*.55,0,.725,tz,.16,.24,30,.05,1.05);
  for(const x of[-.6,0,.6]){at(tx+x,tz-.55,PI,rchair);at(tx+x,tz+.52,0,rchair)}
  at(tx-.1,tz,.1,()=>{const y=stack(0,.765,0,2,.32,.22);for(const[x,h]of[[-.05,.28],[.05,.12]])for(let i=0;i<5;i++)cyl(m.wax,x,y+h*(i*.2),y+h*(i*.2+.2),0,.03-i*.005,.029-i*.005,20)});at(tx+.45,tz+.05,0,()=>bowl(0,.765,0));
  cyl(m.bronze,tx,H-.05,H-.002,tz,.05,.065);for(let i=0;i<10;i++){const a=i*PI*2/7,r=i>6?.13:.33,y=i>6?1.88:1.99+.02*(i%2),b=i>6?(i-7)*PI*2/3:a,x=tx+Math.cos(b)*r*1.5,z=tz+Math.sin(b)*r;ball(m.opal,x,y,z,.1);cyl(m.bronze,x,y+.095,y+.11,z,.014);if(!lite)tube(m.bronze,[[x,y+.1,z],[(x+tx)/2,(y+.1+H-.05)/2,(z+tz)/2],[tx,H-.05,tz]],.0016,4)}
}
/* ---------- dnevna soba ---------- */
{ const rx=10.35,rz=4.75;put(new THREE.PlaneGeometry(2.5,2.95),m.rug,rx,.0125,rz,-PI/2,0,0,true);box(m.linen,rx-1.248,rx+1.248,0,.011,rz-1.473,rz+1.473);
  // TV zid
  at(7.91,4.55,PI/2,()=>{const w=1.12,y0=.08,y1=2.56,c=[-w,-.82,-.27,-.12,.08,.46,.84,w];box(m.panel,-w,w,y0,y1,.045,.06);box(m.black,-w+.05,w-.05,y0+.06,y1-.06,.0,.045);
    for(let i=0;i<7;i++){box(m.panel,c[i]+(i?.012:0),c[i+1]-.002,y0,y1,.06,.082,.003);if(i)box(m.panel,c[i],c[i]+.009,y0,y1,.06,.09,.002)}
    for(const s of[-1,1])box(m.led,s*(w-.06)-.005,s*(w-.06)+.005,y0+.08,y1-.08,.02,.035);box(m.led,-w+.06,w-.06,y1-.05,y1-.04,.02,.035);
    box(m.tv,-.72,.72,.95,1.77,.1,.13,.004);box(m.black,-.725,.725,.945,1.775,.095,.126,.003);
    box(m.walnut,-1.12,1.0,.24,.42,.09,.36,.006);for(const x of[-.42,.3])box(m.black,x-.0015,x+.0015,.25,.41,.36,.3612);box(m.led,-1.05,.93,.232,.238,.12,.135);
    stack(-.8,.42,.22,2,.26,.19);lathe(m.stoneV,.86,.42,.22,[[0,0],[.05,0],[.075,.05],[.07,.1],[.025,.15],[.022,.22],[.03,.25]]);put(new THREE.TorusGeometry(.09,.028,seg(20,6),seg(48,14)),m.stoneV,.62,.538,.22,0,.35);box(m.black,.2,.52,.42,.47,.14,.32,.004)});
  // zid iza garniture
  at(X,3.12,-PI/2,()=>{molding(.12,1.32,.3,2.42);molding(.28,1.16,.3,2.26);box(m.wickerL,1.46,1.86,.08,H-.005,0,.006);molding(2.0,3.05,.3,2.42);molding(2.16,2.89,.3,2.26);cyl(m.tubeL,1.66,1.12,1.94,.075,.018);for(const y of[1.105,1.94])cyl(m.steelD,1.66,y,y+.015,.075,.02);box(m.steelD,1.635,1.685,1.45,1.61,.006,.03,.004);cylX(m.steelD,1.63,1.69,1.53,.05,.012)});
  // ugaona garnitura
  { const s=m.sofa,x0=11.06,x1=11.94,zc=[3.5,4.38,5.27];box(m.bronzeD,11.1,11.98,.1,.135,3.52,6.18,.006);box(m.bronzeD,10.2,11.15,.1,.135,5.3,6.18,.006);for(const[a,b]of[[11.14,3.6],[11.92,3.6],[11.14,4.4],[10.28,5.38],[10.28,6.1],[11.0,6.1],[11.92,6.1]])cyl(m.bronzeD,a,0,.1,b,.013);
    soft(s,11.9,12.04,.14,.7,3.5,6.2,.05,.01);soft(s,11.1,12.04,.14,.68,6.08,6.22,.05,.01);for(let i=0;i<2;i++){soft(s,x0,x1,.14,.43,zc[i],zc[i]+.875,.075,.022);piping(s,x0+.012,x1-.03,.392,zc[i]+.012,zc[i]+.863,.07)}
    soft(s,x0,x1,.14,.43,5.27,6.1,.075,.022);soft(s,10.15,11.055,.14,.43,5.27,6.18,.08,.026);piping(s,10.165,11.04,.39,5.285,6.165,.075);
    for(const z of[3.93,4.81,5.66])pillow(s,11.82,.7,z,.8,.5,.27,0,-PI/2,0);pillow(s,11.4,.69,5.99,.72,.46,.24,-.14);
    pillow(m.velT,11.6,.62,3.72,.46,.44,.17,-.24,-PI/2+.35);pillow(m.taupe,11.58,.61,4.12,.44,.42,.17,-.26,-PI/2-.12);pillow(m.velT,11.5,.61,5.6,.44,.42,.17,-.24,-PI/2-.65);pillow(m.taupe,11.55,.6,4.72,.5,.32,.15,-.26,-PI/2+.1);
    const nx=seg(90,10),nz=seg(60,8),g=new THREE.PlaneGeometry(1,1,nx,nz).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getZ(i)+.5,t=u*1.4,wv=.007*Math.sin(v*21+u*5)+.005*Math.sin(u*26-v*7);let x,y;if(t<.3){x=10.125-.012*Math.sin(t*9)+wv*.6;y=.16+t*.93}else{x=10.125+(t-.3);y=.462+wv+.014*Math.sin((x-10.15)*3.1);if(t<.38){const k=(t-.3)/.08;y=.439+k*.023+wv*k}}p.setXYZ(i,x,y,5.38+v*.58+(u-.5)*.1)}g.computeVertexNormals();put(g,m.herring);
    box(m.leather,11.3,12.0,.46,.49,3.2,3.46,.01);box(m.leather,11.36,11.94,.02,.46,3.25,3.41,.02);cyl(m.brass,11.75,.49,.51,3.33,.05);cyl(m.brass,11.75,.51,.68,3.33,.007);ball(m.globe,11.75,.74,3.33,.065)}
  // dve zaobljene fotelje
  at(9.36,3.86,-PI/2-.18+PI*0,()=>barrel(),0);at(9.36,5.42,-PI/2+.2,()=>barrel(),0);
  // stočić
  slab(m.stoneT,10.36,.36,4.55,.78,.78,.05,.12);slab(m.leather,10.36,.3,4.55,.62,.62,.22,.1);
  at(10.36,4.55,.3,()=>{stack(-.17,.368,-.12,2,.28,.2);lathe(m.glassy,.17,.368,-.15,[[0,.002],[.04,.002],[.06,.035],[.055,.075],[.04,.095]]);cyl(m.wax,.17,.371,.4,-.15,.022);bowl(.13,.368,.16);lathe(m.stoneV,-.18,.368,.2,[[0,0],[.03,0],[.045,.04],[.04,.08],[.015,.12],[.018,.15]])});
  rail([[11.0,3.3],[11.0,6.1],[9.2,6.1]],[[11.0,3.9,.6,0],[11.0,5.1,.6,0],[9.9,6.1,0,-.5]]);
  for(const q of[[8.5,2.95],[8.55,4.2],[8.55,5.5],[9.95,3.55]])lampAt(...q);
}

/* ---------- soba sa dva kreveta ---------- */
{ put(new THREE.PlaneGeometry(2.3,2.5),m.berberR,5.35,.0125,4.9,-PI/2);box(m.linen,4.2,6.5,0,.011,3.65,6.15);
  if(!lite)for(const[x,z]of[[5.0,4.75],[5.5,4.6],[6.2,4.75],[5.7,5.05],[6.3,5.25],[5.15,5.1],[6.25,3.9],[6.3,5.95]])put(new THREE.CircleGeometry(.028,20),m.red,x,.0135,z,-PI/2);
  const sbed=(z0,mat,k)=>grp(3.985,z0,()=>{const L=2.02,W=.92;box(m.trimW,.06,L,.05,.27,0,W,.02);for(const x of[.15,L-.1])for(const z of[.08,W-.08])cyl(m.oak,x,0,.05,z,.025);
    {const n=seg(30,8),g=new THREE.BoxGeometry(2,2,2,4,n,n),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),w=p.getZ(i),f=Math.pow(Math.max(0,1-Math.pow(Math.abs(w),14)),.12),t=Math.pow(Math.max(0,(1-Math.pow(Math.abs(w),10))*(1-Math.pow(Math.max(0,v),10))),.3);p.setXYZ(i,.08+u*(.02+.05*t),.52+v*.48*(v>0?f:1),W/2+w*(W/2+.015))}g.deleteAttribute('uv');const q=lite?g:mergeVertices(g,1e-4);q.computeVertexNormals();put(q,m.sofa)}
    soft(m.linen,.12,L-.02,.24,.47,.02,W-.02,.08,.02,.003);cover(m.linen,.62,L-.03,.03,W-.03,.5,.2,.007,0,1);cover(mat,1.12,1.72,.02,W-.02,.515,.22,.006,k);
    at(0,W/2,PI/2,()=>{pillow(m.linen,0,.63,.3,.66,.44,.18,-.42);pillow(mat===m.knit?m.blue:m.velT,.04,.62,.46,.42,.4,.16,-.5)})});
  sbed(3.56,m.knit,.09);sbed(5.32,m.check,0);
  // plavi noćni stočić i globus lampa
  box(m.navy,3.985,4.42,.12,.46,4.62,5.18,.01);box(m.black,4.42,4.4215,.288,.292,4.63,5.17);box(m.black,4.02,4.38,0,.12,4.66,5.14);cyl(m.brass,4.2,.46,.48,4.76,.06);cyl(m.brass,4.2,.48,.62,4.76,.008);ball(m.globe,4.2,.7,4.76,.08);at(4.2,5.0,.2,()=>stack(0,.46,0,2,.2,.15));
  at(3.972,4.9,PI/2,()=>{for(const x of[-.92,.92])picture_(x);function picture_(x){}
    for(const[a,b]of[[-1.36,-.46],[-.4,.4],[.46,1.36]])molding(a,b,1.12,2.42);at(0,0,0,()=>picture(.56,.72,m.paperW),1.75)});
  // plavi orman i radni sto uz zid dnevne
  at(7.798,3.53,-PI/2,()=>{const L=1.62;box(m.navy,0,L,.0,H-.002,.002,.58);for(let i=0;i<3;i++){box(m.navy,i*L/3+.002,(i+1)*L/3-.002,.07,H-.01,.58,.6,.003);box(m.brass,(i+1)*L/3-.05,(i+1)*L/3-.036,.95,1.3,.6,.618,.004)}
    box(m.sky,L,L+1.08,.73,.76,.002,.6,.004);box(m.navy,L+1.05,L+1.08,0,.73,.02,.58);box(m.navy,L+.68,L+1.05,.5,.73,.04,.58,.004);for(const y of[1.35,1.72]){box(m.oakL,L+.02,L+1.04,y,y+.025,.002,.22,.003);box(m.led,L+.04,L+1.02,y-.006,y,.02,.03)}
    books(L+.08,1.375,.03,8,.24);vase(L+.62,1.375,.11,.18,m.stoneV);stack(L+.84,1.375,.12,3,.22,.16);books(L+.5,1.745,.03,9,.25);lathe(m.ethnic,L+.24,1.745,.12,[[0,0],[.04,0],[.075,.08],[.07,.13],[.04,.18]]);
    box(m.metal,L+.32,L+.68,.76,.775,.18,.42,.004);{const o=M;M=o.clone().multiply(new THREE.Matrix4().makeRotationX(-.32).setPosition(0,.775,.18));box(m.metal,L+.32,L+.68,0,.24,-.006,.006,.003);box(m.tv,L+.33,L+.67,.01,.23,.006,.0065);M=o}
    cyl(m.black,L+.9,.76,.775,.2,.07);tube(m.black,[[L+.9,.77,.2],[L+.9,1.08,.18],[L+.8,1.16,.26]],.007,20);cyl(m.black,L+.79,1.1,1.17,.27,.05,.025);cyl(m.bulb,L+.79,1.098,1.1,.27,.035);cyl(m.stoneV,L+.13,.76,.85,.14,.035);for(let i=0;i<5;i++)tube(m.black,[[L+.13,.8,.14],[L+.13+(i-2)*.012,.95,.14+(i%3-1)*.012]],.003,3)});
  at(6.82,5.6,-PI/2-.35+PI,()=>{soft(m.blue,-.24,.24,.42,.5,-.24,.22,.05,.02);const n=seg(40,10),G=new THREE.BoxGeometry(2,2,2,n,seg(10,3),2),p=G.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),d=p.getZ(i),a=-PI/2+u*1.5,top=.66+.18*Math.cos(Math.min(1,Math.abs(u))*PI/2),r=.27+d*.022+(v+1)*.012;p.setXYZ(i,Math.cos(a)*r,.44+(v+1)/2*(top-.44),Math.sin(a)*r)}G.deleteAttribute('uv');const q=lite?G:mergeVertices(G,1e-4);q.computeVertexNormals();put(q,m.blue);cyl(m.brass,0,.08,.42,0,.022);for(let i=0;i<5;i++){const a=i*PI*.4;tube(m.brass,[[0,.1,0],[Math.cos(a)*.24,.05,Math.sin(a)*.24]],.012,6);ball(m.black,Math.cos(a)*.24,.025,Math.sin(a)*.24,.025)}});
  cyl(m.brass,5.6,H-.03,H-.002,4.9,.05);cyl(m.brass,5.6,2.2,H-.03,4.9,.005);cyl(m.brass,5.6,2.17,2.2,4.9,.03);for(const a of[0,2.1,4.2]){tube(m.brass,[[5.6,2.185,4.9],[5.6+Math.cos(a)*.24,2.2,4.9+Math.sin(a)*.24]],.006,6);ball(m.opal,5.6+Math.cos(a)*.27,2.2,4.9+Math.sin(a)*.27,.085)}
  for(const q of[[6.6,3.95],[6.55,5.9]])lampAt(...q);
}

/* ---------- spavaća soba ---------- */
grp(0,.13,()=>{ put(new THREE.PlaneGeometry(2.3,2.75),m.rug,1.62,.0125,4.82,-PI/2,0,0,true);box(m.linen,.472,2.768,0,.011,3.447,6.193);
  { const z0=4.0,z1=5.64,b=m.boucle;soft(b,.05,2.0,.04,.33,z0,z1,.13,.012);
    {const n=seg(40,8),g=new THREE.BoxGeometry(2,2,2,4,n,n),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),w=p.getZ(i),f=Math.pow(Math.max(0,1-Math.pow(Math.abs(w),14)),.12),t=Math.pow(Math.max(0,(1-Math.pow(Math.abs(w),10))*(1-Math.pow(Math.max(0,v),10))),.3);p.setXYZ(i,.125+u*(.02+.075*t)-Math.max(0,v)*.02,.56+v*.54*(v>0?f:1),(z0+z1)/2+w*(.86-.035*Math.max(0,v)))}g.deleteAttribute('uv');const q=lite?g:mergeVertices(g,1e-4);q.computeVertexNormals();put(q,b)}
    soft(m.linen,.18,1.93,.27,.52,z0+.07,z1-.07,.09,.02,.004);m.linen2=m.linen2||fab('#eeeae6',5);m.linen2.side=2;cover(m.linen2,.78,1.93,4.03,5.61,.548,.2,.007,0,1);cover(m.quilt,1.22,1.8,4.02,5.62,.562,.2,.004,.085);
    for(const z of[4.42,5.22])at(0,z,PI/2,()=>{pillow(m.linen,0,.7,.34,.74,.46,.2,-.42);pillow(m.velT,(z<5?-.02:.02),.68,.52,.7,.44,.21,-.6)});pillow(m.check,.66,.67,4.82,.5,.32,.16,-.5,PI/2)}
  for(const z of[3.72,5.9]){grp(.3,z,()=>{oval(m.gmar,0,.5,0,.21,.19,.05);for(const a of[-.1,.1])cyl(m.gmar,a,0,.45,-.07,.085);cyl(m.gmar,0,0,.45,.08,.095);stack(0,.508,0,2,.23,.17)});cyl(m.tubeL,.26,1.12,1.54,z,.016);for(const q of[1.09,1.54])cyl(m.steelD,.26,q,q+.03,z,.018);cyl(m.black,.26,1.57,H-.02,z,.002);cyl(m.black,.26,H-.02,H-.001,z,.02);lathe(m.bronzeD,.26,1.24,z,[[.018,0],[.024,.05],[.045,.085],[.095,.1],[.095,.112],[.045,.127],[.024,.162],[.018,.21]])}
});
{ // zid iza uzglavlja: tapacirani paneli, bronzana ogledala sa strane
  const y=[0,.42,.94,1.46,1.98,2.47,H-.002];for(let i=0;i<6;i++)box(m.panel,.001,.022,y[i]+(i?.003:0),y[i+1]-.003,4.0,5.9,.002);box(m.black,0,.012,0,H-.003,3.999,5.901);for(const[a,b]of[[3.6,3.985],[5.915,6.28]]){box(m.brass,.001,.012,.08,H-.01,a,b,.002);box(m.mirrorB,.012,.0135,.09,H-.02,a+.008,b-.008)}
  // garderober sa dimljenim staklom duž celog zida
  at(3.85,3.54,-PI/2,()=>{const L=2.7,F=.62;box(m.oakL,.02,L-.02,.08,H-.03,.002,.015);box(m.grey,0,L,0,.08,.002,F-.02);box(m.grey,0,L,H-.03,H-.002,.002,F-.02);const nx=[0,.54,1.08,1.62,2.16,L];for(const x of nx)box(m.grey,Math.min(x,L-.02),Math.min(x,L-.02)+.02,.08,H-.03,.015,F-.03);
    const cl=[m.linen,m.taupe,m.sofaD,m.black,m.velT,m.bag,m.taupe,m.slate];nx.slice(0,5).forEach((a,i)=>{const b=nx[i+1],A=a+.02,B=Math.min(b,L-.02);if(i%2){for(const y of[.45,1.95])box(m.oakL,A,B,y,y+.02,.015,F-.05);cylX(m.steelD,A,B,1.88,.32,.011);for(let k=0;k<9;k++)soft(cl[(k*3+i)%8],A+.03+k*.052,A+.066+k*.052,k%3?.85:.65,1.85,.12,.5,.015,.004);stack(A+.25,.47,.3,3,.34,.26);box(m.linen,A+.06,A+.42,1.97,2.13,.12,.48,.03)}else for(let k=0;k<5;k++){const y=.45+k*.42;box(m.oakL,A,B,y,y+.02,.015,F-.05);if(k<4)for(let q=0;q<3;q++)soft(cl[(k+q*2)%8],A+.06,A+.4,y+.022+q*.055,y+.072+q*.055,.14,.5,.02,.006)}
      box(m.led,A+.005,A+.014,.1,2.58,F-.06,F-.05);
      if(i===2){for(const[c,d]of[[.03,1.3],[1.306,H-.005]])box(m.grass,a+.002,b-.002,c,d,F-.02,F,.003)}else{for(const q of[[a+.002,a+.018],[b-.018,b-.002]])box(m.black,q[0],q[1],.03,H-.005,F-.02,F);for(const q of[[.03,.05],[H-.025,H-.005]])box(m.black,a+.018,b-.018,q[0],q[1],F-.02,F);box(m.smoke,a+.018,b-.018,.05,H-.025,F-.012,F-.008)}
      box(m.black,b-.05,b-.036,.85,1.3,F,F+.018,.004)})});
  rail([[.7,3.95],[2.55,3.95],[2.55,6.05]],[[1.2,3.95,-.4,.5],[2.55,4.6,.5,0],[2.55,5.6,.5,0]]);for(const q of[[2.62,3.75]])lampAt(...q);
}

/* ---------- terasa ---------- */
{ planter(-.3,X+.3,8.6,8.99);planter(-.3,.02,FO,8.6);planter(X-.02,X+.3,FO,8.6);
  // okrugli sto sa četiri stolice
  const tx=10.95,tz=7.77;lathe(m.slate,tx,0,tz,[[0,0],[.24,0],[.24,.02],[.05,.05],[.04,.68],[.2,.71],[0,.71]]);cyl(m.slate,tx,.71,.74,tz,.42);at(tx,tz,.4,()=>{stack(0,.74,0,2,.2,.15);lathe(m.glassy,.2,.74,.1,[[0,.002],[.035,.002],[.055,.035],[.05,.075],[.036,.092]]);cyl(m.wax,.2,.743,.775,.1,.02)});
  for(const a of[.75,2.35,3.9,5.5])at(tx+Math.sin(a)*.6,tz+Math.cos(a)*.56,a+PI,()=>gchair());
  // niska garnitura uz fasadu
  {const s=m.sofaD,z0=FO+.06;box(m.oak,3.2,5.1,.05,.14,z0,z0+.85,.01);soft(s,3.2,4.14,.14,.4,z0+.14,z0+.85,.07,.02);soft(s,4.16,5.1,.14,.4,z0+.14,z0+.85,.07,.02);soft(s,3.2,5.1,.14,.7,z0,z0+.16,.06,.012);soft(s,3.14,3.3,.14,.6,z0,z0+.85,.06,.012);for(const x of[3.72,4.6])pillow(s,x,.63,z0+.27,.72,.42,.2,-.24);pillow(m.linen,3.55,.58,z0+.42,.42,.4,.15,-.4,.25);pillow(m.taupe,4.85,.58,z0+.42,.42,.4,.15,-.4,-.2);box(m.walnut,4.4,4.8,.42,.45,z0+.42,z0+.72,.006);at(4.6,z0+.57,.2,()=>stack(0,.45,0,2,.2,.14))}
  // ležaljka i stočić
  at(.75,7.65,PI/2+.3,()=>{soft(m.slate2F,-.29,.29,.3,.4,-.3,.32,.04,.015);{const o=M;M=o.clone().multiply(new THREE.Matrix4().makeRotationX(-.38).setPosition(0,.36,-.28));soft(m.slate2F,-.28,.28,0,.58,-.05,.03,.035,.012);M=o}for(const x of[-.31,.31]){tube(m.oak,[[x,0,.32],[x,.32,.28],[x,.52,.2],[x,.52,-.32]],.017,30);tube(m.oak,[[x,0,-.42],[x,.3,-.28],[x,.52,-.32]],.017,20)}});
  cyl(m.wicker,1.55,0,.42,7.35,.19,.19,48);cyl(m.oak,1.55,.42,.44,7.35,.2);at(1.55,7.35,.4,()=>stack(0,.44,0,1,.2,.15));
  for(const x of[.65,4.17,7.6,11.7])box(m.metal,x-.04,x+.04,1.75,1.95,FO,FO+.03,.004),box(m.ledw,x-.03,x+.03,1.742,1.75,FO+.004,FO+.02);
}

return {buckets,m,lights,parts:{sheerC:m.sheerC,sheerO:m.sheerO,shut:m.shut,winC:m.winC,winO:m.winO,winCg:m.winCg,winOg:m.winOg,winCh:m.winCh,winOh:m.winOh}};
}
