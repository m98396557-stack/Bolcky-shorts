// Reference-grade PBR-textured 3D worlds inspired by @TheFactoHQ Shorts:
// 1. europeanPlaza: cobblestone square, pastel stucco townhouses, arched wood doors, clocktower
// 2. cavernFactory: underground mossy stone cavern, glowing cyan rune pillars, riveted bronze horns & gears
// 3. cloudIsland: bright suburban fantasy clouds, giant black-gold marquee door, yellow cannons & red button
import * as THREE from "three";
import {
  robloxBronzeSet,
  robloxCobbleSet,
  robloxGrassSet,
  robloxMossStoneSet,
  robloxStuccoSet,
  robloxWoodSet,
  type TexSet,
} from "../tex/robloxTextures";

const pbrMat = (set: TexSet, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({
    map: set.map,
    bumpMap: set.bumpMap,
    bumpScale: opts.bumpScale ?? 0.14,
    roughnessMap: set.roughnessMap,
    roughness: opts.roughness ?? 0.88,
    metalness: opts.metalness ?? 0.05,
    ...(set.emissiveMap ? { emissiveMap: set.emissiveMap, emissive: new THREE.Color(opts.emissive ?? "#3ef7e8"), emissiveIntensity: opts.emissiveIntensity ?? 1.25 } : {}),
    ...opts,
  });

const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, cast = true) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
};

/** 1. European Cobblestone Town Plaza with Clocktower & Pastel Stucco Houses */
export const buildEuropeanPlaza = (s: THREE.Scene) => {
  // Cobblestone ground with deep bump mortar
  const cobble = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    pbrMat(robloxCobbleSet([16, 16]), { bumpScale: 0.22, roughness: 0.82 })
  );
  cobble.rotation.x = -Math.PI / 2;
  cobble.receiveShadow = true;
  s.add(cobble);

  const woodDoorMat = pbrMat(robloxWoodSet("#6f4427", "#472914", [1, 2]), { bumpScale: 0.12 });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#f5f2ea", roughness: 0.72 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: "#3d5e54", roughness: 0.78 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#88c6eb", roughness: 0.2, metalness: 0.35 });

  // Pastel stucco townhouses framing the square
  const palettes = ["#e9d6b8", "#c5decb", "#f0c8ba", "#d0dceb", "#f4e1b9"];
  const positions: [number, number, number, number][] = [
    [-20, -24, 14, 18], [0, -28, 16, 20], [20, -24, 14, 17],
    [-26, -6, 12, 16], [26, -6, 12, 19],
    [-26, 12, 12, 17], [26, 12, 12, 16],
  ];
  positions.forEach(([x, z, w, h], i) => {
    const col = palettes[i % palettes.length];
    const wall = pbrMat(robloxStuccoSet(col, [2, 2]), { bumpScale: 0.1 });
    s.add(box(w, h, 10, wall, x, h / 2, z));
    // Roof cornice
    s.add(box(w + 0.8, 0.9, 10.8, trimMat, x, h + 0.3, z));
    // Arched-style wood door + trim on front face
    const faceZ = z < -15 ? z + 5.15 : z;
    const faceX = z >= -15 ? (x < 0 ? x + 6.15 : x - 6.15) : x;
    if (z < -15) {
      s.add(box(2.9, 4.4, 0.35, trimMat, x, 2.2, faceZ - 0.05, false));
      s.add(box(2.4, 4.0, 0.4, woodDoorMat, x, 2.0, faceZ, false));
      // 2 rows of framed windows with shutters
      for (const wy of [8.2, 13.0]) {
        for (const wx of [-3.5, 3.5]) {
          s.add(box(2.3, 2.8, 0.3, trimMat, x + wx, wy, faceZ - 0.05, false));
          s.add(box(1.9, 2.4, 0.34, glassMat, x + wx, wy, faceZ, false));
          s.add(box(0.55, 2.4, 0.38, shutterMat, x + wx - 1.35, wy, faceZ, false));
          s.add(box(0.55, 2.4, 0.38, shutterMat, x + wx + 1.35, wy, faceZ, false));
        }
      }
    } else {
      s.add(box(0.35, 2.8, 2.2, glassMat, faceX, 8.5, z - 2.2, false));
      s.add(box(0.35, 2.8, 2.2, glassMat, faceX, 8.5, z + 2.2, false));
    }
  });

  // Hero Clocktower at center-back
  const towerMat = pbrMat(robloxStuccoSet("#f1e2c6", [2, 4]), { bumpScale: 0.14 });
  s.add(box(9.5, 34, 9.5, towerMat, 0, 17, -42));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 9, 4), new THREE.MeshStandardMaterial({ color: "#3d786f", roughness: 0.65 }));
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 38.5, -42);
  s.add(roof);
  // Glowing clock face
  const clockDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 2.8, 0.4, 24),
    new THREE.MeshStandardMaterial({ color: "#fff8e8", emissive: "#ffe9b0", emissiveIntensity: 0.65, roughness: 0.35 })
  );
  clockDisc.rotation.x = Math.PI / 2;
  clockDisc.position.set(0, 26.5, -37.1);
  s.add(clockDisc);
  const handMat = new THREE.MeshStandardMaterial({ color: "#1c1f24", roughness: 0.5 });
  s.add(box(0.26, 1.9, 0.2, handMat, 0, 27.3, -36.85, false));
  s.add(box(1.3, 0.24, 0.2, handMat, 0.55, 26.5, -36.85, false));

  // Street lamps
  const lampPost = new THREE.MeshStandardMaterial({ color: "#252930", metalness: 0.6, roughness: 0.4 });
  const bulbMat = new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffd56b", emissiveIntensity: 1.5 });
  for (const [lx, lz] of [[-9, -12], [9, -12], [-9, 6], [9, 6]]) {
    s.add(box(0.45, 7, 0.45, lampPost, lx, 3.5, lz));
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 12), bulbMat);
    globe.position.set(lx, 7.2, lz);
    s.add(globe);
  }
};

/** 2. Underground Mossy Cavern & Riveted Bronze Horn Factory */
export const buildCavernFactory = (s: THREE.Scene) => {
  const stoneMat = pbrMat(robloxMossStoneSet(true, [8, 8]), { bumpScale: 0.28, roughness: 0.85, emissiveIntensity: 0.95 });
  const plainStone = pbrMat(robloxMossStoneSet(false, [4, 4]), { bumpScale: 0.22, roughness: 0.92 });
  const bronzeMat = pbrMat(robloxBronzeSet([2, 2]), { bumpScale: 0.16, roughness: 0.42, metalness: 0.72 });
  const crystalMat = new THREE.MeshStandardMaterial({ color: "#4efcff", emissive: "#1ae8f0", emissiveIntensity: 1.7, roughness: 0.18 });

  // Wet stone cavern floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), stoneMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  s.add(floor);

  // Towering mossy cavern walls & stalactites
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 34 + (i % 2) * 4;
    s.add(box(12, 34 + (i % 3) * 6, 10, plainStone, Math.cos(a) * r, 17, Math.sin(a) * r));
  }

  // Central steel/stone catwalk + platform
  s.add(box(32, 1.2, 8, bronzeMat, 0, 8, -18));
  for (const px of [-12, 12]) {
    s.add(box(2.8, 18, 2.8, stoneMat, px, 9, -18));
  }

  // Two Giant Riveted Bronze Horns
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(4.2, 10, 20, 1, true), bronzeMat);
    horn.material.side = THREE.DoubleSide;
    horn.rotation.x = -Math.PI / 2;
    horn.position.set(side * 8.5, 13.5, -14);
    s.add(horn);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.45, 10, 24), bronzeMat);
    rim.position.set(side * 8.5, 13.5, -9.2);
    s.add(rim);
  }

  // Giant rotating-look clockwork gears behind the horns
  for (const [gx, gy, gr] of [[-11, 20, 5.2], [10, 22, 4.4], [0, 24, 6.0]]) {
    const gear = new THREE.Mesh(new THREE.TorusGeometry(gr, 0.75, 8, 12), bronzeMat);
    gear.position.set(gx, gy, -23);
    s.add(gear);
  }

  // Glowing cyan crystal clusters for depth & rim color
  for (const [cx, cy, cz, sc] of [[-16, 2.5, -10, 1.6], [16, 3.0, -11, 1.9], [-20, 14, -22, 2.2], [20, 15, -22, 2.4]]) {
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(sc, 0), crystalMat);
    cr.scale.set(0.7, 1.8, 0.7);
    cr.position.set(cx, cy, cz);
    cr.rotation.z = (cx < 0 ? 0.25 : -0.25);
    s.add(cr);
  }
};

/** 3. Bright Cloud Sky Island with Giant Black-Gold Marquee Door, Yellow Cannons & Red Button */
export const buildCloudIsland = (s: THREE.Scene) => {
  const cloudMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92 });
  const grassEdge = pbrMat(robloxGrassSet([6, 6]), { bumpScale: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#ffd23f", metalness: 0.75, roughness: 0.25 });
  const doorBlack = new THREE.MeshStandardMaterial({ color: "#151921", roughness: 0.4, metalness: 0.25 });
  const redMat = new THREE.MeshStandardMaterial({ color: "#ff3131", emissive: "#b80000", emissiveIntensity: 0.45, roughness: 0.28 });

  // Main cloud deck
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(28, 22, 3.2, 24), cloudMat);
  deck.position.set(0, -1.6, 0);
  deck.receiveShadow = true;
  s.add(deck);
  // Subtle green tuft pad in center
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.25, 24), grassEdge);
  pad.position.set(0, 0.05, 0);
  pad.receiveShadow = true;
  s.add(pad);

  // Fluffy 3D cloud puffs around perimeter
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = 25 + (i % 3) * 3;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(5 + (i % 3) * 1.8, 12, 12), cloudMat);
    puff.position.set(Math.cos(a) * rad, -1 + (i % 2) * 1.4, Math.sin(a) * rad);
    s.add(puff);
  }

  // Hero Giant Black-Gold Marquee Door
  s.add(box(9.5, 16.5, 1.4, goldMat, 0, 8.25, -13));
  s.add(box(8.1, 15.1, 1.55, doorBlack, 0, 8.0, -13));
  // Gold doorway center trim & glowing marquee sign
  s.add(box(11.5, 2.8, 1.6, new THREE.MeshStandardMaterial({ color: "#1d4ed8", roughness: 0.35 }), 0, 17.8, -13));
  const bulbMat = new THREE.MeshStandardMaterial({ color: "#fff7cc", emissive: "#ffe04d", emissiveIntensity: 1.8 });
  for (let bx = -5; bx <= 5; bx += 2) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), bulbMat);
    b.position.set(bx, 19.3, -12.2);
    s.add(b);
  }

  // 2 Giant Yellow Cannons flanking the door
  for (const side of [-1, 1]) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.3, 8.5, 16), goldMat);
    barrel.rotation.x = Math.PI * 0.38;
    barrel.position.set(side * 12.5, 4.2, -9.5);
    s.add(barrel);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.7, 16), new THREE.MeshStandardMaterial({ color: "#e85d04", roughness: 0.5 }));
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 12.5, 2.6, -9.5);
    s.add(wheel);
  }

  // Pedestal with Giant Red "DO NOT PRESS" Button
  s.add(box(3.2, 2.8, 3.2, goldMat, 6.5, 1.4, -2.5));
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.35, 0.8, 18), redMat);
  btn.position.set(6.5, 3.2, -2.5);
  s.add(btn);
};
