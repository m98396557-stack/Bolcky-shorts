// Viral Shorts-style one-word pop captions:
//   - Bold Poppins font, thick black outline, hard drop shadow, pop-bounce on word onset
//   - Optional accent color (e.g. #FFE135 yellow on ALL-CAPS SFX/emphasis words, #FCFCFC crisp white default)
//   - Positioned in lower-center safe zone (64% height) so it stays clear of faces & YouTube Shorts UI
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Caption = { w: string; f: number; color?: string }; // text as displayed, first frame

const FONT = "CaptionFont", FONT_DEVA = "CaptionFontDeva";
// Poppins Bold for Latin; Hind Bold (Indian Type Foundry, OFL) for Devanagari. The browser picks per glyph from the font stack.
const EM_PER_XHEIGHT = 1 / 0.548, ASCENT = 1.05;
export const CAPTION_TUNE = { xHeight: 24, baseline: 635, outline: 3.5, shadow: 2.5 }; // scaled from 960 -> 1920 (x2)

export const useCaptionFont = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const h = delayRender("caption font");
    const load = (name: string, file: string) => new FontFace(name, `url(${staticFile(file)})`, { weight: "700" }).load()
      .then((f) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(f); }).catch(() => undefined);
    Promise.all([load(FONT, "fonts/Poppins-Bold.ttf"), load(FONT_DEVA, "fonts/Hind-Bold.ttf")]).then(() => {
      setReady(true);
      continueRender(h);
    });
  }, []);
  return ready;
};

export const Captions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { height, width } = useVideoConfig();
  const ready = useCaptionFont();

  let current: Caption | null = null;
  for (const c of captions) if (c.f <= frame) current = c; else break;
  if (!ready || current === null) return null;

  const age = Math.max(0, frame - current.f);
  const pop = interpolate(age, [0, 2, 4], [1.22, 0.96, 1.0], { extrapolateRight: "clamp" });

  const k = height / 960;
  const size = CAPTION_TUNE.xHeight * EM_PER_XHEIGHT * k;
  const isAllCaps = current.w.length >= 2 && current.w === current.w.toUpperCase() && /[A-Z]/.test(current.w); // Devanagari has no case, so it never counts
  const fill = current.color ?? (isAllCaps ? "#FFE135" : "#FCFCFC");

  const base: React.CSSProperties = {
    position: "absolute",
    left: 0,
    width,
    textAlign: "center",
    whiteSpace: "nowrap",
    top: CAPTION_TUNE.baseline * k - ASCENT * size,
    fontFamily: `${FONT}, ${FONT_DEVA}, sans-serif`,
    fontSize: size,
    lineHeight: 1.4,
    fontWeight: 700,
    WebkitTextStroke: `${CAPTION_TUNE.outline * 2 * k}px #000`,
    paintOrder: "stroke fill",
    letterSpacing: 0,
    transformOrigin: "center center",
  };
  const s = CAPTION_TUNE.shadow * k;
  return (
    <>
      <div style={{ ...base, color: "#000", transform: `translate(${s}px, ${s}px) scale(${pop})` }}>{current.w}</div>
      <div style={{ ...base, color: fill, transform: `scale(${pop})` }}>{current.w}</div>
    </>
  );
};

export const captionText = (spoken: string, names: string[] = [], sfx: string[] = []) => {
  const bare = spoken.replace(/[^\p{L}\p{N}\p{M}'’-]/gu, "").replace(/’/g, "'");
  const low = bare.toLowerCase();
  if (sfx.some((x) => x.toLowerCase() === low)) return bare.toUpperCase();
  const name = names.find((x) => x.toLowerCase() === low);
  if (name) return name;
  if (low === "i" || low.startsWith("i'")) return "I" + low.slice(1);
  return low;
};
