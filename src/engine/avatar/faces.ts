// Flat hand-drawn face decals. Coordinates are (u, v) in the head's front bounding square (0..1, origin top-left),
// measured on the reference: eye centres (0.33, 0.44) / (0.67, 0.44), eye radius 0.115, mouth centre (0.5, 0.85),
// line width 0.022. A face is a combination of eyes + brows + mouth; expressions are named combinations.
export type Eyes = "open" | "closedWavy" | "arcs" | "hollow" | "halfLid" | "chevron" | "dots" | "lines" | "wink" | "heart" | "star" | "spiral" | "xx" | "bigShiny" | "tearyBig" | "wide" | "sideEye" | "sleepy" | "dollar";
export type Brows = "none" | "angry" | "worried" | "oneArch" | "raised" | "sad" | "flat" | "evil";
export type Mouth = "smallD" | "bigD" | "frown" | "dash" | "smirk" | "grit" | "teethGrid" | "zigzag" | "smileU" | "wideU" | "o" | "scream" | "wavy" | "tongue" | "kiss" | "pout" | "fangs" | "evilGrin" | "gasp" | "yawn" | "sobbing" | "cat" | "laughOpen" | "teethSmile";
export type FaceSpec = {
  eyes: Eyes; brows?: Brows; mouth: Mouth; look?: [number, number]; cheeks?: boolean; tears?: boolean; sweat?: boolean; bandaid?: boolean; glowEyes?: string; sparkle?: boolean;
  blush?: boolean; streams?: boolean; vein?: boolean; zzz?: boolean; hearts?: boolean; question?: boolean; exclaim?: boolean; sick?: boolean; gloom?: boolean; eyebags?: boolean; drool?: boolean;
};
/** per-character face features (cast.json "face"): drawn under every expression */
export type FaceStyle = { lashes?: boolean; freckles?: boolean; mole?: boolean; mustache?: "thin" | "thick" | "curl"; beard?: "stubble" | "short" | "full"; facialColor?: string; bindi?: string; eyeColor?: string; browColor?: string; glasses?: "round" | "square" | "shades" };;
/** per-frame changes laid over an expression: a talking mouth, a blink, where the eyes look */
export type FaceOpts = { mouth?: Mouth; blink?: boolean; look?: [number, number]; style?: FaceStyle; skin?: string };
const LOCKED_MOUTHS: Mouth[] = ["scream", "grit", "teethGrid", "zigzag", "tongue", "kiss", "fangs", "evilGrin", "gasp", "yawn", "sobbing", "laughOpen", "teethSmile"]; // too specific to be replaced by a talking mouth
const BLINKABLE: Eyes[] = ["open", "halfLid", "hollow", "dots", "bigShiny", "wide", "tearyBig", "sideEye"];
export const faceKey = (name: string, o?: FaceOpts) => name + (o?.mouth ?? "") + (o?.blink ? "b" : "") + (o?.look ? o.look.join(",") : "") + (o?.style ? JSON.stringify(o.style) : "");

export const EXPRESSIONS: Record<string, FaceSpec> = {
  neutralTalk: { eyes: "open", mouth: "smallD" }, // E01
  laugh: { eyes: "closedWavy", mouth: "bigD" }, // E02
  bigHappy: { eyes: "open", mouth: "bigD" }, // E03
  angryTalk: { eyes: "open", brows: "angry", mouth: "smallD" }, // E04
  angryFrown: { eyes: "open", brows: "angry", mouth: "frown" }, // E05
  smug: { eyes: "halfLid", brows: "oneArch", mouth: "smirk" }, // E06
  hollowShock: { eyes: "hollow", mouth: "grit" }, // E07
  deadpan: { eyes: "lines", mouth: "wavy" }, // E08
  blank: { eyes: "open", mouth: "dash" }, // E09
  worried: { eyes: "open", brows: "worried", mouth: "frown", look: [0.03, 0] }, // E10
  disgust: { eyes: "chevron", mouth: "o", cheeks: true }, // E11
  scream: { eyes: "open", mouth: "scream" }, // E12
  nervous: { eyes: "open", brows: "worried", mouth: "zigzag" }, // E13
  grittedAngry: { eyes: "open", brows: "angry", mouth: "teethGrid" }, // E14
  happyArcs: { eyes: "arcs", mouth: "smileU" }, // E15
  dotSmile: { eyes: "dots", mouth: "wideU" }, // E16
  eyesClosedTalk: { eyes: "lines", mouth: "smallD" },
  mouthSmall: { eyes: "open", mouth: "o" },
  cryShock: { eyes: "open", brows: "worried", mouth: "frown", tears: true },
  determinedBandaid: { eyes: "open", brows: "angry", mouth: "grit", bandaid: true },
  sweatPanic: { eyes: "hollow", brows: "worried", mouth: "wavy", sweat: true },
  hypnotizedCyan: { eyes: "open", mouth: "dash", glowEyes: "#4efcff" },
  sparkleHappy: { eyes: "open", mouth: "bigD", sparkle: true },
  // ---- extended set: eyes, brows, mouth and overlays combine freely (see drawFace); names say the feeling
  joyArcs: { eyes: "arcs", mouth: "laughOpen" },   // closed happy eyes, big open laughing mouth (the main character's signature face)
  joyLaugh: { eyes: "arcs", mouth: "laughOpen" },
  joy: { eyes: "arcs", mouth: "bigD" },           // closed happy eyes, big open smile (the hero's default laugh)
  softSmile: { eyes: "open", mouth: "smileU" },
  grin: { eyes: "open", mouth: "teethSmile" },
  laughBig: { eyes: "closedWavy", mouth: "laughOpen" },
  laughCry: { eyes: "closedWavy", mouth: "laughOpen", streams: true },
  proud: { eyes: "arcs", mouth: "teethSmile", blush: true },
  innocent: { eyes: "bigShiny", mouth: "smileU", blush: true },
  idea: { eyes: "bigShiny", brows: "raised", mouth: "bigD", exclaim: true },
  awe: { eyes: "bigShiny", brows: "raised", mouth: "o" },
  wink: { eyes: "wink", mouth: "smileU" },
  cheeky: { eyes: "wink", mouth: "tongue" },
  kiss: { eyes: "arcs", mouth: "kiss", blush: true, hearts: true },
  loveStruck: { eyes: "heart", mouth: "smileU", blush: true, hearts: true },
  starStruck: { eyes: "star", mouth: "bigD" },
  rich: { eyes: "dollar", mouth: "bigD" },
  hungry: { eyes: "bigShiny", mouth: "tongue", drool: true },
  relieved: { eyes: "arcs", mouth: "smileU", sweat: true },
  evilGrin: { eyes: "halfLid", brows: "evil", mouth: "evilGrin" },
  mischief: { eyes: "open", brows: "evil", mouth: "smirk" },
  determined: { eyes: "open", brows: "angry", mouth: "smirk" },
  furious: { eyes: "open", brows: "evil", mouth: "teethGrid", vein: true },
  skeptical: { eyes: "open", brows: "oneArch", mouth: "smirk" },
  suspicious: { eyes: "sideEye", brows: "flat", mouth: "dash" },
  unimpressed: { eyes: "halfLid", brows: "flat", mouth: "dash" },
  thinking: { eyes: "open", brows: "oneArch", mouth: "dash", look: [-0.04, -0.045] },
  confused: { eyes: "open", brows: "worried", mouth: "wavy", question: true },
  embarrassed: { eyes: "sideEye", brows: "worried", mouth: "zigzag", blush: true, sweat: true },
  shocked: { eyes: "wide", brows: "raised", mouth: "gasp" },
  surprisedO: { eyes: "open", brows: "raised", mouth: "o" },
  terrified: { eyes: "wide", brows: "raised", mouth: "scream", sweat: true },
  sobbing: { eyes: "lines", brows: "sad", mouth: "sobbing", streams: true },
  bawling: { eyes: "tearyBig", brows: "sad", mouth: "sobbing", streams: true },
  pleading: { eyes: "tearyBig", brows: "sad", mouth: "pout" },
  gloomy: { eyes: "hollow", brows: "sad", mouth: "frown", gloom: true },
  tired: { eyes: "sleepy", brows: "sad", mouth: "frown", eyebags: true },
  sleepy: { eyes: "sleepy", mouth: "smallD", eyebags: true },
  sleeping: { eyes: "lines", mouth: "o", zzz: true },
  sick: { eyes: "sleepy", mouth: "wavy", sick: true, sweat: true },
  dizzy: { eyes: "spiral", mouth: "wavy" },
  knockedOut: { eyes: "xx", mouth: "gasp" },
};

const INK = "#0b0b0b";

/** draw a face on a square canvas of side S (transparent background) */
export const drawFace = (g: CanvasRenderingContext2D, S: number, base: FaceSpec, opts: FaceOpts = {}) => {
  const spec: FaceSpec = { ...base };
  if (opts.mouth && !LOCKED_MOUTHS.includes(spec.mouth)) spec.mouth = opts.mouth;
  if (opts.blink && BLINKABLE.includes(spec.eyes)) spec.eyes = "lines";
  if (opts.look) spec.look = opts.look;
  const P = (u: number) => u * S;
  // soft depth under the drawing: blush on the cheeks and a small nose shadow (round 3: faces read flat without them)
  for (const cx of [0.2, 0.8]) { const bl = g.createRadialGradient(P(cx), P(0.68), 0, P(cx), P(0.68), P(0.12)); bl.addColorStop(0, "rgba(232,96,96,0.30)"); bl.addColorStop(1, "rgba(232,96,96,0)"); g.fillStyle = bl; g.fillRect(P(cx - 0.13), P(0.55), P(0.26), P(0.26)); }
  g.strokeStyle = "rgba(90,45,30,0.45)"; g.lineWidth = 0.02 * S; g.lineCap = "round"; g.beginPath(); g.moveTo(P(0.47), P(0.645)); g.quadraticCurveTo(P(0.5), P(0.67), P(0.53), P(0.645)); g.stroke();
  const lw = 0.03 * S; // bolder than the 0.022 first measured: thin lines vanished in medium and wide shots
  g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = lw; g.strokeStyle = INK; g.fillStyle = INK;
  const ex = [0.33, 0.67], ey = 0.44, er = 0.128;
  const [lx, ly] = spec.look ?? [0, 0];
  const line = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(P(x), P(y)) : g.moveTo(P(x), P(y)))); g.stroke(); };

  ex.forEach((cx, i) => {
    const side = i === 0 ? -1 : 1; // -1 = viewer's left eye
    const kind: Eyes = spec.eyes === "wink" ? (i === 1 ? "arcs" : "open") : spec.eyes;
    const pupil = opts.style?.eyeColor ?? INK;
    switch (kind) {
      case "open":
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx), P(ey), P(er), 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = pupil; g.beginPath(); g.arc(P(cx + lx), P(ey + ly), P(0.046), 0, Math.PI * 2); g.fill();
        if (spec.glowEyes) {
          const gg = g.createRadialGradient(P(cx), P(ey), 0, P(cx), P(ey), P(er * 1.15));
          gg.addColorStop(0, "#ffffff"); gg.addColorStop(0.55, spec.glowEyes); gg.addColorStop(1, "rgba(78,252,255,0)");
          g.fillStyle = gg; g.beginPath(); g.arc(P(cx), P(ey), P(er * 1.12), 0, Math.PI * 2); g.fill();
        } else {
          g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx + lx - 0.016), P(ey + ly - 0.018), P(spec.sparkle ? 0.032 : 0.015), 0, Math.PI * 2); g.fill();
          if (spec.sparkle) { g.beginPath(); g.arc(P(cx + lx + 0.032), P(ey + ly + 0.03), P(0.016), 0, Math.PI * 2); g.fill(); }
        }
        g.fillStyle = INK; // highlight
        break;
      case "hollow":
        g.fillStyle = INK; g.beginPath(); g.arc(P(cx), P(ey), P(0.16), 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx + 0.02), P(ey - 0.02), P(0.025), 0, Math.PI * 2); g.fill(); g.fillStyle = INK;
        break;
      case "halfLid":
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx), P(ey), P(er), -0.05 * Math.PI, 1.05 * Math.PI); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(P(cx + lx), P(ey + 0.04), P(0.042), 0, Math.PI * 2); g.fill();
        break;
      case "closedWavy":
        g.beginPath(); g.moveTo(P(cx - 0.1), P(ey)); g.quadraticCurveTo(P(cx - 0.04), P(ey - 0.05), P(cx), P(ey - 0.015));
        g.quadraticCurveTo(P(cx + 0.05), P(ey + 0.02), P(cx + 0.1), P(ey + 0.02 * -side)); g.stroke();
        break;
      case "lines":
        g.beginPath(); g.moveTo(P(cx - 0.08), P(ey)); g.quadraticCurveTo(P(cx), P(ey + 0.012), P(cx + 0.08), P(ey - 0.004)); g.stroke();
        break;
      case "arcs":
        g.beginPath(); g.moveTo(P(cx - 0.1), P(ey + 0.03)); g.quadraticCurveTo(P(cx), P(ey - 0.1), P(cx + 0.1), P(ey + 0.03)); g.stroke();
        break;
      case "chevron": // viewer's left eye is "<", right eye is ">"  (points outward)
        g.strokeStyle = "#3a1f14";
        line([[cx - side * 0.08, ey - 0.07], [cx + side * 0.09, ey], [cx - side * 0.08, ey + 0.07]]);
        g.strokeStyle = INK;
        break;
      case "heart": {
        const h = 0.13; g.fillStyle = "#ff3b5c"; g.beginPath(); g.moveTo(P(cx), P(ey + h * 0.9));
        g.bezierCurveTo(P(cx - h * 1.5), P(ey - h * 0.1), P(cx - h * 0.7), P(ey - h * 1.1), P(cx), P(ey - h * 0.35));
        g.bezierCurveTo(P(cx + h * 0.7), P(ey - h * 1.1), P(cx + h * 1.5), P(ey - h * 0.1), P(cx), P(ey + h * 0.9)); g.fill(); g.stroke();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx - 0.045), P(ey - 0.035), P(0.017), 0, Math.PI * 2); g.fill(); g.fillStyle = INK; break;
      }
      case "star": {
        g.fillStyle = "#ffd43b"; g.beginPath();
        for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.065 : 0.145, a = -Math.PI / 2 + (k * Math.PI) / 5; g.lineTo(P(cx + Math.cos(a) * r), P(ey + Math.sin(a) * r)); }
        g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; break;
      }
      case "spiral": {
        g.beginPath(); for (let t = 0; t <= 4.6 * Math.PI; t += 0.2) { const r = 0.01 + (t / (4.6 * Math.PI)) * 0.125, a = t * side; g.lineTo(P(cx + Math.cos(a) * r), P(ey + Math.sin(a) * r)); } g.stroke(); break;
      }
      case "xx": line([[cx - 0.08, ey - 0.08], [cx + 0.08, ey + 0.08]]); line([[cx + 0.08, ey - 0.08], [cx - 0.08, ey + 0.08]]); break;
      case "bigShiny": case "tearyBig": {
        g.fillStyle = "#fff"; g.beginPath(); g.ellipse(P(cx), P(ey + 0.01), P(0.15), P(0.165), 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = pupil; g.beginPath(); g.ellipse(P(cx + lx), P(ey + 0.02 + ly), P(0.095), P(0.115), 0, 0, Math.PI * 2); g.fill();
        if (kind === "tearyBig") { g.save(); g.beginPath(); g.ellipse(P(cx), P(ey + 0.01), P(0.15), P(0.165), 0, 0, Math.PI * 2); g.clip(); g.fillStyle = "rgba(95,200,255,0.55)"; g.fillRect(P(cx - 0.16), P(ey + 0.08), P(0.32), P(0.12)); g.restore(); }
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx + lx - 0.035), P(ey - 0.035 + ly), P(0.036), 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(P(cx + lx + 0.035), P(ey + 0.06 + ly), P(0.018), 0, Math.PI * 2); g.fill();
        g.fillStyle = INK; g.lineWidth = lw * 1.5; g.beginPath(); g.arc(P(cx), P(ey + 0.01), P(0.15), Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.lineWidth = lw; break;
      }
      case "wide":
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx), P(ey), P(0.145), 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(P(cx + lx), P(ey + ly), P(0.024), 0, Math.PI * 2); g.fill(); break;
      case "sideEye": {
        const sl = lx || side * 0.06 * -1 + 0.12 * 0 + 0.055;
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx), P(ey), P(er), -0.05 * Math.PI, 1.05 * Math.PI); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = pupil; g.beginPath(); g.arc(P(cx + sl), P(ey + 0.035), P(0.043), 0, Math.PI * 2); g.fill(); break;
      }
      case "sleepy":
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx), P(ey + 0.03), P(er * 0.95), 0.0 * Math.PI, 1.0 * Math.PI); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = pupil; g.beginPath(); g.arc(P(cx + lx), P(ey + 0.065), P(0.036), 0, Math.PI * 2); g.fill();
        g.lineWidth = lw * 1.5; line([[cx - er, ey + 0.03], [cx + er, ey + 0.03]]); g.lineWidth = lw; break;
      case "dollar":
        g.fillStyle = "#1f9d4a"; g.font = `800 ${P(0.3)}px Poppins, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", P(cx), P(ey + 0.01)); g.fillStyle = INK; break;
      case "dots":
        g.beginPath(); g.ellipse(P(cx), P(ey), P(0.034), P(0.052), 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx - 0.01), P(ey - 0.02), P(0.011), 0, Math.PI * 2); g.fill(); g.fillStyle = INK;
        break;
    }
    g.lineWidth = lw * 1.35; g.strokeStyle = opts.style?.browColor ?? INK;
    switch (spec.brows) {
      case "angry": line([[cx + side * 0.12, ey - er - 0.07], [cx - side * 0.09, ey - er + 0.035]]); break;
      case "worried": line([[cx + side * 0.11, ey - er - 0.005], [cx - side * 0.07, ey - er - 0.07]]); break;
      case "raised": g.beginPath(); g.moveTo(P(cx - 0.1), P(ey - er - 0.03)); g.quadraticCurveTo(P(cx), P(ey - er - 0.11), P(cx + 0.1), P(ey - er - 0.03)); g.stroke(); break;
      case "sad": line([[cx + side * 0.11, ey - er + 0.005], [cx - side * 0.08, ey - er - 0.09]]); break;
      case "flat": line([[cx - 0.09, ey - er - 0.03], [cx + 0.09, ey - er - 0.03]]); break;
      case "evil": g.lineWidth = lw * 1.9; line([[cx + side * 0.14, ey - er - 0.095], [cx - side * 0.08, ey - er + 0.055]]); break;
      case "oneArch":
        if (i === 1) { g.beginPath(); g.moveTo(P(cx - 0.09), P(ey - er - 0.05)); g.quadraticCurveTo(P(cx), P(ey - er - 0.13), P(cx + 0.09), P(ey - er - 0.06)); g.stroke(); }
        break;
    }
    g.lineWidth = lw; g.strokeStyle = INK;
  });

  const mx = 0.5, my = 0.85;
  const heart = (hx: number, hy: number, h: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(P(hx), P(hy + h * 0.9)); g.bezierCurveTo(P(hx - h * 1.5), P(hy - h * 0.1), P(hx - h * 0.7), P(hy - h * 1.1), P(hx), P(hy - h * 0.35)); g.bezierCurveTo(P(hx + h * 0.7), P(hy - h * 1.1), P(hx + h * 1.5), P(hy - h * 0.1), P(hx), P(hy + h * 0.9)); g.fill(); g.fillStyle = INK; };
  const tongue = (tx: number, ty: number, w: number, h: number) => { g.fillStyle = "#ff7a93"; g.beginPath(); g.ellipse(P(tx), P(ty), P(w), P(h), 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = INK; };
  // facial hair is drawn under the mouth, with a skin-coloured patch left around the lips
  const fh = opts.style, fc = fh?.facialColor ?? "#2b1d14";
  if (fh?.beard) {
    g.fillStyle = fc; g.globalAlpha = fh.beard === "stubble" ? 0.35 : 1; g.beginPath(); g.moveTo(P(0.14), P(0.62)); g.quadraticCurveTo(P(0.12), P(1.02), P(0.5), P(1.03)); g.quadraticCurveTo(P(0.88), P(1.02), P(0.86), P(0.62));
    g.quadraticCurveTo(P(0.78), P(0.72), P(0.5), P(0.72)); g.quadraticCurveTo(P(0.22), P(0.72), P(0.14), P(0.62)); g.closePath(); g.fill(); g.globalAlpha = 1;
    if (fh.beard !== "stubble" && opts.skin) { g.fillStyle = opts.skin; g.beginPath(); g.ellipse(P(mx), P(my), P(fh.beard === "full" ? 0.15 : 0.18), P(fh.beard === "full" ? 0.085 : 0.1), 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = INK;
  }
  if (fh?.mustache) {
    g.fillStyle = fc; const w = fh.mustache === "thin" ? 0.15 : 0.22, t = fh.mustache === "thin" ? 0.028 : 0.05; g.beginPath(); g.moveTo(P(mx), P(0.74));
    g.quadraticCurveTo(P(mx + w * 0.6), P(0.7), P(mx + w), P(fh.mustache === "curl" ? 0.73 : 0.76)); if (fh.mustache === "curl") g.quadraticCurveTo(P(mx + w * 1.15), P(0.68), P(mx + w * 0.85), P(0.68));
    g.quadraticCurveTo(P(mx + w * 0.5), P(0.745 + t), P(mx), P(0.76 + t)); g.quadraticCurveTo(P(mx - w * 0.5), P(0.745 + t), P(mx - w * 0.85), P(fh.mustache === "curl" ? 0.68 : 0.76)); if (fh.mustache === "curl") g.quadraticCurveTo(P(mx - w * 1.15), P(0.68), P(mx - w), P(0.73));
    g.quadraticCurveTo(P(mx - w * 0.6), P(0.7), P(mx), P(0.74)); g.fill(); g.fillStyle = INK;
  }
  const openD = (w: number, h: number) => {
    g.fillStyle = INK; g.beginPath(); g.moveTo(P(mx - w / 2), P(my - h / 2));
    g.lineTo(P(mx + w / 2), P(my - h / 2));
    g.quadraticCurveTo(P(mx + w / 2), P(my + h * 0.75), P(mx), P(my + h * 0.62));
    g.quadraticCurveTo(P(mx - w / 2), P(my + h * 0.75), P(mx - w / 2), P(my - h / 2)); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip();
    g.fillStyle = "#fff"; g.fillRect(P(mx - w / 2), P(my - h / 2), P(w), P(h * 0.33));
    g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(my + h * 0.62), P(w * 0.3), P(h * 0.3), 0, 0, Math.PI * 2); g.fill();
    g.restore(); g.fillStyle = INK;
  };
  switch (spec.mouth) {
    case "smallD": openD(0.24, 0.14); break;
    case "bigD": openD(0.38, 0.22); break;
    case "frown": g.beginPath(); g.moveTo(P(mx - 0.08), P(my + 0.03)); g.quadraticCurveTo(P(mx), P(my - 0.05), P(mx + 0.08), P(my + 0.03)); g.stroke(); break;
    case "dash": line([[mx - 0.05, my], [mx + 0.05, my]]); break;
    case "wavy": g.beginPath(); g.moveTo(P(mx), P(my)); g.quadraticCurveTo(P(mx + 0.03), P(my - 0.02), P(mx + 0.05), P(my)); g.quadraticCurveTo(P(mx + 0.08), P(my + 0.02), P(mx + 0.1), P(my)); g.stroke(); break;
    case "smirk": g.beginPath(); g.moveTo(P(mx - 0.07), P(my + 0.01)); g.quadraticCurveTo(P(mx + 0.02), P(my + 0.04), P(mx + 0.09), P(my - 0.035)); g.stroke(); break;
    case "grit":
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(P(mx - 0.07), P(my - 0.035), P(0.14), P(0.07), P(0.02)); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(P(mx - 0.06), P(my)); g.quadraticCurveTo(P(mx - 0.02), P(my - 0.015), P(mx + 0.02), P(my + 0.005)); g.quadraticCurveTo(P(mx + 0.045), P(my + 0.012), P(mx + 0.06), P(my)); g.stroke();
      g.fillStyle = INK; break;
    case "teethGrid":
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(P(mx - 0.1), P(my - 0.05), P(0.2), P(0.1), P(0.025)); g.fill(); g.stroke();
      line([[mx - 0.1, my], [mx + 0.1, my]]);
      for (let k = -1.5; k <= 1.5; k++) line([[mx + k * 0.04, my - 0.05], [mx + k * 0.04, my + 0.05]]);
      g.fillStyle = INK; break;
    case "zigzag": line([[mx - 0.06, my], [mx - 0.03, my - 0.025], [mx, my + 0.015], [mx + 0.03, my - 0.025], [mx + 0.06, my]]); break;
    case "smileU": g.beginPath(); g.moveTo(P(mx - 0.07), P(my - 0.02)); g.quadraticCurveTo(P(mx), P(my + 0.06), P(mx + 0.07), P(my - 0.02)); g.stroke(); break;
    case "wideU": g.beginPath(); g.moveTo(P(mx - 0.12), P(my - 0.03)); g.quadraticCurveTo(P(mx), P(my + 0.09), P(mx + 0.12), P(my - 0.03)); g.stroke(); break;
    case "o": g.beginPath(); g.ellipse(P(mx), P(my), P(0.045), P(0.055), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(my + 0.02), P(0.025), P(0.022), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = INK; break;
    case "tongue": openD(0.34, 0.2); tongue(mx + 0.04, my + 0.12, 0.07, 0.075); line([[mx + 0.04, my + 0.08], [mx + 0.04, my + 0.16]]); break;
    case "kiss": g.beginPath(); g.ellipse(P(mx), P(my), P(0.032), P(0.04), 0, 0, Math.PI * 2); g.fill(); line([[mx - 0.06, my - 0.02], [mx - 0.035, my - 0.005]]); line([[mx + 0.06, my - 0.02], [mx + 0.035, my - 0.005]]); heart(0.78, 0.8, 0.05, "#ff4f7a"); break;
    case "pout": g.beginPath(); g.moveTo(P(mx - 0.06), P(my + 0.03)); g.quadraticCurveTo(P(mx), P(my - 0.04), P(mx + 0.06), P(my + 0.03)); g.stroke(); g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(my + 0.045), P(0.032), P(0.016), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = INK; break;
    case "fangs": g.beginPath(); g.moveTo(P(mx - 0.13), P(my - 0.03)); g.quadraticCurveTo(P(mx), P(my + 0.09), P(mx + 0.13), P(my - 0.03)); g.stroke(); g.fillStyle = "#fff"; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(P(mx + sx * 0.085), P(my + 0.005)); g.lineTo(P(mx + sx * 0.045), P(my + 0.01)); g.lineTo(P(mx + sx * 0.062), P(my + 0.065)); g.closePath(); g.fill(); g.stroke(); } g.fillStyle = INK; break;
    case "evilGrin": g.fillStyle = "#fff"; g.beginPath(); g.moveTo(P(mx - 0.19), P(my - 0.035)); g.quadraticCurveTo(P(mx), P(my + 0.17), P(mx + 0.19), P(my - 0.035)); g.quadraticCurveTo(P(mx), P(my + 0.01), P(mx - 0.19), P(my - 0.035)); g.closePath(); g.fill(); g.stroke(); for (let k = -3; k <= 3; k++) line([[mx + k * 0.05, my - 0.012 + Math.abs(k) * 0.008], [mx + k * 0.045, my + 0.04 + (3 - Math.abs(k)) * 0.012]]); g.fillStyle = INK; break;
    case "gasp": g.beginPath(); g.ellipse(P(mx), P(my + 0.01), P(0.05), P(0.085), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(my + 0.06), P(0.03), P(0.025), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = INK; break;
    case "yawn": g.beginPath(); g.ellipse(P(mx), P(my), P(0.13), P(0.1), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(my + 0.06), P(0.08), P(0.04), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = INK; break;
    case "sobbing": g.fillStyle = INK; g.beginPath(); g.moveTo(P(mx - 0.14), P(my + 0.07)); g.quadraticCurveTo(P(mx), P(my - 0.15), P(mx + 0.14), P(my + 0.07)); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(my + 0.055), P(0.07), P(0.025), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = INK; break;
    case "cat": g.beginPath(); g.moveTo(P(mx - 0.1), P(my - 0.01)); g.quadraticCurveTo(P(mx - 0.05), P(my + 0.075), P(mx), P(my - 0.005)); g.quadraticCurveTo(P(mx + 0.05), P(my + 0.075), P(mx + 0.1), P(my - 0.01)); g.stroke(); break;
    case "laughOpen": openD(0.46, 0.3); tongue(mx, my + 0.13, 0.1, 0.045); break;
    case "teethSmile": g.fillStyle = "#fff"; g.beginPath(); g.moveTo(P(mx - 0.15), P(my - 0.035)); g.quadraticCurveTo(P(mx), P(my + 0.15), P(mx + 0.15), P(my - 0.035)); g.closePath(); g.fill(); g.stroke(); line([[mx - 0.15, my - 0.035], [mx + 0.15, my - 0.035]]); for (let k = -2; k <= 2; k++) line([[mx + k * 0.05, my - 0.035], [mx + k * 0.046, my + 0.04 + (2 - Math.abs(k)) * 0.018]]); g.fillStyle = INK; break;
    case "scream": {
      const w = 0.5, h = 0.42, y0 = my - 0.22;
      g.fillStyle = INK; g.beginPath(); g.moveTo(P(mx - w * 0.36), P(y0)); g.lineTo(P(mx + w * 0.36), P(y0));
      g.quadraticCurveTo(P(mx + w * 0.56), P(y0 + h * 0.5), P(mx + w / 2), P(y0 + h)); g.lineTo(P(mx - w / 2), P(y0 + h));
      g.quadraticCurveTo(P(mx - w * 0.56), P(y0 + h * 0.5), P(mx - w * 0.36), P(y0)); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(y0 + h * 0.86), P(w * 0.24), P(h * 0.16), 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff";
      for (let k = -2; k <= 2; k++) {
        g.fillRect(P(mx + k * 0.062 - 0.026), P(y0 + 0.012), P(0.052), P(0.06));
        g.fillRect(P(mx + k * 0.078 - 0.03), P(y0 + h - 0.062), P(0.06), P(0.05));
      }
      g.fillStyle = INK; break;
    }
  }
  if (spec.cheeks) {
    g.beginPath(); g.arc(P(0.3), P(0.8), P(0.035), Math.PI * 0.6, Math.PI * 1.4); g.stroke();
    g.beginPath(); g.arc(P(0.7), P(0.8), P(0.035), -Math.PI * 0.4, Math.PI * 0.4); g.stroke();
  }
  if (spec.tears) {
    for (const cx of ex) {
      g.fillStyle = "#4fc8ff"; g.strokeStyle = "#165078"; g.lineWidth = lw * 0.55;
      g.beginPath();
      g.moveTo(P(cx - 0.03), P(ey + er + 0.01));
      g.quadraticCurveTo(P(cx - 0.065), P(ey + er + 0.11), P(cx), P(ey + er + 0.145));
      g.quadraticCurveTo(P(cx + 0.065), P(ey + er + 0.11), P(cx + 0.03), P(ey + er + 0.01));
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#e6f9ff"; g.beginPath(); g.arc(P(cx - 0.015), P(ey + er + 0.095), P(0.014), 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = lw;
  }
  if (spec.sweat) {
    g.fillStyle = "#5ed3ff"; g.strokeStyle = "#124d6e"; g.lineWidth = lw * 0.55;
    g.beginPath(); g.moveTo(P(0.87), P(0.18));
    g.quadraticCurveTo(P(0.81), P(0.30), P(0.87), P(0.35));
    g.quadraticCurveTo(P(0.93), P(0.30), P(0.87), P(0.18));
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(P(0.855), P(0.29), P(0.012), 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = lw;
  }
  if (spec.bandaid) {
    g.save(); g.translate(P(0.77), P(0.71)); g.fillStyle = "#f2d6b3"; g.strokeStyle = "#3a2515"; g.lineWidth = lw * 0.5;
    for (const ang of [Math.PI / 4, -Math.PI / 4]) {
      g.save(); g.rotate(ang);
      g.beginPath(); g.roundRect(P(-0.075), P(-0.025), P(0.15), P(0.05), P(0.015)); g.fill(); g.stroke();
      g.restore();
    }
    g.restore();
    g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = lw;
  }

  // ---- overlays that belong to the feeling
  const ovl = (fn: () => void) => { g.save(); fn(); g.restore(); g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = lw; };
  if (spec.blush) ovl(() => { for (const cx of [0.2, 0.8]) { const bl = g.createRadialGradient(P(cx), P(0.66), 0, P(cx), P(0.66), P(0.15)); bl.addColorStop(0, "rgba(255,80,110,0.55)"); bl.addColorStop(1, "rgba(255,80,110,0)"); g.fillStyle = bl; g.fillRect(P(cx - 0.15), P(0.5), P(0.3), P(0.3)); g.strokeStyle = "rgba(220,60,90,0.6)"; g.lineWidth = lw * 0.5; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(P(cx + k * 0.05 - 0.015), P(0.69)); g.lineTo(P(cx + k * 0.05 + 0.015), P(0.64)); g.stroke(); } } });
  if (spec.streams) ovl(() => { for (const cx of ex) { g.fillStyle = "rgba(79,200,255,0.8)"; g.strokeStyle = "#165078"; g.lineWidth = lw * 0.5; g.beginPath(); g.roundRect(P(cx - 0.035), P(ey + er - 0.02), P(0.07), P(0.34), P(0.03)); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(P(cx - 0.015), P(ey + er + 0.03), P(0.012), P(0.2)); } });
  if (spec.vein) ovl(() => { g.strokeStyle = "#e0242b"; g.lineWidth = lw * 0.9; const vx = 0.86, vy = 0.31; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(P(vx + dx * 0.03), P(vy + dy * 0.03), P(0.03), dx * dy > 0 ? Math.PI * 0.55 : Math.PI * 1.55, dx * dy > 0 ? Math.PI * 1.45 : Math.PI * 2.45); g.stroke(); } });
  if (spec.zzz) ovl(() => { g.fillStyle = "#7aa7ff"; g.strokeStyle = "#1d2f66"; g.lineWidth = lw * 0.4; g.textAlign = "center"; g.textBaseline = "middle"; [[0.8, 0.36, 0.13], [0.88, 0.27, 0.1], [0.94, 0.2, 0.075]].forEach(([x, y, sz]) => { g.font = `800 ${P(sz)}px Poppins, sans-serif`; g.strokeText("Z", P(x), P(y)); g.fillText("Z", P(x), P(y)); }); });
  if (spec.hearts) ovl(() => { heart(0.87, 0.33, 0.045, "#ff4f7a"); heart(0.1, 0.36, 0.03, "#ff86a5"); });
  if (spec.question) ovl(() => { g.fillStyle = "#3b6fe0"; g.strokeStyle = "#0e1f55"; g.lineWidth = lw * 0.4; g.font = `800 ${P(0.24)}px Poppins, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeText("?", P(0.87), P(0.31)); g.fillText("?", P(0.87), P(0.31)); });
  if (spec.exclaim) ovl(() => { g.fillStyle = "#ffd43b"; g.strokeStyle = "#7a5a00"; g.lineWidth = lw * 0.4; g.font = `800 ${P(0.26)}px Poppins, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeText("!", P(0.87), P(0.31)); g.fillText("!", P(0.87), P(0.31)); });
  if (spec.sick) ovl(() => { g.fillStyle = "rgba(130,200,90,0.34)"; g.fillRect(0, 0, S, S); const gr = g.createLinearGradient(0, P(0.5), 0, P(0.9)); gr.addColorStop(0, "rgba(90,170,60,0)"); gr.addColorStop(1, "rgba(90,170,60,0.25)"); g.fillStyle = gr; g.fillRect(0, P(0.5), S, P(0.5)); });
  if (spec.gloom) ovl(() => { const gr = g.createLinearGradient(0, 0, 0, P(0.4)); gr.addColorStop(0, "rgba(20,20,50,0.5)"); gr.addColorStop(1, "rgba(20,20,50,0)"); g.fillStyle = gr; g.fillRect(0, 0, S, P(0.4)); g.strokeStyle = "rgba(20,20,60,0.7)"; g.lineWidth = lw * 0.8; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(P(0.25 + k * 0.125), P(0.17)); g.lineTo(P(0.25 + k * 0.125), P(0.29 + (k % 2) * 0.04)); g.stroke(); } });
  if (spec.eyebags) ovl(() => { g.strokeStyle = "rgba(90,50,110,0.55)"; g.lineWidth = lw * 0.6; for (const cx of ex) { g.beginPath(); g.arc(P(cx), P(ey + 0.085), P(0.1), Math.PI * 0.15, Math.PI * 0.85); g.stroke(); } });
  if (spec.drool) ovl(() => { g.fillStyle = "rgba(150,215,255,0.85)"; g.strokeStyle = "#2a6f99"; g.lineWidth = lw * 0.4; g.beginPath(); g.moveTo(P(0.6), P(0.9)); g.quadraticCurveTo(P(0.58), P(1.0), P(0.62), P(1.03)); g.quadraticCurveTo(P(0.66), P(1.0), P(0.64), P(0.9)); g.closePath(); g.fill(); g.stroke(); });

  // ---- character features from cast.json "face"
  if (fh) ovl(() => {
    if (fh.freckles) { g.fillStyle = "rgba(120,60,30,0.55)"; for (const [x, y] of [[0.17, 0.6], [0.24, 0.65], [0.3, 0.6], [0.7, 0.6], [0.76, 0.65], [0.83, 0.6], [0.2, 0.7], [0.8, 0.7]]) { g.beginPath(); g.arc(P(x), P(y), P(0.012), 0, Math.PI * 2); g.fill(); } }
    if (fh.mole) { g.fillStyle = "#3a2216"; g.beginPath(); g.arc(P(0.66), P(0.72), P(0.016), 0, Math.PI * 2); g.fill(); }
    if (fh.bindi) { g.fillStyle = fh.bindi; g.beginPath(); g.arc(P(0.5), P(0.37), P(0.024), 0, Math.PI * 2); g.fill(); }
    if (fh.lashes) { g.strokeStyle = INK; g.lineWidth = lw * 0.85; for (const [cx, sd] of [[ex[0], -1], [ex[1], 1]] as [number, number][]) for (const a of [-0.35, -0.7, -1.05]) { g.beginPath(); g.moveTo(P(cx + sd * (er * 0.8)), P(ey - er * 0.35)); g.lineTo(P(cx + sd * (er * 0.8 + 0.05 * Math.cos(a))), P(ey - er * 0.35 + 0.05 * Math.sin(a) - 0.02)); g.stroke(); } }
    if (fh.glasses) {
      g.strokeStyle = fh.glasses === "shades" ? "#111" : "#2a2a30"; g.lineWidth = lw * 0.9;
      for (const cx of ex) { g.beginPath(); if (fh.glasses === "square" || fh.glasses === "shades") g.roundRect(P(cx - 0.155), P(ey - 0.125), P(0.31), P(0.25), P(0.03)); else g.arc(P(cx), P(ey), P(0.16), 0, Math.PI * 2); if (fh.glasses === "shades") { g.fillStyle = "rgba(10,10,14,0.93)"; g.fill(); } else { g.fillStyle = "rgba(220,240,255,0.18)"; g.fill(); } g.stroke(); }
      g.beginPath(); g.moveTo(P(ex[0] + 0.16), P(ey)); g.lineTo(P(ex[1] - 0.16), P(ey)); g.stroke(); g.beginPath(); g.moveTo(P(ex[0] - 0.16), P(ey)); g.lineTo(P(0.02), P(ey - 0.02)); g.stroke(); g.beginPath(); g.moveTo(P(ex[1] + 0.16), P(ey)); g.lineTo(P(0.98), P(ey - 0.02)); g.stroke();
      if (fh.glasses === "shades") { g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = lw * 0.5; for (const cx of ex) { g.beginPath(); g.moveTo(P(cx - 0.09), P(ey - 0.07)); g.lineTo(P(cx - 0.04), P(ey - 0.1)); g.stroke(); } }
    }
  });
};
