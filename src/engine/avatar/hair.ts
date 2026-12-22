// Hair and hats: separate faceted low-poly meshes sitting on the head (head: radius 0.6, height 1.2, origin at the chin).
import * as THREE from "three";

import type { HAIR_ACCESSORIES, HAIR_STYLES } from "../../schema/cast";
export type HairStyle = (typeof HAIR_STYLES)[number];
export type HairAccessory = (typeof HAIR_ACCESSORIES)[number];

const cap = (r: number, h: number, seg = 9) => {
  // faceted dome covering the top of the head
  const g = new THREE.SphereGeometry(r, seg, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  g.scale(1, h / r, 1);
  return g;
};
const add = (grp: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], rot: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...rot); m.scale.set(...s);
  m.castShadow = true;
  grp.add(m);
  return m;
};


/** one blade-like lock: root at the origin, tip at +y, colours blend root -> tip, `bend` curls it sideways (fraction of length) */
const strand = (len: number, w: number, bend: number, root: THREE.Color, tip: THREE.Color) => {
  const g = new THREE.ConeGeometry(w, len, 5, 6, false); g.translate(0, len / 2, 0); g.scale(1, 1, 0.36);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const t = pos.getY(i) / len; pos.setX(i, pos.getX(i) + bend * t * t * len); c.copy(root).lerp(tip, Math.min(1, t * 1.1)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
};

export const buildHair = (style: HairStyle, color: string, accessory: HairAccessory = "none", accentColor?: string) => {
  const grp = new THREE.Group();
  if (style === "bald") return grp;
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true });
  const R = 0.66;
  const spike = new THREE.ConeGeometry(0.16, 0.42, 4);
  const box = new THREE.BoxGeometry(1, 1, 1);
  switch (style) {
    case "sidePart": { // H01: smooth swept cap sitting low on the forehead, lower on one side, short pointed sideburns
      const smooth = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
      // hairline: high over the forehead (tilted back), lower at the back; tilted sideways so one side sits lower
      const dome = new THREE.SphereGeometry(0.71, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
      add(grp, dome, smooth, [0, 0.8, -0.05], [-0.3, 0, -0.14], [1, 0.86, 1.03]);
      add(grp, new THREE.SphereGeometry(0.3, 10, 6), smooth, [0.22, 1.0, 0.34], [0, 0, -0.3], [1.25, 0.5, 1]); // the swept fringe bulge
      for (const sx of [-1, 1]) add(grp, spike, smooth, [sx * 0.59, 0.72, 0.1], [Math.PI, 0, 0], [0.3, 0.6, 0.8]);
      break;
    }
    case "bob": // H02: shoulder-length straight bob with a straight fringe
      add(grp, cap(R, 0.4), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.42, -0.34], [0, 0, 0], [1.34, 1.05, 0.66]);
      for (const sx of [-1, 1]) add(grp, box, mat, [sx * 0.6, 0.45, 0], [0, 0, 0], [0.16, 1.0, 0.9]);
      add(grp, box, mat, [0, 0.98, 0.52], [0, 0, 0], [1.1, 0.2, 0.16]);
      break;
    case "long": // H03: long layered hair, one thick lock in front of the shoulder
      add(grp, cap(R + 0.04, 0.48), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.1, -0.4], [0.08, 0, 0], [1.4, 1.9, 0.6]);
      add(grp, box, mat, [0.62, 0.0, 0.2], [0, 0, 0.08], [0.34, 1.8, 0.4]);
      add(grp, box, mat, [-0.62, 0.45, 0.05], [0, 0, 0], [0.18, 1.0, 0.8]);
      add(grp, spike, mat, [0.2, 0.98, 0.5], [1.75, 0, 0.9], [1.1, 1.1, 0.6]);
      break;
    case "ponytail": // H04
      add(grp, cap(R + 0.02, 0.46), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.65, -0.3], [0, 0, 0], [1.3, 0.6, 0.7]);
      add(grp, box, mat, [0.5, -0.1, -0.2], [0, 0, 0.12], [0.36, 1.7, 0.36]);
      break;
    case "tufts": // H05
      add(grp, cap(R, 0.36), mat, [0, 0.92, 0]);
      for (let i = 0; i < 6; i++) add(grp, spike, mat, [Math.cos(i * 1.05) * 0.36, 1.2, Math.sin(i * 1.05) * 0.36], [Math.sin(i) * 0.5, 0, Math.cos(i * 2) * 0.5], [0.8, 0.7, 0.8]);
      break;
    case "bun": // H06
      add(grp, cap(R, 0.4), mat, [0, 0.9, 0]);
      add(grp, new THREE.IcosahedronGeometry(0.26, 0), mat, [0, 1.42, -0.1]);
      break;
    case "curly": // H07
      for (let i = 0; i < 9; i++) add(grp, new THREE.IcosahedronGeometry(0.3, 0), mat, [Math.cos(i * 0.7) * 0.42 * (i < 8 ? 1 : 0), 0.95 + (i % 3) * 0.13, Math.sin(i * 0.7) * 0.42 * (i < 8 ? 1 : 0) - 0.05]);
      break;
    case "spikyTop": // H08
      add(grp, cap(R, 0.3), mat, [0, 0.92, 0]);
      for (let i = 0; i < 7; i++) add(grp, spike, mat, [Math.cos(i * 0.9) * 0.3, 1.32, Math.sin(i * 0.9) * 0.3], [0, i, 0], [0.9, 1.3, 0.9]);
      break;
    case "rainHat": // a domed hat with a wide brim, lower at the back
      mat.flatShading = false;
      add(grp, cap(R + 0.04, 0.6, 20), mat, [0, 0.8, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.42, R + 0.5, 0.09, 24), mat, [0, 0.82, -0.06], [-0.12, 0, 0]);
      break;
    case "beanie": // H11
      mat.flatShading = false;
      add(grp, cap(R + 0.03, 0.62, 20), mat, [0, 0.78, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.2, 20), mat, [0, 0.82, 0]);
      break;
    case "cap": { // Trending Roblox baseball cap with front visor
      mat.flatShading = false;
      add(grp, cap(R + 0.04, 0.58, 20), mat, [0, 0.8, 0]);
      add(grp, box, mat, [0, 0.84, 0.56], [0.12, 0, 0], [1.15, 0.09, 0.65]);
      add(grp, new THREE.SphereGeometry(0.08, 8, 6), mat, [0, 1.38, 0]);
      break;
    }
    case "headphones": { // Gaming headphones over short hair
      const dark = new THREE.MeshStandardMaterial({ color: "#222633", roughness: 0.4 });
      const glow = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.3 });
      add(grp, cap(R, 0.42, 16), new THREE.MeshStandardMaterial({ color: "#3b2c23", roughness: 0.8 }), [0, 0.86, 0]);
      add(grp, new THREE.TorusGeometry(R + 0.1, 0.07, 8, 20, Math.PI), dark, [0, 0.82, 0]);
      for (const sx of [-1, 1]) {
        add(grp, new THREE.CylinderGeometry(0.24, 0.24, 0.14, 14), dark, [sx * (R + 0.08), 0.6, 0], [0, 0, Math.PI / 2]);
        add(grp, new THREE.CylinderGeometry(0.16, 0.16, 0.16, 14), glow, [sx * (R + 0.09), 0.6, 0], [0, 0, Math.PI / 2]);
      }
      break;
    }
    case "crown": { // Royal Roblox crown over swept hair
      const gold = new THREE.MeshStandardMaterial({ color: "#ffd23f", roughness: 0.25, metalness: 0.65, emissive: "#553800", emissiveIntensity: 0.2 });
      add(grp, cap(R, 0.36, 14), mat, [0, 0.88, 0]);
      add(grp, new THREE.CylinderGeometry(0.46, 0.44, 0.22, 8), gold, [0, 1.24, 0]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        add(grp, new THREE.ConeGeometry(0.11, 0.28, 4), gold, [Math.cos(a) * 0.42, 1.46, Math.sin(a) * 0.42]);
      }
      break;
    }
    case "hoodie": { // Cozy hoodie hood pulled up around head
      mat.flatShading = false;
      add(grp, cap(R + 0.12, 0.72, 18), mat, [0, 0.72, -0.06]);
      add(grp, box, mat, [0, 0.42, -0.35], [0, 0, 0], [1.48, 0.9, 0.7]);
      for (const sx of [-1, 1]) add(grp, box, mat, [sx * 0.66, 0.45, -0.02], [0, 0, 0], [0.2, 0.9, 0.85]);
      break;
    }
    case "messyFluff": { // Trending Roblox messy fluffy hair
      for (let i = 0; i < 11; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = i < 8 ? 0.38 : 0.15;
        add(grp, new THREE.IcosahedronGeometry(0.27, 1), mat, [Math.cos(a) * r, 0.96 + (i % 3) * 0.11, Math.sin(a) * r - 0.04], [i, i * 0.5, 0], [1.1, 0.85, 1.1]);
      }
      add(grp, new THREE.IcosahedronGeometry(0.24, 1), mat, [0.18, 0.95, 0.46], [0, 0, -0.2], [1.2, 0.6, 0.8]);
      break;
    }
    case "wolfCut": { // Popular layered wolf cut
      add(grp, cap(R + 0.04, 0.46, 14), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.32, -0.38], [0.12, 0, 0], [1.42, 1.35, 0.62]);
      for (const sx of [-1, 1]) {
        add(grp, spike, mat, [sx * 0.62, 0.65, 0.25], [Math.PI, 0, sx * 0.2], [0.5, 1.1, 0.7]);
        add(grp, spike, mat, [sx * 0.58, 0.3, -0.2], [Math.PI, 0, sx * 0.15], [0.6, 1.2, 0.7]);
      }
      add(grp, box, mat, [0, 0.96, 0.5], [0.1, 0, 0], [1.1, 0.24, 0.2]);
      break;
    }
    case "halo": { // Glowing angel halo above hair
      const glow = new THREE.MeshStandardMaterial({ color: "#ffe66d", emissive: "#ffd23f", emissiveIntensity: 1.4, roughness: 0.2 });
      add(grp, cap(R, 0.38, 14), mat, [0, 0.88, 0]);
      add(grp, new THREE.TorusGeometry(0.48, 0.06, 8, 24), glow, [0, 1.62, 0], [Math.PI / 2, 0, 0]);
      break;
    }
    case "catEars": { // Cute cat-ear headband over bob hair
      add(grp, cap(R, 0.4, 14), mat, [0, 0.88, 0]);
      add(grp, box, mat, [0, 0.45, -0.34], [0, 0, 0], [1.32, 0.95, 0.62]);
      const band = new THREE.MeshStandardMaterial({ color: "#22242c", roughness: 0.5 });
      const inner = new THREE.MeshStandardMaterial({ color: "#ff8fb1", roughness: 0.6 });
      add(grp, new THREE.TorusGeometry(R + 0.03, 0.04, 6, 18, Math.PI), band, [0, 0.88, 0.05]);
      for (const sx of [-1, 1]) {
        add(grp, new THREE.ConeGeometry(0.18, 0.36, 4), band, [sx * 0.42, 1.38, 0.05], [0, 0, -sx * 0.25]);
        add(grp, new THREE.ConeGeometry(0.1, 0.2, 4), inner, [sx * 0.42, 1.35, 0.1], [0, 0, -sx * 0.25]);
      }
      break;
    }
    case "animeSpiky": {
      add(grp, cap(R, 0.42, 12), mat, [0, 0.88, 0]);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        add(grp, spike, mat, [Math.cos(a) * 0.48, 1.15, Math.sin(a) * 0.48], [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7], [1.4, 1.5, 1.4]);
      }
      add(grp, spike, mat, [0, 1.35, 0.15], [0.3, 0, 0], [1.6, 1.6, 1.6]);
      break;
    }
    case "twinTails": {
      add(grp, cap(R, 0.42, 14), mat, [0, 0.88, 0]);
      add(grp, box, mat, [0, 0.96, 0.5], [0, 0, 0], [1.05, 0.2, 0.18]);
      for (const sx of [-1, 1]) {
        add(grp, new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshStandardMaterial({ color: accentColor ?? "#ff4d6d", roughness: 0.4 }), [sx * 0.68, 0.96, -0.05]);
        add(grp, box, mat, [sx * 0.78, 0.28, -0.08], [0, 0, -sx * 0.14], [0.32, 1.45, 0.32]);
      }
      break;
    }
    case "samuraiBun": {
      add(grp, cap(R + 0.02, 0.44, 14), mat, [0, 0.88, 0]);
      add(grp, new THREE.SphereGeometry(0.24, 10, 8), mat, [0, 1.38, -0.15]);
      add(grp, new THREE.CylinderGeometry(0.06, 0.06, 0.55, 8), new THREE.MeshStandardMaterial({ color: accentColor ?? "#d99b26", roughness: 0.4 }), [0, 1.38, -0.15], [0, 0, 1.1]);
      break;
    }
    case "mohawk": {
      for (let i = 0; i < 6; i++) {
        add(grp, box, mat, [0, 1.24 + (i === 2 || i === 3 ? 0.08 : 0), 0.42 - i * 0.19], [0, 0, 0], [0.22, 0.46, 0.18]);
      }
      break;
    }
    case "afro": {
      add(grp, new THREE.IcosahedronGeometry(0.95, 1), mat, [0, 1.08, -0.04], [0, 0, 0], [1.05, 0.95, 1.05]);
      break;
    }
    case "mullet": {
      add(grp, cap(R, 0.42, 12), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.3, -0.42], [0.1, 0, 0], [1.35, 1.3, 0.55]);
      add(grp, box, mat, [0.1, 0.98, 0.48], [-0.15, 0, -0.1], [0.95, 0.22, 0.25]);
      break;
    }
    case "swoosh": {
      add(grp, cap(R, 0.42, 14), mat, [0, 0.9, 0]);
      add(grp, new THREE.SphereGeometry(0.36, 12, 8), mat, [0.14, 1.16, 0.28], [0.2, 0.2, -0.25], [1.35, 0.55, 1.1]);
      break;
    }
    case "pompadour": {
      add(grp, cap(R, 0.4, 14), mat, [0, 0.88, -0.04]);
      add(grp, box, mat, [0, 1.26, 0.26], [-0.25, 0, 0], [0.82, 0.48, 0.95]);
      break;
    }
    case "dreads": {
      add(grp, cap(R, 0.42, 12), mat, [0, 0.9, 0]);
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * 0.15 + (i / 7) * Math.PI * 0.7 + Math.PI * 0.5;
        const x = Math.cos(a) * 0.62, z = Math.sin(a) * 0.62;
        add(grp, new THREE.CylinderGeometry(0.09, 0.08, 1.25, 6), mat, [x, 0.42, z], [0, 0, -x * 0.15]);
      }
      break;
    }
    case "slickBack": {
      add(grp, cap(R + 0.03, 0.46, 14), mat, [0, 0.88, -0.05], [-0.15, 0, 0]);
      add(grp, box, mat, [0, 0.86, -0.45], [0.1, 0, 0], [1.26, 0.6, 0.4]);
      break;
    }
    case "turban": { // pagdi: a domed wrap with twisted bands and a knot at the front
      mat.flatShading = false; const wrap = new THREE.MeshStandardMaterial({ color: accentColor ?? color, roughness: 0.85 });
      add(grp, cap(R + 0.08, 0.55, 18), mat, [0, 1.0, 0]);
      for (let k = 0; k < 4; k++) add(grp, new THREE.TorusGeometry(R + 0.07 - k * 0.04, 0.09, 6, 22), k % 2 ? wrap : mat, [0, 0.98 + k * 0.14, -0.02], [Math.PI / 2 + (k % 2 ? 0.16 : -0.16), 0, 0]);
      add(grp, new THREE.SphereGeometry(0.28, 10, 8), wrap, [0.12, 1.5, 0.2], [0, 0, 0], [1.25, 0.7, 1]);
      break;
    }
    case "topi": { // soft folded cap (Gandhi topi): band, boxy crown, peaks front and back
      mat.flatShading = false;
      add(grp, box, mat, [0, 0.99, 0], [0, 0, 0], [1.4, 0.2, 1.4]);
      add(grp, box, mat, [0, 1.22, 0], [0, 0, 0], [1.22, 0.34, 1.28]);
      for (const sz of [-1, 1]) add(grp, box, mat, [0, 1.26, sz * 0.64], [sz * 0.55, 0, 0], [1.22, 0.34, 0.16]);
      break;
    }
    case "braid": { // side-parted cap with one long plait hanging down the back
      add(grp, cap(R + 0.03, 0.5, 14), mat, [0, 0.86, -0.02]); add(grp, box, mat, [0, 0.62, -0.36], [0, 0, 0], [1.28, 0.7, 0.45]);
      for (let k = 0; k < 8; k++) add(grp, new THREE.SphereGeometry(0.2 - k * 0.008, 8, 6), mat, [k % 2 ? 0.07 : -0.07, 0.3 - k * 0.3, -0.74], [0, 0, 0], [1, 1.3, 0.9]);
      add(grp, new THREE.CylinderGeometry(0.13, 0.13, 0.14, 8), new THREE.MeshStandardMaterial({ color: accentColor ?? "#e63946", roughness: 0.5 }), [0, 0.3 - 8 * 0.3 + 0.1, -0.74]);
      break;
    }
    case "messyStrands": { // swept, layered anime-style hair made of many tapered strands: crown spikes, side layers, a fringe over the forehead and a longer nape; accentColor = lighter tips
      const tip = new THREE.MeshStandardMaterial({ color: accentColor ?? color, roughness: 0.55, flatShading: true });
      add(grp, cap(R + 0.04, 0.46, 14), mat, [0, 0.9, 0]);
      const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
      const up = new THREE.Vector3(0, 1, 0), center = new THREE.Vector3(0, 0.6, 0);
      const strand = (e: number, phi: number, len: number, w: number, bend: THREE.Vector3, m: THREE.Material) => {
        const ed = (e * Math.PI) / 180, ph = (phi * Math.PI) / 180;
        const radial = new THREE.Vector3(Math.cos(ed) * Math.sin(ph), Math.sin(ed), Math.cos(ed) * Math.cos(ph)), p = center.clone().addScaledVector(radial, R * 0.96);
        const dir = radial.clone().add(bend).normalize(), mesh = new THREE.Mesh(new THREE.ConeGeometry(w, len, 5), m);
        mesh.quaternion.setFromUnitVectors(up, dir); mesh.position.copy(p).addScaledVector(dir, len * 0.38); mesh.castShadow = true; grp.add(mesh);
      };
      let k = 0;
      for (const [e, n, len, drop] of [[78, 6, 0.74, 0.0], [56, 9, 0.7, -0.15], [34, 11, 0.62, -0.45], [14, 11, 0.58, -0.7]] as const)
        for (let i = 0; i < n; i++) { const phi = (i / n) * 360 + rnd(k) * 20; if (e < 40 && Math.abs(((phi + 180) % 360) - 180) < 45) { k++; continue; }   // leave the face clear
          strand(e + (rnd(k + 1) - 0.5) * 8, phi, len * (0.85 + rnd(k + 2) * 0.4), 0.15, new THREE.Vector3(0.28 + rnd(k + 3) * 0.2, 0.1 + drop, 0.05), k % 2 ? tip : mat); k++; }
      for (let i = 0; i < 9; i++) strand(64 + (i % 3) * 3, -56 + i * 14, 0.52 + rnd(k + i) * 0.14, 0.12, new THREE.Vector3(Math.sin(((-56 + i * 14) * Math.PI) / 180) * 0.4, -1.15, 0.45), i % 2 ? mat : tip);   // fringe
      for (let i = 0; i < 7; i++) strand(18, 140 + i * 13, 0.7, 0.14, new THREE.Vector3(0, -1.0, -0.2), i % 2 ? tip : mat);                                                        // nape
      break;
    }
    case "heroMessy": { // the series hero: voluminous layered messy hair made of many tapered strands in two blues, bangs over the forehead, one tall tuft
      const light = new THREE.MeshStandardMaterial({ color: accentColor ?? "#58d6ff", roughness: 0.5, flatShading: true });
      const blade = (len: number, w: number) => { const g = new THREE.ConeGeometry(w, len, 4); g.translate(0, len / 2, 0); return g; };   // base at the origin, tip along +y
      let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      add(grp, cap(R + 0.05, 0.62, 14), mat, [0, 0.82, -0.02]);
      const put = (px: number, py: number, pz: number, dirx: number, diry: number, dirz: number, len: number, w: number, m: THREE.Material) => {
        const mesh = add(grp, blade(len, w), m, [px, py, pz], [0, 0, 0], [1, 1, 0.38]);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dirx, diry, dirz).normalize());
        // flatten each strand along the head surface: rotate the flat axis to face outward
        return mesh;
      };
      for (let k = 0; k < 26; k++) { // crown strands fan outward and up, alternating dark and light
        const a = (k / 26) * Math.PI * 2 + rnd() * 0.3, e = 0.35 + rnd() * 0.9, r0 = 0.5 * Math.cos(e * 0.6);
        const nx = Math.cos(a) * Math.cos(e), ny = Math.sin(e) + 0.25, nz = Math.sin(a) * Math.cos(e);
        put(Math.cos(a) * r0, 0.9 + Math.sin(e) * 0.35, Math.sin(a) * r0 - 0.02, nx, ny, nz, 0.55 + rnd() * 0.4, 0.17 + rnd() * 0.06, k % 3 ? mat : light);
      }
      for (let k = 0; k < 8; k++) { // bangs: strands falling over the forehead, tips pointing down-forward
        const x = -0.52 + k * 0.15; put(x, 1.05 - Math.abs(x) * 0.25, 0.52, x * 0.6, -0.8, 0.9, 0.5 + rnd() * 0.18, 0.14, k % 2 ? light : mat);
      }
      for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) put(sx * 0.62, 0.95 - k * 0.14, 0.12 - k * 0.08, sx * 0.9, -0.5, 0.15, 0.5 + rnd() * 0.2, 0.15, (k + (sx > 0 ? 1 : 0)) % 2 ? light : mat);   // side locks curving out
      for (let k = 0; k < 6; k++) put(-0.4 + k * 0.16, 0.95 - (k % 2) * 0.12, -0.55, (k - 2.5) * 0.15, -0.5, -0.9, 0.55, 0.15, k % 2 ? mat : light);                  // back
      put(0.05, 1.3, 0.12, 0.35, 1.0, 0.55, 0.7, 0.16, light); put(-0.12, 1.28, 0.0, -0.4, 1.0, 0.25, 0.55, 0.15, mat); put(0.25, 1.25, -0.05, 0.9, 0.8, 0.1, 0.5, 0.14, light);   // the tall tuft and two cowlicks
      break;
    }
    case "messyAnime": { // soft anime hair made of curved, tapering strands (tubes) over a snug dome; three tones for depth
      const smooth = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0 });
      const base = new THREE.Color(color), root = smooth(base.clone().offsetHSL(0, 0.04, -0.14).getStyle()), mid = smooth(color), tip = smooth(accentColor ?? base.clone().offsetHSL(0, -0.04, 0.12).getStyle());
      add(grp, cap(0.64, 0.5, 20), root, [0, 0.96, -0.02]);
      const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
      const strand = (pts: THREE.Vector3[], r0: number, m: THREE.Material) => {   // curved tube that tapers to a point
        const curve = new THREE.CatmullRomCurve3(pts), N = 14, K = 6, g = new THREE.TubeGeometry(curve, N, r0, K, false), pos = g.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i <= N; i++) { const c = curve.getPointAt(i / N), k = Math.pow(1 - i / N, 0.75) + 0.02; for (let j = 0; j <= K; j++) { const idx = i * (K + 1) + j; pos.setXYZ(idx, c.x + (pos.getX(idx) - c.x) * k, c.y + (pos.getY(idx) - c.y) * k, c.z + (pos.getZ(idx) - c.z) * k); } }
        g.computeVertexNormals(); const o = add(grp, g, m, [0, 0, 0]); return o;
      };
      let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const mats = [mid, tip, mid, root, tip, mid];
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2, r = 0.26 + rnd() * 0.2, dx = Math.cos(a), dz = Math.sin(a), len = 0.28 + rnd() * 0.3, up = 0.55 + rnd() * 0.35;
        strand([V(dx * r, 1.12, dz * r), V(dx * (r + len * 0.3), 1.12 + up * 0.55, dz * (r + len * 0.3)), V(dx * (r + len * 0.7), 1.12 + up, dz * (r + len * 0.7) - 0.04), V(dx * (r + len), 1.12 + up * 0.9, dz * (r + len) - 0.06)], 0.21 + rnd() * 0.06, mats[i % 6]); }
      for (let i = 0; i < 9; i++) { const t = -1 + (i / 8) * 2, x = t * 0.5, side = t * 0.12 + (rnd() - 0.5) * 0.08, ln = 0.16 + rnd() * 0.16;
        strand([V(x, 1.16, 0.4), V(x * 1.04, 1.12, 0.62), V(x * 1.08 + side, 1.02, 0.7), V(x * 1.12 + side * 2, 1.02 - ln, 0.7)], 0.17 + rnd() * 0.04, mats[(i + 1) % 6]); }
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const y = 1.02 - i * 0.1, z = -0.08 + i * 0.18;
        strand([V(sx * 0.52, y + 0.12, z), V(sx * 0.68, y, z + 0.02), V(sx * 0.74, y - 0.25, z + 0.02), V(sx * 0.7 + sx * 0.06, y - 0.5 - rnd() * 0.12, z - 0.02)], 0.17, mats[(i + 2) % 6]); }
      for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6 - 0.5) * 2.3, sx = Math.sin(a), cz = Math.cos(a);
        strand([V(sx * 0.46, 1.05, cz * 0.46), V(sx * 0.62, 0.9, cz * 0.62), V(sx * 0.66, 0.65, cz * 0.68), V(sx * 0.6, 0.38 - rnd() * 0.12, cz * 0.7)], 0.19, mats[i % 6]); }
      strand([V(-0.05, 1.12, 0.1), V(-0.12, 1.5, 0.05), V(-0.38, 1.78, 0.06), V(-0.72, 1.82, 0.1)], 0.24, tip);
      strand([V(0.15, 1.12, 0.0), V(0.28, 1.45, -0.05), V(0.5, 1.62, -0.05), V(0.75, 1.58, -0.02)], 0.2, mid);
      break;
    }
    case "messySpikes": { // glossy messy anime-style hair: dozens of broad, curled locks, dark roots to bright tips (color = body, accentColor = tips)
      const rootC = new THREE.Color(color).multiplyScalar(0.42), tipC = new THREE.Color(accentColor ?? color).lerp(new THREE.Color("#ffffff"), 0.2), midC = new THREE.Color(color);
      grp.scale.setScalar(1.12);
      const gl = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.05, side: THREE.DoubleSide });
      add(grp, cap(R + 0.05, 0.56, 18), new THREE.MeshStandardMaterial({ color: rootC.clone().lerp(midC, 0.35), roughness: 0.5 }), [0, 0.86, -0.01]);
      let sd = 23; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      const lock = (px: number, py: number, pz: number, dx: number, dy: number, dz: number, len: number, w: number, bend: number) => {
        const m = new THREE.Mesh(strand(len, w * 1.3, bend, rootC.clone().lerp(midC, 0.5), tipC), gl);
        m.position.set(px, py, pz); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize()); m.castShadow = true; grp.add(m);
      };
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rnd() * 0.4, r = 0.1 + rnd() * 0.25; lock(Math.cos(a) * r, 1.02, Math.sin(a) * r - 0.05, Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35, 0.42 + rnd() * 0.15, 0.3, (rnd() - 0.5) * 0.9); }         // dense inner volume
      for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + rnd() * 0.25, r = 0.3 + rnd() * 0.25, o = 0.7 + rnd() * 0.7; lock(Math.cos(a) * r, 1.0 + rnd() * 0.12, Math.sin(a) * r - 0.04, Math.cos(a) * o, 0.9, Math.sin(a) * o, 0.45 + rnd() * 0.25, 0.3, (rnd() > 0.5 ? 1 : -1) * (0.25 + rnd() * 0.35)); }   // flared crown
      for (let i = 0; i < 5; i++) lock(-0.12 + rnd() * 0.3, 1.14, -0.08 + rnd() * 0.2, -0.45 + rnd() * 0.4, 1, 0.05 + rnd() * 0.3, 0.52 + rnd() * 0.16, 0.3, 0.25 + rnd() * 0.4);                 // tall swept crest
      for (let i = 0; i < 18; i++) { const a = Math.PI * 0.5 + (i / 17) * Math.PI * 2; if (Math.cos(a) > 0.1 && Math.sin(a) > 0.0) continue; lock(Math.sin(a) * 0.56, 0.62 + rnd() * 0.42, Math.cos(a) * 0.56 - 0.02, Math.sin(a) * 1.0, -0.1 + rnd() * 0.5, Math.cos(a) * 1.0, 0.46 + rnd() * 0.22, 0.25, (rnd() - 0.5) * 0.8); }      // sides and back
      for (const sx of [-1, 1]) { lock(sx * 0.6, 0.66, 0.1, sx * 0.5, -1, 0.15, 0.42, 0.17, sx * 0.25); lock(sx * 0.58, 0.8, 0.3, sx * 0.4, -1, 0.5, 0.36, 0.16, sx * 0.2); }                  // sideburns
      for (let i = 0; i < 11; i++) { const x = -0.55 + (i / 10) * 1.1; lock(x, 1.1 - Math.abs(x) * 0.2, 0.46, x * 0.9, -0.42, 0.85, 0.3 + rnd() * 0.12, 0.2, (x > 0 ? 1 : -1) * (0.25 + rnd() * 0.35)); }   // fringe over the forehead
      break;
    }
    case "wavyLong": {
      add(grp, cap(R + 0.04, 0.48, 14), mat, [0, 0.9, 0]);
      for (let i = 0; i < 3; i++) {
        add(grp, box, mat, [0, 0.45 - i * 0.45, -0.42 - (i % 2) * 0.08], [0.06, 0, 0], [1.44, 0.56, 0.56]);
      }
      for (const sx of [-1, 1]) add(grp, box, mat, [sx * 0.62, 0.25, 0.18], [0, 0, sx * 0.06], [0.26, 1.35, 0.3]);
      break;
    }
  }

  // Modular 3D Hair Accessory (combines with ANY of the 30 hairstyles!)
  const accCol = accentColor ?? "#ff3b5c";
  const accMat = new THREE.MeshStandardMaterial({ color: accCol, roughness: 0.4 });
  switch (accessory) {
    case "headband": {
      add(grp, new THREE.TorusGeometry(0.64, 0.06, 8, 24), accMat, [0, 0.92, 0], [Math.PI / 2, 0, 0]);
      add(grp, box, accMat, [0.25, 0.92, -0.66], [0.2, 0.3, 0.4], [0.12, 0.35, 0.06]);
      add(grp, box, accMat, [-0.15, 0.92, -0.66], [0.2, -0.3, -0.4], [0.12, 0.35, 0.06]);
      break;
    }
    case "cap": {
      add(grp, cap(0.69, 0.44, 14), accMat, [0, 0.94, 0]);
      add(grp, new THREE.CylinderGeometry(0.68, 0.68, 0.06, 14, 1, false, -0.9, 1.8), accMat, [0, 0.94, 0.24], [0.1, 0, 0]);
      break;
    }
    case "beanie": {
      add(grp, cap(0.7, 0.54, 14), accMat, [0, 0.92, 0]);
      add(grp, new THREE.TorusGeometry(0.68, 0.08, 8, 20), accMat, [0, 0.94, 0], [Math.PI / 2, 0, 0]);
      break;
    }
    case "crown": {
      const gold = new THREE.MeshStandardMaterial({ color: accentColor ?? "#ffd32a", metalness: 0.6, roughness: 0.25 });
      add(grp, new THREE.CylinderGeometry(0.46, 0.42, 0.24, 10), gold, [0, 1.32, 0]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        add(grp, new THREE.ConeGeometry(0.11, 0.26, 4), gold, [Math.cos(a) * 0.4, 1.52, Math.sin(a) * 0.4]);
      }
      break;
    }
    case "headphones": {
      const dark = new THREE.MeshStandardMaterial({ color: accentColor ?? "#22252e", roughness: 0.4 });
      add(grp, new THREE.TorusGeometry(0.72, 0.06, 8, 22, Math.PI), dark, [0, 0.72, 0]);
      for (const sx of [-1, 1]) {
        add(grp, new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12), dark, [sx * 0.68, 0.62, 0], [0, 0, Math.PI / 2]);
      }
      break;
    }
    case "halo": {
      const glow = new THREE.MeshStandardMaterial({ color: accentColor ?? "#ffe66d", emissive: accentColor ?? "#ffd23f", emissiveIntensity: 1.4, roughness: 0.2 });
      add(grp, new THREE.TorusGeometry(0.48, 0.06, 8, 24), glow, [0, 1.65, 0], [Math.PI / 2, 0, 0]);
      break;
    }
    case "catEars": {
      const inner = new THREE.MeshStandardMaterial({ color: "#ff8fb1", roughness: 0.6 });
      for (const sx of [-1, 1]) {
        add(grp, new THREE.ConeGeometry(0.18, 0.36, 4), accMat, [sx * 0.42, 1.4, 0.05], [0, 0, -sx * 0.25]);
        add(grp, new THREE.ConeGeometry(0.1, 0.2, 4), inner, [sx * 0.42, 1.37, 0.1], [0, 0, -sx * 0.25]);
      }
      break;
    }
    case "visor": {
      const glass = new THREE.MeshStandardMaterial({ color: accentColor ?? "#00f2ff", emissive: accentColor ?? "#00d2ff", emissiveIntensity: 0.6, roughness: 0.15, transparent: true, opacity: 0.85 });
      add(grp, box, glass, [0, 0.7, 0.62], [0, 0, 0], [1.1, 0.26, 0.12]);
      break;
    }
    case "glasses": {
      const frame = new THREE.MeshStandardMaterial({ color: accentColor ?? "#1d1f26", roughness: 0.3 });
      for (const sx of [-1, 1]) {
        add(grp, box, frame, [sx * 0.26, 0.68, 0.62], [0, 0, 0], [0.38, 0.24, 0.06]);
      }
      add(grp, box, frame, [0, 0.7, 0.62], [0, 0, 0], [0.2, 0.05, 0.05]);
      break;
    }
    case "ninjaMask": {
      add(grp, new THREE.CylinderGeometry(0.62, 0.61, 0.48, 16), accMat, [0, 0.28, 0]);
      break;
    }
    case "horns": {
      const hornMat = new THREE.MeshStandardMaterial({ color: accentColor ?? "#ff4757", roughness: 0.35 });
      for (const sx of [-1, 1]) {
        add(grp, new THREE.ConeGeometry(0.14, 0.48, 6), hornMat, [sx * 0.42, 1.38, 0.12], [0.25, 0, -sx * 0.35]);
      }
      break;
    }
    case "wizardHat": {
      add(grp, new THREE.CylinderGeometry(1.05, 1.05, 0.08, 16), accMat, [0, 1.15, 0]);
      add(grp, new THREE.ConeGeometry(0.62, 1.1, 12), accMat, [0, 1.68, -0.05], [-0.12, 0, 0]);
      break;
    }
  }

  return grp;
};
