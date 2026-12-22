// Clothing is flat print on the boxes: canvas textures for the torso front, torso sides/back, sleeves and legs.
import * as THREE from "three";
import { drawFace, EXPRESSIONS, faceKey, type FaceOpts } from "./faces";

export type TorsoPrint =
  | { kind: "plain"; color: string }
  | { kind: "varsity"; color: string; strip: string; trim?: string }
  | { kind: "stripes"; color: string; color2: string; bands?: number; collar?: string }
  | { kind: "plaid"; color: string; color2: string }
  | { kind: "coat"; color: string; trim: string }
  | { kind: "hoodie"; color: string; trim?: string; accent?: string }
  | { kind: "gi"; color: string; belt: string; trim?: string }
  | { kind: "armor"; color: string; trim: string; core?: string }
  | { kind: "suit"; color: string; shirt: string; tie: string }
  | { kind: "pocket"; color: string; pocket: string; trim?: string }
  | { kind: "knit"; color: string; color2: string; bands?: number; collar?: string }
  | { kind: "kurta"; color: string; trim: string }
  | { kind: "jersey"; color: string; trim: string; number: string }
  | { kind: "print"; color: string; icon: "star" | "heart" | "bolt" | "skull" | "smile"; iconColor: string }
  | { kind: "labcoat"; color: string; shirt: string; trim?: string }
  | { kind: "overalls"; color: string; overall: string }
  | { kind: "apron"; color: string; apron: string; trim?: string };

export type Outfit = {
  torso: TorsoPrint;
  sleeves?: { color: string; color2?: string; bands?: number; length?: number; cuff?: string };
  legs: { color: string; length?: number; shoes?: string; stripe?: string };
  accessory?: "none" | "cape" | "backpack" | "scarf" | "belt" | "watch" | "wings" | "tail" | "jetpack" | "shoulderBag" | "medal";
  accessoryColor?: string;
};

const cache = new Map<string, THREE.Texture>();
const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = cache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d")!);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    cache.set(key, t);
  }
  return t;
};

const hem = (g: CanvasRenderingContext2D, S: number, trim: string, u0 = 0, u1 = 1) => {
  g.fillStyle = trim;
  g.fillRect(u0 * S, 0.935 * S, (u1 - u0) * S, 0.012 * S);
  g.fillRect(u0 * S, 0.968 * S, (u1 - u0) * S, 0.012 * S);
};

const body = (g: CanvasRenderingContext2D, S: number, p: TorsoPrint) => {
  g.fillStyle = p.color; g.fillRect(0, 0, S, S);
  if (p.kind === "stripes" || p.kind === "knit") {
    const n = p.bands ?? 7; g.fillStyle = p.color2;
    for (let i = 0; i < n; i++) g.fillRect(0, ((i * 2 + 1) / (n * 2)) * S, S, S / (n * 2));
  }
  if (p.kind === "stripes" && p.collar) {   // ribbed crew neck
    g.fillStyle = p.collar; g.fillRect(0, 0, S, 0.07 * S); g.beginPath(); g.moveTo(0.3 * S, 0); g.quadraticCurveTo(0.5 * S, 0.17 * S, 0.7 * S, 0); g.closePath(); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 0.004 * S; for (let k = 0; k < 26; k++) { const u = 0.3 + (k / 25) * 0.4; g.beginPath(); g.moveTo(u * S, 0); g.lineTo(u * S, (0.01 + 0.145 * (1 - Math.pow((u - 0.5) / 0.2, 2) * 0.99) * 0.9) * S); g.stroke(); }
  }
  if (p.kind === "plaid") {
    g.fillStyle = p.color2; g.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) { g.fillRect(((i * 2 + 1) / 8) * S, 0, S / 8, S); g.fillRect(0, ((i * 2 + 1) / 8) * S, S, S / 8); }
    g.globalAlpha = 1;
  }
};

/** torso front (2x2 studs). Varsity layout measured on the reference hero (report B 1.6). */
export const torsoFront = (p: TorsoPrint) =>
  tex("tf" + JSON.stringify(p), 512, 512, (g) => {
    const S = 512;
    body(g, S, p);
    const dot = (u: number, v: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(u * S, v * S, r * S, 0, Math.PI * 2); g.fill(); };
    if (p.kind === "knit") {
      // knit texture: faint vertical rib lines and horizontal stitch rows, soft shading at the sides, ribbed crew neck and hem
      g.fillStyle = "rgba(0,0,0,0.07)"; for (let x = 0; x < S; x += 8) g.fillRect(x, 0, 2, S);
      g.fillStyle = "rgba(255,255,255,0.05)"; for (let y = 0; y < S; y += 12) g.fillRect(0, y, S, 2);
      const side = g.createLinearGradient(0, 0, S, 0); side.addColorStop(0, "rgba(0,0,0,0.22)"); side.addColorStop(0.18, "rgba(0,0,0,0)"); side.addColorStop(0.82, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,0.22)"); g.fillStyle = side; g.fillRect(0, 0, S, S);
      const col = p.collar ?? p.color; g.fillStyle = col; g.beginPath(); g.moveTo(0.22 * S, 0); g.quadraticCurveTo(0.5 * S, 0.2 * S, 0.78 * S, 0); g.closePath(); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0.22 * S, 0); g.quadraticCurveTo(0.5 * S, 0.2 * S, 0.78 * S, 0); g.stroke();
      g.fillStyle = "#e8b48a"; g.beginPath(); g.moveTo(0.3 * S, 0); g.quadraticCurveTo(0.5 * S, 0.12 * S, 0.7 * S, 0); g.closePath(); g.fill();   // skin showing inside the neck opening
      g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 2; for (let k = 0; k < 11; k++) { const u = 0.26 + k * 0.048, y = 0.1 * S + Math.sin((u - 0.5) * Math.PI) * 0.0; g.beginPath(); g.moveTo(u * S, 0.01 * S); g.lineTo(u * S, (0.075 + 0.1 * (1 - Math.abs(u - 0.5) * 2) * 0.9) * S); g.stroke(); }
      g.fillStyle = col; g.fillRect(0, 0.93 * S, S, 0.07 * S); g.strokeStyle = "rgba(255,255,255,0.15)"; for (let x = 0; x < S; x += 10) { g.beginPath(); g.moveTo(x, 0.93 * S); g.lineTo(x, S); g.stroke(); }
    }
    if (p.kind === "kurta") {
      g.fillStyle = p.trim; g.fillRect(0.3 * S, 0, 0.4 * S, 0.07 * S); g.fillRect(0.465 * S, 0, 0.07 * S, 0.66 * S);
      for (const v of [0.13, 0.27, 0.41, 0.55]) dot(0.5, v, 0.017, "#f4efe2");
      g.fillStyle = p.trim; g.fillRect(0, 0.86 * S, S, 0.05 * S); g.fillStyle = "rgba(255,255,255,0.55)"; for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo((k + 0.5) / 14 * S, 0.865 * S); g.lineTo((k + 0.8) / 14 * S, 0.885 * S); g.lineTo((k + 0.5) / 14 * S, 0.905 * S); g.lineTo((k + 0.2) / 14 * S, 0.885 * S); g.closePath(); g.fill(); }
      g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 0.93 * S, S, 0.07 * S);
    }
    if (p.kind === "jersey") {
      g.fillStyle = p.trim; g.fillRect(0, 0, 0.07 * S, S); g.fillRect(0.93 * S, 0, 0.07 * S, S); g.beginPath(); g.moveTo(0.34 * S, 0); g.lineTo(0.66 * S, 0); g.lineTo(0.5 * S, 0.17 * S); g.closePath(); g.fill();
      g.font = `800 ${0.5 * S}px Poppins, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = p.trim; g.fillText(p.number, 0.5 * S, 0.58 * S);
      hem(g, S, p.trim, 0, 1);
    }
    if (p.kind === "print") {
      const cx = 0.5 * S, cy = 0.52 * S, R = 0.27 * S; g.fillStyle = p.iconColor; g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 0.012 * S;
      if (p.icon === "star") { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? R * 0.45 : R, a = -Math.PI / 2 + (k * Math.PI) / 5; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }
      if (p.icon === "heart") { g.beginPath(); g.moveTo(cx, cy + R * 0.8); g.bezierCurveTo(cx - R * 1.5, cy - R * 0.1, cx - R * 0.7, cy - R * 1.1, cx, cy - R * 0.35); g.bezierCurveTo(cx + R * 0.7, cy - R * 1.1, cx + R * 1.5, cy - R * 0.1, cx, cy + R * 0.8); g.fill(); g.stroke(); }
      if (p.icon === "bolt") { g.beginPath(); [[0.15, -1], [-0.55, 0.12], [-0.05, 0.12], [-0.2, 1], [0.6, -0.15], [0.08, -0.15], [0.4, -1]].forEach(([x, y], k) => (k ? g.lineTo(cx + x * R, cy + y * R) : g.moveTo(cx + x * R, cy + y * R))); g.closePath(); g.fill(); g.stroke(); }
      if (p.icon === "skull") { g.beginPath(); g.arc(cx, cy - R * 0.1, R * 0.8, 0, Math.PI * 2); g.fill(); g.fillRect(cx - R * 0.45, cy + R * 0.4, R * 0.9, R * 0.5); g.fillStyle = p.color; for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * R * 0.32, cy - R * 0.15, R * 0.22, 0, Math.PI * 2); g.fill(); } g.fillRect(cx - R * 0.06, cy + R * 0.12, R * 0.12, R * 0.2); for (const k of [-0.2, 0, 0.2]) g.fillRect(cx + k * R - R * 0.03, cy + R * 0.55, R * 0.06, R * 0.3); }
      if (p.icon === "smile") { g.beginPath(); g.arc(cx, cy, R * 0.9, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "#222"; for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * R * 0.32, cy - R * 0.2, R * 0.12, 0, Math.PI * 2); g.fill(); } g.strokeStyle = "#222"; g.lineWidth = 0.03 * S; g.beginPath(); g.arc(cx, cy + R * 0.05, R * 0.5, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    }
    if (p.kind === "labcoat") {
      g.fillStyle = p.shirt; g.beginPath(); g.moveTo(0.38 * S, 0); g.lineTo(0.62 * S, 0); g.lineTo(0.5 * S, 0.3 * S); g.closePath(); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 0.012 * S; g.beginPath(); g.moveTo(0.38 * S, 0); g.lineTo(0.5 * S, 0.3 * S); g.lineTo(0.62 * S, 0); g.stroke(); g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.5 * S, S); g.stroke();
      for (const v of [0.45, 0.62, 0.79]) dot(0.53, v, 0.014, "rgba(0,0,0,0.4)");
      g.strokeStyle = "rgba(0,0,0,0.3)"; g.strokeRect(0.64 * S, 0.62 * S, 0.24 * S, 0.2 * S); g.fillStyle = p.trim ?? "#2a6fdb"; g.fillRect(0.72 * S, 0.55 * S, 0.018 * S, 0.14 * S); g.fillStyle = "#e63946"; g.fillRect(0.76 * S, 0.57 * S, 0.018 * S, 0.12 * S);
    }
    if (p.kind === "overalls") {
      g.fillStyle = p.overall; g.fillRect(0.24 * S, 0.36 * S, 0.52 * S, 0.64 * S); g.fillRect(0.24 * S, 0, 0.09 * S, 0.4 * S); g.fillRect(0.67 * S, 0, 0.09 * S, 0.4 * S);
      g.strokeStyle = "rgba(255,255,255,0.35)"; g.setLineDash([6, 6]); g.lineWidth = 0.008 * S; g.strokeRect(0.27 * S, 0.39 * S, 0.46 * S, 0.58 * S); g.setLineDash([]);
      g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 0.01 * S; g.strokeRect(0.37 * S, 0.5 * S, 0.26 * S, 0.2 * S); dot(0.285, 0.39, 0.017, "#d9b95b"); dot(0.715, 0.39, 0.017, "#d9b95b");
    }
    if (p.kind === "apron") {
      g.fillStyle = p.apron; g.beginPath(); g.moveTo(0.34 * S, 0); g.lineTo(0.66 * S, 0); g.lineTo(0.8 * S, 0.3 * S); g.lineTo(0.8 * S, S); g.lineTo(0.2 * S, S); g.lineTo(0.2 * S, 0.3 * S); g.closePath(); g.fill();
      g.strokeStyle = p.trim ?? "rgba(0,0,0,0.3)"; g.lineWidth = 0.014 * S; g.stroke(); g.strokeRect(0.33 * S, 0.62 * S, 0.34 * S, 0.22 * S); g.beginPath(); g.moveTo(0.5 * S, 0.62 * S); g.lineTo(0.5 * S, 0.84 * S); g.stroke();
    }
    if (p.kind === "varsity") {
      const trim = p.trim ?? "#f2efec";
      g.fillStyle = p.strip; g.fillRect(0.38 * S, 0, 0.205 * S, S);
      g.fillStyle = trim;
      for (const v of [0.09, 0.27, 0.45, 0.62, 0.79, 0.96]) { g.beginPath(); g.arc(0.36 * S, v * S, 0.015 * S, 0, Math.PI * 2); g.fill(); }
      for (const [u, lean] of [[0.17, 1], [0.87, -1]] as const) {
        g.save(); g.translate(u * S, 0.72 * S); g.rotate((lean * 6 * Math.PI) / 180); g.fillRect(-0.01 * S, -0.15 * S, 0.02 * S, 0.3 * S); g.restore();
      }
      hem(g, S, trim, 0, 0.33); hem(g, S, trim, 0.64, 1);
    }
    if (p.kind === "coat") {
      const dark = "rgba(0,0,0,0.28)", light = "rgba(255,255,255,0.16)";
      g.fillStyle = light; g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.2 * S, 0); g.lineTo(0.5 * S, 0); g.closePath(); g.fill();        // collar, two lapels
      g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.8 * S, 0); g.lineTo(0.5 * S, 0); g.closePath(); g.fill();
      g.strokeStyle = dark; g.lineWidth = 0.014 * S; g.beginPath(); g.moveTo(0.2 * S, 0); g.lineTo(0.5 * S, 0.3 * S); g.lineTo(0.8 * S, 0); g.stroke();
      g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.5 * S, S); g.stroke();                                                                   // front seam
      g.fillStyle = p.trim; for (const v of [0.4, 0.52, 0.76, 0.88]) { g.beginPath(); g.arc(0.56 * S, v * S, 0.024 * S, 0, Math.PI * 2); g.fill(); } // buttons
      g.fillStyle = dark; g.fillRect(0, 0.6 * S, S, 0.085 * S);                                                                                       // belt
      g.fillStyle = p.trim; g.fillRect(0.44 * S, 0.59 * S, 0.12 * S, 0.105 * S); g.fillStyle = p.color; g.fillRect(0.465 * S, 0.615 * S, 0.07 * S, 0.055 * S);
      g.strokeStyle = dark; for (const u of [0.1, 0.68]) g.strokeRect(u * S, 0.76 * S, 0.22 * S, 0.16 * S);                                           // pockets
      g.fillStyle = light; for (const u of [0.1, 0.68]) g.fillRect(u * S, 0.76 * S, 0.22 * S, 0.045 * S);
    }
    if (p.kind === "hoodie") {
      const trim = p.trim ?? "rgba(255,255,255,0.85)";
      const acc = p.accent ?? "rgba(0,0,0,0.22)";
      // kangaroo pocket + drawstrings + collar seam
      g.fillStyle = acc; g.fillRect(0.22 * S, 0.64 * S, 0.56 * S, 0.24 * S);
      g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 0.014 * S; g.strokeRect(0.22 * S, 0.64 * S, 0.56 * S, 0.24 * S);
      g.fillStyle = trim; g.fillRect(0.41 * S, 0.04 * S, 0.025 * S, 0.28 * S); g.fillRect(0.565 * S, 0.04 * S, 0.025 * S, 0.28 * S);
      hem(g, S, trim, 0, 1);
    }
    if (p.kind === "gi") {
      const trim = p.trim ?? p.belt;
      // V-neck martial arts gi wrap + colored belt
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.beginPath(); g.moveTo(0.28 * S, 0); g.lineTo(0.54 * S, 0.48 * S); g.lineTo(0.72 * S, 0); g.closePath(); g.fill();
      g.strokeStyle = trim; g.lineWidth = 0.045 * S;
      g.beginPath(); g.moveTo(0.32 * S, 0); g.lineTo(0.52 * S, 0.48 * S); g.lineTo(0.68 * S, 0); g.stroke();
      g.fillStyle = p.belt; g.fillRect(0, 0.66 * S, S, 0.11 * S);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0.42 * S, 0.65 * S, 0.16 * S, 0.13 * S);
    }
    if (p.kind === "armor") {
      const core = p.core ?? "#00e5ff";
      // metallic chestplate bevels + glowing core
      g.strokeStyle = p.trim; g.lineWidth = 0.03 * S;
      g.strokeRect(0.08 * S, 0.08 * S, 0.84 * S, 0.5 * S);
      g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(0.1 * S, 0.1 * S, 0.8 * S, 0.12 * S);
      g.fillStyle = p.trim; g.fillRect(0, 0.64 * S, S, 0.09 * S);
      g.fillStyle = core; g.beginPath(); g.arc(0.5 * S, 0.33 * S, 0.11 * S, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#ffffff"; g.lineWidth = 0.015 * S; g.stroke();
    }
    if (p.kind === "suit") {
      // crisp white V-shirt + tie + lapel
      g.fillStyle = p.shirt;
      g.beginPath(); g.moveTo(0.32 * S, 0); g.lineTo(0.5 * S, 0.52 * S); g.lineTo(0.68 * S, 0); g.closePath(); g.fill();
      g.fillStyle = p.tie;
      g.beginPath(); g.moveTo(0.46 * S, 0.04 * S); g.lineTo(0.54 * S, 0.04 * S); g.lineTo(0.55 * S, 0.44 * S); g.lineTo(0.5 * S, 0.52 * S); g.lineTo(0.45 * S, 0.44 * S); g.closePath(); g.fill();
      g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0.49 * S, 0.52 * S, 0.02 * S, 0.48 * S);
    }
    if (p.kind === "pocket") {
      const trim = p.trim ?? "rgba(0,0,0,0.2)";
      g.fillStyle = p.pocket; g.fillRect(0.62 * S, 0.28 * S, 0.24 * S, 0.26 * S);
      g.strokeStyle = trim; g.lineWidth = 0.016 * S; g.strokeRect(0.62 * S, 0.28 * S, 0.24 * S, 0.26 * S);
      g.fillStyle = trim; for (const v of [0.12, 0.3, 0.48, 0.66, 0.84]) { g.beginPath(); g.arc(0.48 * S, v * S, 0.016 * S, 0, Math.PI * 2); g.fill(); }
    }
  });

export const torsoSide = (p: TorsoPrint) =>
  tex("ts" + JSON.stringify(p), 256, 256, (g) => {
    body(g, 256, p);
    if (p.kind === "varsity") hem(g, 256, p.trim ?? "#f2efec");
    if (p.kind === "coat") { g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(0, 0.6 * 256, 256, 0.085 * 256); }
    if (p.kind === "gi") { g.fillStyle = p.belt; g.fillRect(0, 0.66 * 256, 256, 0.11 * 256); }
    if (p.kind === "armor") { g.fillStyle = p.trim; g.fillRect(0, 0.64 * 256, 256, 0.09 * 256); }
  });

/** one arm side face (1x2 studs, v = 0 at the shoulder) */
export const armSide = (o: Outfit, skin: string) => {
  const s = o.sleeves ?? { color: o.torso.color };
  return tex("as" + JSON.stringify(s) + skin, 128, 256, (g) => {
    const len = s.length ?? 1;
    g.fillStyle = skin; g.fillRect(0, 0, 128, 256);
    g.fillStyle = s.color; g.fillRect(0, 0, 128, 256 * len);
    if (s.color2) { const n = s.bands ?? 4; g.fillStyle = s.color2; for (let i = 0; i < n; i++) g.fillRect(0, ((i * 2 + 1) / (n * 2)) * 256 * len, 128, (256 * len) / (n * 2)); }
    if (s.cuff) {
      g.fillStyle = s.cuff; g.fillRect(0, 256 * 0.87, 128, 256 * 0.13);
      g.fillStyle = s.color; g.fillRect(0, 256 * 0.905, 128, 4); g.fillRect(0, 256 * 0.95, 128, 4);
    }
  });
};

/** one leg side face (1x2 studs, v = 0 at the hip) */
export const legSide = (o: Outfit, skin: string) =>
  tex("ls" + JSON.stringify(o.legs) + skin, 128, 256, (g) => {
    const len = o.legs.length ?? 1;
    g.fillStyle = skin; g.fillRect(0, 0, 128, 256);
    g.fillStyle = o.legs.color; g.fillRect(0, 0, 128, 256 * len);
    if (o.legs.stripe) {
      g.fillStyle = o.legs.stripe;
      g.fillRect(48, 0, 12, 256 * len);
      g.fillRect(68, 0, 12, 256 * len);
    }
    g.fillStyle = o.legs.shoes ?? "#0c0a0e"; g.fillRect(0, 256 * 0.88, 128, 256 * 0.12);
    g.fillStyle = "#ffffff"; g.fillRect(0, 256 * 0.96, 128, 256 * 0.04);
  });

/**
 * Head texture: wraps the full 360 degrees (u = 0.5 is the front), skin colour with the face decal projected onto the
 * front half so that it looks like the flat drawing when seen from the front (x_projected = sin(angle)).
 */
export const headTexture = (skin: string, expression: string, opts?: FaceOpts) =>
  tex("hd" + skin + faceKey(expression, opts), 1024, 512, (g) => {
    const spec = EXPRESSIONS[expression];
    if (!spec) throw new Error(`unknown expression "${expression}". Known: ${Object.keys(EXPRESSIONS).join(", ")}`);
    g.fillStyle = skin; g.fillRect(0, 0, 1024, 512);
    // depth painted into the skin: darker toward the sides and back, a shadow under the hairline and under the chin
    for (let x = 0; x < 1024; x += 4) { const ang = Math.abs((x / 1024 - 0.5) * Math.PI * 2), k = Math.min(1, Math.max(0, (ang - 0.75) / 1.3)); g.fillStyle = `rgba(70,30,22,${(0.3 * k * k).toFixed(3)})`; g.fillRect(x, 0, 4, 512); }
    const top = g.createLinearGradient(0, 0, 0, 150); top.addColorStop(0, "rgba(60,25,18,0.34)"); top.addColorStop(1, "rgba(60,25,18,0)"); g.fillStyle = top; g.fillRect(0, 0, 1024, 150);
    const chin = g.createLinearGradient(0, 430, 0, 512); chin.addColorStop(0, "rgba(60,25,18,0)"); chin.addColorStop(1, "rgba(60,25,18,0.36)"); g.fillStyle = chin; g.fillRect(0, 430, 1024, 82);
    const F = 512, face = document.createElement("canvas");
    face.width = face.height = F;
    drawFace(face.getContext("2d")!, F, spec, { ...opts, skin });
    // columns covering angles -80..80 degrees around the front
    for (let x = 0; x < 1024; x++) {
      const ang = (x / 1024 - 0.5) * Math.PI * 2;
      if (Math.abs(ang) > 1.4) continue;
      const sx = (0.5 + Math.sin(ang) / 2) * F;
      g.drawImage(face, sx, 0, 1, F, x, 0, 1, 512);
    }
  });
