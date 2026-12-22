// Things a character can hold. Built in item space (origin = where the hand grips, +y = up) and mounted on a hand anchor.
//   grip "fwd":  for an arm held forward (clips lookPhone, drink, eat, presentPlate, pointForward, aim ...): the item stands up in the hand.
//   grip "down": for an arm hanging at the side (or raised straight up): the item hangs from / rises out of the fist.
import * as THREE from "three";
import type { PROP_NAMES } from "../../schema/shots";

type Name = (typeof PROP_NAMES)[number];
const m = (color: string, rough = 0.6, glow = 0, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...(glow ? { emissive: new THREE.Color(color), emissiveIntensity: glow } : {}) });
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
  const o = new THREE.Mesh(geo, mat); o.position.set(...pos); o.rotation.set(...rot); o.castShadow = true; g.add(o); return o;
};
const B = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
const C = (rt: number, rb: number, h: number, s = 14) => new THREE.CylinderGeometry(rt, rb, h, s);
const S = (r: number, s = 12) => new THREE.SphereGeometry(r, s, Math.max(5, s - 4));
const DEFAULT_GRIP: Record<string, "fwd" | "down"> = { phone: "fwd", book: "fwd", cup: "fwd", plate: "fwd", microphone: "fwd", flower: "fwd", ball: "fwd", wand: "fwd", umbrella: "down", sword: "down", torch: "down", lantern: "down", suitcase: "down", spear: "down" };

export const makeProp = (name: Name, color?: string, grip?: "fwd" | "down"): THREE.Group => {
  const g = new THREE.Group(), item = new THREE.Group();
  switch (name) {
    case "phone": add(item, B(0.8, 1.5, 0.12), m(color ?? "#1c1f26", 0.35), [0, 0.35, 0]); add(item, new THREE.PlaneGeometry(0.68, 1.34), m("#7fd0ff", 0.3, 0.9), [0, 0.35, -0.065], [0, Math.PI, 0]); add(item, S(0.06, 6), m("#0a0a0a"), [0.22, 0.95, 0.07]); break;
    case "book": add(item, B(1.5, 1.9, 0.3), m(color ?? "#c1121f", 0.7), [0, 0.5, 0]); add(item, B(1.38, 1.78, 0.22), m("#f4efe2", 0.9), [0.05, 0.5, 0.02]); add(item, B(0.12, 1.9, 0.34), m("#7a0c14", 0.7), [-0.72, 0.5, 0]); add(item, B(0.8, 0.1, 0.02), m("#f2c14e", 0.4, 0.3), [0.1, 0.9, -0.16]); break;
    case "cup": add(item, C(0.4, 0.3, 0.95), m(color ?? "#f4f1ea", 0.4), [0, 0.45, 0]); add(item, C(0.34, 0.34, 0.04), m("#5c3a22", 0.5), [0, 0.9, 0]); add(item, B(0.35, 0.45, 0.1), m(color ?? "#f4f1ea", 0.4), [0.5, 0.5, 0]); break;
    case "plate": add(item, C(1.0, 0.7, 0.14, 20), m("#f8f8f8", 0.3), [0, 0, 0]); add(item, C(0.6, 0.6, 0.2), m("#d9a45b", 0.8), [0, 0.18, 0]); add(item, C(0.64, 0.64, 0.14), m("#5c3a22", 0.8), [0, 0.35, 0]); add(item, C(0.66, 0.66, 0.06), m("#4caf50", 0.8), [0, 0.45, 0]); add(item, S(0.6, 12), m("#e0b36a", 0.8), [0, 0.55, 0]).scale.set(1, 0.55, 1); break;
    case "microphone": add(item, C(0.13, 0.11, 1.6), m("#1c1f26", 0.4, 0, 0.4), [0, 0.5, 0]); add(item, S(0.36, 12), m("#c9ccd1", 0.3, 0, 0.7), [0, 1.5, 0]); add(item, C(0.37, 0.37, 0.12, 12), m("#1c1f26"), [0, 1.2, 0]); break;
    case "flower": add(item, C(0.05, 0.05, 2.4, 6), m("#3f9a4f"), [0, 1.0, 0]); add(item, S(0.26, 8), m("#f7d038", 0.5), [0, 2.3, 0]); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; add(item, S(0.26, 8), m(color ?? "#e63946", 0.6), [Math.cos(a) * 0.38, 2.3, Math.sin(a) * 0.38]).scale.set(1, 0.5, 1); } add(item, B(0.5, 0.1, 0.2), m("#2e7d3e"), [0.3, 1.2, 0], [0, 0, 0.5]); break;
    case "ball": add(item, S(0.65, 16), m(color ?? "#f4f1ea", 0.55), [0, 0.5, 0]); add(item, new THREE.TorusGeometry(0.65, 0.04, 6, 24), m("#16181c"), [0, 0.5, 0], [Math.PI / 2, 0, 0]); add(item, new THREE.TorusGeometry(0.65, 0.04, 6, 24), m("#16181c"), [0, 0.5, 0], [0, 0, 0]); break;
    case "wand": add(item, C(0.07, 0.09, 2.4, 8), m("#3b2a1c", 0.6), [0, 0.8, 0]); add(item, new THREE.IcosahedronGeometry(0.24, 0), m(color ?? "#ffd84a", 0.3, 1.6), [0, 2.15, 0]); add(item, C(0.1, 0.1, 0.4, 8), m("#c9a227", 0.4, 0, 0.6), [0, 0.1, 0]); break;
    case "umbrella": add(item, C(0.06, 0.06, 4.2, 8), m("#2b2b30", 0.4, 0, 0.5), [0, 1.4, 0]); add(item, new THREE.ConeGeometry(2.5, 1.0, 10), m(color ?? "#e63946", 0.7), [0, 3.4, 0]); add(item, C(0.04, 0.04, 0.4, 6), m("#2b2b30"), [0, 4.1, 0]); add(item, new THREE.TorusGeometry(0.2, 0.05, 6, 12, Math.PI), m("#2b2b30"), [0.2, -0.7, 0], [0, 0, Math.PI]); break;
    case "sword": add(item, B(0.3, 3.1, 0.07), m("#d9dde3", 0.25, 0, 0.9), [0, 1.95, 0]); add(item, B(1.2, 0.2, 0.28), m("#c9a227", 0.35, 0, 0.7), [0, 0.38, 0]); add(item, C(0.1, 0.1, 0.7, 8), m("#5c3a22", 0.7), [0, 0, 0]); add(item, S(0.16, 8), m("#c9a227", 0.35, 0, 0.7), [0, -0.42, 0]); add(item, B(0.1, 3, 0.09), m("#ffffff", 0.2, 0.15, 0.9), [0.06, 1.95, 0]); break;
    case "torch": { add(item, C(0.14, 0.11, 2.6, 8), m("#5c3a22", 0.9), [0, 0.8, 0]); add(item, C(0.3, 0.17, 0.5, 8), m("#2b2b30", 0.8), [0, 2.0, 0]); add(item, new THREE.ConeGeometry(0.4, 1.2, 8), m("#ff7a18", 0.5, 1.6), [0, 2.8, 0]); add(item, new THREE.ConeGeometry(0.22, 0.8, 8), m("#ffd84a", 0.5, 2.0), [0, 2.65, 0]); const l = new THREE.PointLight("#ff9a3c", 35, 16, 1.6); l.position.set(0, 3.0, 0.3); item.add(l); break; }
    case "lantern": add(item, new THREE.TorusGeometry(0.4, 0.04, 6, 14, Math.PI), m("#2b2b30", 0.4, 0, 0.6), [0, 0.1, 0]); add(item, C(0.2, 0.42, 0.25, 4), m("#2b2b30", 0.5, 0, 0.5), [0, -0.1, 0]); add(item, B(0.62, 0.95, 0.62), m("#ffcf6b", 0.4, 1.3), [0, -0.75, 0]); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(item, B(0.07, 1.0, 0.07), m("#2b2b30", 0.5, 0, 0.5), [x * 0.33, -0.75, z * 0.33]); add(item, B(0.8, 0.14, 0.8), m("#2b2b30", 0.5, 0, 0.5), [0, -1.3, 0]); break;
    case "suitcase": add(item, B(1.9, 1.35, 0.55), m(color ?? "#8a4b2a", 0.6), [0, -1.05, 0]); add(item, B(1.95, 0.08, 0.6), m("#3b2a1c"), [0, -1.05, 0]); add(item, B(0.7, 0.09, 0.09), m("#2b2b30", 0.4, 0, 0.6), [0, -0.3, 0]); for (const s of [-1, 1]) add(item, B(0.14, 0.2, 0.62), m("#c9a227", 0.35, 0, 0.7), [s * 0.55, -1.05, 0]); break;
    default: break;   // "spear" is built in reel.ts
  }
  const mode = grip ?? DEFAULT_GRIP[name] ?? "fwd";
  if (mode === "fwd") { item.rotation.x = Math.PI / 2; item.position.set(0, -0.25, 0.0); } else { item.position.set(0, -0.15, 0); }
  g.add(item); return g;
};
