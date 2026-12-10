import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const host = document.querySelector("#webgl-container");
if (!host) throw new Error("Missing #webgl-container");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x08090b, 0.035);
const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 10);

const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true, powerPreference:"high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
host.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 1.05));
const key = new THREE.DirectionalLight(0xeaf0fa, 3.2);
key.position.set(4, 6, 7); scene.add(key);
const rim = new THREE.PointLight(0x8198bd, 85, 24);
rim.position.set(-5, 1, -3); scene.add(rim);
const fill = new THREE.PointLight(0xffffff, 35, 20);
fill.position.set(1, -4, 5); scene.add(fill);

const chessGroup = new THREE.Group();
scene.add(chessGroup);

function makeFallbackPiece(){
  const group = new THREE.Group();
  const metal = new THREE.MeshPhysicalMaterial({color:0xb9c2cf,metalness:.9,roughness:.2,clearcoat:1});
  const dark = new THREE.MeshStandardMaterial({color:0x454d5b,metalness:.8,roughness:.26});
  const add=(geo,mat,y,sx=1,sz=1)=>{const m=new THREE.Mesh(geo,mat);m.position.y=y;m.scale.set(sx,1,sz);m.castShadow=true;group.add(m);};
  add(new THREE.CylinderGeometry(.65,.78,.18,8),dark,-1.12);
  add(new THREE.CylinderGeometry(.43,.62,.22,8),metal,-.94);
  add(new THREE.CylinderGeometry(.22,.4,.72,8),metal,-.47);
  add(new THREE.CylinderGeometry(.38,.22,.18,8),dark,-.04);
  add(new THREE.SphereGeometry(.34,16,12),metal,.38);
  add(new THREE.CylinderGeometry(.12,.2,.28,8),metal,.69);
  add(new THREE.SphereGeometry(.12,12,10),dark,.9);
  return group;
}

let model;
const loader = new GLTFLoader();
loader.load("assets/chess-piece.glb", (gltf)=>{
  model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);
  const maxDim = Math.max(size.x,size.y,size.z) || 1;
  model.scale.setScalar(3.15/maxDim);
  model.traverse(obj=>{
    if(obj.isMesh){obj.castShadow=true;obj.receiveShadow=true;
      if(obj.material){obj.material.metalness = obj.material.metalness ?? .72;}
    }
  });
  chessGroup.clear();
  chessGroup.add(model);
}, undefined, (error)=>{
  console.warn("GLB 로드 실패: assets/chess-piece.glb 경로와 파일명을 확인하세요.",error);
  chessGroup.add(makeFallbackPiece());
});

// Deep-space particles
const count=1100, positions=new Float32Array(count*3);
for(let i=0;i<count;i++){
  const r=3.5+Math.random()*8, a=Math.random()*Math.PI*2;
  positions[i*3]=Math.cos(a)*r;
  positions[i*3+1]=(Math.random()-.5)*10;
  positions[i*3+2]=Math.sin(a)*r-2;
}
const pGeo=new THREE.BufferGeometry();
pGeo.setAttribute("position",new THREE.BufferAttribute(positions,3));
const particles=new THREE.Points(pGeo,new THREE.PointsMaterial({
  color:0x9eacc0,size:.014,transparent:true,opacity:.52,sizeAttenuation:true
}));
scene.add(particles);

// The chess piece follows a continuous path mapped to the document scroll.
const stops=[
  {p:0.00,x:2.25,y:-.15,s:1.18,rx:.08,ry:-.35},
  {p:.16,x:2.55,y:.10,s:.88,rx:.2,ry:1.4},
  {p:.32,x:-2.15,y:-.10,s:.78,rx:.05,ry:2.8},
  {p:.49,x:2.15,y:.12,s:.72,rx:.18,ry:4.4},
  {p:.66,x:-2.25,y:0,s:1.05,rx:.05,ry:5.7},
  {p:.83,x:2.05,y:-.05,s:.88,rx:.2,ry:7.1},
  {p:1,x:0,y:.05,s:.72,rx:0,ry:8.4}
];
const smooth=(a,b,t)=>{const x=THREE.MathUtils.clamp((t-a)/(b-a),0,1);return x*x*(3-2*x);};
function sample(progress){
  let i=0;
  while(i<stops.length-2 && progress>stops[i+1].p)i++;
  const a=stops[i],b=stops[i+1],t=smooth(a.p,b.p,progress);
  return {x:THREE.MathUtils.lerp(a.x,b.x,t),y:THREE.MathUtils.lerp(a.y,b.y,t),
    s:THREE.MathUtils.lerp(a.s,b.s,t),rx:THREE.MathUtils.lerp(a.rx,b.rx,t),
    ry:THREE.MathUtils.lerp(a.ry,b.ry,t)};
}
let scrollTarget=0,scrollCurrent=0;
let pointerX=0,pointerY=0,targetX=0,targetY=0;
const clock=new THREE.Clock();

function updateScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;
  scrollTarget=max>0?THREE.MathUtils.clamp(scrollY/max,0,1):0;
}
addEventListener("scroll",updateScroll,{passive:true});
addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));updateScroll();
});
addEventListener("pointermove",e=>{
  targetX=(e.clientX/innerWidth-.5)*.32;
  targetY=(e.clientY/innerHeight-.5)*.22;
},{passive:true});
updateScroll();

function animate(){
  requestAnimationFrame(animate);
  const t=clock.getElapsedTime();
  scrollCurrent+=(scrollTarget-scrollCurrent)*.055;
  pointerX+=(targetX-pointerX)*.035;pointerY+=(targetY-pointerY)*.035;
  const pose=sample(scrollCurrent);
  chessGroup.position.set(pose.x+pointerX,pose.y+pointerY+Math.sin(t*.7)*.045,0);
  chessGroup.scale.setScalar(pose.s);
  chessGroup.rotation.set(pose.rx+pointerY*.25,pose.ry+t*.12+pointerX*.2,.06+pointerX*.12);
  particles.rotation.y=t*.009;
  particles.rotation.x=Math.sin(t*.07)*.02;
  renderer.render(scene,camera);
}
animate();

document.addEventListener("visibilitychange",()=>{
  if(!document.hidden) renderer.render(scene,camera);
});
