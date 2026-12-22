// Preview sheets for authoring a video: they work with any cast (pass { cast } as props, or the default cast is used).
//   sheet.cast  — every character in a row, turning 12 degrees per frame
//   sheet.faces — every expression on the first character
//   sheet.clips — every clip on the first character, all starting at frame 0
import * as THREE from "three";
import defaultCast from "../../../data/cast.json";
import { castFile } from "../../schema/cast";
import { clips, evalClip } from "../anim/clips";
import { Avatar } from "../avatar/build";
import { EXPRESSIONS } from "../avatar/faces";
import { dayRig, programs, type Engine } from "../Engine";

const castOf = (props: Record<string, unknown>) => castFile.parse(props.cast ?? defaultCast);
/** lay items out in rows facing the camera and frame them all */
const grid = (e: Engine, n: number, perRow: number, dx: number, dz: number, place: (i: number, x: number, z: number) => void) => {
  const rows = Math.ceil(n / perRow);
  for (let i = 0; i < n; i++) place(i, ((i % perRow) - (Math.min(n, perRow) - 1) / 2) * dx, -Math.floor(i / perRow) * dz);
  const w = Math.min(n, perRow) * dx, depth = rows * dz;
  const dist = Math.max(w / (2 * Math.tan((47 * Math.PI) / 360) * (e.width / e.height)), 12) + depth * 0.6;
  e.camera.position.set(0, 6 + rows * 2.2, dist);
  e.camera.lookAt(0, 2.2, -depth * 0.4);
};

programs.add("sheet.cast", (e, props) => {
  dayRig(e.scene, 30);
  const cast = castOf(props), ids = Object.keys(cast);
  const avatars: Avatar[] = [];
  grid(e, ids.length, 5, 4.4, 6.5, (i, x, z) => {
    const a = new Avatar(cast[ids[i]], "neutralTalk");
    a.root.position.set(x, 0, z);
    e.scene.add(a.root);
    avatars.push(a);
  });
  return (frame) => avatars.forEach((a) => (a.root.rotation.y = THREE.MathUtils.degToRad(frame * 12)));
});

programs.add("sheet.faces", (e, props) => {
  // props.only = ["wink", ...] shows just these (default all); props.cols = columns (default 6);
  // props.chars = ["raju", "gudiya"] draws one ROW per character with the listed expressions across, to check face features (cast.json "face")
  dayRig(e.scene, 30);
  const q = props as { only?: string[]; cols?: number; chars?: string[] };
  const cast = castOf(props), keys = Object.keys(cast), names = q.only && q.only.length ? q.only : Object.keys(EXPRESSIONS);
  const rowsOfChars = q.chars && q.chars.length ? q.chars : null, cols = rowsOfChars ? names.length : q.cols ?? 6;
  const items: { def: (typeof cast)[string]; expr: string }[] = rowsOfChars ? rowsOfChars.flatMap((c) => names.map((n) => ({ def: cast[c], expr: n }))) : names.map((n) => ({ def: cast[keys[0]], expr: n }));
  const rows = Math.ceil(items.length / cols), cy = 4.55 + ((rows - 1) * 1.9) / 2;   // first row on top; every row stays above the floor
  items.forEach(({ def, expr }, i) => {
    const a = new Avatar(def, expr);
    a.showOnlyHead();
    a.root.position.set(((i % cols) - (cols - 1) / 2) * 1.9, (rows - 1 - Math.floor(i / cols)) * 1.9, 0);
    e.scene.add(a.root);
  });
  const aspect = e.camera.aspect || 16 / 9, need = Math.max((rows * 1.9 + 0.6) / 2, (cols * 1.9 + 0.4) / 2 / aspect);   // half-height that must fit
  e.camera.fov = 30;
  e.camera.updateProjectionMatrix();
  e.camera.position.set(0, cy, need / Math.tan((15 * Math.PI) / 180));
  e.camera.lookAt(0, cy, 0);
  return () => {};
});

programs.add("sheet.clips", (e, props) => {
  // props.only = ["sitDown", ...] shows just these; props.cols = grid columns (default 4); props.dx = spacing in studs (use 8+ for lying poses); props.yaw = degrees the figures turn (default 20; 90 = side view,
  // best for lying / bending); props.t = frame inside each clip to show when the still is taken at frame 0 (default: the composition's frame)
  dayRig(e.scene, 30);
  const q = props as { only?: string[]; cols?: number; yaw?: number; t?: number; dx?: number };
  const cast = castOf(props), def = cast[Object.keys(cast)[0]];
  const ids = (q.only && q.only.length ? q.only : clips.ids().filter((c) => c !== "rest"));
  const avatars: { a: Avatar; clip: string }[] = [];
  grid(e, ids.length, q.cols ?? 4, q.dx ?? 5.2, 7.5, (i, x, z) => {
    const a = new Avatar(def, "neutralTalk");
    a.root.position.set(x, 0, z);
    a.root.rotation.y = ((q.yaw ?? 20) * Math.PI) / 180;
    e.scene.add(a.root);
    avatars.push({ a, clip: ids[i] });
  });
  return (frame) => avatars.forEach(({ a, clip }) => a.setPose(evalClip(clip, q.t ?? frame)));
});
