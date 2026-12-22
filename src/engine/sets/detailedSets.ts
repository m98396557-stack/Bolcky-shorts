// Detailed sets built from the kit: indianVillage, bazaar, livingRoom, restaurant, playground, officeRoom.
// Camera convention as in the other sets: looking toward -z, actors near the origin, backdrop at z = -12 .. -20. Params (all optional) are listed per set.
import * as THREE from "three";
import type { Vfx } from "../vfx";
import { makeCanvas, toTexture } from "../tex/textures";
import {
  M, texMat, box, cyl, sph, cone, group, floorPlane, sign, facade, chair, stool, table, sofa, bench, shelf, lampFloor, plant, picture, windowFrame, curtains, rug, crate,
  fruitPile, matka, tree, bigTree, fence, hut, charpai, well, cart, ox, clothesline, haystack, handpump, tulsi, stringLights, pennants, awning, rand,
} from "./kit";

type P = Record<string, unknown>;
const face = (x: number, z: number, tx: number, tz: number) => (Math.atan2(tx - x, tz - z) * 180) / Math.PI;
const tick = (fn: (f: number) => void): Vfx => ({ object: new THREE.Object3D(), update: (f) => fn(f) });
const str = (p: P, k: string, d: string) => (typeof p[k] === "string" ? (p[k] as string) : d);

/** params: sign (text on the shop board). A mud-and-thatch village yard: huts, charpais, well, bullock cart, clothesline, banyan tree, haystack, hand pump. */
export const buildIndianVillage = (scene: THREE.Scene, p: P, seed: number): Vfx[] => {
  floorPlane(scene, 160, 160, texMat("#9a6f46", "#c29562", 12, seed + 1, 0.98, 1.4));
  cyl(scene, 15, 15.4, 0.06, [0, 0.03, -3], texMat("#c9a874", "#e0c692", 4, seed + 2, 0.98, 0.6), 40);
  // back row of houses and side houses
  hut(scene, -15, -13, 7.5, 6, 4.2, 4, "#b88a5c", "#c9a24a", seed + 3); hut(scene, -3.5, -14, 9, 6.5, 4.4, -3, "#d2a574", "#b8903e", seed + 4); hut(scene, 9, -13.5, 7, 6, 4, 5, "#a97c50", "#c9a24a", seed + 5);
  hut(scene, -22, -2, 6.5, 6, 4, 90, "#c49a6a", "#b8903e", seed + 6); hut(scene, 22, -3, 7, 6, 4.2, -90, "#b88a5c", "#c9a24a", seed + 7);
  sign(scene, str(p, "sign", "KIRANA"), [3.4, 1.1], [-3.5, 4.6, -10.55], "#e9c46a", "#7a2d1a", 0, 0.1, 80);
  // courtyard life
  tulsi(scene, -6, -7.5); charpai(scene, 6.5, -4.5, 8); charpai(scene, -8.5, -3, -10); well(scene, 14.5, -8); handpump(scene, 3.5, -9.5, 20);
  for (let i = 0; i < 4; i++) matka(scene, -12.5 + (i % 2) * 1.6, i > 1 ? 1.5 : 0, -10.3 + (i > 1 ? 0.2 : 0), i > 1 ? 0.8 : 1, i % 2 ? "#a8492a" : "#b4552d");
  matka(scene, 12.4, 0, -10.2, 0.9); matka(scene, 11, 0, -10.6, 1.1, "#9c4a2a");
  clothesline(scene, 10.5, -8.5, 9, 4, seed + 8); haystack(scene, 18.5, -13, 1.2); haystack(scene, -20.5, -12, 0.9);
  cart(scene, -17, 6.5, -20); ox(scene, -11.5, 8.8, -80); ox(scene, -11.5, 11.4, -80); box(scene, [10, 0.12, 0.12], [-13, 3.6, 10.1], M("#5c3d28"), 0, 0, 0);
  bigTree(scene, -24, -15, 1.3, "#3d7a3a"); bigTree(scene, 25, -11, 1.1, "#4a8a3c"); tree(scene, 20, 6, 0.9, "#4a9a48"); tree(scene, -26, 8, 1, "#3f8f46");
  box(scene, [34, 2.6, 0.9], [-4, 1.3, -21], texMat("#a67c52", "#c49a6a", 6, seed + 9, 0.98, 1.2)); box(scene, [34, 0.5, 1.3], [-4, 2.7, -21], M("#d9b95b", 0.98)); box(scene, [24, 2.6, 0.9], [30, 1.3, -17], texMat("#a67c52", "#c49a6a", 5, seed + 10, 0.98, 1.2), 25);
  for (let i = 0; i < 12; i++) box(scene, [100, 0.05, 2.2], [0, 0.04, -44 - i * 3.2], M(i % 2 ? "#6fa04a" : "#85b358", 0.95)); // crop rows beyond the wall
  fence(scene, 8, 3, 20, 4, 1.8); fence(scene, 20, 4, 24, -4, 1.8);
  const flames = new THREE.Group(); scene.add(flames);
  return [tick((f) => { flames.rotation.y = Math.sin(f * 0.01) * 0.0; })];
};

/** params: sign. A crowded bazaar lane: striped stalls with fruit, spices, cloth and pots, pennants and string lights, tall facades behind. */
export const buildBazaar = (scene: THREE.Scene, p: P, seed: number): Vfx[] => {
  floorPlane(scene, 160, 140, texMat("#8a8176", "#b7ad9c", 16, seed + 1, 0.95, 1.6));
  const cols = ["#d98c5f", "#e0b252", "#b85c8e", "#5aa3a0", "#c86a4a", "#7f9fcf"];
  [-25, -13, -1, 11, 23].forEach((x, i) => { const w = 11 + (i % 2) * 2, h = 15 + (i * 3) % 6; facade(scene, w, h, [x, h / 2, -17], cols[i % cols.length], 3, 4 + (i % 2), seed + i, 0.5); box(scene, [w + 0.6, 0.7, 2.2], [x, h + 0.35, -17], M("#5c4a3a")); });
  sign(scene, str(p, "sign", "BAZAAR"), [9, 2.6], [-1, 11.5, -16.3], "#2a9d8f", "#fff4c2", 0, 0.5, 120);
  const goods = (i: number, x: number, z: number) => {
    const g = group(scene, [x, 0, z]); table(g, 0, 0, 7, 2.6, 2.1, "#8a5a3a", i % 2 ? "#f2e8cf" : "#b5483c");
    if (i % 5 === 0) { fruitPile(g, -2, 2.2, 0, "#f08a24", 12, 0.34, seed + 1); fruitPile(g, 0, 2.2, 0, "#d62828", 12, 0.34, seed + 2); fruitPile(g, 2, 2.2, 0, "#f7d038", 12, 0.3, seed + 3); }
    else if (i % 5 === 1) { ["#e63946", "#f4a261", "#e9c46a", "#7a5230"].forEach((c, k) => { cyl(g, 0.85, 0.6, 0.5, [-2.4 + k * 1.6, 2.35, 0], M("#6a4a32")); cone(g, 0.8, 0.9, [-2.4 + k * 1.6, 3, 0], M(c, 0.95), 14); }); }
    else if (i % 5 === 2) { ["#c1121f", "#2a9d8f", "#e9c46a", "#457b9d", "#c77dff", "#f4a261"].forEach((c, k) => cyl(g, 0.45, 0.45, 1.9, [-2.5 + k * 1, 3.0, 0], M(c, 0.9), 14, [0, 0, 90]).rotation.set(0, 0, Math.PI / 2)); }
    else if (i % 5 === 3) { for (let k = 0; k < 4; k++) matka(g, -2.6 + k * 1.7, 2.1, 0, 0.55 + (k % 2) * 0.12, k % 2 ? "#a8492a" : "#c86a3a"); }
    else { for (let k = 0; k < 8; k++) cyl(g, 0.5, 0.5, 0.14, [-2.6 + (k % 4) * 1.5, 2.2 + Math.floor(k / 4) * 0.16, (k < 4 ? -0.4 : 0.4)], M(k % 2 ? "#f4a31c" : "#e07a1f", 0.5), 12); }
    awning(g, 0, 5.6, 0.9, 8, 2.8, i % 2 ? "#e63946" : "#2a9d8f", "#f6f0e2"); for (const s of [-1, 1]) cyl(g, 0.13, 0.13, 5.6, [s * 3.8, 2.8, 1.8], M("#5c4a3a"), 6);
    return g;
  };
  [-17, -6, 5, 16].forEach((x, i) => goods(i, x, -10.2)); goods(4, 25, -10.2);
  const cartG = group(scene, [15, 0, 3.5], -20); cart(cartG, 0, 0, 0, "#8a5a2c"); fruitPile(cartG, -1, 2.6, 0, "#e63946", 16, 0.36, seed + 4); fruitPile(cartG, 1.4, 2.6, 0.3, "#8bc34a", 14, 0.36, seed + 5);
  crate(scene, -20, -3, 1.8, 20); crate(scene, -20, -1.5, 1.8, -10); crate(scene, -19.8, -2.4, 1.8, 5, "#a87b4a", 1.8); for (let i = 0; i < 3; i++) sph(scene, 1.1, [-23 + i * 1.7, 0.7, -5 + i * 0.4], M(["#d9c29a", "#c9a86a", "#b08a5a"][i], 0.98), [1, 0.7, 1], 9);
  pennants(scene, [-30, 12, -9], [28, 12, -9], 28); pennants(scene, [-30, 10, 2], [28, 10, 3], 28, ["#f4a261", "#2a9d8f", "#e63946", "#ffd166"]); stringLights(scene, [-28, 9, -3], [26, 9, -2], 22, undefined, 1.2);
  const lamps: THREE.Object3D[] = [];
  for (let i = 0; i < 7; i++) { const g = group(scene, [-24 + i * 8, 8, 0.5 + (i % 2) * 0.8]); cyl(g, 0.02, 0.02, 1.6, [0, 0.8, 0], M("#222")); sph(g, 0.6, [0, -0.1, 0], M(["#ff9f1c", "#e63946", "#ffd166"][i % 3], 0.5, 1.2), [1, 1.25, 1], 9); lamps.push(g); }
  return [tick((f) => lamps.forEach((g, i) => { g.rotation.z = Math.sin(f * 0.07 + i) * 0.06; }))];
};

/** params: tvColor. Cosy living room: sofa, armchair, rug, coffee table with cups and book, bookshelf, TV on a unit, window with curtains, lamps, plants, pictures. */
export const buildLivingRoom = (scene: THREE.Scene, p: P, seed: number): Vfx[] => {
  floorPlane(scene, 60, 50, texMat("#8a5f3a", "#b98456", 9, seed + 1, 0.55, 0.5));
  const wall = M("#e8dcc8", 0.95), accent = M("#7aa0a8", 0.95);
  box(scene, [30, 11.5, 0.7], [0, 5.75, -12.5], wall); box(scene, [0.7, 11.5, 30], [-14.5, 5.75, 0], wall); box(scene, [0.7, 11.5, 30], [14.5, 5.75, 0], wall);
  box(scene, [30, 0.5, 0.3], [0, 0.25, -12.1], M("#f4f1ea")); box(scene, [0.3, 0.5, 30], [-14.1, 0.25, 0], M("#f4f1ea")); box(scene, [10, 11.5, 0.2], [8.5, 5.75, -12.1], accent);
  windowFrame(scene, -6.5, 6.4, -12.1, 6.5, 5.2, 0, "#d8efff", "#f4f1ea", 1.1); curtains(scene, -6.5, 6.4, -12.1, 6.5, 6, 0, "#c0573e");
  box(scene, [7.4, 0.3, 1.2], [-6.5, 3.6, -11.6], M("#f4f1ea"));
  sofa(scene, -3, -8.6, 0, "#4a6fa5", 8.4); sofa(scene, 7, -4.2, -28, "#c8793a", 3.8); rug(scene, -3, -4.2, 11, 7.2, "#a23b3b", "#e9d8a6"); table(scene, -3, -4.4, 4.8, 2.6, 1.3, "#6b4a30");
  const cupM = M("#ffffff", 0.4); for (const dx of [-1.4, 0.4]) { cyl(scene, 0.32, 0.26, 0.5, [-3 + dx, 1.55, -4.2], cupM, 12); }
  box(scene, [1.4, 0.16, 1], [-2.3, 1.38, -4.6], M("#2a9d8f"), 12); box(scene, [1.35, 0.1, 0.95], [-2.3, 1.5, -4.6], M("#f4f1ea"), 12);
  box(scene, [6, 1.6, 1.8], [9, 0.8, -11.2], M("#4a3a2e")); const tvMat = M("#6fb7ff", 0.3, 0.7); const tv = box(scene, [5.6, 3.3, 0.25], [9, 3.6, -11.6], M("#16181c")); box(scene, [5.2, 2.95, 0.05], [9, 3.6, -11.45], tvMat); void tv;
  box(scene, [0.5, 0.6, 0.5], [9, 2.0, -11.5], M("#16181c")); shelf(scene, -13.7, 0, -3, 90, 6.5, 8.4, 5, seed + 5); lampFloor(scene, 3.8, -10.6, "#ffd9a0", true);
  table(scene, -9.6, -9.8, 1.6, 1.6, 1.9, "#6b4a30"); cyl(scene, 0.4, 0.4, 0.7, [-9.6, 2.3, -9.8], M("#e9c46a", 0.9, 0.7)); plant(scene, 12.2, -9.6, 1.5); plant(scene, -12.4, -10.4, 1.1, "#4a6fa5");
  picture(scene, -2.5, 7.4, -12.0, 4, 3, 0); picture(scene, 3, 7.9, -12.0, 2.4, 3.2, 0, "#b5838d", "#ffcdb2"); picture(scene, -14.0, 7.2, -1, 4, 3, 90, "#6a994e", "#f2cc8f");
  box(scene, [2.4, 6.6, 0.3], [13.9, 3.3, -3.8], M("#6b4a30"), 90).visible = true; sph(scene, 0.16, [13.6, 3.2, -2.8], M("#d9b95b", 0.3, 0, 0.8), [1, 1, 1], 6);
  return [tick((f) => { tvMat.emissiveIntensity = 0.55 + 0.25 * Math.sin(f * 0.37) + 0.1 * Math.sin(f * 1.3); tvMat.color.setHSL(0.58 + 0.04 * Math.sin(f * 0.05), 0.7, 0.62); })];
};

/** params: sign. Restaurant: checker floor, brick wall, tables with cloths/plates/candles, bar with stools and bottle shelf, pendant lamps, kitchen pass-through, menu board, neon sign. */
export const buildRestaurant = (scene: THREE.Scene, p: P, seed: number): Vfx[] => {
  const { canvas, ctx } = makeCanvas(256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { ctx.fillStyle = (x + y) % 2 ? "#f1ece0" : "#2d2a2a"; ctx.fillRect(x * 32, y * 32, 32, 32); }
  floorPlane(scene, 60, 50, new THREE.MeshStandardMaterial({ map: toTexture(canvas, [10, 9]), roughness: 0.45 }));
  box(scene, [34, 12, 0.7], [0, 6, -13], texMat("#8a3f2c", "#b5583f", 9, seed + 2, 0.95, 2)); box(scene, [0.7, 12, 34], [-16, 6, 0], texMat("#8a3f2c", "#b5583f", 7, seed + 3, 0.95, 2)); box(scene, [34, 3.4, 0.4], [0, 1.7, -12.5], M("#2e5d4a", 0.6));
  box(scene, [9, 4.4, 0.5], [9.5, 5.2, -12.6], M("#1a1412")); box(scene, [8, 3.4, 0.2], [9.5, 5.2, -12.3], M("#ffb84a", 0.5, 1.0)); box(scene, [9.4, 0.5, 1.6], [9.5, 3.0, -12.0], M("#c9ccd1", 0.3, 0, 0.6));
  for (let i = 0; i < 4; i++) { cyl(scene, 0.3, 0.3, 1.4, [6.5 + i * 2, 3.9, -12.1], M(["#e63946", "#f1faee", "#a8dadc", "#ffd166"][i], 0.4), 8); } // plates/pans waiting at the pass
  sign(scene, "MENU", [4.4, 3.4], [-8, 6.6, -12.55], "#1f2a24", "#f4f1ea", 0, 0.1, 100); sign(scene, str(p, "sign", "OPEN"), [4, 1.8], [-1, 8.6, -12.55], "#2a0f2a", "#ff6ec7", 0, 1.1, 110);
  box(scene, [13, 3.0, 2.8], [-9.5, 1.5, -8.5], M("#5c3d28")); box(scene, [13.4, 0.35, 3.1], [-9.5, 3.1, -8.5], M("#2b2b30", 0.3)); for (let i = 0; i < 4; i++) stool(scene, -13 + i * 2.8, -5.8, 2.1, "#b5483c");
  box(scene, [11, 0.2, 1], [-9.5, 6.4, -12.3], M("#5c3d28")); box(scene, [11, 0.2, 1], [-9.5, 8.6, -12.3], M("#5c3d28")); const bc = ["#2a9d8f", "#c1121f", "#e9c46a", "#457b9d", "#6a994e"];
  for (let i = 0; i < 14; i++) { const y = i < 7 ? 6.5 : 8.7; cyl(scene, 0.22, 0.28, 1.5, [-14 + (i % 7) * 1.6, y + 0.85, -12.2], M(bc[i % 5], 0.3, 0.1), 8); }
  const rnd = rand(seed + 9);
  [[-1, -2], [7, -3.5], [-4, 4], [9, 3]].forEach(([x, z], i) => {
    table(scene, x, z, 4.2, 3.2, 2.7, "#7a5230", i % 2 ? "#f4f1ea" : "#c1383c");
    cyl(scene, 0.12, 0.12, 0.5, [x, 3.0, z], M("#f4f1ea")); sph(scene, 0.1, [x, 3.35, z], M("#ffb347", 0.4, 2), [1, 1.6, 1], 6);
    for (const s of [-1, 1]) { cyl(scene, 0.8, 0.8, 0.07, [x + s * 1.2, 2.74, z + 0.5], M("#ffffff", 0.3), 18); cyl(scene, 0.3, 0.25, 0.7, [x + s * 0.4, 3.1, z - 0.7], M("#cfe9ff", 0.1, 0.1), 10); sph(scene, 0.3, [x + s * 1.2, 2.95, z + 0.5], M(rnd() > 0.5 ? "#d9822b" : "#8bc34a", 0.7), [1.3, 0.5, 1.3], 8); chair(scene, x + s * 1.2, z + 2.6 * s * 0 + (s > 0 ? 2.8 : -2.8), s > 0 ? 180 : 0, ["#b5483c", "#2e5d4a", "#c9972b"][i % 3], 1.4); }
    const l = group(scene, [x, 10.5, z]); cyl(l, 0.02, 0.02, 3.5, [0, 1.75, 0], M("#222")); cone(l, 1.3, 1.1, [0, 0, 0], M("#1f3b30", 0.6), 16); sph(l, 0.3, [0, -0.35, 0], M("#ffd9a0", 0.4, 2.2), [1, 1, 1], 8);
  });
  windowFrame(scene, -15.6, 6.4, 3, 6, 5, 90, "#27324a", "#3b2c22", 0.5); plant(scene, 13.5, -10.4, 1.4); plant(scene, -14.6, -11.2, 1.2); picture(scene, 3, 7.4, -12.55, 3.4, 2.6, 0, "#6a994e", "#f2cc8f"); picture(scene, 0, 7.4, -12.55, 2.4, 3.2, 0, "#b5838d", "#ffcdb2");
  return [];
};

/** A playground: swings, slide, seesaw, merry-go-round, sandbox, benches, trees, fence, flowers, hopscotch. */
export const buildPlayground = (scene: THREE.Scene, _p: P, seed: number): Vfx[] => {
  floorPlane(scene, 160, 160, texMat("#4f9a42", "#7fc15a", 14, seed + 1, 0.98, 1.2)); box(scene, [90, 0.05, 6], [0, 0.03, -2], texMat("#c9b48a", "#e6d3a8", 4, seed + 2, 0.98, 0.6)); box(scene, [5, 0.05, 40], [-4, 0.03, 8], texMat("#c9b48a", "#e6d3a8", 3, seed + 3, 0.98, 0.6));
  const sand = group(scene, [-12, 0, -9]); box(sand, [9, 0.7, 9], [0, 0.35, 0], M("#8a5a3a")); box(sand, [8.2, 0.74, 8.2], [0, 0.36, 0], texMat("#d9c28a", "#f0dca4", 3, seed + 4, 0.98, 1)); sph(sand, 1.3, [-1, 0.9, 1], M("#e9d39a", 0.98), [1, 0.6, 1], 8); cyl(sand, 0.5, 0.4, 0.6, [2, 1.1, -1], M("#e63946")); box(sand, [0.1, 1.2, 0.1], [2.3, 1.5, -1], M("#6a4a32"));
  const sw = group(scene, [7, 0, -9]), frame = M("#2a6fdb", 0.5, 0, 0.2); for (const s of [-1, 1]) { box(sw, [0.35, 7, 0.35], [s * 4.4, 3.5, 1.8], frame, 0, 0, s * 14); box(sw, [0.35, 7, 0.35], [s * 4.4, 3.5, -1.8], frame, 0, 0, s * 14); } cyl(sw, 0.25, 0.25, 9.6, [0, 7, 0], frame, 10, [0, 0, 90]);
  const swings = [-1.7, 1.7].map((x) => { const g = group(sw, [x, 7, 0]); box(g, [0.06, 4.8, 0.06], [-0.5, -2.4, 0], M("#c9ccd1", 0.3, 0, 0.6)); box(g, [0.06, 4.8, 0.06], [0.5, -2.4, 0], M("#c9ccd1", 0.3, 0, 0.6)); box(g, [1.5, 0.22, 0.8], [0, -4.8, 0], M("#e63946")); return g; });
  const sl = group(scene, [-1, 0, -10]); const sm = M("#f4a31c", 0.5); for (const s of [-1, 1]) { box(sl, [0.3, 5.6, 0.3], [s * 1.1, 2.8, -1.4], M("#2a6fdb")); box(sl, [0.2, 0.25, 7], [s * 1.2, 5.6, 2.2], M("#2a6fdb")).rotation.x = 0.0; }
  box(sl, [2.8, 0.3, 2.2], [0, 5.5, -1.4], M("#2a6fdb")); box(sl, [2.2, 0.22, 8], [0, 3, 2.3], sm, 0, 0, 0).rotation.x = 0.7; for (let i = 0; i < 5; i++) box(sl, [2, 0.14, 0.4], [0, 0.7 + i * 1.0, -2.6 - 0.0], M("#c9ccd1", 0.4, 0, 0.5));
  box(sl, [0.3, 4.6, 0.12], [0, 3.2, -2.55], M("#2a6fdb")).visible = false;
  const see = group(scene, [15, 0.9, -4]), plank = group(see, [0, 0.6, 0]); box(plank, [9, 0.28, 1.4], [0, 0, 0], M("#e9c46a")); box(plank, [1, 0.5, 1.4], [-4, 0.35, 0], M("#e63946")); box(plank, [1, 0.5, 1.4], [4, 0.35, 0], M("#e63946")); box(see, [0.6, 1.2, 1.2], [0, -0.3, 0], M("#4a4f57"));
  const mg = group(scene, [-15, 0, 2]), disc = group(mg, [0, 0.6, 0]); cyl(disc, 3, 3, 0.25, [0, 0, 0], M("#2a9d8f"), 20); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; box(disc, [0.18, 2.2, 3], [Math.cos(a) * 1.4, 1.2, Math.sin(a) * 1.4], M(["#e63946", "#f4a31c", "#2a6fdb", "#f4f1ea"][i], 0.5), -a * 180 / Math.PI + 90); } cyl(mg, 0.3, 0.4, 0.6, [0, 0.3, 0], M("#4a4f57"), 10);
  bench(scene, 2, 7, 180, 5, "#8a5a3a"); bench(scene, -9, 6, 160, 5, "#8a5a3a"); bench(scene, 16, 5, 200, 5, "#8a5a3a");
  [[-22, -14, 1.2], [-4, -19, 1.4], [20, -14, 1.3], [26, 2, 1.0], [-26, 6, 1.1]].forEach(([x, z, s], i) => tree(scene, x, z, s, ["#3f8f46", "#4a9a48", "#58a850"][i % 3]));
  fence(scene, -30, -20, 30, -20, 2.4, "#f4f1ea"); const rnd = rand(seed + 5); for (let i = 0; i < 40; i++) { const x = -28 + rnd() * 56, z = -19 + rnd() * 3; cyl(scene, 0.03, 0.03, 0.7, [x, 0.35, z], M("#3f8f46"), 4); sph(scene, 0.22, [x, 0.8, z], M(["#e63946", "#f4a31c", "#f4f1ea", "#b565d9"][i % 4], 0.7), [1, 0.6, 1], 6); }
  for (let i = 0; i < 6; i++) box(scene, [1.1, 0.03, 1.1], [-4, 0.05, 2 + i * 1.3], M(i % 2 ? "#f4f1ea" : "#e9c46a", 0.9));
  sph(scene, 0.6, [-1.2, 0.6, 3.5], M("#e63946", 0.5), [1, 1, 1], 10);
  return [tick((f) => { swings.forEach((g, i) => { g.rotation.x = Math.sin(f * 0.07 + i * 1.2) * 0.45; }); plank.rotation.z = Math.sin(f * 0.05) * 0.16; disc.rotation.y = f * 0.04; })];
};

/** An open-plan office: carpet, desks with monitors, chairs (use sitHigh), partitions, whiteboard, water cooler, cabinets, plants, big windows onto a city. */
export const buildOfficeRoom = (scene: THREE.Scene, _p: P, seed: number): Vfx[] => {
  floorPlane(scene, 70, 60, texMat("#4a5568", "#6b778c", 20, seed + 1, 0.95, 0.4)); const wall = M("#e6e9ee", 0.95);
  box(scene, [36, 12, 0.7], [0, 6, -14], wall); box(scene, [0.7, 12, 36], [-17, 6, 0], wall); box(scene, [36, 0.5, 0.3], [0, 0.25, -13.6], M("#c9ced6"));
  for (const x of [-9, 0, 9]) { windowFrame(scene, x, 6.2, -13.6, 6.2, 6.2, 0, "#bfe0ff", "#9aa5b4", 1.0); }
  [[-24, 5], [-14, 7.5], [-4, 4], [6, 8], [16, 5.5], [26, 7]].forEach(([x, h], i) => box(scene, [7, h + 5, 6], [x, (h + 5) / 2 - 3, -24 - (i % 2) * 4], M(["#6b7a8f", "#8795a8", "#7a869a"][i % 3], 0.9, 0.05)));
  const rnd = rand(seed + 2), screen = M("#5fa8ff", 0.3, 0.8), screens: THREE.MeshStandardMaterial[] = [];
  [[-9, -6], [0, -6], [9, -6], [-9, 2], [0, 2], [9, 2]].forEach(([x, z], i) => {
    table(scene, x, z, 6, 2.8, 2.7, "#d4c3a5"); box(scene, [6.2, 1.6, 0.2], [x, 3.55, z - 1.55], M("#8b97a8")); const sm = screen.clone(); screens.push(sm); box(scene, [2.3, 1.4, 0.12], [x, 3.85, z - 0.7], M("#16181c")); box(scene, [2.1, 1.2, 0.05], [x, 3.85, z - 0.63], sm);
    box(scene, [0.3, 0.7, 0.3], [x, 3.0, z - 0.7], M("#16181c")); box(scene, [1.8, 0.1, 0.6], [x - 0.2, 2.8, z + 0.2], M("#2b2f36")); box(scene, [0.5, 0.1, 0.5], [x + 1.4, 2.8, z + 0.3], M("#2b2f36")); cyl(scene, 0.3, 0.25, 0.5, [x + 2.2, 3.0, z - 0.4], M(["#e63946", "#2a9d8f", "#f4a31c"][i % 3], 0.5), 10);
    if (rnd() > 0.4) box(scene, [1.1, 0.12, 1.5], [x - 2.1, 2.82, z + 0.2], M("#f4f1ea"), (rnd() - 0.5) * 40); chair(scene, x + (rnd() - 0.5) * 0.8, z + 3.4, 180 + (rnd() - 0.5) * 30, ["#2b3a55", "#3b4a65", "#2d4a43"][i % 3], 1.4);
  });
  const wb = group(scene, [-16.5, 6.5, -6], 90); box(wb, [8, 4.6, 0.3], [0, 0, 0], M("#9aa5b4", 0.5)); const { canvas, ctx } = makeCanvas(512); canvas.height = 300; ctx.fillStyle = "#fafafa"; ctx.fillRect(0, 0, 512, 300); ctx.strokeStyle = "#2a6fdb"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, 230); ctx.lineTo(140, 160); ctx.lineTo(240, 190); ctx.lineTo(340, 90); ctx.lineTo(460, 60); ctx.stroke(); ctx.strokeStyle = "#e63946"; ctx.strokeRect(40, 30, 150, 70); ctx.fillStyle = "#2a2a2a"; ctx.font = "700 30px Poppins, sans-serif"; ctx.fillText("Q4 GOALS", 52, 78);
  const bt = toTexture(canvas, [1, 1]); const bm = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 4.1), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.4 })); bm.position.z = 0.18; wb.add(bm);
  cyl(scene, 0.8, 0.8, 3.4, [13.5, 1.7, -11], M("#e8f1f5", 0.4), 14); cyl(scene, 0.85, 0.85, 1.5, [13.5, 4.1, -11], M("#7cc7ff", 0.2, 0.4), 14); box(scene, [1.2, 0.5, 0.2], [13.5, 2.6, -10.2], M("#2b2f36"));
  for (let i = 0; i < 3; i++) box(scene, [2.2, 4.2, 1.8], [-14 + i * 2.4, 2.1, -12.6], M("#a3adbb", 0.5, 0, 0.3)); box(scene, [3.2, 2.2, 2.4], [-5, 1.1, -12.4], M("#d4d8de")); plant(scene, 15.5, -4, 1.6); plant(scene, -15, 8, 1.3);
  const clock = group(scene, [4.5, 9.5, -13.55]); cyl(clock, 1.1, 1.1, 0.2, [0, 0, 0.1], M("#f4f1ea"), 24, [90, 0, 0]); const hand = box(clock, [0.1, 0.9, 0.08], [0, 0.45, 0.25], M("#1a1a1a")); hand.geometry.translate(0, 0, 0);
  return [tick((f) => { screens.forEach((m, i) => { m.emissiveIntensity = 0.65 + 0.12 * Math.sin(f * 0.11 + i); }); hand.rotation.z = -f * 0.006; })];
};

/** params: glow (colour of the backdrop glow, default cyan), floor (floor colour), particles (count). A portrait stage: dark glossy floor, big soft glow behind, floating sparkles.
 *  Use with the HERO_GLOW / HERO_VIOLET / HERO_SUNRISE / HERO_MINT looks. */
export const buildStudioGlow = (scene: THREE.Scene, p: P, seed: number): Vfx[] => {
  const glow = str(p, "glow", "#27b4ff"), floorC = str(p, "floor", "#06182f"), n = typeof p.particles === "number" ? p.particles : 70;
  cyl(scene, 60, 60, 0.1, [0, -0.05, 0], M(floorC, 0.3, 0, 0.35), 64);
  const mk = (inner: string, size: number) => { const { canvas, ctx } = makeCanvas(256); const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, inner); g.addColorStop(0.35, inner.replace(/[\d.]+\)$/, "0.28)")); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: toTexture(canvas, [1, 1]), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, toneMapped: false })); sp.scale.setScalar(size); return sp; };
  const c = new THREE.Color(glow), rgba = `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},0.75)`;
  const back = mk(rgba.replace("0.75", "0.2"), 44); back.position.set(1, 5, -14); scene.add(back);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: (back.material as THREE.SpriteMaterial).map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false, opacity: 0.55 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.04, 0); scene.add(pool);   // a flat glow on the floor (it must be depth-tested or it tints the character)
  const rnd = rand(seed + 3), sparks = Array.from({ length: n }, () => ({ x: (rnd() - 0.5) * 36, y0: rnd() * 16, z: -14 + rnd() * 20, s: 0.12 + rnd() * 0.4, sp: 0.01 + rnd() * 0.03, ph: rnd() * 6.28 }));
  const dots = sparks.map((q) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ color: glow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, toneMapped: false, map: toTexture((() => { const { canvas, ctx } = makeCanvas(64); const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.3, "rgba(255,255,255,0.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); return canvas; })(), [1, 1]) })); m.scale.setScalar(q.s); m.position.set(q.x, q.y0, q.z); scene.add(m); return m; });
  return [tick((f) => sparks.forEach((q, i) => { dots[i].position.y = (q.y0 + f * q.sp * 6) % 16; dots[i].position.x = q.x + Math.sin(f * 0.02 + q.ph) * 0.6; (dots[i].material as THREE.SpriteMaterial).opacity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f * 0.1 + q.ph)); }))];
};

/** params: accent (glow colour, default cyan), lines ("right" | "left" | "none": the comic action bars), sparkle (bool). Portrait stage for the hero: glowing gradient backdrop, glossy floor with a light ring, drifting light particles, action bars and a sparkle star. */
export const buildHeroStage = (scene: THREE.Scene, p: P, seed: number): Vfx[] => {
  const accent = str(p, "accent", "#2bc4ff"), side = str(p, "lines", "right") === "left" ? -1 : 1, rnd = rand(seed + 3);
  const { canvas, ctx } = makeCanvas(1024); const gr = ctx.createRadialGradient(512, 512, 10, 512, 512, 512);
  gr.addColorStop(0, "#38acff"); gr.addColorStop(0.16, "#1268df"); gr.addColorStop(0.34, "#0a3a86"); gr.addColorStop(0.6, "#051a45"); gr.addColorStop(1, "#020a1e"); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1024, 1024);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshBasicMaterial({ map: toTexture(canvas, [1, 1]), toneMapped: false })); bg.position.set(0.5, 6, -18); scene.add(bg);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(22, 48), new THREE.MeshStandardMaterial({ color: "#04102a", roughness: 0.3, metalness: 0.1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.07, 6, 72), new THREE.MeshBasicMaterial({ color: accent, toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.04; scene.add(ring);
  const glow = new THREE.MeshBasicMaterial({ color: accent, toneMapped: false });
  if (str(p, "lines", "right") !== "none") [[22, 3.9, 1.5], [46, 3.6, 1.1], [70, 3.4, 0.8]].forEach(([deg, dist, len]) => {
    const a = (deg * Math.PI) / 180, b = new THREE.Mesh(new THREE.BoxGeometry(0.42, len, 0.05), glow);
    b.position.set(side * (0.6 + Math.cos(a) * dist), 5.2 + Math.sin(a) * dist, -3.5); b.rotation.z = -side * (Math.PI / 2 - a) * 1 + (side < 0 ? 0 : 0); scene.add(b);
  });
  if (p.sparkle !== false) { const sh = new THREE.Shape(); sh.moveTo(0, 1); sh.quadraticCurveTo(0.08, 0.08, 1, 0); sh.quadraticCurveTo(0.08, -0.08, 0, -1); sh.quadraticCurveTo(-0.08, -0.08, -1, 0); sh.quadraticCurveTo(-0.08, 0.08, 0, 1);
    const st = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: "#cfe9ff", toneMapped: false })); st.position.set(side * 4.6, 1.5, -3); st.scale.setScalar(0.8); scene.add(st); }
  const parts: { m: THREE.Mesh; v: number; ph: number }[] = [];
  for (let i = 0; i < 44; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + rnd() * 0.08, 6, 5), new THREE.MeshBasicMaterial({ color: i % 3 ? "#4cc2ff" : "#cfeaff", toneMapped: false })); m.position.set((rnd() - 0.5) * 26, rnd() * 15, -3 - rnd() * 9); scene.add(m); parts.push({ m, v: 0.01 + rnd() * 0.025, ph: rnd() * 6 }); }
  return [tick((f) => parts.forEach((q) => { q.m.position.y = (q.m.position.y + q.v) % 15; q.m.scale.setScalar(0.7 + 0.5 * Math.abs(Math.sin(f * 0.05 + q.ph))); }))];
};
