// Data contract for characters (cast.json). Shared by the browser engine and the Node validator.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "expected a #rrggbb colour");
export const HAIR_STYLES = [
  "sidePart", "bob", "long", "ponytail", "tufts", "bun", "curly", "spikyTop", "bald",
  "beanie", "rainHat", "cap", "headphones", "crown", "hoodie", "messyFluff", "wolfCut", "halo", "catEars",
  "animeSpiky", "twinTails", "samuraiBun", "mohawk", "afro", "mullet", "swoosh", "pompadour", "dreads", "slickBack", "wavyLong",
  "turban", "topi", "braid", "messyAnime", "heroMessy", "messyStrands", "messySpikes",
] as const;

export const HAIR_ACCESSORIES = [
  "none", "headband", "cap", "beanie", "crown", "headphones", "halo", "catEars", "visor", "glasses", "ninjaMask", "horns", "wizardHat",
] as const;

export const OUTFIT_ACCESSORIES = ["none", "cape", "backpack", "scarf", "belt", "watch", "wings", "tail", "jetpack", "shoulderBag", "medal"] as const;

const torso = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("plain"), color: hex }).strict(),
  z.object({ kind: z.literal("varsity"), color: hex, strip: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("stripes"), color: hex, color2: hex, bands: z.number().int().min(2).max(12).optional(), collar: hex.optional() }).strict(),   // collar = ribbed crew neck
  z.object({ kind: z.literal("plaid"), color: hex, color2: hex }).strict(),
  z.object({ kind: z.literal("coat"), color: hex, trim: hex }).strict(),
  z.object({ kind: z.literal("hoodie"), color: hex, trim: hex.optional(), accent: hex.optional() }).strict(),
  z.object({ kind: z.literal("gi"), color: hex, belt: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("armor"), color: hex, trim: hex, core: hex.optional() }).strict(),
  z.object({ kind: z.literal("suit"), color: hex, shirt: hex, tie: hex }).strict(),
  z.object({ kind: z.literal("pocket"), color: hex, pocket: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("knit"), color: hex, color2: hex, bands: z.number().int().min(1).max(8).optional(), collar: hex.optional() }).strict(),   // knitted striped sweater with a ribbed crew neck
  z.object({ kind: z.literal("kurta"), color: hex, trim: hex }).strict(),                                              // long Indian shirt: mandarin collar, button placket, embroidered hem
  z.object({ kind: z.literal("jersey"), color: hex, trim: hex, number: z.string().max(2) }).strict(),                    // sports shirt with side stripes and a number
  z.object({ kind: z.literal("print"), color: hex, icon: z.enum(["star", "heart", "bolt", "skull", "smile"]), iconColor: hex }).strict(),  // T-shirt with a big icon
  z.object({ kind: z.literal("labcoat"), color: hex, shirt: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("overalls"), color: hex, overall: hex }).strict(),                                           // color = shirt, overall = denim bib and straps
  z.object({ kind: z.literal("apron"), color: hex, apron: hex, trim: hex.optional() }).strict(),
]);

export const characterDef = z.object({
  skin: hex,
  hair: z.object({
    style: z.enum(HAIR_STYLES),
    color: hex,
    accessory: z.enum(HAIR_ACCESSORIES).optional(),
    accentColor: hex.optional(),
  }).strict(),
  outfit: z.object({
    torso,
    sleeves: z.object({ color: hex, color2: hex.optional(), bands: z.number().int().min(1).max(12).optional(), length: z.number().min(0).max(1).optional(), cuff: hex.optional() }).strict().optional(),   // color2 + bands = striped sleeves
    legs: z.object({ color: hex, length: z.number().min(0).max(1).optional(), shoes: hex.optional(), stripe: hex.optional() }).strict(),
    accessory: z.enum(OUTFIT_ACCESSORIES).optional(),
    accessoryColor: hex.optional(),
  }).strict(),
  // look options (all optional): hands "split" (default) draws a separate skin-coloured hand with a thumb below a cuffed sleeve, "merged" is the old single box arm;
  // gloves = hand colour instead of skin (chef, hero, winter); bevel = edge rounding in studs (default 0.09, 0 = hard box edges as in the original reference)
  // face features drawn under every expression: lashes, freckles, mole, mustache thin|thick|curl, beard stubble|short|full (facialColor), bindi colour, eyeColor, browColor, glasses round|square|shades
  face: z.object({
    lashes: z.boolean().optional(), freckles: z.boolean().optional(), mole: z.boolean().optional(),
    mustache: z.enum(["thin", "thick", "curl"]).optional(), beard: z.enum(["stubble", "short", "full"]).optional(), facialColor: hex.optional(),
    bindi: hex.optional(), eyeColor: hex.optional(), browColor: hex.optional(), glasses: z.enum(["round", "square", "shades"]).optional(),
  }).strict().optional(),
  hands: z.enum(["split", "merged"]).optional(),
  gloves: hex.optional(),
  bevel: z.number().min(0).max(0.3).optional(),
}).strict();

export const castFile = z.record(z.string().regex(/^[a-z][a-zA-Z0-9_]*$/), characterDef);
export type CharacterDef = z.infer<typeof characterDef>;
export type CastFile = z.infer<typeof castFile>;
