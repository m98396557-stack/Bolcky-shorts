// Building kit for the detailed sets: furniture, plants, village and market pieces made of boxes and cylinders (the blocky look).
// Seat heights match the sit clips: low seats (sofa, bench, charpai, stool) top at 0.6-0.7 for `sitDown`; chairs top at 1.4 for `sitHigh`.
import * as THREE from "three";
import { makeCanvas, noiseCanvas, toTexture } from "../tex/textures";

export type V3 = [number, number, number];
export const rand = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const M = (color: string, roughness = 0.85, glow = 0, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...(glow > 0 ? { emissive: new THREE.Color(color), emissiveIntensity: glow } : {}) });
export const texMat = (dark: string, light: string, rep: number, seed: number, roughness = 0.85, bump = 0.8) => {
  const c = noiseCanvas({ size: 512, seed, dark, light, baseCells: 18, octaves: 4, contrast: 1.35, grain: 0.35 });
  return new THREE.MeshStandardMaterial({ map: toTexture(c, [rep, rep]), bumpMap: toTexture(c, [rep, rep]), bumpScale: bump, roughness });
};
const sh = <T extends THREE.Mesh>(m: T) => { m.castShadow = true; m.receiveShadow = true; return m; };
const d2r = Math.PI / 180;

export const box = (p: THREE.Object3D, size: V3, pos: V3, mat: THREE.Material, rotY = 0, rotZ = 0, rotX = 0) => {
  const m = sh(new THREE.Mesh(new THREE.BoxGeometry(...size), mat)); m.position.set(...pos); m.rotation.set(rotX * d2r, rotY * d2r, rotZ * d2r); p.add(m); return m;
};
export const cyl = (p: THREE.Object3D, rTop: number, rBot: number, h: number, pos: V3, mat: THREE.Material, seg = 18, rot: V3 = [0, 0, 0]) => {
  const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat)); m.position.set(...pos); m.rotation.set(rot[0] * d2r, rot[1] * d2r, rot[2] * d2r); p.add(m); return m;
};
export const sph = (p: THREE.Object3D, r: number, pos: V3, mat: THREE.Material, sc: V3 = [1, 1, 1], seg = 12) => {
  const m = sh(new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(5, seg - 4)), mat)); m.position.set(...pos); m.scale.set(...sc); p.add(m); return m;
};
export const cone = (p: THREE.Object3D, r: number, h: number, pos: V3, mat: THREE.Material, seg = 16, rotY = 0) => {
  const m = sh(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat)); m.position.set(...pos); m.rotation.y = rotY * d2r; p.add(m); return m;
};
export const group = (p: THREE.Object3D, pos: V3, rotY = 0) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY * d2r; p.add(g); return g; };
export const floorPlane = (p: THREE.Object3D, w: number, d: number, mat: THREE.Material, y = 0) => {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true; p.add(f); return f;
};
/** a flat sign / poster with text on it. Default font stack lists Hind so Devanagari works when the font is loaded. */
export const sign = (p: THREE.Object3D, text: string, size: [number, number], pos: V3, bg: string, fg: string, rotY = 0, glow = 0.25, px = 88) => {
  const { canvas, ctx } = makeCanvas(512); canvas.height = Math.round(512 * size[1] / size[0]);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, canvas.height); ctx.strokeStyle = fg; ctx.lineWidth = 8; ctx.strokeRect(10, 10, 492, canvas.height - 20);
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `700 ${px}px CaptionFont, CaptionFontDeva, Poppins, Hind, sans-serif`;
  const lines = text.split("\n"); lines.forEach((l, i) => ctx.fillText(l, 256, canvas.height * (i + 1) / (lines.length + 1)));
  const t = toTexture(canvas, [1, 1]);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color("#ffffff"), emissiveIntensity: glow, roughness: 0.7 }));
  m.position.set(...pos); m.rotation.y = rotY * d2r; p.add(m); return m;
};
/** a building front with a grid of windows (lit ones glow) */
export const facade = (p: THREE.Object3D, w: number, h: number, pos: V3, wall: string, cols: number, rows: number, seed: number, litChance = 0.5, rotY = 0) => {
  const rnd = rand(seed), { canvas, ctx } = makeCanvas(512); canvas.height = Math.round(512 * h / w);
  ctx.fillStyle = wall; ctx.fillRect(0, 0, 512, canvas.height);
  const cw = 512 / cols, ch = canvas.height / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { ctx.fillStyle = rnd() < litChance ? "#ffd98a" : "#33414f"; ctx.fillRect(c * cw + cw * 0.22, r * ch + ch * 0.2, cw * 0.56, ch * 0.58); ctx.fillStyle = "#00000044"; ctx.fillRect(c * cw + cw * 0.22, r * ch + ch * 0.2 + ch * 0.28, cw * 0.56, 3); }
  const t = toTexture(canvas, [1, 1]);
  const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.2), [M(wall), M(wall), M(wall), M(wall), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.35, roughness: 0.85 }), M(wall)]));
  m.position.set(...pos); m.rotation.y = rotY * d2r; p.add(m); return m;
};

// ---- furniture
export const chair = (p: THREE.Object3D, x: number, z: number, rotY = 0, color = "#8a5a3a", seat = 1.4) => {
  const g = group(p, [x, 0, z], rotY), c = M(color);
  box(g, [1.7, 0.2, 1.7], [0, seat - 0.1, 0], c);
  for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) box(g, [0.18, seat - 0.2, 0.18], [dx, (seat - 0.2) / 2, dz], c);
  box(g, [1.7, 1.7, 0.18], [0, seat + 0.85, -0.8], c); return g;
};
export const stool = (p: THREE.Object3D, x: number, z: number, h = 1.4, color = "#6b4a30") => { const g = group(p, [x, 0, z]); cyl(g, 0.7, 0.7, 0.2, [0, h - 0.1, 0], M(color)); cyl(g, 0.12, 0.12, h - 0.2, [0, (h - 0.2) / 2, 0], M("#2b2b30")); cyl(g, 0.55, 0.55, 0.08, [0, 0.04, 0], M("#2b2b30")); return g; };
export const table = (p: THREE.Object3D, x: number, z: number, w = 4, d = 3, h = 2.7, color = "#8a5a3a", cloth?: string) => {
  const g = group(p, [x, 0, z]); box(g, [w, 0.2, d], [0, h - 0.1, 0], M(color));
  if (cloth) box(g, [w + 0.2, 0.06, d + 0.2], [0, h + 0.03, 0], M(cloth));
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, [0.22, h - 0.2, 0.22], [dx * (w / 2 - 0.25), (h - 0.2) / 2, dz * (d / 2 - 0.25)], M(color)); return g;
};
export const sofa = (p: THREE.Object3D, x: number, z: number, rotY = 0, color = "#4a6fa5", w = 7.5) => {
  const g = group(p, [x, 0, z], rotY), c = M(color, 0.9), c2 = M(new THREE.Color(color).offsetHSL(0, 0, 0.06).getStyle(), 0.9);
  box(g, [w, 0.5, 2.8], [0, 0.25, 0], M("#3b2c22")); box(g, [w - 1.6, 0.3, 2.4], [0, 0.65, 0.15], c2);
  box(g, [w, 1.9, 0.8], [0, 1.45, -1.0], c); for (const s of [-1, 1]) box(g, [0.8, 1.4, 2.8], [s * (w / 2 - 0.4), 0.95, 0], c);
  for (let i = 0; i < 3; i++) box(g, [(w - 1.6) / 3 - 0.1, 0.12, 2.3], [-(w - 1.6) / 3 + i * (w - 1.6) / 3, 0.84, 0.15], c2);
  box(g, [1.1, 1.1, 0.35], [-w / 2 + 1.5, 1.55, -0.45], M("#e9c46a"), 0, 12); box(g, [1.1, 1.1, 0.35], [w / 2 - 1.6, 1.5, -0.45], M("#e76f51"), 0, -10); return g;
};
export const bench = (p: THREE.Object3D, x: number, z: number, rotY = 0, w = 5, color = "#8a5a3a") => {
  const g = group(p, [x, 0, z], rotY), c = M(color); box(g, [w, 0.2, 1.4], [0, 0.55, 0], c); box(g, [w, 1.2, 0.18], [0, 1.2, -0.65], c, 0, 0, -6);
  for (const s of [-1, 1]) { box(g, [0.2, 0.55, 1.2], [s * (w / 2 - 0.3), 0.27, 0], M("#2b2b30")); } return g;
};
export const shelf = (p: THREE.Object3D, x: number, y: number, z: number, rotY = 0, w = 5, h = 6, rows = 4, seed = 1, color = "#6b4a30") => {
  const g = group(p, [x, y, z], rotY), rnd = rand(seed), cols = ["#b5383c", "#3c6fb5", "#e9c46a", "#4c9f70", "#8e5ea2", "#e07a3f", "#f2f2f2", "#2a3b4c"];
  box(g, [w, h, 0.2], [0, h / 2, -0.5], M(color)); for (const s of [-1, 1]) box(g, [0.2, h, 1.2], [s * (w / 2 - 0.1), h / 2, 0], M(color));
  for (let r = 0; r <= rows; r++) box(g, [w, 0.16, 1.2], [0, r * (h - 0.16) / rows + 0.08, 0], M(color));
  for (let r = 0; r < rows; r++) { let cx = -w / 2 + 0.35; while (cx < w / 2 - 0.5) { const bw = 0.16 + rnd() * 0.2, bh = (h / rows) * (0.55 + rnd() * 0.35); if (rnd() < 0.12) { cx += 0.5; continue; } box(g, [bw, bh, 0.8], [cx + bw / 2, r * (h - 0.16) / rows + 0.16 + bh / 2, 0], M(cols[Math.floor(rnd() * cols.length)])); cx += bw + 0.02; } }
  return g;
};
export const lampFloor = (p: THREE.Object3D, x: number, z: number, color = "#ffe2a8", withLight = true) => {
  const g = group(p, [x, 0, z]); cyl(g, 0.5, 0.6, 0.15, [0, 0.08, 0], M("#2b2b30")); cyl(g, 0.07, 0.07, 4.6, [0, 2.4, 0], M("#2b2b30")); cyl(g, 0.55, 0.85, 1.1, [0, 5, 0], M(color, 0.9, 0.9), 16);
  if (withLight) { const l = new THREE.PointLight(color, 40, 20, 1.6); l.position.set(0, 5, 0); g.add(l); } return g;
};
export const plant = (p: THREE.Object3D, x: number, z: number, s = 1, pot = "#b4552d") => {
  const g = group(p, [x, 0, z]); g.scale.setScalar(s); cyl(g, 0.8, 0.6, 1.2, [0, 0.6, 0], M(pot, 0.9)); cyl(g, 0.7, 0.7, 0.1, [0, 1.2, 0], M("#3b2a1c"));
  const leaf = M("#3f9a4f", 0.8), leaf2 = M("#2e7d3e", 0.8); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; box(g, [0.35, 2.2 + (i % 3) * 0.4, 0.12], [Math.cos(a) * 0.45, 2.2 + (i % 3) * 0.2, Math.sin(a) * 0.45], i % 2 ? leaf : leaf2, (-a * 180) / Math.PI, 0, 0).rotation.x = Math.sin(a) * 0.35 - 0.2 * Math.cos(a); } return g;
};
export const picture = (p: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, rotY = 0, a = "#4b8bbe", b = "#f2c14e") => {
  const g = group(p, [x, y, z], rotY); box(g, [w, h, 0.18], [0, 0, 0], M("#3b2a1c")); box(g, [w - 0.4, h - 0.4, 0.06], [0, 0, 0.1], M(a)); box(g, [(w - 0.4) * 0.5, (h - 0.4) * 0.45, 0.07], [0.1, -0.2, 0.12], M(b)); sph(g, Math.min(w, h) * 0.12, [-w * 0.2, h * 0.2, 0.13], M("#ffffff", 0.9, 0.2), [1, 1, 0.2]); return g;
};
export const windowFrame = (p: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, rotY = 0, sky = "#cfe9ff", frame = "#f4f1ea", glow = 0.9) => {
  const g = group(p, [x, y, z], rotY); const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(sky, 0.2, glow)); glass.position.z = 0.02; g.add(glass);
  const fm = M(frame); box(g, [w + 0.5, 0.25, 0.4], [0, h / 2 + 0.12, 0.1], fm); box(g, [w + 0.5, 0.25, 0.4], [0, -h / 2 - 0.12, 0.1], fm); for (const s of [-1, 1]) box(g, [0.25, h + 0.5, 0.4], [s * (w / 2 + 0.12), 0, 0.1], fm);
  box(g, [0.14, h, 0.2], [0, 0, 0.1], fm); box(g, [w, 0.14, 0.2], [0, 0, 0.1], fm); return g;
};
export const curtains = (p: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, rotY = 0, color = "#b5483c") => {
  const g = group(p, [x, y, z], rotY); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(g, [w * 0.12, h, 0.25], [s * (w / 2 - w * 0.06 + (s < 0 ? i : -i) * w * 0.05 * 0), 0, 0.5 + i * 0.05], M(i % 2 ? color : new THREE.Color(color).offsetHSL(0, 0, -0.06).getStyle(), 0.95), 0, 0, 0).position.x = s * (w / 2 - w * 0.05 - i * w * 0.09);
  box(g, [w + 1.2, 0.18, 0.18], [0, h / 2 + 0.2, 0.5], M("#3b2a1c")); return g;
};
export const rug = (p: THREE.Object3D, x: number, z: number, w: number, d: number, a: string, b: string, rotY = 0) => {
  const g = group(p, [x, 0.03, z], rotY); box(g, [w, 0.06, d], [0, 0, 0], M(a, 0.95)); box(g, [w - 0.8, 0.07, d - 0.8], [0, 0.005, 0], M(b, 0.95)); box(g, [w - 1.8, 0.08, d - 1.8], [0, 0.01, 0], M(a, 0.95)); return g;
};
export const crate = (p: THREE.Object3D, x: number, z: number, s = 1.6, rotY = 0, color = "#a87b4a", y = 0) => { const g = group(p, [x, y, z], rotY), m = M(color); box(g, [s, s, s], [0, s / 2, 0], m); for (const f of [-1, 1]) { box(g, [s + 0.06, 0.14, 0.12], [0, s / 2 + f * (s / 2 - 0.2), s / 2], M("#5c3d28")); box(g, [s + 0.06, 0.14, 0.12], [0, s / 2 + f * (s / 2 - 0.2), -s / 2], M("#5c3d28")); } return g; };
export const fruitPile = (p: THREE.Object3D, x: number, y: number, z: number, color: string, n = 10, r = 0.34, seed = 1) => {
  const rnd = rand(seed), m = M(color, 0.55); for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = rnd() * 0.9 * (1 - i / n * 0.4); sph(p, r, [x + Math.cos(a) * d, y + r + (i / n) * 0.55, z + Math.sin(a) * d], m, [1, 0.95, 1], 8); }
};
export const matka = (p: THREE.Object3D, x: number, y: number, z: number, s = 1, color = "#b4552d") => {
  const g = group(p, [x, y, z]); g.scale.setScalar(s); const m = M(color, 0.9); sph(g, 0.8, [0, 0.8, 0], m, [1, 1, 1], 14); cyl(g, 0.38, 0.5, 0.35, [0, 1.65, 0], m); cyl(g, 0.46, 0.38, 0.12, [0, 1.88, 0], m); cyl(g, 0.4, 0.4, 0.03, [0, 1.75, 0], M("#2a1a12")); box(g, [1.65, 0.1, 0.1], [0, 0.95, 0], M("#f2c14e", 0.7), 0, 0, 0).position.y = 1.05; return g;
};
export const tree = (p: THREE.Object3D, x: number, z: number, s = 1, leaf = "#3f8f46", trunk = "#6a4a32", round = true) => {
  const g = group(p, [x, 0, z]); g.scale.setScalar(s); cyl(g, 0.5, 0.75, 4.5, [0, 2.25, 0], M(trunk, 0.95), 8);
  const l1 = M(leaf, 0.85), l2 = M(new THREE.Color(leaf).offsetHSL(0.01, 0, 0.07).getStyle(), 0.85);
  if (round) { sph(g, 2.6, [0, 6.2, 0], l1, [1, 0.9, 1], 9); sph(g, 1.9, [1.6, 5.4, 0.6], l2, [1, 0.9, 1], 8); sph(g, 1.8, [-1.5, 5.6, -0.5], l2, [1, 0.9, 1], 8); sph(g, 1.6, [0.2, 7.8, 0.3], l1, [1, 0.9, 1], 8); }
  else { for (let i = 0; i < 4; i++) cone(g, 2.8 - i * 0.55, 2.8, [0, 3.4 + i * 1.7, 0], i % 2 ? l1 : l2, 8); }
  return g;
};
/** wide spreading tree (banyan / neem) with several trunks and a broad crown */
export const bigTree = (p: THREE.Object3D, x: number, z: number, s = 1, leaf = "#3d7a3a") => {
  const g = group(p, [x, 0, z]); g.scale.setScalar(s); const tm = M("#5a3f2b", 0.95), l = [M(leaf, 0.85), M(new THREE.Color(leaf).offsetHSL(0.02, 0, 0.06).getStyle(), 0.85), M(new THREE.Color(leaf).offsetHSL(-0.01, 0, -0.05).getStyle(), 0.85)];
  cyl(g, 1.0, 1.6, 7, [0, 3.5, 0], tm, 9); for (const [dx, dz] of [[2.4, 0.6], [-2.6, -0.4], [0.4, 2.8]]) cyl(g, 0.25, 0.35, 5, [dx * 1.2, 2.5, dz * 1.2], tm, 6);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; sph(g, 3.4, [Math.cos(a) * 4.2, 8.2 + (i % 3) * 0.6, Math.sin(a) * 4.2], l[i % 3], [1, 0.75, 1], 8); } sph(g, 4.2, [0, 9.6, 0], l[0], [1, 0.7, 1], 9); return g;
};
export const fence = (p: THREE.Object3D, x0: number, z0: number, x1: number, z1: number, h = 2.2, color = "#8a6a46") => {
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 2)), ang = Math.atan2(x1 - x0, z1 - z0) * 180 / Math.PI + 90, g = group(p, [(x0 + x1) / 2, 0, (z0 + z1) / 2], ang), m = M(color);
  for (let i = 0; i <= n; i++) box(g, [0.25, h, 0.25], [-len / 2 + (i / n) * len, h / 2, 0], m); for (const y of [h * 0.45, h * 0.85]) box(g, [len, 0.16, 0.12], [0, y, 0], m); return g;
};
// ---- village pieces
export const hut = (p: THREE.Object3D, x: number, z: number, w = 7, d = 6, h = 4, rotY = 0, wall = "#b88a5c", roof = "#c9a24a", seed = 1) => {
  const g = group(p, [x, 0, z], rotY), wm = texMat(new THREE.Color(wall).offsetHSL(0, 0, -0.08).getStyle(), wall, 2, seed, 0.95, 1.2);
  box(g, [w, h, d], [0, h / 2, 0], wm); box(g, [w + 0.4, 0.5, d + 0.4], [0, 0.25, 0], M(new THREE.Color(wall).offsetHSL(0, 0, -0.14).getStyle(), 0.95));
  const r = cone(g, 1, 1, [0, h + 1.6, 0], texMat(new THREE.Color(roof).offsetHSL(0, 0, -0.1).getStyle(), roof, 3, seed + 1, 0.95, 1.5), 4, 45); r.scale.set((w + 1.8) / 1.414, 3.2, (d + 1.8) / 1.414);
  box(g, [1.9, 2.9, 0.2], [0, 1.45, d / 2 + 0.05], M("#4a2f1c")); box(g, [2.3, 0.2, 0.3], [0, 3, d / 2 + 0.1], M("#2e1d12")); box(g, [1.2, 1.2, 0.2], [w / 2 - 1.3, 2.4, d / 2 + 0.05], M("#2e1d12")); box(g, [1.4, 0.14, 0.3], [w / 2 - 1.3, 1.7, d / 2 + 0.1], M("#4a2f1c"));
  for (let i = 0; i < 5; i++) box(g, [0.14, 0.55, 0.16], [-w / 2 + 0.7 + i * 0.5, 0.3, d / 2 + 0.15], M("#7a5a3a")); return g;
};
export const charpai = (p: THREE.Object3D, x: number, z: number, rotY = 0, w = 6, d = 3.2) => {
  const g = group(p, [x, 0, z], rotY), wood = M("#8b4a2b", 0.8), c = document.createElement("canvas"); c.width = c.height = 128; const cx = c.getContext("2d")!;
  cx.fillStyle = "#d9b26a"; cx.fillRect(0, 0, 128, 128); cx.strokeStyle = "#a87b3c"; cx.lineWidth = 6; for (let i = 0; i < 128; i += 16) { cx.beginPath(); cx.moveTo(i, 0); cx.lineTo(i, 128); cx.stroke(); cx.beginPath(); cx.moveTo(0, i); cx.lineTo(128, i); cx.stroke(); }
  const rope = new THREE.MeshStandardMaterial({ map: toTexture(c, [4, 2]), roughness: 1 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.18, 0.15, 0.6, [sx * (w / 2 - 0.2), 0.3, sz * (d / 2 - 0.2)], wood, 8);
  box(g, [w, 0.18, 0.22], [0, 0.62, d / 2 - 0.15], wood); box(g, [w, 0.18, 0.22], [0, 0.62, -d / 2 + 0.15], wood); box(g, [0.22, 0.18, d], [w / 2 - 0.15, 0.62, 0], wood); box(g, [0.22, 0.18, d], [-w / 2 + 0.15, 0.62, 0], wood);
  box(g, [w - 0.4, 0.06, d - 0.4], [0, 0.6, 0], rope); return g;
};
export const well = (p: THREE.Object3D, x: number, z: number, rotY = 0) => {
  const g = group(p, [x, 0, z], rotY), st = texMat("#7d7a74", "#b3aea4", 3, 17, 0.95, 1.5);
  cyl(g, 2.1, 2.2, 1.3, [0, 0.65, 0], st, 14); cyl(g, 1.55, 1.55, 0.05, [0, 1.3, 0], M("#10202a", 0.3), 14); cyl(g, 2.25, 2.25, 0.18, [0, 1.35, 0], st, 14).scale.set(1, 1, 1);
  const wd = M("#6a4a32"); for (const s of [-1, 1]) box(g, [0.3, 4.2, 0.3], [s * 2.0, 3.2, 0], wd); box(g, [4.8, 0.3, 0.35], [0, 5.3, 0], wd);
  cyl(g, 0.55, 0.55, 0.3, [0, 4.8, 0], M("#4a3a2c"), 10, [90, 0, 0]); box(g, [0.06, 3.2, 0.06], [0, 3.3, 0.25], M("#c9b48a")); cyl(g, 0.42, 0.34, 0.6, [0, 1.55, 0.25], M("#8a8f95", 0.4, 0, 0.6), 10); return g;
};
export const cart = (p: THREE.Object3D, x: number, z: number, rotY = 0, color = "#a8672e") => {
  const g = group(p, [x, 0, z], rotY), wd = M(color), dk = M("#5c3d28");
  box(g, [6, 0.3, 3.4], [0, 1.9, 0], wd); for (const s of [-1, 1]) { box(g, [6, 0.9, 0.2], [0, 2.5, s * 1.6], wd); }
  box(g, [0.2, 0.9, 3.4], [-3, 2.5, 0], wd); box(g, [9, 0.18, 0.18], [3.5, 1.5, 0.9], dk); box(g, [9, 0.18, 0.18], [3.5, 1.5, -0.9], dk);
  for (const s of [-1, 1]) { const w = group(g, [0, 1.6, s * 1.9]); cyl(w, 1.6, 1.6, 0.3, [0, 0, 0], dk, 20, [90, 0, 0]); cyl(w, 0.35, 0.35, 0.5, [0, 0, 0], M("#2e1d12"), 10, [90, 0, 0]); for (let i = 0; i < 6; i++) box(w, [0.18, 3.1, 0.2], [0, 0, 0], dk, 0, i * 30); }
  for (let i = 0; i < 3; i++) box(g, [5.6, 0.7, 0.8], [-0.2, 2.5, -1 + i], M("#e0c27a")); return g;
};
export const ox = (p: THREE.Object3D, x: number, z: number, rotY = 0, color = "#f1ead9") => {
  const g = group(p, [x, 0, z], rotY), m = M(color, 0.95), dk = M("#6b5b4a", 0.95);
  box(g, [3.6, 2, 1.7], [0, 3.2, 0], m); box(g, [1.1, 0.9, 1.5], [-0.9, 4.3, 0], m); sph(g, 0.8, [-1.1, 4.4, 0], m, [1.6, 0.8, 1]); box(g, [1.3, 1.2, 1.4], [2.1, 3.0, 0], dk).visible = false;
  box(g, [1.2, 1.3, 1.1], [2.35, 3.6, 0], m); box(g, [0.9, 0.9, 1.1], [3.1, 3.2, 0], dk); for (const s of [-1, 1]) { cone(g, 0.15, 1, [3.1, 4.2, s * 0.5], M("#e8dcc0"), 6).rotation.z = -0.5 * s; for (const dx of [-1.4, 1.4]) box(g, [0.45, 2.3, 0.5], [dx, 1.15, s * 0.6], m); }
  box(g, [0.15, 1.8, 0.15], [-2, 2.6, 0], dk, 0, 15); return g;
};
export const clothesline = (p: THREE.Object3D, x: number, z: number, w = 9, rotY = 0, seed = 1) => {
  const g = group(p, [x, 0, z], rotY), rnd = rand(seed), cols = ["#e63946", "#f4a261", "#2a9d8f", "#e9c46a", "#457b9d", "#c77dff", "#ffffff"];
  for (const s of [-1, 1]) cyl(g, 0.12, 0.14, 6, [s * w / 2, 3, 0], M("#6a4a32"), 6); box(g, [w, 0.05, 0.05], [0, 5.6, 0], M("#d8d0c0"));
  let cx = -w / 2 + 0.8; while (cx < w / 2 - 0.8) { const cw = 0.9 + rnd() * 1.1, ch = 1.6 + rnd() * 2.2; box(g, [cw, ch, 0.08], [cx + cw / 2, 5.6 - ch / 2 - 0.05, 0], M(cols[Math.floor(rnd() * cols.length)], 0.95), 0, 0, (rnd() - 0.5) * 4); cx += cw + 0.25; } return g;
};
export const haystack = (p: THREE.Object3D, x: number, z: number, s = 1) => { const g = group(p, [x, 0, z]); g.scale.setScalar(s); cyl(g, 2.1, 2.3, 2.2, [0, 1.1, 0], M("#d9b95b", 0.98), 12); cone(g, 2.3, 2.6, [0, 3.4, 0], M("#e3c870", 0.98), 12); return g; };
export const handpump = (p: THREE.Object3D, x: number, z: number, rotY = 0) => {
  const g = group(p, [x, 0, z], rotY), mt = M("#3d4852", 0.5, 0, 0.5); box(g, [1.6, 0.8, 1.6], [0, 0.4, 0], texMat("#7d7a74", "#b3aea4", 2, 5)); cyl(g, 0.25, 0.25, 3.4, [0, 2.4, 0], mt, 10); box(g, [0.7, 0.7, 0.6], [0, 4.2, 0], mt); box(g, [3.0, 0.2, 0.2], [0.9, 4.5, 0], mt, 0, 18); cyl(g, 0.12, 0.12, 0.9, [-0.5, 1.9, 0.4], mt, 8, [90, 0, 0]); return g;
};
export const tulsi = (p: THREE.Object3D, x: number, z: number) => {
  const g = group(p, [x, 0, z]); box(g, [2, 0.5, 2], [0, 0.25, 0], M("#e8dcc4")); box(g, [1.5, 1.2, 1.5], [0, 1.1, 0], M("#e0d2b4")); box(g, [1.8, 0.2, 1.8], [0, 1.8, 0], M("#e8dcc4")); box(g, [1.1, 0.05, 1.1], [0, 1.94, 0], M("#3a2a1c"));
  for (let i = 0; i < 6; i++) sph(g, 0.5, [Math.cos(i) * 0.3, 2.5 + (i % 2) * 0.3, Math.sin(i) * 0.3], M(i % 2 ? "#3f9a4f" : "#2e7d3e", 0.8), [1, 1.2, 1], 7); cyl(g, 0.04, 0.04, 2.6, [0.7, 2.4, 0.7], M("#8a6a46"), 5); return g;
};
export const stringLights = (p: THREE.Object3D, a: V3, b: V3, n = 12, colors = ["#ffcf5c", "#ff7a59", "#7ad7f0", "#9be564"], sag = 0.8) => {
  const g = group(p, [0, 0, 0]), pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t)); }
  for (let i = 0; i < pts.length - 1; i++) { const m = pts[i].clone().add(pts[i + 1]).multiplyScalar(0.5), len = pts[i].distanceTo(pts[i + 1]); const s = box(g, [0.04, 0.04, len], [m.x, m.y, m.z], M("#1c1c20")); s.lookAt(pts[i + 1]); }
  pts.forEach((v, i) => sph(g, 0.2, [v.x, v.y - 0.25, v.z], M(colors[i % colors.length], 0.4, 1.4), [1, 1.2, 1], 6)); return g;
};
export const pennants = (p: THREE.Object3D, a: V3, b: V3, n = 14, colors = ["#e63946", "#f4a261", "#2a9d8f", "#e9c46a", "#457b9d"]) => {
  const g = group(p, [0, 0, 0]); for (let i = 0; i <= n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * 0.9; const m = cone(g, 0.45, 1.1, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag - 0.55, a[2] + (b[2] - a[2]) * t], M(colors[i % colors.length], 0.9), 3); m.rotation.x = Math.PI; m.scale.z = 0.12; } return g;
};
export const awning = (p: THREE.Object3D, x: number, y: number, z: number, w: number, d: number, c1: string, c2: string, rotY = 0) => {
  const g = group(p, [x, y, z], rotY), n = Math.round(w / 0.8); for (let i = 0; i < n; i++) box(g, [w / n, 0.12, d], [-w / 2 + (i + 0.5) * w / n, 0, 0], M(i % 2 ? c1 : c2, 0.9), 0, 0, 0).rotation.x = 0.28;
  for (let i = 0; i < n; i++) box(g, [w / n, 0.5, 0.1], [-w / 2 + (i + 0.5) * w / n, -0.55 - d * 0.14, d * 0.5 - 0.05], M(i % 2 ? c1 : c2, 0.9)); return g;
};
