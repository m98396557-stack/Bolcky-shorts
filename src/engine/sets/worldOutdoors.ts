// Outdoor & world 3D sets: parkForest, rooftop, subway, desertCanyon, snowVillage, pirateDock, arenaStadium
import * as THREE from "three";
import { rng } from "../core/rng";
import { noiseCanvas, toTexture } from "../tex/textures";
import { groundReliefColors, rubbleMaterial } from "../tex/relief";

const matFlat = (color: string, roughness = 0.85, emissive?: string, emissiveIntensity = 0) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness,
    ...(emissive ? { emissive: new THREE.Color(emissive), emissiveIntensity } : {}),
  });

const texMat = (dark: string, light: string, rep: number, seed: number, roughness = 0.85) => {
  const c = noiseCanvas({ size: 512, seed, dark, light, baseCells: 18, octaves: 4, contrast: 1.35, grain: 0.35 });
  return new THREE.MeshStandardMaterial({ map: toTexture(c, [rep, rep]), bumpMap: toTexture(c, [rep, rep]), bumpScale: 0.8, roughness });
};

const addBox = (scene: THREE.Scene, size: [number, number, number], pos: [number, number, number], mat: THREE.Material, rotY = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  m.position.set(...pos);
  if (rotY) m.rotation.y = (rotY * Math.PI) / 180;
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
};

const addTree = (scene: THREE.Scene, x: number, z: number, h: number, leafCol: string) => {
  addBox(scene, [1.1, h * 0.45, 1.1], [x, h * 0.225, z], matFlat("#5c3f28"));
  addBox(scene, [4.6, h * 0.42, 4.6], [x, h * 0.58, z], matFlat(leafCol));
  addBox(scene, [3.2, h * 0.34, 3.2], [x, h * 0.88, z], matFlat(leafCol));
};

export const buildParkForest = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const grass = groundReliefColors({ seed: seed + 10, size: 120, repeat: 12, dark: "#3d6b35", light: "#5c914b", strength: 1.4 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), grass);
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);

  // Stone path
  addBox(scene, [7.5, 0.12, 120], [0, 0.06, -35], texMat("#8c8982", "#aba79e", 6, seed + 11));
  // Park benches & lamps
  const wood = matFlat("#7d5232"), iron = matFlat("#232730", 0.5);
  for (const bz of [-8, -26]) {
    addBox(scene, [1.8, 0.3, 4.4], [-5.2, 1.2, bz], wood);
    addBox(scene, [0.3, 1.6, 4.4], [-6.0, 2.0, bz], wood);
    addBox(scene, [0.45, 8.5, 0.45], [-6.2, 4.25, bz + 3.5], iron);
    addBox(scene, [1.1, 1.1, 1.1], [-6.2, 8.9, bz + 3.5], matFlat("#fff2c2", 0.2, "#ffe599", 0.8));
  }
  // Trees
  const r = rng(seed + 12);
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (9 + r() * 14);
    const z = -6 - i * 5.2;
    addTree(scene, x, z, 9 + r() * 4, i % 3 === 0 ? "#4a7c3f" : "#3a6932");
  }
};

export const buildRooftop = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(46, 56), texMat("#686b73", "#888c96", 8, seed + 13));
  deck.rotation.x = -Math.PI / 2; deck.position.z = -10; deck.receiveShadow = true; scene.add(deck);
  const para = matFlat("#555963");
  addBox(scene, [46, 2.2, 1.2], [0, 1.1, -38], para);
  addBox(scene, [1.2, 2.2, 56], [-23, 1.1, -10], para);
  addBox(scene, [1.2, 2.2, 56], [23, 1.1, -10], para);
  // AC units + water tower
  const metal = matFlat("#9ba3b0", 0.6);
  addBox(scene, [4.5, 3.2, 3.6], [-12, 1.6, -18], metal);
  addBox(scene, [4.5, 3.2, 3.6], [12, 1.6, -24], metal);
  // Distant skyline buildings
  const r = rng(seed + 14);
  for (let i = 0; i < 12; i++) {
    const bx = -70 + i * 13;
    const bh = 28 + r() * 45;
    addBox(scene, [10, bh, 12], [bx, bh / 2 - 35, -75 - r() * 35], matFlat(i % 2 ? "#363d4a" : "#2a303b"));
  }
};

export const buildSubway = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const plat = new THREE.Mesh(new THREE.PlaneGeometry(28, 120), texMat("#5d626b", "#7a808c", 8, seed + 15));
  plat.rotation.x = -Math.PI / 2; plat.position.set(-4, 0, -30); plat.receiveShadow = true; scene.add(plat);
  // Yellow safety line
  addBox(scene, [0.9, 0.1, 120], [9.5, 0.06, -30], matFlat("#e0b826"));
  // Track pit & rails
  addBox(scene, [12, 0.4, 120], [16, -1.6, -30], matFlat("#1f2126"));
  addBox(scene, [0.35, 0.35, 120], [13.5, -1.2, -30], matFlat("#8c94a0", 0.4));
  addBox(scene, [0.35, 0.35, 120], [18.5, -1.2, -30], matFlat("#8c94a0", 0.4));
  // Tiled back wall + ceiling + pillars
  const wallM = texMat("#aeb8c2", "#cbd4de", 8, seed + 16, 0.45);
  addBox(scene, [0.8, 12, 120], [-18, 6, -30], wallM);
  addBox(scene, [44, 0.8, 120], [2, 12, -30], matFlat("#3a3e47", 0.9, "#3a3e47", 0.25));
  for (const pz of [-6, -24, -42, -60]) addBox(scene, [1.8, 12, 1.8], [-4, 6, pz], matFlat("#485260"));
};

export const buildDesertCanyon = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const sand = groundReliefColors({ seed: seed + 17, size: 140, repeat: 12, dark: "#b57d4a", light: "#d9a268", strength: 1.8 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), sand);
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);

  const rock = rubbleMaterial({ seed: seed + 18, size: 512, courses: { rows: 6, width: [2, 5], rowVar: 0.3, joint: 0.15, round: 0.2, wobble: 0.25 }, light: "#b55d3b", dark: "#823c24", mortar: "#5c2a19", repeat: [4, 4], strength: 3, variation: 1.0 }).material;
  addBox(scene, [28, 22, 18], [-24, 11, -32], rock, 12);
  addBox(scene, [30, 26, 20], [26, 13, -38], rock, -15);
  addBox(scene, [50, 18, 16], [0, 9, -68], rock);
  // Cacti
  const cac = matFlat("#3d7536");
  for (const [cx, cz] of [[-8, -10], [9, -14], [-11, -24]]) {
    addBox(scene, [1.1, 5.2, 1.1], [cx, 2.6, cz], cac);
    addBox(scene, [1.6, 0.8, 0.8], [cx + 1.1, 3.4, cz], cac);
    addBox(scene, [0.8, 1.8, 0.8], [cx + 1.6, 4.3, cz], cac);
  }
};

export const buildSnowVillage = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const snow = groundReliefColors({ seed: seed + 19, size: 120, repeat: 10, dark: "#cfdbe8", light: "#f2f7fc", strength: 1.2 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), snow);
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);

  const cabinWood = matFlat("#6e472c"), roofSnow = matFlat("#eef4fa"), winGlow = matFlat("#ffd580", 0.2, "#ffc252", 0.85);
  for (const [hx, hz] of [[-14, -14], [-14, -32], [14, -18], [14, -36]]) {
    addBox(scene, [10, 7.5, 10], [hx, 3.75, hz], cabinWood);
    addBox(scene, [11.6, 1.4, 11.6], [hx, 8.2, hz], roofSnow);
    addBox(scene, [2.2, 2.2, 0.3], [hx + (hx < 0 ? 5.05 : -5.05), 4.2, hz], winGlow);
  }
  for (const [tx, tz] of [[-7, -22], [8, -10], [7, -28]]) addTree(scene, tx, tz, 10, "#2f5941");
};

export const buildPirateDock = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), matFlat("#1d5f7a", 0.25));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.8; scene.add(sea);

  const deckM = texMat("#614028", "#825838", 6, seed + 20);
  addBox(scene, [16, 1.4, 80], [0, 0.0, -24], deckM);
  // Mooring posts & crates
  const postM = matFlat("#422b1b"), crateM = matFlat("#9c6c3e");
  for (const pz of [-4, -18, -32, -46]) {
    addBox(scene, [1.0, 3.2, 1.0], [-7.2, 1.4, pz], postM);
    addBox(scene, [1.0, 3.2, 1.0], [7.2, 1.4, pz], postM);
  }
  addBox(scene, [2.4, 2.4, 2.4], [-4.5, 1.9, -10], crateM, 14);
  addBox(scene, [1.8, 1.8, 1.8], [-3.8, 4.0, -10.2], crateM, -10);
};

export const buildArenaStadium = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const sand = groundReliefColors({ seed: seed + 21, size: 120, repeat: 10, dark: "#b59a6e", light: "#d4ba8c", strength: 1.5 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), sand);
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);

  const stoneM = matFlat("#78757d"), bannerM = matFlat("#b53333");
  // Stepped bleachers back & sides
  for (let tier = 0; tier < 4; tier++) {
    addBox(scene, [64, 2.2, 4], [0, 1.1 + tier * 2.2, -24 - tier * 3.5], stoneM);
    addBox(scene, [4, 2.2, 56], [-24 - tier * 3.5, 1.1 + tier * 2.2, -10], stoneM);
    addBox(scene, [4, 2.2, 56], [24 + tier * 3.5, 1.1 + tier * 2.2, -10], stoneM);
  }
  for (const bx of [-16, 0, 16]) addBox(scene, [2.2, 6.5, 0.3], [bx, 6.5, -21.8], bannerM);
};
