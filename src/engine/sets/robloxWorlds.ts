// Trending Roblox-style vibrant, crystal-clear 3D environment sets.
import * as THREE from "three";
import { robloxBrickTex, robloxGrassTex, robloxRoadTex, robloxSidewalkTex, robloxTileFloorTex, robloxWoodTex } from "../tex/robloxTextures";

const box = (w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, opts: { roughness?: number; metalness?: number; emissive?: string; emissiveIntensity?: number; opacity?: number; map?: THREE.Texture } = {}) => {
  const mat = new THREE.MeshStandardMaterial({
    color: opts.map ? "#ffffff" : color,
    map: opts.map,
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0.05,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : undefined,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.opacity !== undefined && opts.opacity < 1,
    opacity: opts.opacity ?? 1,
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

const addTree = (s: THREE.Scene, x: number, z: number, scale = 1, leafColor = "#42c858") => {
  s.add(box(1.1 * scale, 4.2 * scale, 1.1 * scale, "#7d5133", x, 2.1 * scale, z, { roughness: 0.85 }));
  const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6 * scale, 1), new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.65, flatShading: true }));
  c1.position.set(x, 5.2 * scale, z);
  c1.castShadow = true;
  s.add(c1);
};

const addPalm = (s: THREE.Scene, x: number, z: number, h = 8) => {
  s.add(box(0.8, h, 0.8, "#8c5b3a", x, h / 2, z, { roughness: 0.85 }));
  const leafMat = new THREE.MeshStandardMaterial({ color: "#32cc5a", roughness: 0.6 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 1.1), leafMat);
    leaf.position.set(x + Math.cos(a) * 1.9, h + 0.1, z + Math.sin(a) * 1.9);
    leaf.rotation.set(0, -a, -0.22);
    leaf.castShadow = true;
    s.add(leaf);
  }
};

const addCar = (s: THREE.Scene, x: number, z: number, color: string, rotY = 0) => {
  const g = new THREE.Group();
  g.add(box(3.4, 1.1, 6.8, color, 0, 1.0, 0, { roughness: 0.25, metalness: 0.3 }));
  g.add(box(3.0, 1.0, 3.4, "#e8f6ff", 0, 2.0, -0.2, { roughness: 0.15, metalness: 0.2, opacity: 0.88 }));
  g.add(box(2.8, 0.3, 0.2, "#fff5b8", 0, 1.0, 3.42, { emissive: "#ffe875", emissiveIntensity: 0.9 }));
  g.add(box(2.8, 0.3, 0.2, "#ff3b3b", 0, 1.0, -3.42, { emissive: "#ff2222", emissiveIntensity: 0.9 }));
  for (const wx of [-1.75, 1.75]) for (const wz of [-2.0, 2.0]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.45, 14), new THREE.MeshStandardMaterial({ color: "#1d1f26", roughness: 0.8 }));
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.65, wz);
    w.castShadow = true;
    g.add(w);
  }
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  s.add(g);
};

// 1. Brookhaven-style bright pastel neighborhood street
export const buildBrookhavenStreet = (s: THREE.Scene) => {
  // Bright green grass & clean asphalt road with sidewalks
  s.add(box(240, 0.5, 240, "#63cc5a", 0, -0.25, 0, { roughness: 0.85, map: robloxGrassTex([26, 26]) }));
  s.add(box(14, 0.08, 220, "#4b5263", 0, 0.04, 0, { roughness: 0.75, map: robloxRoadTex([2, 24]) }));
  s.add(box(4, 0.18, 220, "#e6ebf2", -9, 0.09, 0, { roughness: 0.7, map: robloxSidewalkTex([1, 36]) }));
  s.add(box(4, 0.18, 220, "#e6ebf2", 9, 0.09, 0, { roughness: 0.7, map: robloxSidewalkTex([1, 36]) }));
  for (let z = -80; z <= 80; z += 12) {
    s.add(box(0.45, 0.1, 5.5, "#ffffff", 0, 0.06, z));
  }
  // Crosswalk near origin
  for (let x = -5; x <= 5; x += 2) s.add(box(1.1, 0.1, 4.5, "#ffffff", x, 0.06, 6));

  const houseColors = ["#ff9bb3", "#8fd3ff", "#ffe28a", "#b8f2b6", "#d4b8ff", "#ffd1a3"];
  const roofColors = ["#e85d75", "#4c8bf5", "#e88b48", "#48b874", "#8a63e8", "#556070"];
  for (let i = 0; i < 6; i++) {
    const z = -60 + i * 24;
    for (const side of [-1, 1]) {
      const hx = side * 22;
      const hc = houseColors[(i + (side > 0 ? 2 : 0)) % houseColors.length];
      const rc = roofColors[(i + (side > 0 ? 2 : 0)) % roofColors.length];
      // Main two-story pastel house
      s.add(box(14, 9.5, 16, hc, hx, 4.75, z));
      s.add(box(15.2, 1.4, 17.2, rc, hx, 10.2, z));
      s.add(box(11, 2.2, 13, rc, hx, 12.0, z));
      // Glowing bright windows & door
      const winX = hx - side * 7.05;
      s.add(box(0.2, 3.6, 2.2, "#7d5238", winX, 1.8, z));
      for (const wz of [-4.2, 4.2]) {
        s.add(box(0.2, 2.4, 2.6, "#aee7ff", winX, 3.0, z + wz, { emissive: "#89d6ff", emissiveIntensity: 0.35 }));
        s.add(box(0.2, 2.4, 2.6, "#aee7ff", winX, 7.0, z + wz, { emissive: "#89d6ff", emissiveIntensity: 0.35 }));
      }
      // White picket fence
      s.add(box(0.4, 1.5, 18, "#ffffff", side * 12.5, 0.75, z));
      addTree(s, side * 14.5, z + 10, 0.95, "#47d15e");
    }
  }
  addCar(s, -3.8, -14, "#ff4757", 0);
  addCar(s, 3.8, 18, "#2ed573", Math.PI);
  for (let z = -50; z <= 50; z += 25) {
    for (const side of [-1, 1]) {
      s.add(box(0.4, 7.5, 0.4, "#2f3542", side * 10.2, 3.75, z));
      s.add(box(1.1, 0.6, 1.1, "#fff6b3", side * 10.2, 7.6, z, { emissive: "#ffe97a", emissiveIntensity: 1.0 }));
    }
  }
};

// 2. Iconic Roblox Obby Parkour sky course
export const buildObbyParkour = (s: THREE.Scene) => {
  // Soft fluffy cloud floor far below
  for (let i = 0; i < 24; i++) {
    const cx = Math.sin(i * 2.3) * 45;
    const cz = -60 + i * 8;
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(7 + (i % 3) * 2, 1), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, flatShading: true }));
    c.position.set(cx, -14 - (i % 4) * 2, cz);
    c.scale.set(1.8, 0.65, 1.5);
    s.add(c);
  }
  // Starting spawn platform
  s.add(box(14, 1.4, 14, "#f1f2f6", 0, -0.7, 0, { roughness: 0.3 }));
  s.add(box(6, 0.25, 6, "#2ed573", 0, 0.12, 0, { emissive: "#2ed573", emissiveIntensity: 0.4 }));

  const obbyColors = ["#ff4757", "#1e90ff", "#2ed573", "#ffa502", "#9b59b6", "#ff6b81", "#00d2d3"];
  for (let i = 0; i < 16; i++) {
    const px = Math.sin(i * 0.7) * 5.5;
    const py = 0.6 + i * 1.1;
    const pz = -10 - i * 8.5;
    const col = obbyColors[i % obbyColors.length];
    s.add(box(6.2, 1.0, 5.2, col, px, py, pz, { roughness: 0.25, emissive: col, emissiveIntensity: 0.15 }));
    // Checkpoint pad every 5th platform
    if (i % 5 === 4) {
      s.add(box(3.2, 0.2, 3.2, "#ffffff", px, py + 0.6, pz, { emissive: "#ffffff", emissiveIntensity: 0.6 }));
      s.add(box(0.3, 4.5, 0.3, "#dfe4ea", px + 2.5, py + 2.5, pz));
      s.add(box(1.8, 1.1, 0.15, "#ffdd59", px + 1.6, py + 4.1, pz, { emissive: "#ffdd59", emissiveIntensity: 0.5 }));
    }
    // Floating neon ring obstacles
    if (i % 3 === 1) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.28, 10, 24), new THREE.MeshStandardMaterial({ color: "#ffdd59", emissive: "#ffbe0b", emissiveIntensity: 0.8, roughness: 0.2 }));
      ring.position.set(px, py + 3.2, pz);
      s.add(ring);
    }
  }
  // Golden trophy finish platform
  s.add(box(14, 1.4, 14, "#ffd32a", 0, 18.5, -148, { roughness: 0.2, metalness: 0.5, emissive: "#ffa801", emissiveIntensity: 0.25 }));
};

// 3. Luxury Modern Roblox Mansion with Pool
export const buildLuxuryMansion = (s: THREE.Scene) => {
  s.add(box(220, 0.5, 220, "#5cd160", 0, -0.25, 0, { roughness: 0.85 }));
  // White marble patio & driveway
  s.add(box(44, 0.2, 34, "#f5f6fa", 0, 0.1, -6, { roughness: 0.35 }));
  s.add(box(16, 0.15, 60, "#dcdde1", -18, 0.08, 30, { roughness: 0.5 }));
  // Sparkling turquoise swimming pool
  s.add(box(18, 0.3, 12, "#00d8d6", 8, 0.16, 2, { roughness: 0.1, metalness: 0.2, emissive: "#00a8ff", emissiveIntensity: 0.35, opacity: 0.88 }));
  s.add(box(19.5, 0.35, 13.5, "#ffffff", 8, 0.06, 2, { roughness: 0.3 }));
  // Two-story glass & white luxury villa behind
  s.add(box(38, 12, 16, "#ffffff", 0, 6, -18, { roughness: 0.3 }));
  s.add(box(40, 1.2, 18, "#2f3640", 0, 12.6, -18, { roughness: 0.4 }));
  s.add(box(32, 8.5, 0.4, "#82e0ff", 0, 6.2, -9.9, { roughness: 0.1, emissive: "#48dbfb", emissiveIntensity: 0.35, opacity: 0.82 }));
  s.add(box(24, 1.2, 6, "#2f3640", 0, 7.2, -7.5));
  // Pool loungers & umbrella
  for (const lx of [-2, 3]) {
    s.add(box(2.2, 0.5, 4.8, "#ffffff", lx, 0.45, 11));
    s.add(box(2.2, 0.3, 1.4, "#ff6b81", lx, 0.75, 12.6));
  }
  addPalm(s, -22, -6, 10);
  addPalm(s, 22, -6, 10);
  addPalm(s, 22, 14, 9);
  addCar(s, -18, 18, "#00a8ff", 0.15);
};

// 4. Neon Cyber Roblox City
export const buildNeonCity = (s: THREE.Scene) => {
  s.add(box(240, 0.4, 240, "#141628", 0, -0.2, 0, { roughness: 0.5 }));
  s.add(box(16, 0.1, 240, "#1e2238", 0, 0.05, 0, { roughness: 0.35 }));
  for (let z = -90; z <= 90; z += 14) {
    s.add(box(0.4, 0.12, 6, "#00f2ff", 0, 0.07, z, { emissive: "#00f2ff", emissiveIntensity: 1.0 }));
  }
  const neons = ["#00f2ff", "#ff2a85", "#a55eea", "#2ed573", "#ffdd59"];
  for (let i = 0; i < 8; i++) {
    const z = -75 + i * 22;
    for (const side of [-1, 1]) {
      const h = 24 + (i % 3) * 12;
      const ncol = neons[(i + (side > 0 ? 2 : 0)) % neons.length];
      s.add(box(16, h, 16, "#1f2340", side * 20, h / 2, z, { roughness: 0.35, metalness: 0.4 }));
      // Glowing neon trim & billboard
      s.add(box(16.4, 0.6, 16.4, ncol, side * 20, h - 1.5, z, { emissive: ncol, emissiveIntensity: 1.3 }));
      s.add(box(0.3, 6.5, 10, ncol, side * 11.9, 9, z, { emissive: ncol, emissiveIntensity: 1.1 }));
      for (let wy = 4; wy < h - 4; wy += 4.5) {
        s.add(box(0.2, 1.8, 11, "#70a1ff", side * 11.95, wy, z, { emissive: "#5352ed", emissiveIntensity: 0.7 }));
      }
    }
  }
  addCar(s, -4.2, -16, "#ff2a85", 0);
  addCar(s, 4.2, 16, "#00f2ff", Math.PI);
};

// 5. Crystal-Clear Island Resort
export const buildIslandResort = (s: THREE.Scene) => {
  // Turquoise ocean + golden sand island
  s.add(box(300, 0.4, 300, "#00d2d3", 0, -0.4, 0, { roughness: 0.15, metalness: 0.2, emissive: "#00a8ff", emissiveIntensity: 0.2 }));
  s.add(box(65, 0.8, 85, "#ffeaa7", 0, 0.0, 0, { roughness: 0.85 }));
  // Wooden pier extending into water
  s.add(box(6, 0.5, 36, "#c98b55", 0, 0.45, -45, { roughness: 0.75, map: robloxWoodTex("#c98b55", "#a86d3b", [2, 8]) }));
  for (let z = -60; z <= -30; z += 8) {
    for (const sx of [-2.6, 2.6]) s.add(box(0.5, 2.2, 0.5, "#6f4e37", sx, 0.2, z));
  }
  // Tiki hut
  s.add(box(10, 0.4, 10, "#b88655", -14, 0.6, -12));
  for (const px of [-18, -10]) for (const pz of [-16, -8]) s.add(box(0.5, 5.5, 0.5, "#7d5133", px, 3.2, pz));
  s.add(box(12, 1.8, 12, "#e1b12c", -14, 6.4, -12));
  // Beach umbrellas & palms
  for (const [ux, uz, col] of [[12, -8, "#ff4757"], [15, 8, "#1e90ff"], [-12, 12, "#ffa502"]] as const) {
    s.add(box(0.25, 4.5, 0.25, "#ffffff", ux, 2.25, uz));
    const top = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.4, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }));
    top.position.set(ux, 4.8, uz);
    top.castShadow = true;
    s.add(top);
  }
  addPalm(s, -22, 2, 11);
  addPalm(s, 20, -18, 10);
  addPalm(s, 22, 18, 9.5);
};

// 6. Bright Roblox High School Campus
export const buildRobloxSchool = (s: THREE.Scene) => {
  s.add(box(220, 0.5, 220, "#63cc5a", 0, -0.25, 0, { roughness: 0.85, map: robloxGrassTex([24, 24]) }));
  s.add(box(28, 0.15, 70, "#eef3ff", 0, 0.08, 10, { roughness: 0.6, map: robloxTileFloorTex("#ffffff", "#dce8ff", [6, 14]) }));
  // School main building (red brick + crisp white pillars)
  s.add(box(48, 15, 18, "#e86858", 0, 7.5, -24, { map: robloxBrickTex("#e86858", "#f7e8e4", [10, 4]) }));
  s.add(box(50, 1.5, 20, "#f1f2f6", 0, 15.5, -24));
  // Clock tower
  s.add(box(10, 22, 10, "#d65a4f", 0, 11, -24));
  s.add(box(11, 1.5, 11, "#2f3542", 0, 22.5, -24));
  s.add(box(3.8, 3.8, 0.3, "#ffffff", 0, 18, -18.8, { emissive: "#fff8d6", emissiveIntensity: 0.4 }));
  // White entrance columns & double doors
  for (const cx of [-6, -2, 2, 6]) s.add(box(0.9, 9, 0.9, "#ffffff", cx, 4.5, -14));
  s.add(box(14, 1.2, 4, "#ffffff", 0, 9.2, -14.5));
  s.add(box(5, 5.5, 0.3, "#3742fa", 0, 2.75, -14.9));
  // Windows
  for (const wx of [-18, -12, 12, 18]) {
    s.add(box(3.5, 3.2, 0.3, "#9be3ff", wx, 5, -14.9, { emissive: "#70d6ff", emissiveIntensity: 0.3 }));
    s.add(box(3.5, 3.2, 0.3, "#9be3ff", wx, 11, -14.9, { emissive: "#70d6ff", emissiveIntensity: 0.3 }));
  }
  // Yellow school bus parked outside
  addCar(s, 18, 10, "#ffa502", -0.35);
  addTree(s, -18, 4, 1.1, "#44d45b");
  addTree(s, -18, 22, 1.0, "#44d45b");
  addTree(s, 18, -6, 1.1, "#44d45b");
};
