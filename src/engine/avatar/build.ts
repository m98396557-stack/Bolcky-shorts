// The blocky avatar: six rigid parts, measured on the reference (reconstruction report B, section 1).
// Units are studs. Feet at y = 0, facing +Z. "L" = the left of the character = +X.
//   legs 1x2x1 (y 0..2), torso 2x2x1 (y 2..4), arms 1x2x1 hanging from the torso top corners,
//   head = rounded cylinder r 0.6, 1.2 tall, sitting on the torso with no neck. Box edges are softly bevelled by default (cast option bevel: 0 = hard edges).
//   Arms end in a separate hand block (skin or glove colour) with a thumb and a cuff ring; legs end in a separate shoe with a sole (cast option hands: "merged" = old single-box arms).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { CharacterDef } from "../../schema/cast";
import type { Pose } from "../anim/clips";
import { faceKey, type FaceOpts } from "./faces";
import { buildHair } from "./hair";
import { armSide, headTexture, legSide, torsoFront, torsoSide } from "./outfits";

const HEAD_PROFILE: [number, number][] = [[0, 0], [0.36, 0], [0.52, 0.06], [0.59, 0.18], [0.6, 0.3], [0.6, 0.92], [0.57, 1.06], [0.48, 1.16], [0.32, 1.2], [0, 1.2]];
let HEAD: THREE.BufferGeometry | null = null;
export const headGeometry = () => {
  if (HEAD) return HEAD;
  // phiStart = -PI puts u = 0.5 at the front (+Z); v is remapped to be linear in height
  HEAD = new THREE.LatheGeometry(HEAD_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 40, -Math.PI, Math.PI * 2);
  const pos = HEAD.getAttribute("position"), uv = HEAD.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / 1.2);
  HEAD.computeVertexNormals();
  return HEAD;
};
const geoCache = new Map<string, THREE.BufferGeometry>();
/** a box with softly rounded edges (bevel r studs); r = 0 gives a plain box. Cached: avatars share geometry. */
const rbox = (w: number, h: number, d: number, r: number) => {
  const key = `${w}|${h}|${d}|${r}`; let g = geoCache.get(key);
  if (!g) { g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01)) : new THREE.BoxGeometry(w, h, d); geoCache.set(key, g); }
  return g;
};
const ROUGH = 0.62; // a little plastic sheen, like Roblox videos (the original reference was fully matte: 0.85)
const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: ROUGH, metalness: 0, ...o });
const d2r = Math.PI / 180;

export class Avatar {
  readonly root = new THREE.Group(); // place and yaw this
  private lean = new THREE.Group(); // whole body: torsoPitch (about the feet), spinPitch/spinRoll (about the body centre), rootX/Y/Z, rootYaw
  private upper = new THREE.Group(); // torso, arms, head: pivots at the waist (waistPitch / waistRoll / waistYaw); the legs stay in `lean`
  private head = new THREE.Group();
  private shoulder: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private hip: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private headMat: THREE.MeshStandardMaterial;
  private expression = "";

  constructor(readonly def: CharacterDef, expression = "neutralTalk") {
    const { skin, outfit } = def;
    this.root.add(this.lean);
    this.upper.position.set(0, 2, 0);   // the waist; everything in `upper` is positioned relative to it (y values are the old ones minus 2)
    this.lean.add(this.upper);
    const shadow = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; return m; };

    const bevel = def.bevel ?? 0.09, split = (def.hands ?? "split") === "split";
    const shade = (hex: string, dl: number) => new THREE.Color(hex).offsetHSL(0, 0, dl).getStyle();
    // torso material order: +x, -x, +y, -y, +z (front), -z
    const side = mat({ map: torsoSide(outfit.torso) }), top = mat({ color: outfit.torso.color });
    const torso = shadow(new THREE.Mesh(rbox(2, 2, 1, bevel), [side, side, top, top, mat({ map: torsoFront(outfit.torso) }), side]));
    torso.position.y = 1;
    this.upper.add(torso);

    const sleeveColor = outfit.sleeves?.color ?? outfit.torso.color, sleeveLen = outfit.sleeves?.length ?? 1;
    const armM = mat({ map: armSide(outfit, skin) }), armTop = mat({ color: sleeveColor }), hand = mat({ color: def.gloves ?? skin, roughness: 0.55 });
    const legM = mat({ map: legSide(outfit, skin) }), legTop = mat({ color: outfit.legs.color }), sole = mat({ color: outfit.legs.shoes ?? "#0c0a0e" });
    const shoeM = mat({ color: outfit.legs.shoes ?? "#0c0a0e", roughness: 0.5 }), soleM = mat({ color: "#f2f2f2", roughness: 0.7 }), cuffM = mat({ color: outfit.sleeves?.cuff ?? shade(sleeveColor, -0.12) });
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      // shoulder pivot at the top corner of the torso; the arm hangs outside it
      this.shoulder[s].position.set(sx * 1, 2, 0);
      this.shoulder[s].rotation.order = "YZX";   // pitch first, then roll, then yaw (a forward arm swings in the horizontal plane); identical to the old ZXY while yaw = 0
      if (split) {
        // sleeve 1.55 long, then a separate hand block (narrower, so it reads as a hand and not as more sleeve) with a thumb; total length stays 2 studs
        const sleeve = shadow(new THREE.Mesh(rbox(1, 1.56, 1, bevel), [armM, armM, armTop, armTop, armM, armM]));
        sleeve.position.set(sx * 0.5, -0.78, 0); this.shoulder[s].add(sleeve);
        if (sleeveLen >= 0.85) { const cuff = shadow(new THREE.Mesh(rbox(1.07, 0.15, 1.07, 0.05), cuffM)); cuff.position.set(sx * 0.5, -1.5, 0); this.shoulder[s].add(cuff); }
        const palm = shadow(new THREE.Mesh(rbox(0.84, 0.64, 0.84, 0.12), hand)); palm.position.set(sx * 0.5, -1.68, 0); this.shoulder[s].add(palm);
        const thumb = shadow(new THREE.Mesh(rbox(0.24, 0.36, 0.26, 0.07), hand)); thumb.position.set(sx * 0.5 - sx * 0.46, -1.62, 0.26); this.shoulder[s].add(thumb);
      } else {
        const arm = shadow(new THREE.Mesh(rbox(1, 2, 1, bevel), [armM, armM, armTop, hand, armM, armM]));
        arm.position.set(sx * 0.5, -1, 0); this.shoulder[s].add(arm);
      }
      this.upper.add(this.shoulder[s]);
      this.hip[s].position.set(sx * 0.5, 2, 0);
      if (split) {
        // trousers 1.62 long, then a separate shoe (toe forward) with a white sole
        const pants = shadow(new THREE.Mesh(rbox(0.975, 1.62, 1, bevel), [legM, legM, legTop, legTop, legM, legM]));
        pants.position.y = -0.81; this.hip[s].add(pants);
        const shoe = shadow(new THREE.Mesh(rbox(0.96, 0.56, 1.34, 0.13), shoeM)); shoe.position.set(0, -1.72, 0.17); this.hip[s].add(shoe);
        const sl = shadow(new THREE.Mesh(rbox(0.98, 0.12, 1.36, 0.05), soleM)); sl.position.set(0, -1.94, 0.17); this.hip[s].add(sl);
      } else {
        const leg = shadow(new THREE.Mesh(rbox(0.975, 2, 1, bevel), [legM, legM, legTop, sole, legM, legM]));
        leg.position.y = -1; this.hip[s].add(leg);
      }
      this.lean.add(this.hip[s]);
    }

    this.head.position.set(0, 1.96, 0);
    this.headMat = mat({ roughness: 0.7 });
    this.head.add(shadow(new THREE.Mesh(headGeometry(), this.headMat)));
    this.head.add(buildHair(def.hair.style, def.hair.color, def.hair.accessory ?? "none", def.hair.accentColor));
    const acc = outfit.accessory ?? "none";
    const accMat = mat({ color: outfit.accessoryColor ?? "#e63946", roughness: 0.45 });
    if (acc === "cape") {
      const cape = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.5, 0.12), accMat));
      cape.position.set(0, 0.75, -0.58); cape.rotation.x = 0.08;
      this.upper.add(cape);
    } else if (acc === "backpack") {
      const pack = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.55, 0.65), accMat));
      pack.position.set(0, 1.05, -0.82);
      this.upper.add(pack);
    } else if (acc === "scarf") {
      const scarf = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 1.2), accMat));
      scarf.position.set(0, 1.96, 0);
      this.upper.add(scarf);
    } else if (acc === "belt") {
      const belt = shadow(new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.24, 1.08), accMat));
      belt.position.set(0, 0.15, 0);
      this.upper.add(belt);
    } else if (acc === "watch") {
      const watch = shadow(new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 1.06), accMat));
      watch.position.set(-0.5, -1.68, 0);
      this.shoulder.R.add(watch);
    } else if (acc === "wings") {
      for (const sx of [-1, 1]) { const w = new THREE.Group(); for (let k = 0; k < 4; k++) { const f = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.5 - k * 0.2, 0.08), accMat)); f.position.set(sx * (0.28 + k * 0.3), 0.4 - k * 0.1, 0); f.rotation.z = -sx * (0.3 + k * 0.12); w.add(f); } w.position.set(sx * 0.3, 1.1, -0.72); w.rotation.y = sx * 0.4; this.upper.add(w); }
    } else if (acc === "tail") {
      for (let k = 0; k < 6; k++) { const t = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.24 - k * 0.02, 8, 6), accMat)); t.position.set(0, -0.15 + 0.045 * k * k * 0.5, -0.62 - k * 0.3); this.upper.add(t); }
    } else if (acc === "jetpack") {
      const metal = mat({ color: "#9aa3ad", roughness: 0.35, metalness: 0.6 }), fire = mat({ color: "#ff8a1f", emissive: "#ff6a00", emissiveIntensity: 1.5, roughness: 0.4 });
      for (const sx of [-1, 1]) { const c = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.4, 12), metal)); c.position.set(sx * 0.42, 1.1, -0.8); this.upper.add(c); const n = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 10), accMat)); n.position.set(sx * 0.42, 0.28, -0.8); n.rotation.x = Math.PI; this.upper.add(n); const f = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.6, 8), fire); f.position.set(sx * 0.42, -0.1, -0.8); f.rotation.x = Math.PI; this.upper.add(f); }
      this.upper.add(Object.assign(shadow(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.3), metal)), { position: new THREE.Vector3(0, 1.3, -0.8) }));
    } else if (acc === "shoulderBag") {
      const strap = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 0.05), accMat)); strap.position.set(0, 1, 0.53); strap.rotation.z = 0.62; this.upper.add(strap);
      const bag = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.8, 0.42), accMat)); bag.position.set(-1.12, 0.1, 0.1); this.upper.add(bag); const flap = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.3, 0.46), mat({ color: "#222", roughness: 0.6 }))); flap.position.set(-1.12, 0.38, 0.1); this.upper.add(flap);
    } else if (acc === "medal") {
      const gold = mat({ color: "#e6b422", roughness: 0.25, metalness: 0.8 }); const ribbon = mat({ color: outfit.accessoryColor ?? "#2a6fdb", roughness: 0.6 });
      for (const sx of [-1, 1]) { const r = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.6, 0.04), ribbon)); r.position.set(sx * 0.15, 1.72, 0.52); r.rotation.z = -sx * 0.3; this.upper.add(r); }
      const d = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 16), gold)); d.position.set(0, 1.3, 0.53); d.rotation.x = Math.PI / 2; this.upper.add(d);
    }
    this.upper.add(this.head);
    this.setExpression(expression);
  }

  /** hide everything but the head (used by the expression sheet) */
  showOnlyHead() {
    for (const c of this.lean.children) c.visible = c === this.upper;
    for (const c of this.upper.children) c.visible = c === this.head;
  }

  /** swap the whole face decal (instant, as in the reference) */
  setExpression(name: string, opts?: FaceOpts) {
    const o = { ...opts, style: this.def.face };
    const key = faceKey(name, o);
    if (key === this.expression) return;
    this.expression = key;
    this.headMat.map = headTexture(this.def.skin, name, o);
    this.headMat.needsUpdate = true;
  }

  /** apply a pose (degrees). Missing channels are 0 = rest.
   *  Channels: rootX rootY rootZ (studs, character space) | rootYaw (spin on the spot) | torsoPitch rootRoll (whole body about the FEET)
   *  | spinPitch spinRoll (whole body about its CENTRE: flips, cartwheels, lying down) | waistPitch waistRoll waistYaw (upper body about the waist)
   *  | headPitch headYaw headRoll | L./R.shoulderPitch shoulderRoll shoulderYaw (yaw + = hand swings inward) | L./R.hipPitch hipRoll (roll + = leg out to the side) */
  setPose(p: Pose) {
    const v = (k: string) => p[k] ?? 0;
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      const pitch = v(`${s}.shoulderPitch`), roll = v(`${s}.shoulderRoll`);
      // roll always opens the arm outward, whether it hangs down or points up
      this.shoulder[s].rotation.set(-pitch * d2r, -sx * v(`${s}.shoulderYaw`) * d2r, sx * roll * d2r * (Math.cos(pitch * d2r) >= 0 ? 1 : -1));
      this.hip[s].rotation.set(-v(`${s}.hipPitch`) * d2r, 0, sx * v(`${s}.hipRoll`) * d2r);
    }
    this.head.rotation.set(v("headPitch") * d2r, v("headYaw") * d2r, v("headRoll") * d2r, "YXZ");
    this.upper.rotation.set(v("waistPitch") * d2r, v("waistYaw") * d2r, v("waistRoll") * d2r, "YXZ");
    const spin = v("spinPitch") !== 0 || v("spinRoll") !== 0;
    this.lean.rotation.set((v("torsoPitch") + v("spinPitch")) * d2r, v("rootYaw") * d2r, (v("rootRoll") + v("spinRoll")) * d2r, "YXZ");
    this.lean.position.set(v("rootX"), v("rootY"), v("rootZ"));
    if (spin) {   // keep the body centre where it was: rotate about (0, 2.5, 0) instead of about the feet
      const c = new THREE.Vector3(0, 2.5, 0), moved = c.clone().applyEuler(this.lean.rotation);
      this.lean.position.add(c.sub(moved));
    }
  }

  /** attachment point at the end of an arm (for held props and hand VFX) */
  handAnchor(s: "L" | "R") {
    const a = new THREE.Object3D();
    a.position.set((s === "L" ? 1 : -1) * 0.5, -2, 0);
    this.shoulder[s].add(a);
    return a;
  }
}
