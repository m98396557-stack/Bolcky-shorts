// Parametric, textured Roblox World Builder: generates 10,000+ environment & story-prop combinations via setParams.
import * as THREE from "three";
import {
  robloxBrickTex,
  robloxGrassTex,
  robloxRoadTex,
  robloxSidewalkTex,
  robloxTileFloorTex,
  robloxWoodTex,
} from "../tex/robloxTextures";

type PropSpec = {
  kind: "clock" | "cake" | "trainingPost" | "scoreboard" | "lantern" | "pillar" | "bench" | "couch" | "rubble" | "fountain" | "arch" | "flag" | "table";
  pos?: [number, number, number];
  scale?: number;
  color?: string;
  rotY?: number;
};

type ModularParams = {
  theme?: "dojo" | "city" | "school" | "arena" | "livingRoom" | "park" | "rooftop" | "palace";
  ground?: "grass" | "stone" | "wood" | "tile" | "asphalt" | "sand";
  skyProps?: "mountains" | "buildings" | "trees" | "sakura" | "none";
  wallColor?: string;
  accentColor?: string;
  floorColor?: string;
  props?: PropSpec[];
};

const mkBox = (w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, opts: { map?: THREE.Texture; roughness?: number; metalness?: number; emissive?: string; emissiveIntensity?: number } = {}) => {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({
      color: opts.map ? "#ffffff" : color,
      map: opts.map,
      roughness: opts.roughness ?? 0.6,
      metalness: opts.metalness ?? 0.05,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : undefined,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
    })
  );
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

const addTree = (g: THREE.Object3D, x: number, z: number, scale = 1, leaf = "#45d45e") => {
  g.add(mkBox(1.1 * scale, 4.2 * scale, 1.1 * scale, "#7d5133", x, 2.1 * scale, z, { map: robloxWoodTex("#8c5b3a", "#6a4228", [1, 3]) }));
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6 * scale, 1), new THREE.MeshStandardMaterial({ color: leaf, roughness: 0.65, flatShading: true }));
  top.position.set(x, 5.2 * scale, z);
  top.castShadow = true;
  g.add(top);
};

const spawnProp = (s: THREE.Scene, p: PropSpec) => {
  const g = new THREE.Group();
  const col = p.color ?? "#e63946";
  const sc = p.scale ?? 1;
  switch (p.kind) {
    case "clock": {
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.25, 24), new THREE.MeshStandardMaterial({ color: "#22252e", roughness: 0.3 }));
      rim.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.28, 0.28, 24), new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff8e6", emissiveIntensity: 0.2 }));
      face.rotation.x = Math.PI / 2;
      g.add(rim, face, mkBox(0.12, 0.9, 0.08, "#111111", 0, 0.35, 0.16), mkBox(0.7, 0.1, 0.08, "#e63946", 0.3, 0, 0.18));
      break;
    }
    case "cake": {
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.8, 20), new THREE.MeshStandardMaterial({ color: "#ff9ebb", roughness: 0.5 }));
      c1.position.y = 0.4;
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.6, 20), new THREE.MeshStandardMaterial({ color: "#ffd6e4", roughness: 0.4 }));
      c2.position.y = 1.1;
      const candle = mkBox(0.14, 0.55, 0.14, "#4cc9f0", 0, 1.65, 0);
      const flame = mkBox(0.16, 0.22, 0.16, "#ffbe0b", 0, 2.02, 0, { emissive: "#ffbe0b", emissiveIntensity: 1.5 });
      g.add(c1, c2, candle, flame);
      break;
    }
    case "trainingPost": {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 6.2, 12), new THREE.MeshStandardMaterial({ map: robloxWoodTex("#b57642", "#8c562c", [2, 4]), roughness: 0.8 }));
      post.position.y = 3.1; post.castShadow = true;
      g.add(post, mkBox(1.4, 0.35, 1.4, "#5c3a21", 0, 0.18, 0));
      break;
    }
    case "scoreboard": {
      g.add(mkBox(8.5, 5.2, 0.5, "#7d5133", 0, 4.5, 0, { map: robloxWoodTex("#9b643b", "#754726", [3, 2]) }));
      for (const bx of [-2.4, 0, 2.4]) for (const by of [3.4, 5.4]) {
        g.add(mkBox(1.8, 1.2, 0.65, "#f2c17d", bx, by, 0.1, { map: robloxWoodTex("#e3b06b", "#b88644", [1, 1]) }));
      }
      break;
    }
    case "lantern": {
      g.add(mkBox(0.12, 1.2, 0.12, "#2b2d42", 0, 0.6, 0));
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.3 }));
      bulb.scale.set(1, 1.25, 1);
      g.add(bulb);
      break;
    }
    case "pillar": {
      g.add(mkBox(1.6, 8.5, 1.6, col, 0, 4.25, 0, { map: robloxSidewalkTex([1, 4]) }));
      g.add(mkBox(2.1, 0.6, 2.1, "#e6ebf2", 0, 0.3, 0));
      g.add(mkBox(2.1, 0.6, 2.1, "#e6ebf2", 0, 8.5, 0));
      break;
    }
    case "bench": {
      g.add(mkBox(4.2, 0.25, 1.3, "#c98b55", 0, 1.1, 0, { map: robloxWoodTex("#c98b55", "#a86d3b", [2, 1]) }));
      g.add(mkBox(4.2, 1.1, 0.22, "#c98b55", 0, 1.75, -0.55, { map: robloxWoodTex("#c98b55", "#a86d3b", [2, 1]) }));
      for (const lx of [-1.7, 1.7]) g.add(mkBox(0.25, 1.1, 1.1, "#2b2d42", lx, 0.55, 0));
      break;
    }
    case "couch": {
      g.add(mkBox(6.5, 1.2, 2.6, col, 0, 0.6, 0), mkBox(6.5, 1.8, 0.6, col, 0, 1.8, -1.0), mkBox(0.7, 1.5, 2.6, col, -2.9, 1.2, 0), mkBox(0.7, 1.5, 2.6, col, 2.9, 1.2, 0));
      break;
    }
    case "table": {
      g.add(mkBox(4.6, 0.3, 2.8, "#c98b55", 0, 1.6, 0, { map: robloxWoodTex("#c98b55", "#a86d3b", [2, 2]) }));
      for (const lx of [-1.9, 1.9]) for (const lz of [-1.1, 1.1]) g.add(mkBox(0.28, 1.6, 0.28, "#7d5133", lx, 0.8, lz));
      break;
    }
    case "rubble": {
      for (let i = 0; i < 6; i++) {
        const b = mkBox(1.2 + (i % 3) * 0.5, 0.7, 1.0 + (i % 2) * 0.6, i % 2 === 0 ? "#9aa3b2" : "#c98b55", (i - 2.5) * 1.1, 0.35 + (i % 2) * 0.3, (i % 3 - 1) * 0.8);
        b.rotation.set(i * 0.3, i * 0.7, i * 0.2);
        g.add(b);
      }
      break;
    }
    case "fountain": {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.9, 20), new THREE.MeshStandardMaterial({ map: robloxSidewalkTex([4, 1]), roughness: 0.4 }));
      base.position.y = 0.45;
      const water = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.7, 20), new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0ea5e9", emissiveIntensity: 0.35, roughness: 0.1 }));
      water.position.y = 0.55;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 3.2, 12), new THREE.MeshStandardMaterial({ color: "#e6ebf2", roughness: 0.4 }));
      spire.position.y = 1.6;
      g.add(base, water, spire);
      break;
    }
    case "arch": {
      for (const sx of [-4.2, 4.2]) g.add(mkBox(0.9, 7.5, 0.9, col, sx, 3.75, 0));
      g.add(mkBox(10.8, 1.0, 1.2, col, 0, 7.6, 0));
      g.add(mkBox(12.0, 0.6, 1.4, "#22252e", 0, 8.4, 0));
      break;
    }
    case "flag": {
      g.add(mkBox(0.22, 8.0, 0.22, "#dfe4ea", 0, 4.0, 0));
      g.add(mkBox(2.8, 1.6, 0.14, col, 1.5, 7.0, 0));
      break;
    }
  }
  if (p.pos) g.position.set(...p.pos);
  if (p.rotY) g.rotation.y = p.rotY;
  g.scale.setScalar(sc);
  s.add(g);
};

export const buildModularWorld = (s: THREE.Scene, raw: Record<string, unknown>, seed: number) => {
  const p = raw as ModularParams;
  const theme = p.theme ?? "dojo";
  const ground = p.ground ?? (theme === "livingRoom" ? "wood" : theme === "school" ? "tile" : theme === "city" ? "asphalt" : theme === "arena" ? "stone" : "grass");
  const skyProps = p.skyProps ?? (theme === "dojo" ? "sakura" : theme === "city" ? "buildings" : theme === "arena" ? "mountains" : "trees");
  const wallCol = p.wallColor ?? (theme === "dojo" ? "#e85d4a" : theme === "school" ? "#e86858" : theme === "livingRoom" ? "#fff1d0" : "#8fd3ff");
  const accCol = p.accentColor ?? "#ffbe0b";

  // 1. Textured Ground
  const groundTex =
    ground === "grass" ? robloxGrassTex([26, 26]) :
    ground === "wood" ? robloxWoodTex("#c98b55", "#a86d3b", [18, 18]) :
    ground === "tile" ? robloxTileFloorTex("#ffffff", "#dce8ff", [18, 18]) :
    ground === "asphalt" ? robloxRoadTex([8, 24]) :
    ground === "stone" ? robloxSidewalkTex([20, 20]) :
    undefined;

  s.add(mkBox(240, 0.6, 240, p.floorColor ?? "#f4d58d", 0, -0.3, 0, { map: groundTex, roughness: 0.78 }));

  // 2. Theme Architecture
  if (theme === "dojo") {
    s.add(mkBox(28, 0.25, 28, "#e6ebf2", 0, 0.12, 0, { map: robloxSidewalkTex([6, 6]) }));
    spawnProp(s, { kind: "arch", pos: [0, 0, -14], color: wallCol, scale: 1.15 });
    s.add(mkBox(30, 10, 12, "#fff5e4", 0, 5, -24));
    s.add(mkBox(34, 1.8, 15, wallCol, 0, 10.8, -24));
    for (const lx of [-6, 6]) spawnProp(s, { kind: "lantern", pos: [lx, 6.2, -13.5], color: accCol });
  } else if (theme === "arena") {
    const ring = new THREE.Mesh(new THREE.RingGeometry(11.5, 12.6, 36), new THREE.MeshStandardMaterial({ color: accCol, emissive: accCol, emissiveIntensity: 0.35, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05;
    s.add(ring);
    const tierColors = ["#ff4757", "#1e90ff", "#2ed573", "#ffa502", "#ffffff", "#a55eea"];
    for (let r = 0; r < 3; r++) {
      const rad = 18 + r * 4.5, h = 2.5 + r * 2.5;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        s.add(mkBox(3.8, h, 3.2, "#cbd5e1", Math.cos(a) * rad, h / 2, Math.sin(a) * rad, { map: robloxSidewalkTex([1, 1]) }));
        if ((i + r) % 2 === 0) {
          s.add(mkBox(1.2, 1.5, 1.0, tierColors[(i + r + seed) % tierColors.length], Math.cos(a) * rad, h + 0.75, Math.sin(a) * rad));
        }
      }
    }
  } else if (theme === "livingRoom") {
    s.add(mkBox(32, 14, 1, wallCol, 0, 7, -14));
    s.add(mkBox(1, 14, 32, wallCol, -16, 7, 0));
    s.add(mkBox(1, 14, 32, wallCol, 16, 7, 0));
    s.add(mkBox(14, 0.1, 10, accCol, 0, 0.06, -3));
    spawnProp(s, { kind: "couch", pos: [0, 0, -9], color: "#3b82f6" });
    spawnProp(s, { kind: "table", pos: [0, 0, -2] });
    spawnProp(s, { kind: "clock", pos: [0, 8.5, -13.3], scale: 1.1 });
  } else if (theme === "school") {
    s.add(mkBox(44, 14, 14, wallCol, 0, 7, -22, { map: robloxBrickTex(wallCol, "#f7e8e4", [9, 3]) }));
    s.add(mkBox(46, 1.4, 16, "#f1f5f9", 0, 14.5, -22));
    for (const cx of [-5, 5]) spawnProp(s, { kind: "pillar", pos: [cx, 0, -14], color: "#ffffff" });
  } else if (theme === "city") {
    s.add(mkBox(14, 0.1, 220, "#4b5263", 0, 0.05, 0, { map: robloxRoadTex([2, 24]) }));
    for (const sx of [-9, 9]) s.add(mkBox(4, 0.18, 220, "#e6ebf2", sx, 0.09, 0, { map: robloxSidewalkTex([1, 36]) }));
  }

  // 3. Horizon Backdrop Props
  if (skyProps === "mountains") {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const mt = new THREE.Mesh(new THREE.ConeGeometry(24, 38 + (i % 3) * 10, 6), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? "#7c98b3" : "#64829e", roughness: 0.9, flatShading: true }));
      mt.position.set(Math.cos(a) * 85, 16, Math.sin(a) * 85);
      s.add(mt);
    }
  } else if (skyProps === "buildings") {
    const cols = ["#ff9bb3", "#8fd3ff", "#ffe28a", "#b8f2b6", "#d4b8ff"];
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -60 + Math.floor(i / 2) * 26;
      s.add(mkBox(14, 14 + (i % 3) * 6, 16, cols[i % cols.length], side * 22, 7 + (i % 3) * 3, z));
    }
  } else if (skyProps === "trees" || skyProps === "sakura") {
    const leaf = skyProps === "sakura" ? "#ff9ebb" : "#45d45e";
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      addTree(s, Math.cos(a) * 28, Math.sin(a) * 28, 1.15, leaf);
    }
  }

  // 4. Custom Story Props
  for (const prop of p.props ?? []) spawnProp(s, prop);
};
