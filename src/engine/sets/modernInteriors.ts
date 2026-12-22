// Modern & genre interior sets: classroom, labRoom, hospitalRoom, hauntedMansion, spaceDeck
import * as THREE from "three";
import { rng } from "../core/rng";
import { makeCanvas, noiseCanvas, toTexture } from "../tex/textures";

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

export const buildClassroom = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const wallCol = (p.wall as string) ?? "#d6cbb8";
  const boardCol = (p.board as string) ?? "#234a36";
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), texMat("#b8aa96", "#cfc2ae", 8, seed + 1));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const ceilMat = matFlat("#d8d4cc", 0.9, "#d8d4cc", 0.25);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), ceilMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.y = 12; scene.add(ceil);

  const wallM = texMat("#bba992", wallCol, 5, seed + 2);
  addBox(scene, [34, 12, 0.8], [0, 6, -14], wallM); // back wall
  addBox(scene, [0.8, 12, 34], [-17, 6, 0], wallM); // left wall
  // Chalkboard + wooden frame
  addBox(scene, [14.6, 5.4, 0.3], [0, 6.2, -13.5], matFlat("#6e4b2e"));
  addBox(scene, [13.8, 4.6, 0.35], [0, 6.2, -13.42], matFlat(boardCol, 0.7));
  // Lockers on left wall
  const lockerM = matFlat("#4c6a8c", 0.65);
  for (let i = 0; i < 4; i++) addBox(scene, [1.6, 6.8, 2.2], [-15.8, 3.4, -10 + i * 2.5], lockerM);
  // Student desks
  const deskTop = matFlat("#c49a62", 0.7), legM = matFlat("#3a3e47", 0.6);
  for (const rz of [-5, 1]) {
    for (const rx of [-6, 0, 6]) {
      addBox(scene, [3.2, 0.28, 2.0], [rx, 2.4, rz], deskTop);
      addBox(scene, [2.8, 2.3, 0.25], [rx, 1.15, rz - 0.7], legM);
      addBox(scene, [1.8, 0.25, 1.6], [rx, 1.4, rz + 1.6], matFlat("#4e5b6e"));
    }
  }
};

export const buildLabRoom = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const glowCol = (p.glowColor as string) ?? "#38e8d0";
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), texMat("#202630", "#2f3846", 8, seed + 3, 0.55));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const wallM = texMat("#2a313d", "#3d4657", 6, seed + 4, 0.6);
  addBox(scene, [36, 13, 0.8], [0, 6.5, -14], wallM);
  addBox(scene, [0.8, 13, 34], [-18, 6.5, 0], wallM);

  // Glowing containment tubes along back wall
  const capM = matFlat("#4d5666", 0.5), tubeM = matFlat(glowCol, 0.25, glowCol, 0.85);
  for (const tx of [-9, -3, 3, 9]) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 7.5, 16), tubeM);
    cyl.position.set(tx, 5.0, -11.5); scene.add(cyl);
    addBox(scene, [2.8, 1.2, 2.8], [tx, 0.6, -11.5], capM);
    addBox(scene, [2.8, 1.0, 2.8], [tx, 9.2, -11.5], capM);
  }
  // Lab workbench
  addBox(scene, [10, 0.35, 3.0], [-4, 2.8, -3.5], matFlat("#7d8794", 0.4));
  addBox(scene, [9.2, 2.6, 2.4], [-4, 1.3, -3.5], matFlat("#2c3340", 0.6));
};

export const buildHospitalRoom = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(65, 65), texMat("#cfd8de", "#e4ebf0", 8, seed + 5, 0.5));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const wallM = texMat("#c6d6de", "#dce8ee", 5, seed + 6);
  addBox(scene, [32, 12, 0.8], [0, 6, -13], wallM);
  addBox(scene, [0.8, 12, 32], [-16, 6, 0], wallM);
  // Frosted window
  addBox(scene, [0.4, 5.2, 7.5], [-15.5, 6.8, -4], matFlat("#d8f0ff", 0.2, "#c8e8ff", 0.7));
  // Hospital bed
  addBox(scene, [5.0, 1.1, 8.2], [-3.5, 1.1, -6.5], matFlat("#d8dde2"));
  addBox(scene, [4.6, 0.7, 7.8], [-3.5, 2.0, -6.5], matFlat("#f2f6fa"));
  addBox(scene, [4.6, 0.5, 5.2], [-3.5, 2.2, -5.1], matFlat("#4f91b8"));
  addBox(scene, [2.8, 0.45, 1.6], [-3.5, 2.55, -9.2], matFlat("#ffffff"));
  // Heart monitor stand
  addBox(scene, [1.8, 3.6, 1.4], [1.2, 1.8, -8.5], matFlat("#8c96a2"));
  addBox(scene, [1.6, 1.2, 0.3], [1.2, 4.2, -8.2], matFlat("#1b2b28", 0.3, "#38e890", 0.55));
};

export const buildHauntedMansion = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  // Checkered floor canvas
  const { canvas, ctx } = makeCanvas(512);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#242228" : "#56505c";
      ctx.fillRect(x * 128, y * 128, 128, 128);
    }
  }
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ map: toTexture(canvas, [8, 8]), roughness: 0.45 })
  );
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const woodM = texMat("#261b18", "#3d2b25", 5, seed + 7);
  addBox(scene, [38, 16, 0.9], [0, 8, -16], woodM);
  addBox(scene, [0.9, 16, 36], [-19, 8, 0], woodM);
  // Grand staircase
  for (let s = 0; s < 8; s++) addBox(scene, [12, 0.9, 1.6], [0, 0.45 + s * 0.85, -7 - s * 1.1], woodM);
  // Tall gothic pillars + candle glow
  const pillarM = matFlat("#3a3338", 0.8);
  for (const px of [-10, 10]) {
    addBox(scene, [1.8, 15, 1.8], [px, 7.5, -10], pillarM);
    addBox(scene, [0.6, 0.8, 0.6], [px, 5.2, -8.8], matFlat("#ffaa44", 0.3, "#ff9933", 0.9));
  }
};

export const buildSpaceDeck = (scene: THREE.Scene, p: Record<string, unknown>, seed: number) => {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), texMat("#1d222c", "#2d3545", 8, seed + 8, 0.45));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const hullM = matFlat("#2c3444", 0.55);
  // Starfield backdrop beyond viewport
  const starC = makeCanvas(512);
  starC.ctx.fillStyle = "#060812"; starC.ctx.fillRect(0, 0, 512, 512);
  const r = rng(seed + 9);
  for (let i = 0; i < 220; i++) {
    starC.ctx.fillStyle = r() > 0.2 ? "#ffffff" : "#9ec8ff";
    const sz = r() > 0.85 ? 3 : 2;
    starC.ctx.fillRect(r() * 510, r() * 510, sz, sz);
  }
  const stars = new THREE.Mesh(new THREE.PlaneGeometry(48, 22), new THREE.MeshStandardMaterial({ map: toTexture(starC.canvas, [1, 1]), emissive: new THREE.Color("#ffffff"), emissiveMap: toTexture(starC.canvas, [1, 1]), emissiveIntensity: 0.85 }));
  stars.position.set(0, 9, -20); scene.add(stars);

  // Viewport frame + glowing consoles
  addBox(scene, [40, 3.5, 1.2], [0, 1.75, -15], hullM);
  addBox(scene, [40, 3.5, 1.2], [0, 14.2, -15], hullM);
  for (const bx of [-14, -5, 5, 14]) addBox(scene, [1.2, 16, 1.2], [bx, 8, -15], hullM);
  addBox(scene, [12, 2.2, 2.6], [0, 1.1, -10.5], matFlat("#3c4659", 0.5));
  addBox(scene, [10, 0.3, 1.4], [0, 2.3, -10.5], matFlat("#2299dd", 0.2, "#38b6ff", 0.85));
};
