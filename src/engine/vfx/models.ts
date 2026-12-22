// Detailed blocky 3D animals & props for vfx "models"
// Kinds: dog, cat, horse, bird, car, bike, tree, phone, laptop, chest, campfire, umbrella
import * as THREE from "three";

const M = (color: string, roughness = 0.85, glow = 0) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness,
    ...(glow > 0 ? { emissive: new THREE.Color(color), emissiveIntensity: glow } : {}),
  });

const box = (g: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(THREE.MathUtils.degToRad(rx), THREE.MathUtils.degToRad(ry), THREE.MathUtils.degToRad(rz));
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
};

const cyl = (g: THREE.Group, r: number, h: number, x: number, y: number, z: number, mat: THREE.Material, rx = 0, rz = 0) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), mat);
  m.position.set(x, y, z);
  if (rx || rz) m.rotation.set(THREE.MathUtils.degToRad(rx), 0, THREE.MathUtils.degToRad(rz));
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
};

export const buildDetailedModel = (kind: string, color?: string): THREE.Group => {
  const g = new THREE.Group();
  const eye = M("#14161a", 0.5);

  if (kind === "dog") {
    const fur = M(color ?? "#a86e3b"), dark = M("#5c3a1e"), nose = M("#18181c"), collar = M("#d63b3b");
    for (const [lx, lz] of [[-0.32, 0.48], [0.32, 0.48], [-0.32, -0.48], [0.32, -0.48]]) box(g, 0.24, 0.55, 0.24, lx, 0.275, lz, fur);
    box(g, 0.86, 0.65, 1.35, 0, 0.82, 0, fur);
    box(g, 0.68, 0.22, 0.25, 0, 1.05, 0.58, collar);
    box(g, 0.72, 0.68, 0.72, 0, 1.38, 0.78, fur);
    box(g, 0.36, 0.28, 0.32, 0, 1.24, 1.22, dark);
    box(g, 0.16, 0.12, 0.1, 0, 1.33, 1.38, nose);
    box(g, 0.18, 0.36, 0.22, -0.42, 1.38, 0.72, dark, 0, 0, 12);
    box(g, 0.18, 0.36, 0.22, 0.42, 1.38, 0.72, dark, 0, 0, -12);
    box(g, 0.1, 0.1, 0.05, -0.18, 1.48, 1.15, eye);
    box(g, 0.1, 0.1, 0.05, 0.18, 1.48, 1.15, eye);
    box(g, 0.16, 0.16, 0.55, 0, 1.05, -0.82, fur, 35, 0, 0);
  } else if (kind === "cat") {
    const fur = M(color ?? "#3a3e4a"), belly = M("#e6e2dc"), nose = M("#e88ca0");
    for (const [lx, lz] of [[-0.24, 0.42], [0.24, 0.42], [-0.24, -0.42], [0.24, -0.42]]) box(g, 0.18, 0.48, 0.18, lx, 0.24, lz, fur);
    box(g, 0.68, 0.52, 1.12, 0, 0.7, 0, fur);
    box(g, 0.46, 0.2, 0.7, 0, 0.56, 0.05, belly);
    box(g, 0.6, 0.56, 0.58, 0, 1.18, 0.62, fur);
    box(g, 0.18, 0.24, 0.14, -0.2, 1.56, 0.58, fur);
    box(g, 0.18, 0.24, 0.14, 0.2, 1.56, 0.58, fur);
    box(g, 0.1, 0.08, 0.06, 0, 1.12, 0.92, nose);
    box(g, 0.09, 0.09, 0.05, -0.15, 1.24, 0.92, M("#f5d742", 0.4, 0.4));
    box(g, 0.09, 0.09, 0.05, 0.15, 1.24, 0.92, M("#f5d742", 0.4, 0.4));
    box(g, 0.13, 0.75, 0.13, 0, 1.18, -0.62, fur, -22, 0, 0);
  } else if (kind === "horse") {
    const coat = M(color ?? "#7a4626"), mane = M("#261810"), hoof = M("#1c1c20");
    for (const [lx, lz] of [[-0.55, 1.05], [0.55, 1.05], [-0.55, -1.05], [0.55, -1.05]]) {
      box(g, 0.34, 1.55, 0.34, lx, 0.92, lz, coat);
      box(g, 0.36, 0.28, 0.36, lx, 0.14, lz, hoof);
    }
    box(g, 1.45, 1.25, 2.7, 0, 2.2, 0, coat);
    box(g, 0.75, 1.5, 0.85, 0, 3.05, 1.15, coat, 24, 0, 0);
    box(g, 0.26, 1.4, 0.32, 0, 3.15, 0.75, mane, 24, 0, 0);
    box(g, 0.7, 0.72, 1.25, 0, 3.72, 1.65, coat, 15, 0, 0);
    box(g, 0.22, 1.35, 0.26, 0, 1.95, -1.5, mane, -18, 0, 0);
  } else if (kind === "bird") {
    const body = M(color ?? "#3b8ad9"), wing = M("#2967a6"), beak = M("#f2b632");
    box(g, 0.55, 0.48, 0.78, 0, 0.52, 0, body);
    box(g, 0.14, 0.34, 0.52, -0.34, 0.54, -0.05, wing);
    box(g, 0.14, 0.34, 0.52, 0.34, 0.54, -0.05, wing);
    box(g, 0.42, 0.38, 0.42, 0, 0.86, 0.34, body);
    box(g, 0.18, 0.14, 0.26, 0, 0.82, 0.64, beak);
    box(g, 0.08, 0.28, 0.08, -0.14, 0.14, 0, beak);
    box(g, 0.08, 0.28, 0.08, 0.14, 0.14, 0, beak);
  } else if (kind === "car") {
    const paint = M(color ?? "#d63b3b", 0.45), glass = M("#8ec8f2", 0.2), tire = M("#181a1f"), hub = M("#bfc6d1"), light = M("#fff2b2", 0.2, 0.9), tail = M("#ff3b30", 0.2, 0.8);
    box(g, 3.6, 1.15, 7.2, 0, 1.05, 0, paint);
    box(g, 3.1, 1.1, 3.6, 0, 2.15, -0.2, paint);
    box(g, 2.8, 0.85, 3.7, 0, 2.15, -0.2, glass);
    for (const [wx, wz] of [[-1.85, 2.2], [1.85, 2.2], [-1.85, -2.2], [1.85, -2.2]]) {
      cyl(g, 0.62, 0.45, wx, 0.62, wz, tire, 0, 90);
      cyl(g, 0.32, 0.48, wx, 0.62, wz, hub, 0, 90);
    }
    box(g, 0.65, 0.35, 0.15, -1.1, 1.1, 3.62, light);
    box(g, 0.65, 0.35, 0.15, 1.1, 1.1, 3.62, light);
    box(g, 0.65, 0.35, 0.15, -1.1, 1.1, -3.62, tail);
    box(g, 0.65, 0.35, 0.15, 1.1, 1.1, -3.62, tail);
  } else if (kind === "bike") {
    const frame = M(color ?? "#3085d6", 0.5), tire = M("#1c1e24"), seat = M("#382b24");
    cyl(g, 0.72, 0.22, 0, 0.72, 1.35, tire, 0, 90);
    cyl(g, 0.72, 0.22, 0, 0.72, -1.35, tire, 0, 90);
    box(g, 0.16, 0.16, 2.5, 0, 1.15, 0, frame);
    box(g, 0.16, 1.25, 0.16, 0, 1.45, 1.05, frame, -15, 0, 0);
    box(g, 1.35, 0.14, 0.14, 0, 2.05, 0.9, frame);
    box(g, 0.48, 0.18, 0.65, 0, 1.52, -0.55, seat);
  } else if (kind === "tree") {
    const trunk = M("#634128"), leaf1 = M(color ?? "#3e7838"), leaf2 = M("#4d8f44");
    box(g, 1.3, 4.2, 1.3, 0, 2.1, 0, trunk);
    box(g, 5.2, 2.8, 5.2, 0, 5.1, 0, leaf1);
    box(g, 3.8, 2.2, 3.8, 0, 7.2, 0, leaf2);
    box(g, 2.2, 1.5, 2.2, 0, 8.7, 0, leaf1);
  } else if (kind === "phone") {
    box(g, 0.95, 1.75, 0.14, 0, 0.88, 0, M(color ?? "#232730", 0.4));
    box(g, 0.82, 1.52, 0.16, 0, 0.88, 0.01, M("#58b4ff", 0.2, 0.85));
  } else if (kind === "laptop") {
    box(g, 1.8, 0.12, 1.25, 0, 0.06, 0, M(color ?? "#9aa2ad", 0.45));
    box(g, 1.8, 1.15, 0.1, 0, 0.64, -0.62, M(color ?? "#9aa2ad", 0.45), -15, 0, 0);
    box(g, 1.62, 0.96, 0.12, 0, 0.64, -0.6, M("#4ca8ff", 0.2, 0.7), -15, 0, 0);
  } else if (kind === "chest") {
    const wood = M(color ?? "#7a4b28"), gold = M("#f0b830", 0.35, 0.15);
    box(g, 2.4, 1.15, 1.6, 0, 0.58, 0, wood);
    box(g, 2.46, 0.55, 1.66, 0, 1.38, 0, wood);
    box(g, 0.24, 1.72, 1.72, -0.82, 0.86, 0, gold);
    box(g, 0.24, 1.72, 1.72, 0.82, 0.86, 0, gold);
    box(g, 0.42, 0.48, 0.2, 0, 1.12, 0.84, gold);
  } else if (kind === "campfire") {
    const log = M("#4d301d"), stone = M("#6b6d75"), ember = M("#ff6a1a", 0.3, 0.95);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      box(g, 0.55, 0.42, 0.55, Math.cos(a) * 1.15, 0.21, Math.sin(a) * 1.15, stone);
    }
    box(g, 1.9, 0.34, 0.34, 0, 0.28, 0, log, 0, 35, 12);
    box(g, 1.9, 0.34, 0.34, 0, 0.28, 0, log, 0, -40, -12);
    box(g, 0.75, 0.45, 0.75, 0, 0.35, 0, ember);
  } else if (kind === "umbrella") {
    const pole = M("#383c45"), top = M(color ?? "#3a7bd5");
    cyl(g, 0.08, 3.2, 0, 1.6, 0, pole);
    box(g, 2.8, 0.24, 2.8, 0, 3.15, 0, top);
    box(g, 1.9, 0.26, 1.9, 0, 3.35, 0, top);
  } else {
    box(g, 1, 1, 1, 0, 0.5, 0, M(color ?? "#8a7a6a"));
  }
  return g;
};
