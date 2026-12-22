import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
/** Kit tập tính: loft liền + thẻ lông/lông vũ instanced, không ellipsoid/capsule. */
export type V3=[number,number,number];
const clamp01=(x:number)=>Math.min(1,Math.max(0,x));
const noise=(x:number,y:number)=>.5+.28*Math.sin(x*3.1+y*5.3)+.22*Math.sin(x*7.7-y*4.1+1.7);
const MAT={
 body:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.86,sheen:.7,sheenRoughness:.65,sheenColor:new THREE.Color('#fff2dd'),envMapIntensity:.65}),
 card:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.9,sheen:.8,sheenRoughness:.6,sheenColor:new THREE.Color('#fff2dd'),side:THREE.DoubleSide,envMapIntensity:.6}),
 glossy:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.38,clearcoat:.55,clearcoatRoughness:.35,envMapIntensity:.9}),
 eye:new THREE.MeshPhysicalMaterial({color:'#17100b',roughness:.08,clearcoat:1,envMapIntensity:1.2}),
 wing:new THREE.MeshPhysicalMaterial({color:'#dff3ff',transparent:true,opacity:.48,roughness:.25,side:THREE.DoubleSide,depthWrite:false}),
 metal:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.32,metalness:.75,clearcoat:.3,envMapIntensity:1}),
};
function paint(g:THREE.BufferGeometry,c:string,vary=.12,fn?:(p:THREE.Vector3)=>string){
 g.deleteAttribute('uv');const p=g.attributes.position,col=new Float32Array(p.count*3),tmp=new THREE.Color();
 for(let i=0;i<p.count;i++){const v=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i));tmp.set(fn?fn(v):c).multiplyScalar(1+vary*(noise(v.x*7,v.y*7+v.z*5)-.5));col.set([tmp.r,tmp.g,tmp.b],i*3);}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));return g;
}
function merge(gs:THREE.BufferGeometry[]){let vc=0,ic=0;for(const g of gs){vc+=g.attributes.position.count;ic+=g.index?g.index.count:g.attributes.position.count;}
 const pos=new Float32Array(vc*3),nor=new Float32Array(vc*3),col=new Float32Array(vc*3),idx=new Uint32Array(ic);let vo=0,io=0;
 for(const g of gs){const p=g.attributes.position;pos.set(p.array as Float32Array,vo*3);if(g.attributes.normal)nor.set(g.attributes.normal.array as Float32Array,vo*3);
 if(g.attributes.color)col.set(g.attributes.color.array as Float32Array,vo*3);else col.fill(1,vo*3,(vo+p.count)*3);
 if(g.index){const a=g.index.array;for(let i=0;i<a.length;i++)idx[io++]=a[i]+vo;}else for(let i=0;i<p.count;i++)idx[io++]=i+vo;vo+=p.count;}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(pos,3));o.setAttribute('normal',new THREE.BufferAttribute(nor,3));
 o.setAttribute('color',new THREE.BufferAttribute(col,3));o.setIndex(new THREE.BufferAttribute(idx,1));return o;}
/** loft dọc trục X: profile [x,cy,ry,rz], màu theo vị trí */
function loft(profile:number[][],c:string,fn?:(p:THREE.Vector3)=>string,radial=20){
 const pos:number[]=[],idx:number[]=[];
 profile.forEach(([x,cy,ry,rz],ri)=>{for(let j=0;j<radial;j++){const th=j/radial*Math.PI*2;
  const rr=1+.025*Math.sin(th*7+x*9);pos.push(x,cy+Math.sin(th)*ry*rr,Math.cos(th)*rz*rr);
  if(ri){const A=(ri-1)*radial+j,B=(ri-1)*radial+(j+1)%radial,C=ri*radial+j,D=ri*radial+(j+1)%radial;idx.push(A,C,B,B,C,D);}}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return paint(g,c,.14,fn);}
function seg(a:V3,b:V3,r1:number,r2:number,c:string,radial=10){
 const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),ax=vb.clone().sub(va).normalize();
 const h=Math.abs(ax.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0);
 const u=new THREE.Vector3().crossVectors(ax,h).normalize(),v=new THREE.Vector3().crossVectors(ax,u).normalize();
 const pos:number[]=[],idx:number[]=[];
 [[va,r1],[va.clone().lerp(vb,.5),(r1+r2)/2],[vb,r2]].forEach(([ctr,r]:any,ri)=>{for(let j=0;j<radial;j++){const th=j/radial*Math.PI*2;
  const pt=ctr.clone().addScaledVector(u,Math.cos(th)*r*(1+.06*Math.sin(th*5+ri))).addScaledVector(v,Math.sin(th)*r);
  pos.push(pt.x,pt.y,pt.z);if(ri){const A=(ri-1)*radial+j,B=(ri-1)*radial+(j+1)%radial,C=ri*radial+j,D=ri*radial+(j+1)%radial;idx.push(A,C,B,B,C,D);}}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return paint(g,c,.12);}
function tube(pts:V3[],r:number,c:string,r2?:number){const gs:THREE.BufferGeometry[]=[];for(let i=0;i<pts.length-1;i++)gs.push(seg(pts[i],pts[i+1],r*(1-i*.12), (r2??r)*(1-(i+1)*.12),c,8));return merge(gs);}
function lathe(pts:[number,number][],c:string,fn?:(p:THREE.Vector3)=>string){
 const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(Math.max(.001,p[0]),p[1])),36);return paint(g,c,.1,fn);}
function cardGeo(){ // thẻ lông/lông vũ cong, gốc hẹp ngọn thuôn
 const pos:number[]=[],idx:number[]=[],rows=5;
 for(let i=0;i<rows;i++){const u=i/(rows-1),w=.5*Math.sin(Math.PI*Math.min(1,u*1.08))+.02;
  pos.push(-w,u,.12*u*u, 0,u,.18*u*u, w,u,.12*u*u);
  if(i){const a=(i-1)*3;idx.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return paint(g,'#ffffff',.08);}
const CARD=cardGeo();
interface Inst{p:V3;rot:V3;s:[number,number,number];c:string}
const Cards:React.FC<{items:Inst[]}> =({items})=>{const ref=useRef<THREE.InstancedMesh>(null!);
 useLayoutEffect(()=>{const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();
  items.forEach((it,i)=>{e.set(...it.rot);q.setFromEuler(e);m.compose(new THREE.Vector3(...it.p),q,new THREE.Vector3(...it.s));ref.current.setMatrixAt(i,m);ref.current.setColorAt(i,col.set(it.c));});
  ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;},[items]);
 return <instancedMesh ref={ref} args={[CARD,undefined,items.length]} material={MAT.card} frustumCulled={false}/> ;};
/** phủ thẻ lông trên ellipsoid định hướng (chỉ để rải lông, thân là loft) */
function fur(cx:number,cy:number,rx:number,ry:number,rz:number,n:number,cols:string[],len=.34,back=-1):Inst[]{
 const out:Inst[]=[];for(let i=0;i<n;i++){const u=(i+.5)/n,th=i*2.39996,ph=Math.acos(1-2*u);
  const x=cx+Math.cos(ph)*rx,y=cy+Math.sin(ph)*Math.sin(th)*ry,z=Math.sin(ph)*Math.cos(th)*rz;
  if(y<cy-ry*.15)continue;
  out.push({p:[x,y,z],rot:[Math.cos(th)*.45,0,back*(.55+Math.abs(Math.sin(ph))*.35)],s:[.04,len*(0.42+noise(i,3)*.25),1],c:cols[i%cols.length]});}
 return out;}
const Eye:React.FC<{p:V3;r?:number}> =({p,r=.07})=>(<group position={p}>
 <mesh geometry={useMemo(()=>paint(new THREE.IcosahedronGeometry(r,2),'#17100b',0),[r])} material={MAT.eye}/>
 <mesh position={[r*.35,r*.4,r*.75]} geometry={useMemo(()=>paint(new THREE.IcosahedronGeometry(r*.28,1),'#ffffff',0),[r])} material={MAT.glossy}/></group>);

/* ---------- nhện + lưới (giữ ý tưởng cũ, thân phân đốt thật) ---------- */
export const SpiderReal:React.FC<{p?:V3;s?:number}> =({p=[0,0,0],s=1})=>{
 const geo=useMemo(()=>{const gs:THREE.BufferGeometry[]=[];
  // bụng lớn hoa văn + đầu-ngực nhỏ liền cổ hẹp (một loft)
  gs.push(loft([[-1.05,0,.06,.05],[-.92,.02,.34,.3],[-.62,.05,.52,.46],[-.3,.04,.5,.44],[-.08,.02,.3,.27],[.08,.02,.2,.2],[.3,.03,.27,.25],[.52,.02,.24,.22],[.68,0,.13,.12]],'#4a2c5a',
   v=>v.x<-.15?(Math.sin(v.x*16+v.y*9)>0.25?'#7c4a9e':'#3b2149'):'#2e1a3d'));
  for(const side of[-1,1])for(let i=0;i<4;i++){const bx=.02+i*.15,spread=(i-1.5)*.55;
   gs.push(tube([[bx,-.05,side*.16],[bx+spread*.5,.42,side*.72],[bx+spread*1.25,-.18,side*1.18],[bx+spread*1.7,-.78,side*1.42]],.045,'#2e1a3d',.018));}
  // xúc giác + kìm
  for(const side of[-1,1]){gs.push(tube([[.62,-.05,side*.1],[.86,-.22,side*.18],[1.0,-.42,side*.2]],.035,'#241332',.015));
   gs.push(seg([.66,.02,side*.07],[.88,-.12,side*.1],.045,.012,'#17100b'));}
  return merge(gs);},[]);
 return <group position={p} scale={s}><mesh geometry={geo} material={MAT.glossy}/>
  <Eye p={[.6,.14,.17]} r={.055}/><Eye p={[.6,.14,-.17]} r={.055}/><Eye p={[.68,.05,.08]} r={.04}/><Eye p={[.68,.05,-.08]} r={.04}/></group>;};
export const WebReal:React.FC<{p?:V3;R?:number}> =({p=[0,0,0],R=2.6})=>{
 const geo=useMemo(()=>{const gs:THREE.BufferGeometry[]=[],N=14;
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2;gs.push(seg([0,0,0],[Math.cos(a)*R,Math.sin(a)*R*.88,0],.012,.008,'#dbe6f2',5));}
  for(let ring=1;ring<=7;ring++){const rr=R*ring/7.4,pts:V3[]=[];
   for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,sag=1-.045*Math.sin((i%1)*Math.PI);pts.push([Math.cos(a)*rr*sag,Math.sin(a)*rr*.88*sag,.01]);}
   for(let i=0;i<N;i++)gs.push(seg(pts[i],pts[i+1],.008,.008,'#eef4fb',5));}
  return merge(gs);},[R]);
 return <mesh position={p} geometry={geo} material={MAT.body}/>;};
export const FlyReal:React.FC<{p?:V3;s?:number}> =({p=[0,0,0],s=1})=>{
 const geo=useMemo(()=>merge([
  loft([[-.42,0,.04,.04],[-.3,0,.16,.14],[-.05,.02,.2,.17],[.18,.03,.16,.15],[.34,.02,.17,.16],[.48,0,.08,.08]],'#8a5a1d',
   v=>Math.sin(v.x*22)>0?'#c98a2d':'#5f3c12'),
  ...[-1,1].flatMap(side=>[0,1,2].map(i=>tube([[.05-i*.14,-.1,side*.12],[.02-i*.2,-.34,side*.3],[-.08-i*.24,-.52,side*.42]],.02,'#2b1c08',.008)))]),[]);
 const wing=useMemo(()=>paint(new THREE.CircleGeometry(.34,20),'#dff3ff',0),[]);
 return <group position={p} scale={s}><mesh geometry={geo} material={MAT.glossy}/>
  <mesh geometry={wing} material={MAT.wing} position={[-.05,.28,.2]} rotation={[-.7,0,.7]} scale={[1.5,.62,1]}/>
  <mesh geometry={wing} material={MAT.wing} position={[-.05,.28,-.2]} rotation={[.7,0,.7]} scale={[1.5,.62,1]}/>
  <Eye p={[.4,.08,.13]} r={.09}/><Eye p={[.4,.08,-.13]} r={.09}/></group>;};
export const EggSac:React.FC<{p?:V3;s?:number}> =({p=[0,0,0],s=1})=>{
 const geo=useMemo(()=>loft([[-.34,0,.05,.05],[-.26,0,.24,.22],[0,0,.32,.29],[.26,0,.24,.22],[.36,0,.06,.06]],'#f3ead8',
  v=>noise(v.x*9,v.y*9)>.62?'#e2d3b8':'#f7f0df'),[]);
 return <mesh position={p} scale={s} geometry={geo} material={MAT.card}/>;};

/* ---------- chó lông thật ---------- */
export const DogReal:React.FC<{p?:V3;s?:number;rotY?:number}> =({p=[0,0,0],s=1,rotY=0})=>{
 const geo=useMemo(()=>{const gs:THREE.BufferGeometry[]=[];
  gs.push(loft([[-1.28,.12,.1,.09],[-1.12,.14,.42,.36],[-.7,.16,.58,.48],[-.15,.18,.62,.5],[.42,.24,.58,.47],[.78,.42,.44,.38],[1.02,.58,.4,.35],[1.24,.6,.34,.3],[1.46,.5,.24,.22],[1.66,.44,.15,.15],[1.78,.42,.06,.06]],'#c68b4e',
   v=>v.y<-.05?'#e8cf9f':(v.x>.75?'#d9a862':'#b97e42')));
  // tai cụp dài hai bên đầu
  for(const side of[-1,1])gs.push(loft([[0,0,.05,.04],[.12,-.22,.17,.07],[.1,-.52,.15,.06],[0,-.78,.06,.04]],'#7c4a21')
    .applyMatrix4(new THREE.Matrix4().makeTranslation(.92,.82,side*.3)));
  // mõm + hàm
  gs.push(loft([[1.35,.34,.1,.1],[1.58,.32,.15,.14],[1.78,.34,.11,.11]],'#e8cf9f'));
  // 4 chân có đùi-cẳng-bàn-ngón
  for(const [lx,side] of [[-.82,1],[-.82,-1],[.62,1],[.62,-1]] as [number,number][]){
   gs.push(tube([[lx,-.25,side*.3],[lx+(lx<0?-.12:.05),-.78,side*.32],[lx+(lx<0?.08:0),-1.22,side*.32]],.17,'#c68b4e',.11));
   gs.push(loft([[0,0,.05,.06],[.16,-.02,.09,.1],[.34,-.03,.07,.09]],'#e8cf9f').applyMatrix4(new THREE.Matrix4().makeTranslation(lx-.02,-1.3,side*.32)));
   for(let toe=-1;toe<=1;toe++)gs.push(seg([lx+.3,-1.33,side*.32+toe*.07],[lx+.44,-1.36,side*.32+toe*.09],.032,.018,'#8a5a2b'));}
  // đuôi cong lông
  gs.push(tube([[-1.22,.3,0],[-1.62,.62,.05],[-1.88,.5,.08]],.13,'#a96f35',.07));
  return merge(gs);},[]);
 const furItems=useMemo(()=>[...fur(-.15,.18,1.05,.58,.48,150,['#c68b4e','#d9a862','#a96f35','#e8cf9f'],.4),
  ...fur(1.08,.6,.42,.4,.34,40,['#d9a862','#c68b4e'],.3)],[]);
 return <group position={p} scale={s} rotation={[0,rotY,0]}><mesh geometry={geo} material={MAT.body}/><Cards items={furItems}/>
  <Eye p={[1.34,.72,.27]} r={.075}/><Eye p={[1.34,.72,-.27]} r={.075}/>
  <mesh position={[1.8,.44,0]} geometry={useMemo(()=>paint(new THREE.IcosahedronGeometry(.11,2),'#1c1410',0),[])} material={MAT.glossy} scale={[1.15,.85,.9]}/></group>;};
export const BellReal:React.FC<{p?:V3;s?:number}> =({p=[0,0,0],s=1})=>{
 const geo=useMemo(()=>merge([
  lathe([[.02,.78],[.16,.76],[.2,.62],[.34,.42],[.46,.12],[.58,-.22],[.66,-.42],[.6,-.5],[.42,-.46],[.3,-.3]],'#d9a441',
   v=>v.y<-.35?'#b97e1e':'#e8b84b'),
  seg([0,.76,0],[0,1.02,0],.07,.07,'#8a5a2b'),
  loft([[-.13,0,.05,.05],[0,0,.16,.15],[.13,0,.05,.05]],'#6b4a1f').applyMatrix4(new THREE.Matrix4().makeTranslation(0,-.62,0))]),[]);
 return <mesh position={p} scale={s} geometry={geo} material={MAT.metal}/>;};
export const MeatBowl:React.FC<{p?:V3;s?:number}> =({p=[0,0,0],s=1})=>{
 const geo=useMemo(()=>{const gs=[lathe([[.08,-.42],[.55,-.4],[.82,-.24],[.95,.08],[.98,.18],[.88,.2],[.78,-.05],[.5,-.2]],'#2f6f9f',
   v=>v.y>.1?'#7fb6d9':'#2f6f9f')];
  for(let i=0;i<7;i++){const a=i*2.4,x=Math.cos(a)*.42,z=Math.sin(a)*.34;
   gs.push(loft([[-.24,0,.05,.05],[-.1,.04,.17,.15],[.12,.03,.16,.14],[.26,0,.05,.05]],i%2?'#8a4a2b':'#a55a33',
    v=>noise(v.x*8+i,v.y*8)>.6?'#e8c9a8':'#8a4a2b').applyMatrix4(new THREE.Matrix4().makeRotationY(a).setPosition(x,.16,z)));}
  return merge(gs);},[]);
 return <mesh position={p} scale={s} geometry={geo} material={MAT.glossy}/>;};
export const LeverReal:React.FC<{p?:V3;s?:number}> =({p=[0,0,0],s=1})=>{
 const geo=useMemo(()=>merge([
  lathe([[.02,-.55],[.62,-.55],[.66,-.42],[.5,-.3],[.18,-.26]],'#9aa7b4'),
  seg([0,-.3,0],[.34,.62,0],.055,.045,'#5b6b7a'),
  loft([[-.17,0,.05,.05],[0,0,.19,.18],[.17,0,.05,.05]],'#c0392b').applyMatrix4(new THREE.Matrix4().makeTranslation(.4,.78,0))]),[]);
 return <mesh position={p} scale={s} geometry={geo} material={MAT.metal}/>;};

/* ---------- vịt mẹ/con lông thật ---------- */
export const DuckReal:React.FC<{p?:V3;s?:number;duckling?:boolean;rotY?:number}> =({p=[0,0,0],s=1,duckling=false,rotY=0})=>{
 const cols=duckling?['#f7d774','#f2c94c','#fbe7a1']:['#8a6b4a','#6f543a','#a98a64','#e8dcc4'];
 const geo=useMemo(()=>{const gs:THREE.BufferGeometry[]=[];
  gs.push(loft([[-1.05,.22,.06,.05],[-.92,.24,.3,.26],[-.55,.22,.5,.42],[-.05,.2,.58,.47],[.42,.3,.5,.42],[.68,.55,.36,.31],[.82,.82,.33,.29],[.98,.88,.27,.24],[1.1,.8,.15,.14]],cols[0],
   v=>duckling?(v.y<.05?'#fbe7a1':'#f7d774'):(v.y<-.02?'#e8dcc4':(v.x>.55?'#5d4630':'#8a6b4a'))));
  // mỏ dẹt rộng
  gs.push(loft([[1.02,.74,.07,.16],[1.28,.72,.08,.2],[1.52,.7,.05,.17],[1.62,.7,.02,.1]],duckling?'#e8912d':'#d98a2b'));
  // đuôi vểnh
  gs.push(loft([[-.9,.34,.16,.2],[-1.22,.52,.1,.14],[-1.42,.66,.03,.06]],cols[1]));
  // chân + bàn chân màng
  for(const side of[-1,1]){gs.push(seg([.05,-.3,side*.2],[.08,-.72,side*.22],.055,.045,'#d98a2b'));
   const foot=new THREE.CircleGeometry(.3,18);foot.rotateX(-Math.PI/2);foot.scale(1.5,1,.8);
   gs.push(paint(foot,'#e8912d',.1).applyMatrix4(new THREE.Matrix4().makeTranslation(.22,-.76,side*.22)));}
  return merge(gs);},[duckling]);
 const feathers=useMemo(()=>[...fur(-.1,.24,.92,.55,.45,duckling?90:140,cols,duckling?.3:.42),
  // cánh gấp lớp lông hai bên
  ...[-1,1].flatMap(side=>Array.from({length:18},(_,i)=>({p:[-.62+i*.045,.42-Math.floor(i/9)*.13,side*(.42+Math.floor(i/9)*.015)] as V3,
   rot:[side*.25,side*.15,-1.15] as V3,s:[.13,.52,1] as [number,number,number],c:cols[i%cols.length]})))],[duckling]);
 return <group position={p} scale={s} rotation={[0,rotY,0]}><mesh geometry={geo} material={MAT.body}/><Cards items={feathers}/>
  <Eye p={[1.0,.94,.22]} r={.06}/><Eye p={[1.0,.94,-.22]} r={.06}/></group>;};
export const ScarecrowReal:React.FC<{p?:V3;s?:number}> =({p=[0,0,0],s=1})=>{
 const geo=useMemo(()=>{const gs:THREE.BufferGeometry[]=[];
  gs.push(seg([0,-1.7,0],[0,1.15,0],.09,.07,'#7a5230'));
  gs.push(seg([-1.25,.72,0],[1.25,.82,0],.06,.06,'#7a5230'));
  // áo vải loang + quần
  gs.push(loft([[-.55,.15,.05,.05],[-.4,.18,.62,.3],[0,.2,.68,.34],[.4,.18,.62,.3],[.55,.15,.05,.05]],'#7a9a5b',
   v=>noise(v.x*6,v.y*6)>.58?'#5d7d43':'#8fae6d').applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(0,.25,0)));
  for(const side of[-1,1])gs.push(tube([[side*.18,-.35,0],[side*.24,-1.0,0],[side*.3,-1.55,0]],.17,'#5b6b8a',.13));
  // đầu rơm + mũ rộng vành
  gs.push(loft([[-.34,0,.05,.05],[-.22,0,.3,.27],[0,0,.36,.32],[.22,0,.3,.27],[.34,0,.05,.05]],'#e3c078',
   v=>noise(v.x*10,v.y*10)>.55?'#c9a24d':'#eed49a').applyMatrix4(new THREE.Matrix4().makeTranslation(0,1.42,0)));
  gs.push(lathe([[.02,1.86],[.3,1.84],[.42,1.68],[.78,1.6],[.86,1.54]],'#d9a441'));
  // rơm thò tay áo
  for(const side of[-1,1])for(let i=0;i<7;i++)gs.push(seg([side*1.18,.78,0],[side*(1.42+noise(i,side)*.18),.62+noise(i,2)*.3,(noise(i,5)-.5)*.2],.018,.006,'#e3c078',5));
  return merge(gs);},[]);
 return <mesh position={p} scale={s} geometry={geo} material={MAT.body}/>;};

/* ---------- ong + tổ lục giác ---------- */
export const BeeReal:React.FC<{p?:V3;s?:number;rotY?:number}> =({p=[0,0,0],s=1,rotY=0})=>{
 const geo=useMemo(()=>merge([
  loft([[-.52,0,.03,.03],[-.42,0,.2,.18],[-.18,0,.27,.24],[.05,.02,.24,.21],[.24,.04,.2,.18],[.42,.04,.19,.17],[.56,.02,.08,.08]],'#e8b84b',
   v=>v.x<.12&&Math.sin(v.x*20)>0?'#2b2118':'#e8b84b'),
  ...[-1,1].flatMap(side=>[0,1,2].map(i=>tube([[.12-i*.14,-.14,side*.13],[.06-i*.18,-.38,side*.3],[-.04-i*.2,-.56,side*.4]],.025,'#2b2118',.01))),
  ...[-1,1].map(side=>tube([[.5,.14,side*.07],[.68,.3,side*.14],[.82,.26,side*.2]],.018,'#2b2118',.008))]),[]);
 const wing=useMemo(()=>paint(new THREE.CircleGeometry(.34,20),'#dff3ff',0),[]);
 const fuzz=useMemo(()=>fur(-.05,.02,.48,.26,.22,70,['#f2c94c','#d9a441'],.2),[]);
 return <group position={p} scale={s} rotation={[0,rotY,0]}><mesh geometry={geo} material={MAT.body}/><Cards items={fuzz}/>
  <mesh geometry={wing} material={MAT.wing} position={[.02,.34,.22]} rotation={[-.65,0,.65]} scale={[1.45,.6,1]}/>
  <mesh geometry={wing} material={MAT.wing} position={[.02,.34,-.22]} rotation={[.65,0,.65]} scale={[1.45,.6,1]}/>
  <Eye p={[.48,.1,.14]} r={.085}/><Eye p={[.48,.1,-.14]} r={.085}/></group>;};
function hexCell(cx:number,cy:number,r:number,depth:number,c:string){
 const gs:THREE.BufferGeometry[]=[];
 for(let i=0;i<6;i++){const a1=i/6*Math.PI*2+Math.PI/6,a2=(i+1)/6*Math.PI*2+Math.PI/6;
  const p1:V3=[cx+Math.cos(a1)*r,cy+Math.sin(a1)*r,0],p2:V3=[cx+Math.cos(a2)*r,cy+Math.sin(a2)*r,0];
  gs.push(seg(p1,p2,.028,.028,c,6));
  gs.push(seg([p1[0],p1[1],-depth],[p2[0],p2[1],-depth],.02,.02,'#c98a2d',5));
  gs.push(seg(p1,[p1[0],p1[1],-depth],.018,.018,'#d9a441',5));}
 // đáy ô + mật/ấu trùng một số ô
 const cap=new THREE.CircleGeometry(r*.92,6);cap.rotateZ(Math.PI/6);
 gs.push(paint(cap,noise(cx*7,cy*7)>.55?'#f2c94c':'#e8b84b',.15).applyMatrix4(new THREE.Matrix4().makeTranslation(cx,cy,-depth)));
 return gs;}
export const HoneycombReal:React.FC<{p?:V3;s?:number}> =({p=[0,0,0],s=1})=>{
 const geo=useMemo(()=>{const gs:THREE.BufferGeometry[]=[],r=.24;
  for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
   const cx=col*r*1.74+(row%2?r*.87:0),cy=row*r*1.5;
   if((cx*cx)/(1.55*1.55)+(cy*cy)/(1.25*1.25)>1)continue;
   gs.push(...hexCell(cx,cy,r,.34,'#b97e1e'));}
  // cành treo tổ
  gs.push(tube([[-1.7,1.55,-.1],[-.6,1.32,-.05],[.7,1.38,-.05],[1.8,1.62,-.1]],.13,'#6b4a2b',.09));
  return merge(gs);},[]);
 return <mesh position={p} scale={s} geometry={geo} material={MAT.body}/>;};

/* ---------- ngỗng di cư ---------- */
export const GooseReal:React.FC<{p?:V3;s?:number;flap?:number}> =({p=[0,0,0],s=1,flap=0})=>{
 const geo=useMemo(()=>merge([
  loft([[-1.15,.05,.05,.05],[-.95,.06,.3,.26],[-.5,.05,.5,.42],[0,.06,.56,.46],[.45,.14,.46,.4],[.72,.34,.3,.26],[.92,.62,.2,.17],[1.08,.82,.19,.16],[1.24,.84,.1,.09]],'#9aa3ad',
   v=>v.y<-.05?'#eef1f4':(v.x>.65?'#4a4238':'#8b95a1')),
  loft([[1.18,.8,.06,.09],[1.42,.78,.07,.11],[1.6,.76,.03,.07]],'#e8912d'),
  loft([[-.95,.16,.18,.24],[-1.3,.26,.1,.17],[-1.5,.34,.03,.07]],'#6e7885')]),[]);
 const wingItems=useMemo(()=>[-1,1].flatMap(side=>Array.from({length:24},(_,i)=>{
   const row=Math.floor(i/12),k=i%12;
   return {p:[.28-k*.075,.34+row*.05,side*(.34+k*.13)] as V3,
    rot:[side*(1.38+flap*.3),0,-.2-k*.02] as V3,s:[.15,1.25-k*.05-row*.18,1] as [number,number,number],
    c:row?'#aeb7c2':'#7d8794'};})),[flap]);
 const feathers=useMemo(()=>fur(-.1,.08,.95,.52,.44,90,['#9aa3ad','#b8c0ca','#eef1f4'],.4),[]);
 return <group position={p} scale={s}><mesh geometry={geo} material={MAT.body}/><Cards items={feathers}/><Cards items={wingItems}/>
  <Eye p={[1.14,.9,.14]} r={.055}/><Eye p={[1.14,.9,-.14]} r={.055}/></group>;};

/* ---------- mặt đất / cây ---------- */
export const GroundReal:React.FC<{p?:V3;w?:number;c?:string}> =({p=[0,0,0],w=9,c='#7fae56'})=>{
 const geo=useMemo(()=>{const g=new THREE.PlaneGeometry(w,w*.42,42,18);g.rotateX(-Math.PI/2);
  const pp=g.attributes.position;for(let i=0;i<pp.count;i++){const x=pp.getX(i),z=pp.getZ(i);
   pp.setY(i,.07*Math.sin(x*1.7+z*2.3)+.05*noise(x*3,z*3));}
  g.computeVertexNormals();return paint(g,c,.22,v=>noise(v.x*4,v.z*4)>.68?'#a8c46d':(noise(v.x*9,v.z*9)>.72?'#6b8f43':c));},[w,c]);
 const grass=useMemo(()=>Array.from({length:180},(_,i)=>{const x=(noise(i,1)-.5)*w*.94,z=(noise(i,7)-.5)*w*.36;
  return {p:[x,.02,z] as V3,rot:[(noise(i,3)-.5)*.5,noise(i,4)*3,(noise(i,5)-.5)*.5] as V3,
   s:[.035,.24+noise(i,6)*.2,1] as [number,number,number],c:i%3?'#6fa34c':'#a8c46d'};}),[w]);
 return <group position={p}><mesh geometry={geo} material={MAT.body}/><Cards items={grass}/></group>;};
export const TreeReal:React.FC<{p?:V3;s?:number}> =({p=[0,0,0],s=1})=>{
 const geo=useMemo(()=>{const gs=[tube([[0,-1.8,0],[.08,-.7,0],[.02,.35,0]],.3,'#6b4a2b',.2),
   tube([[.02,.2,0],[-.75,1.0,.1],[-1.25,1.55,.15]],.15,'#6b4a2b',.07),
   tube([[.02,.35,0],[.8,1.15,-.08],[1.35,1.7,-.1]],.14,'#755233',.06),
   tube([[.02,.5,0],[.12,1.45,.12],[.05,2.15,.15]],.12,'#6b4a2b',.05)];
  return merge(gs);},[]);
 const leaves=useMemo(()=>Array.from({length:150},(_,i)=>{const th=i*2.4,ph=Math.acos(1-2*((i+.5)/150));
   const x=Math.cos(ph)*1.45,y=1.85+Math.sin(ph)*Math.sin(th)*.95,z=Math.sin(ph)*Math.cos(th)*.8;
   return {p:[x,y,z] as V3,rot:[noise(i,1)*3,noise(i,2)*3,noise(i,3)*3] as V3,s:[.16,.42,1] as [number,number,number],
    c:['#3f7a32','#558f3e','#6fa34c'][i%3]};}),[]);
 return <group position={p} scale={s}><mesh geometry={geo} material={MAT.body}/><Cards items={leaves}/></group>;};
export const TerritoryMark:React.FC<{p?:V3;R?:number}> =({p=[0,0,0],R=1.3})=>{
 const geo=useMemo(()=>{const gs:THREE.BufferGeometry[]=[];
  for(let i=0;i<28;i++){const a1=i/28*Math.PI*2,a2=(i+1)/28*Math.PI*2;
   gs.push(seg([Math.cos(a1)*R,.03+noise(i,2)*.03,Math.sin(a1)*R*.62],[Math.cos(a2)*R,.03+noise(i+1,2)*.03,Math.sin(a2)*R*.62],.035,.035,'#c0392b',6));}
  return merge(gs);},[R]);
 return <mesh position={p} geometry={geo} material={MAT.body}/>;};
