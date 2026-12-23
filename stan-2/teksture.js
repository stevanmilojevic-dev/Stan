// Sve teksture se crtaju u kodu, bez spoljnih slika.
import * as THREE from 'three';
let seed=7; export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const R=(a,b)=>a+rnd()*(b-a);
function make(w,h,meters,draw,color=true){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
  if(color)t.colorSpace=THREE.SRGBColorSpace;
  if(meters)t.repeat.set(1/meters[0],1/meters[1]);return t;
}
function grain(g,x,y,w,h,base,dark,n){ // godovi duž x ose
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=base;g.fillRect(x,y,w,h);
  for(let i=0;i<n;i++){g.strokeStyle=dark;g.globalAlpha=R(.04,.2);g.lineWidth=R(.6,2.4);
    const yy=y+R(0,h),a=R(-5,5),b=R(-5,5);g.beginPath();g.moveTo(x,yy);g.bezierCurveTo(x+w*.3,yy+a,x+w*.6,yy+b,x+w,yy+R(-3,3));g.stroke();}
  g.restore();
}
export const floor=()=>make(4096,3072,[4.8,3.6],(g,w,h)=>{ // jasen, sjajan lak, izraženi godovi
  const rows=20,rh=h/rows,tones=['#9c8a77','#a99783','#917f6d','#b09e8a','#a1907c','#968472'];
  for(let r=0;r<rows;r++){const off=(r*.37%1)*w;let x=0;
    for(const len of [.27,.2,.29,.24]){const L=w*len,t=tones[Math.floor(rnd()*6)],keep=seed;let k2;
      for(const s of[0,-w]){const X=(x+off)%w+s,y=r*rh;seed=keep;grain(g,X,y,L,rh,t,'#5f4a37',46);
        g.save();g.beginPath();g.rect(X,y,L,rh);g.clip();
        const cat=rnd()<.62,cx=X+R(.1,.9)*L,cy=y+rh*R(.35,.65),dir=rnd()<.5?1:-1;g.strokeStyle='#5a4431';
        if(cat)for(let k=1;k<13;k++){g.globalAlpha=R(.1,.3);g.lineWidth=R(1.2,3.4);g.beginPath();const a=k*5.2+R(-1,1),b=k*46;for(let q=0;q<=26;q++){const u=q/26,xx=cx+dir*(b*1.0-u*L*1.1)+0,yy=a*Math.sqrt(Math.max(0,u*1.6))+Math.sin(u*9+k*.35)*2.4;q?g.lineTo(xx,cy-yy):g.moveTo(xx,cy-yy)}g.stroke();g.beginPath();for(let q=0;q<=26;q++){const u=q/26,xx=cx+dir*(b-u*L*1.1),yy=a*Math.sqrt(Math.max(0,u*1.6))+Math.sin(u*8+k*.35+2)*2.4;q?g.lineTo(xx,cy+yy):g.moveTo(xx,cy+yy)}g.stroke()}
        else for(let k=0;k<22;k++){g.globalAlpha=R(.08,.26);g.lineWidth=R(1,3);const yy=y+k*rh/22;g.beginPath();for(let q=0;q<=20;q++){const xx=X+q/20*L,z=yy+Math.sin(q*.55+k*.12)*4;q?g.lineTo(xx,z):g.moveTo(xx,z)}g.stroke()}
        g.restore();k2=seed;g.fillStyle='rgba(50,36,24,.65)';g.fillRect(X,y,3,rh)}
      seed=k2;x+=L}
    g.fillStyle='rgba(50,36,24,.55)';g.fillRect(0,r*rh,w,2.5)}
});
export const travStone=()=>make(1536,1024,[1.5,1],(g,w,h)=>{g.fillStyle='#b3a697';g.fillRect(0,0,w,h);
  for(let i=0;i<230;i++)wrap(0,h,(a,b)=>{if(a)return;const y=R(0,h)+b;g.fillStyle=['#8f8273','#cfc5b8','#a19383','#ddd5ca','#7d7062'][i%5];g.globalAlpha=R(.03,.15);g.beginPath();g.moveTo(0,y);const t=R(3,46),p=R(0,6),q=R(8,26);for(let x=0;x<=w;x+=32)g.lineTo(x,y+Math.sin(x/w*PI2+p)*q+Math.sin(x/w*PI2*3+p*2)*q*.35);for(let x=w;x>=0;x-=32)g.lineTo(x,y+t*(1+.6*Math.sin(x/w*PI2*2+p))+Math.sin(x/w*PI2+p+.25)*q+Math.sin(x/w*PI2*3+p*2)*q*.35);g.fill()});
  g.fillStyle='#5f5347';for(let i=0;i<1400;i++){g.globalAlpha=R(.1,.5);g.beginPath();g.ellipse(R(0,w),R(0,h),R(1,7),R(.7,2.2),0,0,7);g.fill()}g.globalAlpha=1});
export const stoneTile=()=>make(2048,2048,[1.6,2.4],(g,w,h)=>{const W=w/2,Hh=h/2;for(const[tx,ty]of[[0,0],[1,0],[0,1],[1,1]]){g.save();g.beginPath();g.rect(tx*W,ty*Hh,W,Hh);g.clip();g.translate(tx*W,ty*Hh);g.fillStyle=['#b4aca1','#b8b0a5','#b0a89d','#b6aea3'][tx+ty*2];g.fillRect(0,0,W,Hh);
  for(let i=0;i<120;i++){const x=R(0,W),y=R(0,Hh),r=R(40,260),q=g.createRadialGradient(x,y,0,x,y,r),c=['190,181,168','134,124,112','202,194,182','120,110,98'][i&3];q.addColorStop(0,`rgba(${c},.1)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  for(let i=0;i<5000;i++){g.globalAlpha=R(.05,.28);g.fillStyle=i%3?'#7d7265':'#c4bbad';const x=R(0,W),y=R(0,Hh);if(Math.sin(x*.013+y*.007)+Math.cos(y*.011-x*.004)>.1)g.fillRect(x,y,R(1,5),R(1,4))}
  for(let i=0;i<9;i++){let x=R(0,W),y=R(0,Hh),a=R(0,6);for(const[o,c,l]of[[0,'#8b8073',1.6],[9,'#bdb4a7',14]]){g.globalAlpha=R(.08,.24);g.strokeStyle=c;g.lineWidth=l;g.beginPath();let X=x+o,Y=y,b=a;g.moveTo(X,Y);const k=seed;for(let q=0;q<26;q++){b+=R(-.75,.75);X+=Math.cos(b)*22;Y+=Math.sin(b)*22;g.lineTo(X,Y)}seed=k;g.stroke()}rnd()}
  g.restore()}g.globalAlpha=1;g.fillStyle='#7b7166';for(const k of[0,1]){g.fillRect(k*W,0,3,h);g.fillRect(0,k*Hh,w,3)}});
export const wicker=()=>make(256,256,[.16,.16],(g,w,h)=>{g.fillStyle='#8a7559';g.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=['#d3c2a4','#c9b797','#dccdb2'][(x*3+y*5)%3];g.fillRect(x*16+2,y*16+2,12,12)}});
export const ethnic=()=>make(512,512,[.35,.23],(g,w,h)=>{g.fillStyle='#d9cfc0';g.fillRect(0,0,w,h);g.strokeStyle='#3b332d';g.lineWidth=9;for(let y=20;y<h;y+=64)for(const o of[0,18]){g.beginPath();for(let x=0;x<=w;x+=32)g.lineTo(x,y+o+((x/32)&1?20:0));g.stroke()}});
export const boucle=()=>make(1024,1024,[.5,.5],(g,w,h)=>{g.fillStyle='#8b8474';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const x=R(0,w),y=R(0,h),r=R(5,11),l=R(0,1);g.strokeStyle=['#a49d8b','#b3ac99','#968f7e','#bdb6a4'][i&3];g.globalAlpha=.85;g.lineWidth=R(3,6);g.beginPath();g.arc(x,y,r,l*6,l*6+R(2,5));g.stroke()}g.globalAlpha=1});
export const herring=()=>make(512,512,[.16,.16],(g,w,h)=>{g.fillStyle='#e4dfd7';g.fillRect(0,0,w,h);g.strokeStyle='#4a4644';g.lineWidth=17;for(let c=0;c<4;c++)for(let i=-4;i<18;i++){const y=i*42.667,s=c&1?1:-1;g.beginPath();g.moveTo(c*128,y+(s>0?0:64));g.lineTo(c*128+128,y+(s>0?64:0));g.stroke()}});
export const gmarble=()=>make(1024,1024,[.7,.7],(g,w,h)=>{g.fillStyle='#0e2318';g.fillRect(0,0,w,h);for(let i=0;i<80;i++){const x=R(0,w),y=R(0,h),r=R(40,170),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,i&1?'rgba(32,74,48,.5)':'rgba(4,12,8,.6)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  for(let i=0;i<60;i++){let x=R(0,w),y=R(0,h),a=R(0,6);g.strokeStyle=['#7f9c78','#c5d2b4','#4f7a58'][i%3];g.globalAlpha=R(.25,.8);g.lineWidth=R(1,i%7?3:8);g.beginPath();g.moveTo(x,y);for(let k=0;k<14;k++){a+=R(-1.1,1.1);x+=Math.cos(a)*26;y+=Math.sin(a)*26;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1});
export const grass=()=>make(1024,1024,[.6,.6],(g,w,h)=>{g.fillStyle='#b5a493';g.fillRect(0,0,w,h);for(let i=0;i<1400;i++){g.globalAlpha=R(.05,.2);g.fillStyle=i&1?'#8f7d6b':'#cfc0b0';g.fillRect(0,R(0,h),w,R(1,3))}for(let y=0;y<8;y++)for(let x=0;x<3;x++){g.globalAlpha=R(.02,.1);g.fillStyle=rnd()<.5?'#7d6c5b':'#e0d3c4';g.fillRect((x+(y&1)*.5)*w/3,y*h/8,w/3,h/8)}g.globalAlpha=1});
// kamen: crta se sa prelivanjem preko ivica, da se šara nastavlja
const wrap=(w,h,f)=>{const k=seed;for(const a of[0,-w,w])for(const b of[0,-h,h]){seed=k;f(a,b)}};
export const stone=(base,cloud,vein,m,n=16)=>make(1536,1536,[m,m],(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<70;i++)wrap(w,h,(a,b)=>{const x=R(0,w)+a,y=R(0,h)+b,r=R(90,300),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,cloud+'26');q.addColorStop(1,cloud+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)});
  for(let i=0;i<n;i++)wrap(w,h,(a,b)=>{let x=R(0,w)+a,y=R(0,h)+b;g.strokeStyle=vein;g.globalAlpha=R(.12,.5);g.lineWidth=R(1,i%5?3:8);g.lineJoin='round';g.beginPath();g.moveTo(x,y);const d=R(.5,.9);for(let k=0;k<9;k++){x+=R(20,90);y+=R(20,90)*d*(k%4?1:-.3);g.lineTo(x,y)}g.stroke();g.globalAlpha=1})});
export const travertine=()=>make(1536,1536,[1.2,1.2],(g,w,h)=>{g.fillStyle='#d2cdc5';g.fillRect(0,0,w,h);
  for(let i=0;i<260;i++)wrap(0,h,(a,b)=>{if(a)return;const y=R(0,h)+b;g.fillStyle=['#c3bcb2','#dedad3','#c9c3b9','#b9b2a7'][i&3];g.globalAlpha=R(.04,.16);g.beginPath();g.moveTo(0,y);const t=R(3,22),p=R(0,6);for(let x=0;x<=w;x+=64)g.lineTo(x,y+Math.sin(x/w*PI2+p)*9);for(let x=w;x>=0;x-=64)g.lineTo(x,y+t+Math.sin(x/w*PI2+p+.4)*9);g.fill()});
  g.globalAlpha=.22;g.fillStyle='#9a9084';for(let i=0;i<900;i++)g.fillRect(R(0,w),R(0,h),R(2,16),R(1,3));g.globalAlpha=1;
  g.fillStyle='#a8a198';g.fillRect(0,0,w,3);g.fillRect(0,h/2,w,3);g.fillRect(0,0,3,h/2);g.fillRect(w/2,h/2,3,h/2)});
const PI2=Math.PI*2;
export const deck=()=>make(1024,1024,[1.16,1.16],(g,w,h)=>{for(let i=0;i<8;i++){grain(g,0,i*h/8,w,h/8,['#b3a594','#a99b8a','#bcaf9f'][i%3],'#6f6152',60);g.fillStyle='#5b5046';g.fillRect(0,i*h/8,w,6)}});
export const wood=(base,dark,n=150)=>make(512,512,[.9,.9],(g,w,h)=>{g.translate(w,0);g.rotate(Math.PI/2);grain(g,0,0,w,h,base,dark,n)});
export const woodH=(base,dark)=>make(512,512,[1.2,.6],(g,w,h)=>grain(g,0,0,w,h,base,dark,150));
export const wallpaper=()=>make(256,256,[.26,.26],(g,w,h)=>{
  g.fillStyle='#9b9a84';g.fillRect(0,0,w,h);
  const leaf=(x,y,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-36);g.quadraticCurveTo(x+34,y,x,y+36);g.quadraticCurveTo(x-34,y,x,y-36);g.fill();g.strokeStyle='#9b9a84';g.lineWidth=3;g.beginPath();g.moveTo(x,y-30);g.lineTo(x,y+30);g.stroke()};
  for(let i=-1;i<6;i++)for(let j=-1;j<6;j++)leaf(i*64+(j&1?32:0),j*64+32*0,(i+j)&1?'#d8d2bf':'#cbc4ae');
});
export const noise=(base,amt=18,size=.35)=>make(256,256,[size,size],(g,w,h)=>{
  const c=new THREE.Color(base),d=g.createImageData(w,h),k=c.getStyle(THREE.SRGBColorSpace).match(/\d+/g).map(Number);
  for(let i=0;i<w*h;i++){const y=i/w|0,x=i%w,n=(rnd()-.5)*amt*2+(((x>>1)+(y>>1))&1?amt*.35:-amt*.35);
    for(let q=0;q<3;q++)d.data[i*4+q]=k[q]+n;d.data[i*4+3]=255}
  g.putImageData(d,0,0)});
export const knit=()=>make(256,256,[.22,.22],(g,w,h)=>{g.fillStyle='#777473';g.fillRect(0,0,w,h);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.strokeStyle=(x+y)&1?'#a5a2a1':'#8f8c8b';g.lineWidth=5;g.beginPath();g.moveTo(x*16+2,y*16+2);g.lineTo(x*16+8,y*16+12);g.lineTo(x*16+14,y*16+2);g.stroke()}});
export const marble=()=>make(1536,768,null,(g,w,h)=>{g.fillStyle='#f3f1ee';g.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){const x=R(0,w),y=R(0,h),r=R(60,260),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(170,166,163,.1)');q.addColorStop(1,'rgba(170,166,163,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  const vein=(x,y,a,n,lw,col)=>{let b=a;const P=[[x,y]];for(let i=0;i<n;i++){b=a+Math.sin(i*.35+x)*.35+R(-.55,.55);x+=Math.cos(b)*R(10,26);y+=Math.sin(b)*R(10,26);P.push([x,y])}
    for(const[k,al,ww]of[[0,.12,lw*5],[1,.3,lw*2],[2,.85,lw]]){g.strokeStyle=k?col:'#8d8986';g.globalAlpha=al;g.lineJoin=g.lineCap='round';for(let i=1;i<P.length;i++){g.lineWidth=ww*(.45+.55*Math.abs(Math.sin(i*.6+a*9)));g.beginPath();g.moveTo(...P[i-1]);g.lineTo(...P[i]);g.stroke()}}return P};
  for(let i=0;i<11;i++){const a=.62+R(-.3,.3),P=vein(R(-200,w),R(-120,h*.55),a,Math.floor(R(26,58)),R(1.4,4.6),i%3?'#3d3a39':'#77736f');for(let k=0;k<4;k++){const q=P[Math.floor(R(3,P.length-2))];vein(q[0],q[1],a+R(-1.2,1.2),Math.floor(R(6,18)),R(.6,1.6),'#5e5a58')}}g.globalAlpha=1});
export const rug=()=>make(1500,1770,null,(g,w,h)=>{g.fillStyle='#d3cec7';g.fillRect(0,0,w,h);
  // izlizana apstraktna šara: šum u više slojeva
  const N=64,L=[];for(let k=0;k<5;k++)L.push(Array.from({length:N*N},rnd));const n2=(k,x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(p,r)=>L[k][((r%N+N)%N)*N+(p%N+N)%N];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b};
  const d=g.getImageData(0,0,w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let f=n2(0,x/260,y/190)*.42+n2(1,x/105,y/62)*.27+n2(2,x/40,y/22)*.18+n2(3,x/13,y/7)*.13;const s=n2(4,x/5,y/2.2);let t=Math.max(0,Math.min(1,(f-.5)*7));t*=.35+.65*(s>.42?1:.2);const t2=Math.max(0,Math.min(1,(.42-f)*7))*.6,e=(rnd()-.5)*16,i=(y*w+x)*4;for(let c=0;c<3;c++)d.data[i+c]=[211,206,198][c]*(1-t)+[116,111,107][c]*t+(([236,232,225][c]-211)*t2)+e}g.putImageData(d,0,0);
  g.globalAlpha=.8;g.strokeStyle='#a29a90';g.lineWidth=14;g.strokeRect(4,4,w-8,h-8);g.globalAlpha=1});
export const berber=()=>make(256,256,[.45,.45],(g,w,h)=>{g.fillStyle='#e6dfd0';g.fillRect(0,0,w,h);g.strokeStyle='#b3a78f';g.lineWidth=3;
  for(let i=-4;i<8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64+256,256);g.moveTo(i*64+256,0);g.lineTo(i*64,256);g.stroke()}});
export const tiles=(base,line,m)=>make(512,512,[m,m],(g,w,h)=>{grain(g,0,0,w,h,base,'#8d7b6c',90);g.strokeStyle=line;g.lineWidth=5;g.strokeRect(0,0,w,h)});
export const tilesV=()=>make(1024,1024,[1.2,1.2],(g,w,h)=>{g.translate(w,0);g.rotate(Math.PI/2);
  for(let i=0;i<6;i++){grain(g,0,i*w/6,h,w/6,['#cdbdb0','#c5b4a6','#d3c5b9'][i%3],'#8a7566',50);g.fillStyle='rgba(120,100,88,.5)';g.fillRect(0,i*w/6,h,2)}});
export const sky=eve=>make(4096,1024,null,(g,w,h)=>{
  const s=g.createLinearGradient(0,0,0,h*.62);(eve?['#0e1730','#34406a','#b5735f']:['#6fa6d6','#a9cde8','#edf1ee']).forEach((c,i)=>s.addColorStop(i/2,c));g.fillStyle=s;g.fillRect(0,0,w,h);
  if(!eve)for(let i=0;i<110;i++){const x=R(0,w),y=R(h*.1,h*.42),r=R(30,120),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  const layer=(col,top,win)=>{let x=0;while(x<w){const bw=R(50,150),y=h*top-R(0,70);g.fillStyle=col;g.fillRect(x,y,bw+1,h-y);
    for(let a=x+9;a<x+bw-10;a+=17)for(let b=y+12;b<h*.62;b+=20){g.fillStyle=eve?(rnd()<.3?'#ffd58a':'#1c2136'):win;g.fillRect(a,b,8,11)}x+=bw}};
  layer(eve?'#2b2f4a':'#c3cbd0',.52,'#aebac2');layer(eve?'#1d2036':'#d8d0c4',.57,'#98a5ac');
  for(let i=0;i<900;i++){g.fillStyle=eve?'#141b20':['#6c8558','#7d9666','#5b754b'][i%3];g.beginPath();g.arc(R(0,w),h*.635+R(-22,90),R(14,40),0,7);g.fill()}
  g.fillStyle=eve?'#11161b':'#657d54';g.fillRect(0,h*.7,w,h*.3)});
export const print=()=>make(256,330,null,(g,w,h)=>{g.fillStyle='#f2efe9';g.fillRect(0,0,w,h);g.fillStyle='#3a3a3a';g.fillRect(24,30,w-48,150);g.fillStyle='#b9b2a8';g.beginPath();g.arc(128,110,46,0,7);g.fill();g.fillStyle='#444';for(let i=0;i<5;i++)g.fillRect(24,205+i*20,R(120,205),6)});

export const check=()=>make(256,256,[.12,.12],(g,w,h)=>{g.fillStyle='#e9e4da';g.fillRect(0,0,w,h);g.fillStyle='#24211f';g.fillRect(0,0,w/2,h/2);g.fillRect(w/2,h/2,w/2,h/2)});
