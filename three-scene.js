import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// A persistent Three.js stage, inspired by the full-page 3D canvas on ORYZO.
// The 3D composition changes continuously as the user moves through all 7 sections.
const host = document.querySelector("#webgl-container");
if (!host) throw new Error("Missing #webgl-container");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x08090b, 0.025);
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 120);
camera.position.set(0, 0, 10.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xcbd8ee, 0x090b10, 1.35));
const keyLight = new THREE.DirectionalLight(0xf4f6fb, 3.4);
keyLight.position.set(4, 6, 7); scene.add(keyLight);
const rimLight = new THREE.PointLight(0x7798c8, 110, 30);
rimLight.position.set(-5, 2, -4); scene.add(rimLight);
const coolFill = new THREE.PointLight(0xffffff, 42, 24);
coolFill.position.set(2, -4, 5); scene.add(coolFill);

const world = new THREE.Group();
scene.add(world);
const chessGroup = new THREE.Group();
world.add(chessGroup);

function makeFallbackPiece() {
  const group = new THREE.Group();
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xc4ccd8, metalness: .94, roughness: .16, clearcoat: 1 });
  const shadow = new THREE.MeshStandardMaterial({ color: 0x424b5b, metalness: .82, roughness: .24 });
  const add = (geometry, material, y) => { const mesh = new THREE.Mesh(geometry, material); mesh.position.y = y; mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh); };
  add(new THREE.CylinderGeometry(.66, .78, .18, 8), shadow, -1.12);
  add(new THREE.CylinderGeometry(.43, .62, .22, 8), chrome, -.94);
  add(new THREE.CylinderGeometry(.22, .4, .72, 8), chrome, -.47);
  add(new THREE.CylinderGeometry(.38, .22, .18, 8), shadow, -.04);
  add(new THREE.SphereGeometry(.34, 20, 16), chrome, .38);
  add(new THREE.CylinderGeometry(.12, .2, .28, 8), chrome, .69);
  add(new THREE.SphereGeometry(.12, 16, 12), shadow, .9);
  return group;
}

const loader = new GLTFLoader();
loader.load("assets/chess-piece.glb", (gltf) => {
  const model = gltf.scene;
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  model.position.sub(center);
  model.scale.setScalar(3.35 / (Math.max(size.x, size.y, size.z) || 1));
  model.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    if (node.material && "metalness" in node.material && node.material.metalness < .35) node.material.metalness = .55;
  });
  chessGroup.clear();
  chessGroup.add(model);
}, undefined, (error) => {
  console.warn("GLB 로드 실패: portfolio_landing/assets/chess-piece.glb 경로와 파일명을 확인하세요.", error);
  chessGroup.add(makeFallbackPiece());
});

// Large orbit system: visible 3D geometry gives the whole page a spatial identity.
const orbitRig = new THREE.Group();
world.add(orbitRig);
const ringMaterial = new THREE.MeshStandardMaterial({ color: 0x8ea4c4, metalness: .82, roughness: .25, transparent: true, opacity: .56 });
const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.45, .012, 8, 180), ringMaterial);
const ringB = new THREE.Mesh(new THREE.TorusGeometry(3.05, .008, 8, 180), ringMaterial.clone());
ringB.material.opacity = .28;
ringB.rotation.set(1.1, .2, .55);
const ringC = new THREE.Mesh(new THREE.TorusGeometry(1.72, .009, 8, 160), ringMaterial.clone());
ringC.material.opacity = .38;
ringC.rotation.set(.4, 1.0, .9);
ringA.rotation.x = 1.1;
[ringA, ringB, ringC].forEach((ring) => orbitRig.add(ring));

const satellites = new THREE.Group();
world.add(satellites);
const satelliteMat = new THREE.MeshPhysicalMaterial({ color: 0x9eacc2, metalness: .9, roughness: .2, wireframe: true, transparent: true, opacity: .62 });
const satelliteData = [
  { geometry: new THREE.IcosahedronGeometry(.55, 1), position: [-3.6, 1.5, -1.8], scale: 1.0 },
  { geometry: new THREE.OctahedronGeometry(.48, 1), position: [3.5, -1.4, -2.2], scale: 1.0 },
  { geometry: new THREE.TorusKnotGeometry(.42, .11, 90, 8, 2, 3), position: [-2.9, -2.0, -1.2], scale: .85 },
  { geometry: new THREE.DodecahedronGeometry(.34, 0), position: [2.8, 2.0, -2.6], scale: 1.0 }
];
const satelliteMeshes = satelliteData.map((data) => {
  const mesh = new THREE.Mesh(data.geometry, satelliteMat.clone());
  mesh.position.set(...data.position);
  mesh.scale.setScalar(data.scale);
  satellites.add(mesh);
  return mesh;
});

// Subtle perspective grid beneath the floating object.
const grid = new THREE.GridHelper(28, 48, 0x52617a, 0x26303d);
grid.position.y = -2.7;
grid.position.z = -1.5;
grid.material.transparent = true;
grid.material.opacity = .16;
world.add(grid);

// Deep-space particle field.
const particleCount = 1500;
const particlePositions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const radius = 4 + Math.random() * 12;
  const angle = Math.random() * Math.PI * 2;
  particlePositions[i * 3] = Math.cos(angle) * radius;
  particlePositions[i * 3 + 1] = (Math.random() - .5) * 13;
  particlePositions[i * 3 + 2] = Math.sin(angle) * radius - 3;
}
const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xaab8ce, size: .018, transparent: true, opacity: .62, sizeAttenuation: true }));
world.add(particles);

// Each stop corresponds to one of the original seven HTML sections.
// x/y/scale control the chess piece; camera and orbit values alter the 3D composition.
const stops = [
  { p: 0, x: 2.65, y: -.05, s: 1.12, rx: .08, ry: -.35, cx: 0, cy: 0, cz: 10.5, orbit: 1.0 },
  { p: 1/6, x: -2.15, y: -.1, s: .78, rx: .18, ry: 1.8, cx: -.15, cy: 0, cz: 11.3, orbit: .82 },
  { p: 2/6, x: 2.75, y: .0, s: .82, rx: .12, ry: 3.0, cx: .2, cy: .08, cz: 10.7, orbit: .72 },
  { p: 3/6, x: -2.45, y: -.05, s: .72, rx: .25, ry: 4.3, cx: -.2, cy: -.08, cz: 11.8, orbit: 1.1 },
  { p: 4/6, x: 2.35, y: .0, s: .68, rx: .12, ry: 5.4, cx: .15, cy: 0, cz: 12.3, orbit: .55 },
  { p: 5/6, x: -2.45, y: .0, s: .78, rx: .18, ry: 6.7, cx: -.15, cy: .05, cz: 11.2, orbit: 1.22 },
  { p: 1, x: 0, y: -.05, s: .9, rx: .05, ry: 8.3, cx: 0, cy: 0, cz: 10.0, orbit: .92 }
];
const smooth = (a, b, t) => { const v = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
function sample(progress) {
  let index = 0;
  while (index < stops.length - 2 && progress > stops[index + 1].p) index++;
  const a = stops[index], b = stops[index + 1], t = smooth(a.p, b.p, progress);
  const pose = {};
  for (const key of Object.keys(a)) if (key !== "p") pose[key] = THREE.MathUtils.lerp(a[key], b[key], t);
  return pose;
}

let scrollTarget = 0, scrollCurrent = 0;
let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
const clock = new THREE.Clock();
function updateScroll() {
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  scrollTarget = maxScroll > 0 ? THREE.MathUtils.clamp(scrollY / maxScroll, 0, 1) : 0;
}
addEventListener("scroll", updateScroll, { passive: true });
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  updateScroll();
});
addEventListener("pointermove", (event) => {
  targetX = (event.clientX / innerWidth - .5) * .36;
  targetY = (event.clientY / innerHeight - .5) * .26;
}, { passive: true });
updateScroll();

function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();
  scrollCurrent += (scrollTarget - scrollCurrent) * .045;
  pointerX += (targetX - pointerX) * .035;
  pointerY += (targetY - pointerY) * .035;
  const pose = sample(scrollCurrent);

  chessGroup.position.set(pose.x + pointerX, pose.y + pointerY + Math.sin(time * .72) * .055, .1);
  chessGroup.scale.setScalar(pose.s);
  chessGroup.rotation.set(pose.rx + pointerY * .28, pose.ry + time * .13 + pointerX * .2, .05 + pointerX * .14);

  camera.position.x += (pose.cx + pointerX * .35 - camera.position.x) * .035;
  camera.position.y += (pose.cy - pointerY * .3 - camera.position.y) * .035;
  camera.position.z += (pose.cz - camera.position.z) * .035;
  camera.lookAt(pointerX * .15, pointerY * .1, 0);

  orbitRig.rotation.set(.15 + Math.sin(time * .12) * .12, time * .075, .18 + scrollCurrent * .8);
  orbitRig.scale.setScalar(pose.orbit);
  orbitRig.position.set(-pose.x * .16, Math.sin(time * .35) * .08, -1.0);
  satellites.rotation.set(time * .055, -time * .08 + scrollCurrent * 1.5, time * .035);
  satelliteMeshes.forEach((mesh, index) => {
    mesh.rotation.x += .002 + index * .0004;
    mesh.rotation.y += .003 + index * .0005;
    mesh.position.y += Math.sin(time * .5 + index * 1.7) * .0018;
  });
  particles.rotation.y = time * .012 + scrollCurrent * .7;
  particles.rotation.x = Math.sin(time * .08) * .025;
  grid.position.x = Math.sin(scrollCurrent * Math.PI * 2) * .35;
  renderer.render(scene, camera);
}
animate();

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) renderer.render(scene, camera);
});
