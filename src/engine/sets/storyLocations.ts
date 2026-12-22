// 14 additional 3D story environments for long videos:
// libraryHall, shoppingMall, bedroom, cafeShop, gymCourt, beachShore, medievalTavern,
// ancientTemple, prisonCell, bridgeOverpass, trainInterior, airportGate, candyLand, lavaCave
import * as THREE from "three";
import { rng } from "../core/rng";
import { noiseCanvas, toTexture } from "../tex/textures";
import { groundReliefColors } from "../tex/relief";

const M = (color: string, roughness = 0.85, glow = 0) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness,
    ...(glow > 0 ? { emissive: new THREE.Color(color), emissiveIntensity: glow } : {}),
  });

const texMat = (dark: string, light: string, rep: number, seed: number, roughness = 0.85) => {
  const c = noiseCanvas({ size: 512, seed, dark, light, baseCells: 18, octaves: 4, contrast: 1.35, grain: 0.35 });
  return new THREE.MeshStandardMaterial({ map: toTexture(c, [rep, rep]), bumpMap: toTexture(c, [rep, rep]), bumpScale: 0.8, roughness });
};

const box = (scene: THREE.Scene, size: [number, number, number], pos: [number, number, number], mat: THREE.Material, rotY = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  m.position.set(...pos);
  if (rotY) m.rotation.y = (rotY * Math.PI) / 180;
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  return m;
};

export const buildLibraryHall = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), texMat("#5e4028", "#7d5738", 8, seed + 1));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wood = M("#4d321e"), bookCols = [M("#a83232"), M("#2e6699"), M("#3c7a47"), M("#c28e2b")];
  box(scene, [36, 14, 0.8], [0, 7, -16], M("#cfc2ae"));
  box(scene, [0.8, 14, 36], [-18, 7, 0], M("#cfc2ae"));
  for (const sx of [-11, 11]) {
    box(scene, [2.2, 11, 18], [sx, 5.5, -7], wood);
    for (let row = 0; row < 4; row++) box(scene, [2.35, 1.3, 17], [sx, 2 + row * 2.5, -7], bookCols[(row + (sx > 0 ? 1 : 0)) % 4]);
  }
  box(scene, [9, 0.35, 4], [0, 2.6, -5], M("#6e472b"));
  box(scene, [1.0, 0.9, 1.0], [0, 3.2, -5], M("#3ca35c", 0.3, 0.65));
};

export const buildShoppingMall = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 120), texMat("#d8dde3", "#f0f3f7", 12, seed + 2, 0.4));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  for (const sx of [-16, 16]) {
    box(scene, [4, 14, 80], [sx, 7, -24], M("#e0d8cc"));
    for (const wz of [-8, -24, -40]) box(scene, [0.4, 7.5, 10], [sx + (sx < 0 ? 2.1 : -2.1), 4.2, wz], M("#8ec8f2", 0.2, 0.35));
  }
  box(scene, [6, 1.2, 6], [0, 0.6, -18], M("#8d949e"));
  box(scene, [4.6, 0.4, 4.6], [0, 1.25, -18], M("#3ea6cc", 0.2, 0.25));
};

export const buildBedroom = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), texMat("#7a5538", "#9c704d", 7, seed + 3));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  box(scene, [26, 11, 0.7], [0, 5.5, -12], M("#d4dce6"));
  box(scene, [0.7, 11, 26], [-13, 5.5, 0], M("#c7d0dc"));
  box(scene, [8, 0.12, 6], [-1, 0.06, -3], M("#b54848")); // rug
  box(scene, [5.5, 1.4, 8.5], [-7, 0.7, -6.5], M("#5c3d28")); // bed frame
  box(scene, [5.0, 0.9, 8.0], [-7, 1.7, -6.5], M("#3b6ea5")); // blanket
  box(scene, [3.0, 0.5, 1.6], [-7, 2.35, -9.4], M("#f5f5f5")); // pillow
  box(scene, [5.5, 2.4, 2.4], [5.5, 1.2, -9.8], M("#a6784e")); // desk
};

export const buildCafeShop = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), texMat("#5c4433", "#7d5d47", 8, seed + 4));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  box(scene, [30, 11, 0.7], [0, 5.5, -13], M("#b88c68"));
  box(scene, [0.7, 11, 30], [-15, 5.5, 0], M("#a87b58"));
  box(scene, [14, 3.2, 2.8], [-3, 1.6, -9.5], M("#4a3122")); // counter
  box(scene, [2.4, 1.8, 1.6], [-5, 4.1, -9.5], M("#bfc6d1", 0.35)); // espresso machine
  box(scene, [8, 3.5, 0.3], [-3, 7.6, -12.4], M("#22262b")); // menu board
  for (const [tx, tz] of [[-5, -2], [4, -3]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.25, 16), M("#d9b382"));
    t.position.set(tx, 2.3, tz); scene.add(t);
    box(scene, [0.4, 2.2, 0.4], [tx, 1.1, tz], M("#2e3138"));
  }
};

export const buildGymCourt = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 100), texMat("#c48b4d", "#dea668", 10, seed + 5, 0.45));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  box(scene, [48, 0.08, 0.3], [0, 0.04, -12], M("#ffffff")); // court line
  box(scene, [0.8, 16, 80], [-26, 8, -12], M("#8f96a3"));
  box(scene, [52, 16, 0.8], [0, 8, -42], M("#8f96a3"));
  // Basketball hoop
  box(scene, [0.6, 10, 0.6], [0, 5, -36], M("#2f3540"));
  box(scene, [6.2, 4.0, 0.3], [0, 10.5, -35.4], M("#f5f7fa"));
  box(scene, [1.8, 0.2, 1.8], [0, 9.0, -34.2], M("#e65525"));
};

export const buildBeachShore = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const sand = groundReliefColors({ seed: seed + 6, size: 140, repeat: 12, dark: "#d4b47c", light: "#f0d49c", strength: 1.1 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), sand);
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(180, 90), M("#1e8cb8", 0.2));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.08, -68); scene.add(sea);
  box(scene, [180, 0.1, 3.5], [0, 0.09, -24], M("#e8f6fa")); // foam
  // Lifeguard tower
  box(scene, [5.5, 5.5, 5.5], [-12, 5.5, -16], M("#f2efe9"));
  box(scene, [6.4, 1.0, 6.4], [-12, 8.8, -16], M("#d64545"));
  for (const [lx, lz] of [[-14, -14], [-10, -14], [-14, -18], [-10, -18]]) box(scene, [0.45, 5.5, 0.45], [lx, 2.75, lz], M("#8c6239"));
};

export const buildMedievalTavern = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), texMat("#4a3322", "#694932", 8, seed + 7));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  box(scene, [32, 12, 0.8], [0, 6, -14], texMat("#5e5a55", "#7a756e", 5, seed + 8));
  box(scene, [0.8, 12, 32], [-16, 6, 0], texMat("#5e5a55", "#7a756e", 5, seed + 9));
  // Hearth + glowing fire
  box(scene, [7.5, 8, 3.5], [0, 4, -12.5], M("#454240"));
  box(scene, [3.6, 2.2, 1.5], [0, 1.2, -11.4], M("#ff7722", 0.3, 0.95));
  // Barrels
  for (const bx of [-10, -7.5]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.4, 12), M("#6b4428"));
    b.position.set(bx, 1.2, -10); scene.add(b);
  }
};

export const buildAncientTemple = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const stone = groundReliefColors({ seed: seed + 10, size: 140, repeat: 12, dark: "#5c6157", light: "#7f8776", strength: 1.6 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), stone);
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  const ruin = M("#6b7064");
  for (let t = 0; t < 4; t++) box(scene, [28 - t * 5, 1.8, 22 - t * 4], [0, 0.9 + t * 1.8, -22 - t * 1.5], ruin);
  for (const px of [-10, -5, 5, 10]) box(scene, [1.8, 11, 1.8], [px, 5.5, -10], ruin);
  box(scene, [1.6, 1.6, 1.6], [0, 9.0, -24], M("#38e8d0", 0.2, 0.9)); // artifact
};

export const buildPrisonCell = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), texMat("#4b4f57", "#656a75", 8, seed + 11));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wall = M("#757a85");
  box(scene, [28, 12, 0.8], [0, 6, -12], wall);
  box(scene, [0.8, 12, 28], [-14, 6, 0], wall);
  // Iron bars along back
  const bar = M("#25282e", 0.5);
  for (let x = -8; x <= 8; x += 1.6) box(scene, [0.22, 11, 0.22], [x, 5.5, -8], bar);
  box(scene, [5.5, 0.6, 2.8], [-7.5, 2.0, -10.2], M("#8c929e")); // bunk
};

export const buildBridgeOverpass = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M("#1b506b", 0.25));
  water.rotation.x = -Math.PI / 2; water.position.y = -12; scene.add(water);
  box(scene, [22, 1.5, 140], [0, -0.75, -35], texMat("#44474f", "#5e626d", 10, seed + 12));
  box(scene, [0.6, 0.08, 140], [0, 0.04, -35], M("#e0b826")); // center line
  const steel = M("#9e3b33", 0.6);
  for (const pz of [-8, -32, -56]) {
    box(scene, [1.8, 22, 1.8], [-10.5, 10, pz], steel);
    box(scene, [1.8, 22, 1.8], [10.5, 10, pz], steel);
    box(scene, [22.8, 1.8, 1.8], [0, 20, pz], steel);
  }
};

export const buildTrainInterior = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 60), texMat("#3a3e47", "#4f5561", 6, seed + 13));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const body = M("#c7cdd6"), seat = M("#385d8a");
  box(scene, [0.6, 10, 60], [-8.5, 5, -18], body);
  box(scene, [0.6, 10, 60], [8.5, 5, -18], body);
  box(scene, [17.6, 0.6, 60], [0, 10, -18], M("#dce1e8", 0.9, 0.25));
  for (const sz of [-4, -11, -18, -25]) {
    box(scene, [4.2, 2.4, 2.2], [-5.8, 1.4, sz], seat);
    box(scene, [4.2, 2.4, 2.2], [5.8, 1.4, sz], seat);
  }
};

export const buildAirportGate = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), texMat("#b8c0c8", "#d4dce3", 10, seed + 14, 0.4));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  box(scene, [60, 14, 0.4], [0, 7, -18], M("#a8d8f0", 0.2, 0.35)); // glass wall
  box(scene, [10, 3.2, 2.8], [-8, 1.6, -12], M("#2d4a73")); // gate desk
  for (const rz of [-4, -8]) box(scene, [12, 1.8, 2.0], [8, 0.9, rz], M("#4d5563")); // seats
};

export const buildCandyLand = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const grass = groundReliefColors({ seed: seed + 15, size: 120, repeat: 10, dark: "#f29ec4", light: "#ffc4df", strength: 1.1 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grass);
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  box(scene, [7.5, 0.14, 120], [0, 0.07, -30], M("#fff3b0")); // wafer road
  const r = rng(seed + 16), cols = [M("#ff5c8a"), M("#5cd6ff"), M("#ffe066"), M("#8aff8a")];
  for (let i = 0; i < 10; i++) {
    const x = (i % 2 === 0 ? -1 : 1) * (8 + r() * 10);
    const z = -6 - i * 7;
    box(scene, [0.5, 6.5, 0.5], [x, 3.25, z], M("#ffffff"));
    box(scene, [3.2, 3.2, 0.8], [x, 7.2, z], cols[i % 4]);
  }
};

export const buildLavaCave = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number) => {
  const rock = groundReliefColors({ seed: seed + 17, size: 140, repeat: 12, dark: "#211c20", light: "#3b3038", strength: 2.0 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), rock);
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  box(scene, [12, 0.12, 140], [0, 0.08, -35], M("#ff5a14", 0.2, 0.95)); // magma river
  const stal = M("#2e262c");
  for (const [cx, cz] of [[-12, -10], [13, -15], [-14, -28], [12, -34]]) {
    box(scene, [4.5, 14, 4.5], [cx, 7, cz], stal);
    box(scene, [1.6, 3.2, 1.6], [cx + (cx < 0 ? 3 : -3), 1.6, cz], M("#a838ff", 0.25, 0.85)); // crystal
  }
};
