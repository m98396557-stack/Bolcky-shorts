// Animation clips as keyframe data (degrees, frames at 30 fps) and a seekable evaluator.
// Conventions: shoulderPitch 0 = arm down, 90 = forward, 180 = up; shoulderRoll 0 = against body, 90 = straight out;
// hipPitch + = leg forward; headYaw + = to the left of the character; headPitch + = down; torsoPitch + = lean forward.
// Timings measured on the reference (reconstruction report D, section 8); rig-space angles are estimates.
import { evalTrack, Key } from "../core/ease";
import { Registry } from "../core/registry";

export type Pose = Record<string, number>;
export type Clip = { loop?: boolean; period?: number; blend?: number; tracks: Record<string, Key[]> };   // blend: frames over which this clip fades in from whatever pose came before (0 = snap)

export const clips = new Registry<Clip>("clip");
const both = (name: string, keys: Key[]) => ({ ["L." + name]: keys, ["R." + name]: keys });

clips.add("rest", { tracks: {} });
clips.add("shrugOut", { tracks: both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 40, ease: "backOut" }, { f: 3, v: 42 }, { f: 15, v: 35, ease: "settle" }]) });
clips.add("wave", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 165, ease: "snap" }, { f: 26, v: 165 }, { f: 28, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 72, ease: "snap" }, { f: 8.75, v: 24, ease: "sine" }, { f: 14.5, v: 72, ease: "sine" }, { f: 20.25, v: 24, ease: "sine" }, { f: 26, v: 72, ease: "sine" }, { f: 28, v: 0, ease: "snap" }],
  },
});
clips.add("handUpQuick", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 120, ease: "snap" }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 2, v: 15, ease: "snap" }] } });
clips.add("pointUp", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 135, ease: "snap" }, { f: 3, v: 145, ease: "backOut" }, { f: 5, v: 140 }, { f: 18, v: 140 }, { f: 20, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 20, ease: "snap" }, { f: 18, v: 20 }, { f: 20, v: 0, ease: "snap" }],
  },
});
clips.add("armsUp", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 2, v: 160, ease: "backOut" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 20, ease: "snap" }]) } });
clips.add("castForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 7, v: 95, ease: "snap" }, { f: 9, v: 90 }], torsoPitch: [{ f: 0, v: 0 }, { f: 9, v: 0 }, { f: 11, v: -10, ease: "snap" }] } });
clips.add("castUpBoth", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 150, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 25, ease: "snap" }]) } });
clips.add("reachForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 62, ease: "snap" }] } }); // arm held forward and down, as in S24
clips.add("presentPlate", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 14, v: 80, ease: "smooth" }] } });
clips.add("cheerLoop", {
  loop: true, period: 12,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 150 }, { f: 6, v: 175, ease: "sine" }, { f: 12, v: 150, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 175 }, { f: 6, v: 150, ease: "sine" }, { f: 12, v: 175, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 20 }]),
    rootY: [{ f: 0, v: 0 }, { f: 3, v: 0.15, ease: "sine" }, { f: 6, v: 0, ease: "sine" }, { f: 9, v: 0.15, ease: "sine" }, { f: 12, v: 0, ease: "sine" }],
  },
});
clips.add("walk", {
  loop: true, period: 20,
  tracks: {
    torsoPitch: [{ f: 0, v: 4 }],
    rootY: [{ f: 0, v: 0 }, { f: 5, v: 0.14, ease: "sine" }, { f: 10, v: 0, ease: "sine" }, { f: 15, v: 0.14, ease: "sine" }, { f: 20, v: 0, ease: "sine" }],
    "L.shoulderPitch": [{ f: 0, v: -34 }, { f: 10, v: 34, ease: "sine" }, { f: 20, v: -34, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 34 }, { f: 10, v: -34, ease: "sine" }, { f: 20, v: 34, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 38 }, { f: 10, v: -38, ease: "sine" }, { f: 20, v: 38, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -38 }, { f: 10, v: 38, ease: "sine" }, { f: 20, v: -38, ease: "sine" }],
  },
});
clips.add("runLeaning", {
  loop: true, period: 14,
  tracks: {
    torsoPitch: [{ f: 0, v: 18 }], headPitch: [{ f: 0, v: -14 }],
    rootY: [{ f: 0, v: 0 }, { f: 3.5, v: 0.25, ease: "sine" }, { f: 7, v: 0, ease: "sine" }, { f: 10.5, v: 0.25, ease: "sine" }, { f: 14, v: 0, ease: "sine" }],
    "L.shoulderPitch": [{ f: 0, v: -50 }, { f: 7, v: 60, ease: "sine" }, { f: 14, v: -50, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 60 }, { f: 7, v: -50, ease: "sine" }, { f: 14, v: 60, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 58 }, { f: 7, v: -58, ease: "sine" }, { f: 14, v: 58, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -58 }, { f: 7, v: 58, ease: "sine" }, { f: 14, v: -58, ease: "sine" }],
  },
});
clips.add("jumpHappy", {
  tracks: {
    rootY: [{ f: 0, v: 0 }, { f: 7, v: 1.25, ease: "backOut" }, { f: 15, v: 0, ease: "smooth" }],
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 5, v: 168, ease: "backOut" }, { f: 15, v: 20, ease: "settle" }]),
    ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 5, v: 28, ease: "snap" }, { f: 15, v: 6, ease: "settle" }]),
  },
});
clips.add("danceLoop", {
  loop: true, period: 16,
  tracks: {
    rootY: [{ f: 0, v: 0 }, { f: 4, v: 0.22, ease: "sine" }, { f: 8, v: 0, ease: "sine" }, { f: 12, v: 0.22, ease: "sine" }, { f: 16, v: 0, ease: "sine" }],
    "L.shoulderPitch": [{ f: 0, v: 40 }, { f: 8, v: 140, ease: "sine" }, { f: 16, v: 40, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 140 }, { f: 8, v: 40, ease: "sine" }, { f: 16, v: 140, ease: "sine" }],
    "L.shoulderRoll": [{ f: 0, v: 35 }, { f: 8, v: 65, ease: "sine" }, { f: 16, v: 35, ease: "sine" }],
    "R.shoulderRoll": [{ f: 0, v: 65 }, { f: 8, v: 35, ease: "sine" }, { f: 16, v: 65, ease: "sine" }],
  },
});
clips.add("nodAgree", {
  tracks: { headPitch: [{ f: 0, v: 0 }, { f: 4, v: 18, ease: "sine" }, { f: 8, v: -4, ease: "sine" }, { f: 12, v: 16, ease: "sine" }, { f: 16, v: 0, ease: "settle" }] },
});
clips.add("shakeNo", {
  tracks: { headYaw: [{ f: 0, v: 0 }, { f: 4, v: 22, ease: "sine" }, { f: 9, v: -22, ease: "sine" }, { f: 14, v: 18, ease: "sine" }, { f: 18, v: 0, ease: "settle" }] },
});
clips.add("sitIdle", {
  tracks: { rootY: [{ f: 0, v: -0.95 }], "L.hipPitch": [{ f: 0, v: 88 }], "R.hipPitch": [{ f: 0, v: 88 }], torsoPitch: [{ f: 0, v: -4 }] },
});
clips.add("shockStepBack", {
  tracks: {
    torsoPitch: [{ f: 0, v: 0 }, { f: 4, v: -16, ease: "backOut" }, { f: 16, v: -6, ease: "settle" }],
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 115, ease: "snap" }]),
    ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 32, ease: "snap" }]),
  },
});

/** pose of a clip at local frame f (frames since the clip started). Pure and seekable. */

clips.add("punch", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 15 }, { f: 3, v: 98, ease: "snap" }, { f: 10, v: 90 }, { f: 14, v: 20, ease: "settle" }],
    "L.shoulderPitch": [{ f: 0, v: 25 }, { f: 3, v: -20, ease: "snap" }, { f: 14, v: 15, ease: "settle" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 3, v: 14, ease: "snap" }, { f: 14, v: 4, ease: "settle" }],
  },
});
clips.add("kneel", {
  tracks: {
    rootY: [{ f: 0, v: 0 }, { f: 6, v: -0.75, ease: "smooth" }],
    "L.hipPitch": [{ f: 0, v: 0 }, { f: 6, v: 55, ease: "smooth" }],
    "R.hipPitch": [{ f: 0, v: 0 }, { f: 6, v: -35, ease: "smooth" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 6, v: 14, ease: "smooth" }],
  },
});
clips.add("hug", {
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 6, v: 82, ease: "smooth" }]),
    ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 6, v: -22, ease: "smooth" }]),
    torsoPitch: [{ f: 0, v: 0 }, { f: 6, v: 8, ease: "smooth" }],
  },
});
clips.add("liftUp", {
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 90 }, { f: 10, v: 170, ease: "backOut" }]),
    torsoPitch: [{ f: 0, v: 22 }, { f: 10, v: -6, ease: "smooth" }],
  },
});
clips.add("fallDown", {
  tracks: {
    rootY: [{ f: 0, v: 0 }, { f: 8, v: -1.4, ease: "snap" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 8, v: -82, ease: "snap" }],
    ...both("shoulderPitch", [{ f: 0, v: 20 }, { f: 8, v: 145, ease: "snap" }]),
  },
});


// ---------------------------------------------------------------------------------------------------------------------------------
// Extended movement library. Conventions are the same as above; extra channels (see Avatar.setPose): waistPitch/Roll/Yaw bend the upper body
// at the waist, hipRoll spreads a leg sideways, shoulderYaw swings a forward arm in/out, spinPitch/spinRoll rotate the whole body about its
// centre (lying down, flips), rootX/rootZ shift the body, rootYaw spins it on the spot. Clips from here fade in over `blend` frames.
// Rigid limbs (no elbows or knees), like the avatars: a "kneel" is the leg laid back, a "squat" is the legs spread.
// ---------------------------------------------------------------------------------------------------------------------------------
const hold = (target: Pose, blend = 8): Clip => ({ blend, tracks: Object.fromEntries(Object.entries(target).map(([k, v]) => [k, [{ f: 0, v }]])) });
const sw = (a: number, b: number, period: number, phase = 0): Key[] => {  // a sine swing between a and b over one period
  const h = period / 2; return phase ? [{ f: 0, v: b }, { f: h, v: a, ease: "sine" }, { f: period, v: b, ease: "sine" }] : [{ f: 0, v: a }, { f: h, v: b, ease: "sine" }, { f: period, v: a, ease: "sine" }];
};
const CHANNELS = ["rootX", "rootY", "rootZ", "rootYaw", "rootRoll", "torsoPitch", "spinPitch", "spinRoll", "waistPitch", "waistRoll", "waistYaw", "headPitch", "headYaw", "headRoll",
  ..."LR".split("").flatMap((s) => ["shoulderPitch", "shoulderRoll", "shoulderYaw", "hipPitch", "hipRoll"].map((c) => `${s}.${c}`))];

// back to standing, from any pose (fade-in does the transition)
clips.add("stand", hold(Object.fromEntries(CHANNELS.map((c) => [c, 0])), 10));

// ---- locomotion (loops; STRIDE in reel.ts keeps the feet on the ground while an actor travels along a path)
clips.add("jog", { loop: true, period: 16, tracks: {
  torsoPitch: [{ f: 0, v: 9 }], waistYaw: sw(6, -6, 16), rootY: [{ f: 0, v: 0 }, { f: 4, v: 0.18, ease: "sine" }, { f: 8, v: 0, ease: "sine" }, { f: 12, v: 0.18, ease: "sine" }, { f: 16, v: 0, ease: "sine" }],
  "L.shoulderPitch": sw(-45, 45, 16), "R.shoulderPitch": sw(45, -45, 16), "L.hipPitch": sw(46, -46, 16), "R.hipPitch": sw(-46, 46, 16) } });
clips.add("sneak", { loop: true, period: 28, tracks: {
  waistPitch: [{ f: 0, v: 16 }], headPitch: [{ f: 0, v: -10 }], rootY: [{ f: 0, v: -0.28 }], "L.hipRoll": [{ f: 0, v: 12 }], "R.hipRoll": [{ f: 0, v: 12 }], waistYaw: sw(5, -5, 28),
  "L.shoulderPitch": sw(-12, 12, 28), "R.shoulderPitch": sw(12, -12, 28), "L.shoulderRoll": [{ f: 0, v: 14 }], "R.shoulderRoll": [{ f: 0, v: 14 }],
  "L.hipPitch": sw(26, -26, 28), "R.hipPitch": sw(-26, 26, 28) } });
clips.add("tiredWalk", { blend: 10, loop: true, period: 32, tracks: {
  waistPitch: [{ f: 0, v: 20 }], headPitch: [{ f: 0, v: 18 }], rootY: [{ f: 0, v: -0.06 }, { f: 8, v: 0.02, ease: "sine" }, { f: 16, v: -0.06, ease: "sine" }, { f: 24, v: 0.02, ease: "sine" }, { f: 32, v: -0.06, ease: "sine" }],
  "L.shoulderPitch": sw(-10, 12, 32), "R.shoulderPitch": sw(12, -10, 32), "L.shoulderRoll": [{ f: 0, v: 6 }], "R.shoulderRoll": [{ f: 0, v: 6 }],
  "L.hipPitch": sw(24, -24, 32), "R.hipPitch": sw(-24, 24, 32) } });
clips.add("limp", { blend: 10, loop: true, period: 30, tracks: {
  waistRoll: sw(7, -7, 30), waistPitch: [{ f: 0, v: 8 }], headRoll: sw(-4, 4, 30), rootY: [{ f: 0, v: -0.22 }, { f: 7, v: 0, ease: "sine" }, { f: 15, v: -0.22, ease: "sine" }, { f: 22, v: -0.04, ease: "sine" }, { f: 30, v: -0.22, ease: "sine" }],
  "L.hipPitch": sw(38, -38, 30), "R.hipPitch": sw(-14, 14, 30), "L.shoulderPitch": sw(-20, 20, 30), "R.shoulderPitch": sw(20, -20, 30), "R.shoulderRoll": [{ f: 0, v: 22 }] } });
clips.add("drunkWalk", { blend: 10, loop: true, period: 40, tracks: {
  waistRoll: sw(13, -13, 40), waistYaw: sw(16, -16, 40), headRoll: sw(-9, 9, 40), rootX: sw(-0.5, 0.5, 80), rootY: [{ f: 0, v: 0 }, { f: 10, v: 0.09, ease: "sine" }, { f: 20, v: 0, ease: "sine" }, { f: 30, v: 0.09, ease: "sine" }, { f: 40, v: 0, ease: "sine" }],
  "L.shoulderPitch": sw(-35, 35, 40), "R.shoulderPitch": sw(35, -35, 40), "L.shoulderRoll": sw(30, 55, 40), "R.shoulderRoll": sw(55, 30, 40),
  "L.hipPitch": sw(30, -30, 40), "R.hipPitch": sw(-30, 30, 40), "L.hipRoll": [{ f: 0, v: 8 }], "R.hipRoll": [{ f: 0, v: 8 }] } });
clips.add("panicRun", { blend: 6, loop: true, period: 12, tracks: {
  torsoPitch: [{ f: 0, v: 10 }], headPitch: [{ f: 0, v: -12 }], waistYaw: sw(8, -8, 12), rootY: [{ f: 0, v: 0 }, { f: 3, v: 0.28, ease: "sine" }, { f: 6, v: 0, ease: "sine" }, { f: 9, v: 0.28, ease: "sine" }, { f: 12, v: 0, ease: "sine" }],
  "L.shoulderPitch": sw(115, 160, 12), "R.shoulderPitch": sw(160, 115, 12), "L.shoulderRoll": [{ f: 0, v: 30 }], "R.shoulderRoll": [{ f: 0, v: 30 }],
  "L.hipPitch": sw(60, -60, 12), "R.hipPitch": sw(-60, 60, 12) } });
// army crawl: lying face down (head leads, +z), arms reach forward in turns
clips.add("crawl", { blend: 10, loop: true, period: 36, tracks: {
  spinPitch: [{ f: 0, v: 90 }], rootY: [{ f: 0, v: -2 }], waistRoll: sw(6, -6, 36), headPitch: [{ f: 0, v: -75 }],
  "L.shoulderPitch": sw(165, 95, 36), "R.shoulderPitch": sw(95, 165, 36), "L.shoulderRoll": [{ f: 0, v: 12 }], "R.shoulderRoll": [{ f: 0, v: 12 }],
  "L.hipPitch": sw(0, -24, 36), "R.hipPitch": sw(-24, 0, 36), "L.hipRoll": [{ f: 0, v: 8 }], "R.hipRoll": [{ f: 0, v: 8 }] } });
clips.add("pushing", { blend: 8, loop: true, period: 24, tracks: {
  torsoPitch: [{ f: 0, v: 16 }], "L.shoulderPitch": [{ f: 0, v: 88 }], "R.shoulderPitch": [{ f: 0, v: 88 }], headPitch: [{ f: 0, v: -12 }],
  "L.hipPitch": sw(32, -22, 24), "R.hipPitch": sw(-22, 32, 24), rootZ: sw(0, 0.18, 24) } });
clips.add("pulling", { blend: 8, loop: true, period: 24, tracks: {
  torsoPitch: [{ f: 0, v: -14 }], "L.shoulderPitch": [{ f: 0, v: 95 }], "R.shoulderPitch": [{ f: 0, v: 95 }], headPitch: [{ f: 0, v: 6 }],
  "L.hipPitch": sw(-26, 20, 24), "R.hipPitch": sw(20, -26, 24), rootZ: sw(0, -0.2, 24) } });

// ---- sitting, kneeling, lying (hold poses; `stand` gets up from all of them)
clips.add("sitDown", hold({ rootY: -0.95, "L.hipPitch": 88, "R.hipPitch": 88, torsoPitch: -3, "L.shoulderPitch": 18, "R.shoulderPitch": 18 }, 12));
clips.add("sitFloor", hold({ rootY: -1.55, "L.hipPitch": 90, "R.hipPitch": 90, "L.hipRoll": 10, "R.hipRoll": 10, "L.shoulderPitch": 24, "R.shoulderPitch": 24, "L.shoulderRoll": 8, "R.shoulderRoll": 8 }, 12));
clips.add("sitCrossLegged", hold({ rootY: -1.6, "L.hipPitch": 62, "R.hipPitch": 62, "L.hipRoll": 52, "R.hipRoll": 52, "L.shoulderPitch": 35, "R.shoulderPitch": 35, "L.shoulderRoll": 6, "R.shoulderRoll": 6 }, 12));
clips.add("sitSlump", hold({ rootY: -0.95, "L.hipPitch": 88, "R.hipPitch": 88, waistPitch: 28, headPitch: 22, "L.shoulderPitch": 10, "R.shoulderPitch": 10 }, 14));
clips.add("sitSleep", { blend: 14, tracks: { rootY: [{ f: 0, v: -0.95 }], "L.hipPitch": [{ f: 0, v: 88 }], "R.hipPitch": [{ f: 0, v: 88 }], waistPitch: sw(18, 24, 90), headPitch: sw(38, 44, 90), headRoll: [{ f: 0, v: 8 }] }, loop: true, period: 90 });
clips.add("kneelBoth", hold({ rootY: -1.55, "L.hipPitch": -86, "R.hipPitch": -86, "L.shoulderPitch": 12, "R.shoulderPitch": 12 }, 12));
clips.add("pray", hold({ rootY: -1.55, "L.hipPitch": -86, "R.hipPitch": -86, "L.shoulderPitch": 52, "R.shoulderPitch": 52, "L.shoulderYaw": 32, "R.shoulderYaw": 32, headPitch: 14 }, 14));
clips.add("namaste", hold({ "L.shoulderPitch": 55, "R.shoulderPitch": 55, "L.shoulderYaw": 30, "R.shoulderYaw": 30, headPitch: 12, waistPitch: 6 }, 8));
clips.add("crouch", hold({ rootY: -0.62, "L.hipRoll": 44, "R.hipRoll": 44, "L.hipPitch": 8, "R.hipPitch": 8, waistPitch: 24, "L.shoulderPitch": 48, "R.shoulderPitch": 48, headPitch: -18 }, 8));
clips.add("lieBack", hold({ spinPitch: -90, rootY: -2, headPitch: 0 }, 16));
clips.add("lieFront", hold({ spinPitch: 90, rootY: -2, headPitch: -70, "L.shoulderPitch": 160, "R.shoulderPitch": 160, "L.shoulderRoll": 25, "R.shoulderRoll": 25 }, 16));
clips.add("lieSide", hold({ spinRoll: 90, rootY: -2, "L.hipPitch": 14, "R.hipPitch": -14, "R.shoulderPitch": 170, headRoll: 0 }, 16));
clips.add("sleepCurled", hold({ spinRoll: 90, rootY: -2, "L.hipPitch": 62, "R.hipPitch": 70, waistPitch: 30, headPitch: 14, "L.shoulderPitch": 70, "R.shoulderPitch": 85 }, 18));
clips.add("lieRelaxed", hold({ spinPitch: -90, rootY: -2, "L.shoulderPitch": 172, "R.shoulderPitch": 172, "L.shoulderRoll": 28, "R.shoulderRoll": 28, "L.hipRoll": 8, "R.hipRoll": 8 }, 16));
clips.add("wakeUp", { blend: 6, tracks: { spinPitch: [{ f: 0, v: -90 }, { f: 12, v: -35, ease: "smooth" }, { f: 24, v: 0, ease: "settle" }], rootY: [{ f: 0, v: -2 }, { f: 12, v: -1.2, ease: "smooth" }, { f: 24, v: 0, ease: "settle" }],
  waistPitch: [{ f: 0, v: 0 }, { f: 12, v: 25, ease: "smooth" }, { f: 24, v: 0, ease: "settle" }], "L.shoulderPitch": [{ f: 0, v: 20 }, { f: 12, v: 90, ease: "smooth" }, { f: 24, v: 0, ease: "settle" }], "R.shoulderPitch": [{ f: 0, v: 20 }, { f: 12, v: 90, ease: "smooth" }, { f: 24, v: 0, ease: "settle" }] } });

// ---- bending and bowing
clips.add("bow", { blend: 6, tracks: { waistPitch: [{ f: 0, v: 0 }, { f: 12, v: 42, ease: "smooth" }, { f: 30, v: 42 }, { f: 44, v: 0, ease: "smooth" }], headPitch: [{ f: 0, v: 0 }, { f: 12, v: 8 }, { f: 30, v: 8 }, { f: 44, v: 0, ease: "smooth" }],
  ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 12, v: 34, ease: "smooth" }, { f: 30, v: 34 }, { f: 44, v: 0, ease: "smooth" }]) } });
clips.add("bendDown", hold({ waistPitch: 78, headPitch: -52, "L.shoulderPitch": 76, "R.shoulderPitch": 76, rootZ: -0.4 }, 12));
clips.add("pickUp", { blend: 6, tracks: { waistPitch: [{ f: 0, v: 0 }, { f: 12, v: 78, ease: "smooth" }, { f: 22, v: 78 }, { f: 38, v: 5, ease: "smooth" }], headPitch: [{ f: 0, v: 0 }, { f: 12, v: -52, ease: "smooth" }, { f: 22, v: -52 }, { f: 38, v: 0, ease: "smooth" }],
  rootZ: [{ f: 0, v: 0 }, { f: 12, v: -0.4, ease: "smooth" }, { f: 22, v: -0.4 }, { f: 38, v: 0, ease: "smooth" }],
  ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 12, v: 76, ease: "smooth" }, { f: 22, v: 76 }, { f: 38, v: 70, ease: "smooth" }]) } });
clips.add("peek", hold({ waistRoll: 16, headRoll: -10, rootX: 0.5, waistPitch: 6 }, 8));
clips.add("lookAround", { blend: 8, loop: true, period: 90, tracks: { headYaw: [{ f: 0, v: 0 }, { f: 18, v: 42, ease: "smooth" }, { f: 36, v: 42 }, { f: 54, v: -42, ease: "smooth" }, { f: 72, v: -42 }, { f: 90, v: 0, ease: "smooth" }], headPitch: [{ f: 0, v: 0 }, { f: 18, v: -4 }, { f: 54, v: 3 }, { f: 90, v: 0 }] } });
clips.add("stretchUp", { blend: 8, tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 14, v: 176, ease: "smooth" }, { f: 50, v: 176 }, { f: 66, v: 0, ease: "smooth" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 14, v: 14, ease: "smooth" }, { f: 50, v: 14 }, { f: 66, v: 0 }]),
  waistPitch: [{ f: 0, v: 0 }, { f: 14, v: -14, ease: "smooth" }, { f: 50, v: -14 }, { f: 66, v: 0, ease: "smooth" }], headPitch: [{ f: 0, v: 0 }, { f: 14, v: -22, ease: "smooth" }, { f: 50, v: -22 }, { f: 66, v: 0 }] } });

// ---- gestures and feelings
clips.add("clap", { blend: 6, loop: true, period: 10, tracks: { "L.shoulderPitch": [{ f: 0, v: 80 }], "R.shoulderPitch": [{ f: 0, v: 80 }], "L.shoulderYaw": sw(6, 34, 10), "R.shoulderYaw": sw(6, 34, 10), waistPitch: [{ f: 0, v: 4 }] } });
clips.add("facepalm", hold({ "R.shoulderPitch": 152, "R.shoulderYaw": 12, headPitch: 20, waistPitch: 8 }, 8));
clips.add("thinkChin", hold({ "R.shoulderPitch": 98, "R.shoulderYaw": 36, "R.shoulderRoll": 6, headRoll: 8, headPitch: 6, "L.shoulderPitch": 40, "L.shoulderYaw": 40 }, 10));
clips.add("crossArms", hold({ "L.shoulderPitch": 62, "R.shoulderPitch": 62, "L.shoulderYaw": 58, "R.shoulderYaw": 58, waistPitch: 2 }, 8));
clips.add("handsOnHips", hold({ "L.shoulderRoll": 38, "R.shoulderRoll": 38, "L.shoulderPitch": -8, "R.shoulderPitch": -8 }, 8));
clips.add("pointForward", hold({ "R.shoulderPitch": 90, waistYaw: 6 }, 6));
clips.add("pointSide", hold({ "R.shoulderPitch": 0, "R.shoulderRoll": 90, headYaw: -35 }, 6));
clips.add("beckon", { blend: 6, loop: true, period: 16, tracks: { "R.shoulderPitch": [{ f: 0, v: 100 }], "R.shoulderYaw": sw(-6, 20, 16), "R.shoulderRoll": sw(8, 22, 16), headRoll: [{ f: 0, v: 5 }] } });
clips.add("stopHand", hold({ "R.shoulderPitch": 92, "R.shoulderYaw": -10, waistPitch: -4, headPitch: -4 }, 5));
clips.add("thumbsUp", hold({ "R.shoulderPitch": 74, "R.shoulderYaw": 12, headRoll: -4 }, 6));
clips.add("fistPump", { blend: 5, loop: true, period: 14, tracks: { "R.shoulderPitch": sw(150, 172, 14), "R.shoulderRoll": [{ f: 0, v: 18 }], rootY: sw(0, 0.12, 14), headPitch: sw(-6, 4, 14) } });
clips.add("flex", hold({ "L.shoulderRoll": 92, "R.shoulderRoll": 92, "L.shoulderPitch": 22, "R.shoulderPitch": 22, rootY: 0.02, headPitch: -6 }, 8));
clips.add("cry", { blend: 10, loop: true, period: 8, tracks: { waistPitch: [{ f: 0, v: 12 }], headPitch: [{ f: 0, v: 26 }], "L.shoulderPitch": [{ f: 0, v: 118 }], "R.shoulderPitch": [{ f: 0, v: 118 }], "L.shoulderYaw": [{ f: 0, v: 20 }], "R.shoulderYaw": [{ f: 0, v: 20 }],
  rootY: sw(0, 0.07, 8), headRoll: sw(-3, 3, 16) } });
clips.add("laughHard", { blend: 6, loop: true, period: 12, tracks: { waistPitch: sw(-12, 6, 12), headPitch: sw(-14, 2, 12), rootY: sw(0, 0.1, 6), "L.shoulderPitch": [{ f: 0, v: 34 }], "R.shoulderPitch": [{ f: 0, v: 34 }], "L.shoulderYaw": [{ f: 0, v: 36 }], "R.shoulderYaw": [{ f: 0, v: 36 }] } });
clips.add("shiver", { blend: 6, loop: true, period: 4, tracks: { rootX: sw(-0.05, 0.05, 4), "L.shoulderPitch": [{ f: 0, v: 52 }], "R.shoulderPitch": [{ f: 0, v: 52 }], "L.shoulderYaw": [{ f: 0, v: 55 }], "R.shoulderYaw": [{ f: 0, v: 55 }], waistPitch: [{ f: 0, v: 10 }], headPitch: [{ f: 0, v: 10 }], headRoll: sw(-2, 2, 4) } });
clips.add("cower", { blend: 6, loop: true, period: 6, tracks: { waistPitch: [{ f: 0, v: 28 }], headPitch: [{ f: 0, v: 18 }], rootY: [{ f: 0, v: -0.3 }], "L.hipRoll": [{ f: 0, v: 20 }], "R.hipRoll": [{ f: 0, v: 20 }], "L.shoulderPitch": [{ f: 0, v: 155 }], "R.shoulderPitch": [{ f: 0, v: 155 }], "L.shoulderYaw": [{ f: 0, v: 20 }], "R.shoulderYaw": [{ f: 0, v: 20 }], rootX: sw(-0.04, 0.04, 6) } });
clips.add("angryStomp", { blend: 5, loop: true, period: 18, tracks: { waistPitch: [{ f: 0, v: 8 }], headPitch: [{ f: 0, v: 8 }], "L.shoulderPitch": [{ f: 0, v: 6 }], "R.shoulderPitch": [{ f: 0, v: 6 }], "L.shoulderRoll": [{ f: 0, v: 20 }], "R.shoulderRoll": [{ f: 0, v: 20 }],
  "L.hipPitch": [{ f: 0, v: 0 }, { f: 5, v: 40, ease: "snap" }, { f: 9, v: 0, ease: "snap" }], rootY: [{ f: 0, v: 0 }, { f: 4, v: 0.1, ease: "sine" }, { f: 9, v: 0, ease: "snap" }, { f: 18, v: 0 }] } });
clips.add("yawn", { blend: 8, tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 14, v: 120, ease: "smooth" }, { f: 44, v: 120 }, { f: 58, v: 0, ease: "smooth" }], "R.shoulderYaw": [{ f: 0, v: 0 }, { f: 14, v: 22, ease: "smooth" }, { f: 44, v: 22 }, { f: 58, v: 0 }],
  headPitch: [{ f: 0, v: 0 }, { f: 14, v: -16, ease: "smooth" }, { f: 44, v: -16 }, { f: 58, v: 0, ease: "smooth" }], waistPitch: [{ f: 0, v: 0 }, { f: 14, v: -8, ease: "smooth" }, { f: 44, v: -8 }, { f: 58, v: 0 }] } });
clips.add("lookPhone", hold({ "R.shoulderPitch": 86, "R.shoulderYaw": 14, "L.shoulderPitch": 30, headPitch: 28, waistPitch: 6 }, 8));
clips.add("typing", { blend: 8, loop: true, period: 8, tracks: { "L.shoulderPitch": sw(74, 82, 8), "R.shoulderPitch": sw(82, 74, 8), "L.shoulderYaw": [{ f: 0, v: 12 }], "R.shoulderYaw": [{ f: 0, v: 12 }], headPitch: [{ f: 0, v: 20 }], waistPitch: [{ f: 0, v: 6 }] } });
clips.add("drink", { blend: 6, tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 12, v: 132, ease: "smooth" }, { f: 36, v: 132 }, { f: 50, v: 0, ease: "smooth" }], "R.shoulderYaw": [{ f: 0, v: 0 }, { f: 12, v: 24, ease: "smooth" }, { f: 36, v: 24 }, { f: 50, v: 0 }],
  headPitch: [{ f: 0, v: 0 }, { f: 12, v: -14, ease: "smooth" }, { f: 36, v: -14 }, { f: 50, v: 0, ease: "smooth" }] } });
clips.add("eat", { blend: 6, loop: true, period: 40, tracks: { "R.shoulderPitch": [{ f: 0, v: 20 }, { f: 10, v: 128, ease: "smooth" }, { f: 18, v: 128 }, { f: 28, v: 20, ease: "smooth" }, { f: 40, v: 20 }], "R.shoulderYaw": [{ f: 0, v: 0 }, { f: 10, v: 22, ease: "smooth" }, { f: 18, v: 22 }, { f: 28, v: 0, ease: "smooth" }, { f: 40, v: 0 }],
  headPitch: [{ f: 0, v: 8 }, { f: 12, v: 2 }, { f: 20, v: 10 }, { f: 40, v: 8 }] } });

// ---- action
clips.add("kick", { blend: 3, tracks: { "R.hipPitch": [{ f: 0, v: 0 }, { f: 5, v: -30, ease: "smooth" }, { f: 9, v: 88, ease: "snap" }, { f: 18, v: 80 }, { f: 28, v: 0, ease: "smooth" }], waistPitch: [{ f: 0, v: 0 }, { f: 5, v: 8 }, { f: 9, v: -18, ease: "snap" }, { f: 28, v: 0, ease: "smooth" }],
  "L.shoulderPitch": [{ f: 0, v: 0 }, { f: 9, v: 50, ease: "snap" }, { f: 28, v: 0 }], "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 9, v: -30, ease: "snap" }, { f: 28, v: 0 }], "L.shoulderRoll": [{ f: 0, v: 0 }, { f: 9, v: 50, ease: "snap" }, { f: 28, v: 0 }] } });
clips.add("uppercut", { blend: 3, tracks: { "R.shoulderPitch": [{ f: 0, v: 10 }, { f: 4, v: -25, ease: "smooth" }, { f: 8, v: 160, ease: "snap" }, { f: 20, v: 150 }, { f: 30, v: 0, ease: "smooth" }], waistPitch: [{ f: 0, v: 0 }, { f: 4, v: 18 }, { f: 8, v: -12, ease: "snap" }, { f: 30, v: 0 }], rootY: [{ f: 0, v: 0 }, { f: 8, v: 0.3, ease: "snap" }, { f: 16, v: 0, ease: "smooth" }] } });
clips.add("guard", hold({ "L.shoulderPitch": 118, "R.shoulderPitch": 118, "L.shoulderYaw": 40, "R.shoulderYaw": 40, waistPitch: 10, rootY: -0.3, "L.hipRoll": 16, "R.hipRoll": 16, "L.hipPitch": 12, "R.hipPitch": -12 }, 6));
clips.add("aim", hold({ "L.shoulderPitch": 90, "R.shoulderPitch": 90, "L.shoulderYaw": 20, "R.shoulderYaw": 20, headRoll: -6 }, 6));
clips.add("throwOverhand", { blend: 4, tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 8, v: 175, ease: "smooth" }, { f: 12, v: 170 }, { f: 16, v: 70, ease: "snap" }, { f: 36, v: 0, ease: "smooth" }], waistPitch: [{ f: 0, v: 0 }, { f: 10, v: -22, ease: "smooth" }, { f: 16, v: 28, ease: "snap" }, { f: 36, v: 0, ease: "smooth" }],
  "L.shoulderPitch": [{ f: 0, v: 0 }, { f: 10, v: 60, ease: "smooth" }, { f: 36, v: 0 }], "L.hipPitch": [{ f: 0, v: 0 }, { f: 10, v: -20 }, { f: 16, v: 22, ease: "snap" }, { f: 36, v: 0 }] } });
clips.add("swing", { blend: 4, tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 8, v: 172, ease: "smooth" }, { f: 12, v: 172 }, { f: 17, v: 68, ease: "snap" }, { f: 40, v: 0, ease: "smooth" }], "L.shoulderPitch": [{ f: 0, v: 0 }, { f: 8, v: 150, ease: "smooth" }, { f: 12, v: 150 }, { f: 17, v: 70, ease: "snap" }, { f: 40, v: 0 }],
  "R.shoulderYaw": [{ f: 0, v: 0 }, { f: 8, v: 18, ease: "smooth" }, { f: 17, v: 0, ease: "snap" }], waistPitch: [{ f: 0, v: 0 }, { f: 10, v: -18 }, { f: 17, v: 26, ease: "snap" }, { f: 40, v: 0, ease: "smooth" }], waistYaw: [{ f: 0, v: 0 }, { f: 10, v: 18 }, { f: 17, v: -22, ease: "snap" }, { f: 40, v: 0 }] } });

// ---- acrobatics and dance
clips.add("spinTwirl", { blend: 4, tracks: { rootYaw: [{ f: 0, v: 0 }, { f: 22, v: 360, ease: "smooth" }], ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 6, v: 80, ease: "smooth" }, { f: 18, v: 80 }, { f: 24, v: 0 }]), rootY: [{ f: 0, v: 0 }, { f: 10, v: 0.35, ease: "sine" }, { f: 22, v: 0, ease: "sine" }] } });
clips.add("backflip", { blend: 3, tracks: { spinPitch: [{ f: 0, v: 0 }, { f: 6, v: 0 }, { f: 24, v: -360, ease: "smooth" }], rootY: [{ f: 0, v: 0 }, { f: 4, v: -0.45, ease: "smooth" }, { f: 15, v: 2.8, ease: "sine" }, { f: 26, v: 0, ease: "smooth" }], ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 6, v: 170 }, { f: 14, v: 40, ease: "smooth" }, { f: 24, v: 40 }, { f: 30, v: 0 }]), ...both("hipPitch", [{ f: 0, v: 0 }, { f: 12, v: 55, ease: "smooth" }, { f: 22, v: 50 }, { f: 28, v: 0 }]) } });
clips.add("frontFlip", { blend: 3, tracks: { spinPitch: [{ f: 0, v: 0 }, { f: 6, v: 0 }, { f: 24, v: 360, ease: "smooth" }], rootY: [{ f: 0, v: 0 }, { f: 4, v: -0.45, ease: "smooth" }, { f: 15, v: 2.8, ease: "sine" }, { f: 26, v: 0, ease: "smooth" }], ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 6, v: 170 }, { f: 14, v: 40, ease: "smooth" }, { f: 24, v: 40 }, { f: 30, v: 0 }]), ...both("hipPitch", [{ f: 0, v: 0 }, { f: 12, v: 75, ease: "smooth" }, { f: 22, v: 70 }, { f: 28, v: 0 }]) } });
clips.add("cartwheel", { blend: 3, tracks: { spinRoll: [{ f: 0, v: 0 }, { f: 22, v: -360, ease: "smooth" }], rootY: [{ f: 0, v: 0 }, { f: 11, v: 0.9, ease: "sine" }, { f: 22, v: 0, ease: "sine" }], ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 5, v: 160, ease: "smooth" }, { f: 18, v: 160 }, { f: 24, v: 0 }]), "L.hipRoll": [{ f: 0, v: 0 }, { f: 6, v: 60, ease: "smooth" }, { f: 18, v: 60 }, { f: 24, v: 0 }], "R.hipRoll": [{ f: 0, v: 0 }, { f: 6, v: 60, ease: "smooth" }, { f: 18, v: 60 }, { f: 24, v: 0 }] } });
clips.add("jumpHigh", { blend: 3, tracks: { rootY: [{ f: 0, v: 0 }, { f: 4, v: -0.4, ease: "smooth" }, { f: 9, v: 2.4, ease: "snap" }, { f: 18, v: 2.4, ease: "sine" }, { f: 24, v: 0, ease: "snap" }, { f: 30, v: 0 }], ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: -30 }, { f: 9, v: 170, ease: "snap" }, { f: 24, v: 40, ease: "smooth" }, { f: 32, v: 0 }]), ...both("hipRoll", [{ f: 0, v: 0 }, { f: 12, v: 22, ease: "smooth" }, { f: 24, v: 0 }]) } });
clips.add("danceShuffle", { blend: 6, loop: true, period: 16, tracks: { rootX: sw(-0.35, 0.35, 16), rootY: sw(0, 0.1, 8), "L.hipRoll": sw(0, 20, 16), "R.hipRoll": sw(20, 0, 16), waistRoll: sw(8, -8, 16), "L.shoulderPitch": sw(60, 100, 16), "R.shoulderPitch": sw(100, 60, 16), "L.shoulderYaw": [{ f: 0, v: 14 }], "R.shoulderYaw": [{ f: 0, v: 14 }], headRoll: sw(-6, 6, 16) } });
clips.add("danceRaise", { blend: 6, loop: true, period: 24, tracks: { "L.shoulderPitch": [{ f: 0, v: 165 }], "R.shoulderPitch": [{ f: 0, v: 165 }], "L.shoulderRoll": sw(20, 40, 24), "R.shoulderRoll": sw(40, 20, 24), waistRoll: sw(10, -10, 24), rootY: sw(0, 0.12, 12), "L.hipRoll": sw(0, 12, 24), "R.hipRoll": sw(12, 0, 24) } });
clips.add("trip", { blend: 3, tracks: { waistPitch: [{ f: 0, v: 0 }, { f: 6, v: 38, ease: "snap" }, { f: 14, v: 20, ease: "settle" }], "L.shoulderPitch": [{ f: 0, v: 0 }, { f: 6, v: 120, ease: "snap" }], "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 6, v: 140, ease: "snap" }], "R.hipPitch": [{ f: 0, v: 0 }, { f: 6, v: -40, ease: "snap" }], torsoPitch: [{ f: 0, v: 0 }, { f: 6, v: 14, ease: "snap" }] } });
clips.add("fallBack", { blend: 2, tracks: { spinPitch: [{ f: 0, v: 0 }, { f: 9, v: -90, ease: "snap" }, { f: 13, v: -84, ease: "settle" }, { f: 16, v: -90 }], rootY: [{ f: 0, v: 0 }, { f: 9, v: -2, ease: "snap" }], ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 6, v: 130, ease: "snap" }, { f: 12, v: 160 }]) } });
clips.add("fallForward", { blend: 2, tracks: { spinPitch: [{ f: 0, v: 0 }, { f: 9, v: 90, ease: "snap" }], rootY: [{ f: 0, v: 0 }, { f: 9, v: -2, ease: "snap" }], headPitch: [{ f: 0, v: 0 }, { f: 9, v: -65 }], ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 6, v: 120, ease: "snap" }, { f: 12, v: 165 }]) } });
clips.add("faint", { blend: 4, tracks: { spinRoll: [{ f: 0, v: 0 }, { f: 6, v: 4 }, { f: 18, v: 90, ease: "smooth" }], rootY: [{ f: 0, v: 0 }, { f: 6, v: -0.2 }, { f: 18, v: -2, ease: "smooth" }], headRoll: [{ f: 0, v: 0 }, { f: 12, v: -20 }], "L.shoulderPitch": [{ f: 0, v: 0 }, { f: 18, v: 40 }], "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 18, v: 130 }] } });


// ---- seats at other heights, lying on a cot, carrying things
clips.add("sitHigh", hold({ rootY: -0.1, "L.hipPitch": 80, "R.hipPitch": 80, "L.shoulderPitch": 22, "R.shoulderPitch": 22 }, 12));   // chair seat top at 1.4 (kit.chair)
clips.add("sitDesk", hold({ rootY: -0.1, "L.hipPitch": 80, "R.hipPitch": 80, "L.shoulderPitch": 78, "R.shoulderPitch": 78, "L.shoulderYaw": 10, "R.shoulderYaw": 10, headPitch: 14 }, 12));
clips.add("lieBackCot", hold({ spinPitch: -90, rootY: -1.3, "L.shoulderPitch": 172, "R.shoulderPitch": 172, "L.shoulderRoll": 28, "R.shoulderRoll": 28 }, 16));   // on a charpai / bed (surface at 0.65)
clips.add("sleepCurledCot", hold({ spinRoll: 90, rootY: -1.3, "L.hipPitch": 62, "R.hipPitch": 70, waistPitch: 30, headPitch: 14, "L.shoulderPitch": 70, "R.shoulderPitch": 85 }, 18));
clips.add("holdForward", hold({ "R.shoulderPitch": 86, "R.shoulderYaw": 8 }, 8));          // microphone, book, cup, flower, plate (use with the prop)
clips.add("holdUp", hold({ "R.shoulderPitch": 165, "R.shoulderRoll": 10 }, 8));             // torch, sword, umbrella, wand raised
clips.add("holdSide", hold({ "R.shoulderRoll": 14, "R.shoulderPitch": 4 }, 8));             // suitcase, lantern at the side
clips.add("walkPhone", { blend: 8, loop: true, period: 20, tracks: { torsoPitch: [{ f: 0, v: 3 }], headPitch: [{ f: 0, v: 26 }], waistYaw: sw(3, -3, 20),
  rootY: [{ f: 0, v: 0 }, { f: 5, v: 0.12, ease: "sine" }, { f: 10, v: 0, ease: "sine" }, { f: 15, v: 0.12, ease: "sine" }, { f: 20, v: 0, ease: "sine" }],
  "R.shoulderPitch": [{ f: 0, v: 86 }], "R.shoulderYaw": [{ f: 0, v: 14 }], "L.shoulderPitch": sw(-30, 30, 20), "L.hipPitch": sw(36, -36, 20), "R.hipPitch": sw(-36, 36, 20) } });
clips.add("walkCarry", { blend: 8, loop: true, period: 20, tracks: { torsoPitch: [{ f: 0, v: -4 }], rootY: [{ f: 0, v: 0 }, { f: 5, v: 0.1, ease: "sine" }, { f: 10, v: 0, ease: "sine" }, { f: 15, v: 0.1, ease: "sine" }, { f: 20, v: 0, ease: "sine" }],
  "L.shoulderPitch": [{ f: 0, v: 82 }], "R.shoulderPitch": [{ f: 0, v: 82 }], "L.shoulderYaw": [{ f: 0, v: 18 }], "R.shoulderYaw": [{ f: 0, v: 18 }], "L.hipPitch": sw(34, -34, 20), "R.hipPitch": sw(-34, 34, 20) } });

export const evalClip = (id: string, f: number): Pose => {
  const c = clips.get(id);
  const lf = c.loop && c.period ? ((f % c.period) + c.period) % c.period : f;
  const pose: Pose = {};
  for (const [name, keys] of Object.entries(c.tracks)) pose[name] = evalTrack(keys, lf);
  return pose;
};
