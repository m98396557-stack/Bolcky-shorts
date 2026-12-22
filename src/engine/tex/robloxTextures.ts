// Cached procedural PBR-style Roblox texture sets (albedo + bump + roughness + optional emissive).
import * as THREE from "three";

export type TexSet = {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
};

const texCache = new Map<string, THREE.CanvasTexture>();
const setCache = new Map<string, TexSet>();

const makeCanvasTex = (
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeat: [number, number] = [4, 4],
  isColor = true
) => {
  const fullKey = `${key}_${size}_${repeat[0]}_${repeat[1]}_${isColor ? "c" : "d"}`;
  const hit = texCache.get(fullKey);
  if (hit) return hit;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(fullKey, tex);
  return tex;
};

const makeSet = (
  key: string,
  size: number,
  repeat: [number, number],
  drawAlbedo: (ctx: CanvasRenderingContext2D, s: number) => void,
  drawBump: (ctx: CanvasRenderingContext2D, s: number) => void,
  drawRough: (ctx: CanvasRenderingContext2D, s: number) => void,
  drawEmissive?: (ctx: CanvasRenderingContext2D, s: number) => void
): TexSet => {
  const fullKey = `set_${key}_${size}_${repeat[0]}_${repeat[1]}`;
  const hit = setCache.get(fullKey);
  if (hit) return hit;
  const set: TexSet = {
    map: makeCanvasTex(`${key}_a`, size, drawAlbedo, repeat, true),
    bumpMap: makeCanvasTex(`${key}_b`, size, drawBump, repeat, false),
    roughnessMap: makeCanvasTex(`${key}_r`, size, drawRough, repeat, false),
    ...(drawEmissive ? { emissiveMap: makeCanvasTex(`${key}_e`, size, drawEmissive, repeat, true) } : {}),
  };
  setCache.set(fullKey, set);
  return set;
};

// Simple deterministic pseudo-random helper
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// -------- Legacy single-texture exports (kept compatible) --------
export const robloxGrassTex = (repeat: [number, number] = [10, 10]) =>
  robloxGrassSet(repeat).map;
export const robloxRoadTex = (repeat: [number, number] = [2, 14]) =>
  robloxRoadSet(repeat).map;
export const robloxSidewalkTex = (repeat: [number, number] = [6, 16]) =>
  robloxSidewalkSet(repeat).map;
export const robloxWoodTex = (base = "#c98b55", dark = "#a86d3b", repeat: [number, number] = [4, 4]) =>
  robloxWoodSet(base, dark, repeat).map;
export const robloxBrickTex = (base = "#e86858", mortar = "#f7e8e4", repeat: [number, number] = [4, 3]) =>
  robloxBrickSet(base, mortar, repeat).map;
export const robloxTileFloorTex = (c1 = "#ffffff", c2 = "#dce8ff", repeat: [number, number] = [8, 8]) =>
  robloxTileFloorSet(c1, c2, repeat).map;

// -------- v8 PBR Texture Sets --------

/** European fan-pattern cobblestone plaza (deep mortar + color variation + bump) */
export const robloxCobbleSet = (repeat: [number, number] = [8, 8]) =>
  makeSet(
    "cobble",
    512,
    repeat,
    (ctx, s) => {
      ctx.fillStyle = "#5a5d66"; // deep mortar
      ctx.fillRect(0, 0, s, s);
      const rows = 8, cols = 8;
      const rh = s / rows, cw = s / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const id = r * 31 + c * 17;
          const v = Math.floor(hash(id) * 28 - 14);
          const rr = 132 + v, gg = 136 + v, bb = 148 + v;
          ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
          const x = c * cw + off + 4;
          const y = r * rh + 4;
          ctx.beginPath();
          ctx.roundRect(x, y, cw - 8, rh - 8, 9);
          ctx.fill();
          // subtle top highlight
          ctx.fillStyle = "rgba(255,255,255,0.12)";
          ctx.beginPath();
          ctx.roundRect(x + 2, y + 2, cw - 12, (rh - 8) * 0.42, 6);
          ctx.fill();
        }
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#222222"; // low mortar
      ctx.fillRect(0, 0, s, s);
      const rows = 8, cols = 8;
      const rh = s / rows, cw = s / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const lum = 195 + Math.floor(hash(r * 19 + c * 13) * 45);
          ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
          ctx.beginPath();
          ctx.roundRect(c * cw + off + 4, r * rh + 4, cw - 8, rh - 8, 9);
          ctx.fill();
        }
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#ececec"; // matte mortar
      ctx.fillRect(0, 0, s, s);
      const rows = 8, cols = 8;
      const rh = s / rows, cw = s / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const lum = 140 + Math.floor(hash(r * 11 + c * 23) * 45);
          ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
          ctx.beginPath();
          ctx.roundRect(c * cw + off + 4, r * rh + 4, cw - 8, rh - 8, 9);
          ctx.fill();
        }
      }
    }
  );

/** European pastel stucco plaster wall with subtle weathering */
export const robloxStuccoSet = (base = "#e7d8c1", repeat: [number, number] = [2, 2]) =>
  makeSet(
    `stucco_${base}`,
    256,
    repeat,
    (ctx, s) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 650; i++) {
        const x = hash(i * 1.7) * s;
        const y = hash(i * 3.1) * s;
        const r = 3 + hash(i * 5.3) * 14;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.038)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#888888";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        const x = hash(i * 2.1) * s;
        const y = hash(i * 4.3) * s;
        const v = 110 + Math.floor(hash(i * 6.7) * 60);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 4, 4);
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#dedede";
      ctx.fillRect(0, 0, s, s);
    }
  );

/** Bright lush suburban grass with subtle blades + Roblox studs */
export const robloxGrassSet = (repeat: [number, number] = [10, 10]) =>
  makeSet(
    "grass",
    256,
    repeat,
    (ctx, s) => {
      ctx.fillStyle = "#52d669";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 520; i++) {
        const x = (i * 73) % s;
        const y = (i * 137) % s;
        ctx.fillStyle = i % 3 === 0 ? "#6ef084" : "#3bc454";
        ctx.fillRect(x, y, 5 + (i % 5), 7 + (i % 4));
      }
      ctx.fillStyle = "rgba(255,255,255,0.09)";
      for (let gx = 16; gx < s; gx += 32) {
        for (let gy = 16; gy < s; gy += 32) {
          ctx.beginPath();
          ctx.arc(gx, gy, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 520; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#b8b8b8" : "#606060";
        ctx.fillRect((i * 73) % s, (i * 137) % s, 5, 8);
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#e0e0e0";
      ctx.fillRect(0, 0, s, s);
    }
  );

/** Asphalt road with crisp aggregate grain */
export const robloxRoadSet = (repeat: [number, number] = [2, 14]) =>
  makeSet(
    "road",
    256,
    repeat,
    (ctx, s) => {
      ctx.fillStyle = "#484f60";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        const x = (i * 59) % s;
        const y = (i * 97) % s;
        ctx.fillStyle = i % 2 === 0 ? "#575f73" : "#3d4352";
        ctx.fillRect(x, y, 3, 3);
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#a5a5a5" : "#5e5e5e";
        ctx.fillRect((i * 59) % s, (i * 97) % s, 3, 3);
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#d4d4d4";
      ctx.fillRect(0, 0, s, s);
    }
  );

/** Clean sidewalk slabs with recessed bump joints */
export const robloxSidewalkSet = (repeat: [number, number] = [6, 16]) =>
  makeSet(
    "sidewalk",
    256,
    repeat,
    (ctx, s) => {
      ctx.fillStyle = "#e8edf5";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "#bcc5d4";
      ctx.lineWidth = 4;
      const step = s / 4;
      for (let i = 0; i <= s; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#dadada";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "#303030";
      ctx.lineWidth = 5;
      const step = s / 4;
      for (let i = 0; i <= s; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#cccccc";
      ctx.fillRect(0, 0, s, s);
    }
  );

/** Warm wood planks with grain & recessed seams */
export const robloxWoodSet = (base = "#c98b55", dark = "#8e582b", repeat: [number, number] = [4, 4]) =>
  makeSet(
    `wood_${base}`,
    256,
    repeat,
    (ctx, s) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, s, s);
      const planks = 4, h = s / planks;
      for (let p = 0; p < planks; p++) {
        ctx.fillStyle = p % 2 === 0 ? base : "#d49862";
        ctx.fillRect(0, p * h, s, h);
        ctx.fillStyle = dark;
        ctx.fillRect(0, p * h, s, 4);
        ctx.fillRect(((p * 97) + 64) % s, p * h, 4, h);
        ctx.fillStyle = "rgba(0,0,0,0.08)";
        for (let g = 0; g < 6; g++) ctx.fillRect(0, p * h + 10 + g * 9, s, 2);
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#d0d0d0";
      ctx.fillRect(0, 0, s, s);
      const planks = 4, h = s / planks;
      ctx.fillStyle = "#282828";
      for (let p = 0; p < planks; p++) {
        ctx.fillRect(0, p * h, s, 5);
        ctx.fillRect(((p * 97) + 64) % s, p * h, 5, h);
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#b8b8b8";
      ctx.fillRect(0, 0, s, s);
    }
  );

/** Detailed brick wall with recessed mortar bump */
export const robloxBrickSet = (base = "#e46657", mortar = "#f2e7e4", repeat: [number, number] = [4, 3]) =>
  makeSet(
    `brick_${base}`,
    256,
    repeat,
    (ctx, s) => {
      ctx.fillStyle = mortar;
      ctx.fillRect(0, 0, s, s);
      const rows = 4, cols = 4, rh = s / rows, cw = s / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw / 2);
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = (r + c) % 3 === 0 ? "#d25647" : base;
          ctx.fillRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
        }
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#333333";
      ctx.fillRect(0, 0, s, s);
      const rows = 4, cols = 4, rh = s / rows, cw = s / cols;
      ctx.fillStyle = "#e0e0e0";
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw / 2);
        for (let c = -1; c <= cols; c++) {
          ctx.fillRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
        }
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#d8d8d8";
      ctx.fillRect(0, 0, s, s);
    }
  );

/** Glossy checkerboard tile floor */
export const robloxTileFloorSet = (c1 = "#ffffff", c2 = "#dce8ff", repeat: [number, number] = [8, 8]) =>
  makeSet(
    `tile_${c1}_${c2}`,
    256,
    repeat,
    (ctx, s) => {
      const half = s / 2;
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = c2;
      ctx.fillRect(0, 0, half, half);
      ctx.fillRect(half, half, half, half);
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, half, half);
      ctx.strokeRect(half, 0, half, half);
      ctx.strokeRect(0, half, half, half);
      ctx.strokeRect(half, half, half, half);
    },
    (ctx, s) => {
      const half = s / 2;
      ctx.fillStyle = "#e5e5e5";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "#505050";
      ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, half, half);
      ctx.strokeRect(half, 0, half, half);
      ctx.strokeRect(0, half, half, half);
      ctx.strokeRect(half, half, half, half);
    },
    (ctx, s) => {
      ctx.fillStyle = "#555555"; // glossy floor
      ctx.fillRect(0, 0, s, s);
    }
  );

/** Brushed riveted bronze/brass metal (for giant horns, clockwork, factory props) */
export const robloxBronzeSet = (repeat: [number, number] = [2, 2]) =>
  makeSet(
    "bronze",
    256,
    repeat,
    (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, "#b8873d");
      g.addColorStop(0.5, "#e2b85f");
      g.addColorStop(1, "#8c6122");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "rgba(40,25,5,0.22)";
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, s - 16, s - 16);
      // rivets
      ctx.fillStyle = "#5e4014";
      for (let i = 20; i <= s - 20; i += 36) {
        for (const pt of [[i, 18], [i, s - 18], [18, i], [s - 18, i]]) {
          ctx.beginPath(); ctx.arc(pt[0], pt[1], 4, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#888888";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#ffffff";
      for (let i = 20; i <= s - 20; i += 36) {
        for (const pt of [[i, 18], [i, s - 18], [18, i], [s - 18, i]]) {
          ctx.beginPath(); ctx.arc(pt[0], pt[1], 5, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
    (ctx, s) => {
      ctx.fillStyle = "#626262"; // semi-shiny metal
      ctx.fillRect(0, 0, s, s);
    }
  );

/** Oxidized mossy cavern stone with glowing cyan rune cracks */
export const robloxMossStoneSet = (glow = true, repeat: [number, number] = [3, 3]) =>
  makeSet(
    `mossStone_${glow}`,
    256,
    repeat,
    (ctx, s) => {
      ctx.fillStyle = "#3c4b4e";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = i % 3 === 0 ? "#4e6460" : "#2f3b3e";
        ctx.fillRect(hash(i * 1.9) * s, hash(i * 3.7) * s, 10 + (i % 12), 10 + (i % 10));
      }
      ctx.strokeStyle = glow ? "#3ef7e8" : "#1c2426";
      ctx.lineWidth = glow ? 3 : 4;
      ctx.beginPath();
      ctx.moveTo(20, 40); ctx.lineTo(90, 95); ctx.lineTo(150, 70); ctx.lineTo(230, 145);
      ctx.moveTo(110, 210); ctx.lineTo(175, 165); ctx.lineTo(220, 240);
      ctx.stroke();
    },
    (ctx, s) => {
      ctx.fillStyle = "#bcbcbc";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "#181818";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(20, 40); ctx.lineTo(90, 95); ctx.lineTo(150, 70); ctx.lineTo(230, 145);
      ctx.moveTo(110, 210); ctx.lineTo(175, 165); ctx.lineTo(220, 240);
      ctx.stroke();
    },
    (ctx, s) => {
      ctx.fillStyle = "#dcdcdc";
      ctx.fillRect(0, 0, s, s);
    },
    glow
      ? (ctx, s) => {
          ctx.fillStyle = "#000000";
          ctx.fillRect(0, 0, s, s);
          ctx.strokeStyle = "#3ef7e8";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(20, 40); ctx.lineTo(90, 95); ctx.lineTo(150, 70); ctx.lineTo(230, 145);
          ctx.moveTo(110, 210); ctx.lineTo(175, 165); ctx.lineTo(220, 240);
          ctx.stroke();
        }
      : undefined
  );
