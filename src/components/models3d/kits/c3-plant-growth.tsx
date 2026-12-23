import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RealFlower } from './nang-cap';
import { Tube } from '../engine';
import { LeafReal, SoilBlock, RootSystemReal } from './plant';

export type V3 = [number, number, number];
const _geo = new Map<string, THREE.BufferGeometry>();
const _mat = new Map<string, THREE.Material>();
const _tex = new Map<string, THREE.Texture>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { let g=_geo.get(k); if(!g){g=f();_geo.set(k,g);} return g; };
const mat = (k: string, f: () => THREE.Material) => { let m=_mat.get(k); if(!m){m=f();_mat.set(k,m);} return m; };
const phys=(o:THREE.MeshPhysicalMaterialParameters)=>new THREE.MeshPhysicalMaterial(o);
const noise=(x:number,y:number,z:number)=>Math.sin(x*3.7+y*1.9)*.45+Math.sin(y*4.1-z*2.6)*.32+Math.sin(z*5.3+x*2.2)*.23;
function canvasTex(k:string,S:number,draw:(c:CanvasRenderingContext2D,S:number)=>void){
  let t=_tex.get(k); if(t)return t; const cv=document.createElement('canvas');cv.width=cv.height=S;
  draw(cv.getContext('2d')!,S); t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;_tex.set(k,t);return t;
}
/** Ống loft dẹt/gồ ghề, màu đỉnh — quả đậu, thân, giọt hormone. */
function loft(k:string,pts:V3[],r:(u:number)=>number,c1:string,c2:string,flat=1,radial=20,segs=48){
  return geo(k,()=>{
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
    const frames=curve.computeFrenetFrames(segs,false),pos:number[]=[],col:number[]=[],uv:number[]=[],idx:number[]=[];
    const A=new THREE.Color(c1),B=new THREE.Color(c2);
    for(let i=0;i<=segs;i++){const u=i/segs,c=curve.getPointAt(u),N=frames.normals[i],Bn=frames.binormals[i],rr=r(u);
      for(let j=0;j<=radial;j++){const a=j/radial*Math.PI*2;
        const bump=1+noise(Math.cos(a)*2+u*9,Math.sin(a)*2,u*7)*0.035;
        const d=N.clone().multiplyScalar(Math.cos(a)*rr*bump).addScaledVector(Bn,Math.sin(a)*rr*flat*bump);
        pos.push(c.x+d.x,c.y+d.y,c.z+d.z);uv.push(j/radial,u*4);
        const cc=A.clone().lerp(B,0.35+0.45*u+noise(u*12,Math.cos(a)*3,Math.sin(a)*3)*0.18);col.push(cc.r,cc.g,cc.b);}}
    for(let i=0;i<segs;i++)for(let j=0;j<radial;j++){const a=i*(radial+1)+j,b=a+radial+1;idx.push(a,b,a+1,b,b+1,a+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();return g;
  });
}
const vMat=(k:string,rough=.62,extra:THREE.MeshPhysicalMaterialParameters={})=>mat(k,()=>phys({vertexColors:true,roughness:rough,sheen:.4,clearcoat:.18,clearcoatRoughness:.55,...extra}));

/** Quả đậu thật: vỏ dẹt cong, phình hạt bên trong, đường khâu, cuống. */
export const BeanPod:React.FC<{p?:V3;rot?:V3;s?:number;ripe?:boolean}>=({p=[0,0,0],rot,s=1,ripe})=>{
  const body=loft(`pod-${ripe?'ripe':'green'}`,[[0,0,0],[.08,-.38,.03],[.02,-.82,.06],[-.12,-1.18,.03]],
    u=>0.025+0.105*Math.sin(Math.PI*Math.min(1,u*1.08))**0.65*(1+0.16*Math.sin(u*Math.PI*5.2)),
    ripe?'#b98a3e':'#4d9b35',ripe?'#e2c078':'#8fce58',0.58,22,64);
  const seam=loft('pod-seam',[[.1,-.05,.075],[.17,-.42,.1],[.11,-.84,.11],[-.03,-1.14,.07]],u=>.012*(1-u*.4),'#2f6b24','#79b84a',1,8,40);
  return <group position={p} rotation={rot} scale={s}>
    <mesh geometry={body} material={vMat(`pod-${ripe}`,.55)}/>
    <mesh geometry={seam} material={vMat('pod-seam',.6)}/>
    <Tube pts={[[0,.02,0],[-.08,.22,-.02],[-.2,.34,-.03]]} r={.028} c="#4d7c0f" seg={20}/>
  </group>;
};

/** Lá kép ba lá chét của đậu. */
const Trifoliate:React.FC<{p:V3;rot?:V3;s?:number;yellow?:boolean}>=({p,rot,s=1,yellow})=>(
  <group position={p} rotation={rot} scale={s}>
    <Tube pts={[[0,0,0],[.34,.12,.03],[.62,.2,.05]]} r={.026} c="#4d7c0f" seg={24}/>
    <LeafReal p={[.58,.2,.05]} rot={[.08,-.25,.28]} s={.52} len={1.55} wid={.82} variant={yellow?2:0} droop={.3} petiole={.16}/>
    <LeafReal p={[.58,.2,.03]} rot={[-.15,.75,1.05]} s={.46} len={1.5} wid={.78} variant={1} droop={.36} petiole={.14}/>
    <LeafReal p={[.58,.2,.07]} rot={[.18,-1.05,-.55]} s={.46} len={1.5} wid={.78} variant={yellow?1:2} droop={.34} petiole={.14}/>
  </group>
);

/** Cây đậu leo: thân quấn cọc, lá kép, hoa, quả; senescent = lá vàng/rụng. */
export const BeanPlant:React.FC<{p?:V3;s?:number;flower?:boolean;pods?:boolean;senescent?:boolean;soil?:boolean;h?:number}>=
({p=[0,0,0],s=1,flower,pods,senescent,soil=true,h=3.4})=>{
  const stem=loft(`bean-stem-${h}`,[[0,-.15,0],[.16,h*.28,.05],[-.12,h*.55,-.03],[.1,h*.82,.04],[0,h,0]],
    u=>.055*(1-u*.45),'#3f7d2c','#79b84a',1,14,72);
  const tendril=loft('bean-tendril',[[.05,h*.92,.08],[.42,h*.98,.18],[.58,h*1.06,.05],[.4,h*1.12,-.08],[.25,h*1.05,0]],
    u=>.018*(1-u*.55),'#65a30d','#a3d65c',1,8,48);
  return <group position={p} scale={s}>
    {soil&&<><SoilBlock p={[0,-.72,-.18]} w={2.5} h={1.35} d={.95} seed={731} grains={260}/>
      <RootSystemReal p={[0,-.08,.1]} spread={.85} depth={1.05} seed={733} hairCount={360} floor={1.16}/></>}
    {/* cọc tre có mấu */}
    <mesh geometry={loft('bean-stake',[[.28,-.5,-.16],[.3,h*.45,-.16],[.28,h+.45,-.16]],
      u=>.055*(1+0.22*Math.exp(-((u-.33)**2)/.001)+0.22*Math.exp(-((u-.68)**2)/.001)),'#a97c46','#d9b77c',1,18,56)}
      material={vMat('bean-stake',.85)}/>
    <mesh geometry={stem} material={vMat('bean-stem',.62)}/>
    <mesh geometry={tendril} material={vMat('bean-tendril',.6)}/>
    <Trifoliate p={[.08,h*.34,.05]} rot={[0,.25,.15]} s={1.05} yellow={senescent}/>
    <Trifoliate p={[-.08,h*.58,.02]} rot={[0,2.75,.35]} s={.95}/>
    <Trifoliate p={[.06,h*.8,.05]} rot={[0,-.5,.5]} s={.82} yellow={senescent}/>
    {flower&&<><RealFlower p={[.48,h*.72,.38]} s={.72} c="#c084fc" c2="#f5d0fe" petals={5} stem={false}/>
      <RealFlower p={[-.42,h*.9,.34]} s={.58} c="#f9a8d4" c2="#fdf2f8" petals={5} stem={false}/></>}
    {pods&&<><BeanPod p={[.42,h*.66,.34]} rot={[0,0,.18]} s={.9} ripe={senescent}/>
      <BeanPod p={[-.38,h*.84,.3]} rot={[0,.4,-.28]} s={.75}/>
      <BeanPod p={[.3,h*.42,.36]} rot={[0,-.3,.42]} s={.68} ripe={senescent}/></>}
    {senescent&&<LeafReal p={[-.75,-.18,.48]} rot={[1.25,.4,.7]} s={.62} len={1.5} wid={.8} variant={2} droop={.5} petiole={.2}/>}
  </group>;
};

/** Lát cắt thân gỗ: vỏ sần, vòng năm lệch tâm, tượng tầng, tia gỗ. */
export const TrunkSection:React.FC<{p?:V3;s?:number}>=({p=[0,0,0],s=1})=>{
  const faceTex=canvasTex('trunk-rings',768,(ctx,S)=>{
    const cx=S*.47,cy=S*.52;ctx.fillStyle='#8a5a33';ctx.fillRect(0,0,S,S);
    for(let r=S*.49;r>8;r-=S*.028){
      const t=r/(S*.49);ctx.fillStyle=t>.93?'#5d3a22':t>.88?'#7fb069':(Math.round(r)%3?'#d9b77c':'#c79a5b');
      ctx.beginPath();
      for(let i=0;i<=90;i++){const a=i/90*Math.PI*2,rr=r*(1+Math.sin(a*5+2)*.018+Math.sin(a*11)*.01);
        const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.96;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
      ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(101,67,33,.55)';ctx.lineWidth=2;ctx.stroke();
    }
    // tia gỗ + lỗ mạch
    for(let i=0;i<42;i++){const a=i/42*Math.PI*2+Math.sin(i*7)*.03;
      ctx.strokeStyle='rgba(146,104,58,.5)';ctx.lineWidth=1.6;ctx.beginPath();
      ctx.moveTo(cx+Math.cos(a)*18,cy+Math.sin(a)*18);ctx.lineTo(cx+Math.cos(a)*S*.43,cy+Math.sin(a)*S*.41);ctx.stroke();}
    let seed=991;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<1100;i++){const a=rnd()*Math.PI*2,rr=Math.sqrt(rnd())*S*.43;
      ctx.fillStyle=rnd()>.5?'rgba(120,82,42,.35)':'rgba(255,238,196,.35)';
      ctx.beginPath();ctx.arc(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.96,1+rnd()*2.4,0,7);ctx.fill();}
    ctx.fillStyle='#6b4423';ctx.beginPath();ctx.ellipse(cx,cy,17,14,.4,0,7);ctx.fill();
  });
  const barkTex=canvasTex('trunk-bark',512,(ctx,S)=>{
    ctx.fillStyle='#6b4423';ctx.fillRect(0,0,S,S);let seed=733;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<150;i++){const x=rnd()*S;ctx.strokeStyle=rnd()>.45?'rgba(43,26,14,.75)':'rgba(166,116,70,.8)';
      ctx.lineWidth=2+rnd()*7;ctx.beginPath();ctx.moveTo(x,-10);
      ctx.bezierCurveTo(x+18-rnd()*36,S*.33,x+22-rnd()*44,S*.66,x+12-rnd()*24,S+10);ctx.stroke();}
  });
  const side=geo('trunk-side',()=>{
    const pts:THREE.Vector2[]=[];for(let i=0;i<=20;i++){const u=i/20;pts.push(new THREE.Vector2(1.28*(1+Math.sin(u*Math.PI)*.025),-.42+u*.84));}
    const g=new THREE.LatheGeometry(pts,72),pos=g.attributes.position as THREE.BufferAttribute;
    for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=Math.atan2(z,x);
      const k=1+noise(Math.cos(a)*4,y*3,Math.sin(a)*4)*.035+Math.sin(a*28)*.012;pos.setX(i,x*k);pos.setZ(i,z*k);}
    g.computeVertexNormals();return g;
  });
  const face=geo('trunk-face',()=>{
    const pos:number[]=[0,.43,0],uv:number[]=[.5,.5],idx:number[]=[];
    for(let i=0;i<=96;i++){const a=i/96*Math.PI*2,rr=1.28*(1+noise(Math.cos(a)*4,1.3,Math.sin(a)*4)*.03);
      pos.push(Math.cos(a)*rr,.43,Math.sin(a)*rr);uv.push(.5+Math.cos(a)*.5,.5+Math.sin(a)*.5);}
    for(let i=1;i<=96;i++)idx.push(0,i+1,i);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
  });
  return <group position={p} rotation={[1.08,0,-.12]} scale={s}>
    <mesh geometry={side} material={mat('trunk-bark',()=>phys({map:barkTex,bumpMap:barkTex,bumpScale:1.6,roughness:.95}))}/>
    <mesh geometry={face} material={mat('trunk-face',()=>phys({map:faceTex,bumpMap:faceTex,bumpScale:.35,roughness:.82}))}/>
  </group>;
};

/** Giọt hormone có vệt sáng — hạt tín hiệu nhỏ, không bi trơn lớn. */
export const HormoneDrops:React.FC<{p:V3;c:string;n?:number}>=({p,c,n=5})=>{
  const drop=loft('hormone-drop',[[0,-.16,0],[.015,-.02,0],[0,.14,0],[0,.24,0]],
    u=>.012+.082*Math.sin(Math.PI*Math.min(1,u*1.12))**.8,c,c,.82,18,36);
  const pts:V3[]=[[-.28,.22,0],[.05,.42,.08],[.34,.16,-.04],[-.12,-.18,.1],[.28,-.34,.02]];
  return <group position={p}>{pts.slice(0,n).map((q,i)=>
    <mesh key={i} geometry={drop} position={q} rotation={[0,i*.7,(i-2)*.18]} scale={.62+(i%3)*.12}
      material={mat(`hormone-${c}`,()=>phys({color:c,emissive:c,emissiveIntensity:c==='#38bdf8'?.08:.55,transparent:true,opacity:c==='#38bdf8'?.48:.94,roughness:.16,clearcoat:1}))}/>)}</group>;
};

/** Quả cà chua chín có khía, đài lá, cuống — ethylene. */
export const TomatoFruit:React.FC<{p?:V3;s?:number;ripe?:boolean}>=({p=[0,0,0],s=1,ripe=true})=>{
  const body=geo(`tomato-${ripe}`,()=>{
    const pts:THREE.Vector2[]=[];
    for(let i=0;i<=36;i++){const u=i/36;pts.push(new THREE.Vector2(Math.max(.015,Math.sin(Math.PI*Math.pow(u,.94))**.78*.58),(u-.5)*1.12));}
    const g=new THREE.LatheGeometry(pts,64),pos=g.attributes.position as THREE.BufferAttribute,col=new Float32Array(pos.count*3);
    const A=new THREE.Color(ripe?'#c62828':'#7cb342'),B=new THREE.Color(ripe?'#ff7043':'#c0ca33'),v=new THREE.Vector3();
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);const a=Math.atan2(v.z,v.x);
      const k=1+Math.sin(a*9)*.025+noise(v.x*5,v.y*5,v.z*5)*.012;pos.setX(i,v.x*k);pos.setZ(i,v.z*k);
      const cc=A.clone().lerp(B,.35+noise(v.x*6,v.y*6,v.z*6)*.3+v.y*.18);col.set([cc.r,cc.g,cc.b],i*3);}
    g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();return g;
  });
  return <group position={p} scale={s}>
    <mesh geometry={body} material={vMat(`tomato-${ripe}`,.34,{clearcoat:.65,clearcoatRoughness:.25})}/>
    {[0,1,2,3,4,5].map(i=><group key={i} rotation={[0,i*Math.PI/3,0]}>
      <LeafReal p={[.03,.53,0]} rot={[.25,0,.72]} s={.3} len={1.35} wid={.42} variant={1} droop={.55} petiole={.08}/></group>)}
    <Tube pts={[[0,.52,0],[.05,.76,.02],[.16,.9,0]]} r={.045} c="#4d7c0f" seg={20}/>
  </group>;
};

/** Tấm nền đêm có sao nhỏ cho ô quang chu kì. */
export const NightPanel:React.FC<{p?:V3;w?:number;h?:number}>=({p=[0,0,0],w=3.5,h=2.6})=>{
  const panel=geo(`night-${w}-${h}`,()=>{
    const r=.22,sh=new THREE.Shape(),x=-w/2,y=-h/2;
    sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);
    sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);
    sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);
    return new THREE.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:2,curveSegments:10});
  });
  const stars=useMemo(()=>{let seed=4242;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    return Array.from({length:54},()=>[ (rnd()-.5)*(w-.35),(rnd()-.5)*(h-.35),.12] as V3);},[w,h]);
  const star=geo('night-star',()=>new THREE.OctahedronGeometry(.035,0));
  return <group position={p}>
    <mesh geometry={panel} material={mat('night-panel',()=>phys({color:'#172554',roughness:.82,sheen:.25}))}/>
    {stars.map((q,i)=><mesh key={i} geometry={star} position={q} scale={.65+(i%4)*.22}
      material={mat('night-star',()=>new THREE.MeshBasicMaterial({color:'#fef9c3',toneMapped:false}))}/>)}
  </group>;
};
