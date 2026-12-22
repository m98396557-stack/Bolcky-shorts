"""First draft of story.json from a script, so the agent edits and improves a working file instead of writing 60 shots by hand.
usage: python make_story.py projects/<n> [--sets a,b,c] [--looks A,B,C] [--audio audio/<n>.wav] [--per-place 4] [--min-words 3]
Reads   projects/<n>/script.txt, words.json (only for the word count), cast.json
Writes  projects/<n>/story.json     then run: npx tsx scripts/build-video.ts projects/<n>

What it does (the rules from lab/lessons.md, as defaults):
  - one shot per sentence, extra cuts at commas / dashes / colons when both parts have at least --min-words words
  - a new place every --per-place shots, opened with a wide establishing shot with a crowd, a drift and a `transition` sound
  - close-ups (every third shot) push in 6 %, other shots 20 %; speaker mouth follows the words (talk), expression changes
    on a middle word (by ? / ! / plain), one gesture per shot, a pop sound on every cut (rotating)
What it cannot do: it does not understand the story. Afterwards the agent must read the script and fix each shot's set,
look, who speaks, who is on screen, gestures and expressions, and add effects (rain, flames, clouds...) that the words call for.
Works for any language: sentence ends are . ! ? … and the Devanagari danda (।)."""
import sys, os, re, json, unicodedata

args = sys.argv[1:]
def opt(name, default):
    if name in args: i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
sets = opt("--sets", "fireStreet,livingRoom,playground,restaurant,bazaar,officeRoom,indianVillage,bedroom").split(",")
looks_arg = opt("--looks", "")
audio, per_place, min_words = opt("--audio", ""), int(opt("--per-place", 4)), int(opt("--min-words", 3))
proj = args[0]
SET_LOOK = {"fireStreet": "DUSK_MAGENTA", "waterStreet": "DUSK_MAGENTA", "kitchen": "INTERIOR_NEUTRAL", "bedroom": "INTERIOR_NEUTRAL", "classroom": "INTERIOR_NEUTRAL",
            "cafeShop": "INTERIOR_NEUTRAL", "libraryHall": "INTERIOR_NEUTRAL", "hospitalRoom": "INTERIOR_NEUTRAL", "labRoom": "INTERIOR_NEUTRAL", "nightField": "NIGHT_EMBER",
            "hauntedMansion": "NIGHT_EMBER", "volcano": "FIRE_WARM", "lavaCave": "FIRE_WARM", "parkForest": "DAY_SUN", "snowVillage": "DAY_COOL", "beachShore": "DAY_SUN",
            "livingRoom": "INTERIOR_NEUTRAL", "restaurant": "INTERIOR_NEUTRAL", "officeRoom": "INTERIOR_NEUTRAL", "playground": "DAY_SUN", "indianVillage": "DAY_SUN", "bazaar": "EURO_DAY", "cloudIsland": "CLOUD_DREAM", "neonCity": "ROBLOX_NEON", "europeanPlaza": "EURO_DAY"}
looks = looks_arg.split(",") if looks_arg else [SET_LOOK.get(s, "ROBLOX_BRIGHT") for s in sets]

keep = lambda c: c == "'" or unicodedata.category(c)[0] in "LNM"          # same rule as align.py
text = open(os.path.join(proj, "script.txt"), encoding="utf-8").read()
tokens = text.split()
words = [t for t in tokens if any(keep(c) for c in t.replace("’", "'"))]  # word i here == word i of words.json
nwords = len(json.load(open(os.path.join(proj, "words.json"), encoding="utf-8"))["words"]) if os.path.exists(os.path.join(proj, "words.json")) else len(words)
if nwords != len(words): sys.exit(f"script has {len(words)} words but words.json has {nwords}: run align.py on this exact script")
cast = json.load(open(os.path.join(proj, "cast.json"), encoding="utf-8"))
hero_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "hero_cast.json")
if "hero" not in cast and os.path.exists(hero_path):   # the hero (blue messy hair, black and cyan striped sweater) is in every short
    cast = {**json.load(open(hero_path, encoding="utf-8")), **cast}; json.dump(cast, open(os.path.join(proj, "cast.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
chars = ["hero"] + [c for c in cast if c != "hero"] if "hero" in cast else list(cast.keys())

# cut the word list into chunks: after a sentence end always, after a comma-like mark when both sides are long enough
SENT, CLAUSE = re.compile(r"[.!?…।॥][\"”’')]*$"), re.compile(r"[,;:—–-][\"”’')]*$")
chunks, cur, i = [], [], 0
for t in tokens:
    if not any(keep(c) for c in t.replace("’", "'")): continue
    cur.append(i); i += 1
    if SENT.search(t) or (CLAUSE.search(t) and len(cur) >= min_words): chunks.append((cur, t)); cur = []
if cur: chunks.append((cur, words[cur[-1]]))
merged = []                                                            # a sentence-final chunk shorter than min_words joins the previous one
for ws, last in chunks:
    if merged and len(ws) < min_words: merged[-1] = (merged[-1][0] + ws, last)
    else: merged.append((ws, last))
chunks = merged
split = []                                                             # long chunks get an extra cut near the middle (about 40 cuts a minute)
for ws, last in chunks:
    if len(ws) > 9: h = len(ws) // 2; split += [(ws[:h], words[ws[h - 1]]), (ws[h:], last)]
    else: split.append((ws, last))
chunks = split

GESTURES = ["pointForward", "nodAgree", "shrugOut", "thinkChin", "handsOnHips", "beckon", "crossArms", "handUpQuick", "wave"]   # more in references/choreography.md: sit, walk, lie, props
# words in the script (English, Devanagari, Hinglish) -> expression, clip, optional movement. First match in a chunk wins; it lands ON that word.
EMOTIONS = [
    ("laugh", r"laugh|haha|funny|joke|हंस|हँस|हंसी|मज़ाक|मजाक|hans|hasi|hasna", "laughBig", "laughHard", None),
    ("cry", r"cry|cried|tears|sob|weep|रो |रोया|रोने|रोना|आंसू|आँसू|rona|roya|aansu", "bawling", "cry", None),
    ("fear", r"scared|afraid|fear|terrified|ghost|monster|danger|डर|भूत|खतरा|darr|bhoot", "terrified", "cower", None),
    ("anger", r"angry|furious|rage|shout|yell|गुस्स|ग़ुस्स|चिल्ला|gussa|chilla", "furious", "angryStomp", None),
    ("surprise", r"suddenly|shock|wow|surpris|अचानक|हैरान|चौंक|अरे|achanak|hairan", "shocked", "shockStepBack", None),
    ("fall", r"fell|fall|slipped|tripped|गिर|फिसल|gir ", "scream", "trip", None),
    ("jump", r"jump|leap|कूद|kood", "bigHappy", "jumpHigh", None),
    ("run", r"ran |run |running|rushed|chased|escape|भाग|दौड़|दौड|bhaag|bhaga|daud", "sweatPanic", "panicRun", "run"),
    ("walk", r"walk|went|came|arrive|reach|चल|आया|आई|गया|गई|पहुँच|पहुंच|chal|aaya|gaya", "neutralTalk", "walk", "walk"),
    ("idea", r"idea|plan|trick|solution|आइडिया|तरकीब|योजना|उपाय", "idea", "fistPump", None),
    ("think", r"think|thought|wonder|why|how |सोच|सोचा|क्यों|कैसे|kyun|kaise", "thinking", "thinkChin", None),
    ("love", r"love|heart|beautiful|प्यार|दिल|सुंदर|pyaar|dil", "loveStruck", "namaste", None),
    ("sleep", r"sleep|slept|dream|tired|नींद|सो |सपना|थक|neend|sapna", "sleepy", "yawn", None),
    ("sad", r"sad|alone|lonely|lost|miss|उदास|अकेला|दुख|खो", "gloomy", "sitFloor", None),
    ("happy", r"happy|joy|won|win|celebrat|party|खुश|जीत|जश्न|मिठाई|khush|jeet", "bigHappy", "fistPump", None),
    ("eat", r"eat|ate |food|hungry|खा |खाना|भूख|khana|bhookh", "hungry", "eat", None),
    ("hello", r"hello|hi |namaste|greet|नमस्ते|नमस्कार|राम राम", "softSmile", "namaste", None),
    ("stop", r"stop|wait|halt|रुक|ruk ", "shocked", "stopHand", None),
    ("look", r"look|see |saw|watch|देख|dekh", "awe", "pointForward", None),
    ("sit", r"sit|sat |बैठ|baith", "softSmile", "sitFloor", None),
]
import re as _re
def emotion_for(ws):
    for i in ws:
        w = " " + words[i].lower() + " "
        for name, pat, face, clip, mv in EMOTIONS:
            if _re.search(pat, w): return i, name, face, clip, mv
    return None
times = None
_wp = os.path.join(proj, "words.json")
if os.path.exists(_wp): times = json.load(open(_wp, encoding="utf-8"))["words"]

FACES_PLAIN, POPS = ["dotSmile", "neutralTalk", "happyArcs"], ["pop_soft_in", "pop_b", "pop_c", "pop_soft"]
def slug(ws):
    s = re.sub(r"[^a-z0-9]+", "_", " ".join(words[w] for w in ws[:3]).lower()).strip("_")
    return s[:18]

shots, place, in_place = [], -1, 0
for n, (ws, last) in enumerate(chunks):
    new_place = n == 0 or in_place >= per_place
    if new_place: place += 1; in_place = 0
    st, lk = sets[place % len(sets)], looks[place % len(looks)]
    wide, close = new_place, (not new_place) and in_place % 3 == 2
    others = [c for c in chars if c != "hero"]
    speaker = "hero" if "hero" in chars else chars[(place + n // 2) % len(chars)]      # the hero is the main character of every short; support characters appear beside him
    support = (others[(place + n // 2) % len(others)] if others else None) if "hero" in chars else (chars[(place + 1) % len(chars)] if len(chars) > 1 else None)
    mid = ws[len(ws) // 2]
    face = "worried" if "?" in last else "bigHappy" if "!" in last else FACES_PLAIN[n % len(FACES_PLAIN)]
    emo = emotion_for(ws)
    clip_word, clip_name = mid, GESTURES[n % len(GESTURES)]
    faces = [{"word": ws[0], "v": "neutralTalk"}, {"word": mid, "v": face}]
    move = None
    if emo:                                   # the words name a feeling or an action: show it, on that word
        wi, _nm, efc, ecl, move = emo
        faces = [{"word": ws[0], "v": "neutralTalk"}, {"word": wi, "v": efc}]
        clip_word, clip_name = wi, ecl
    if "?" in last and not emo: faces[1]["v"] = "confused"
    if n == 0 and not emo: faces[1]["v"] = "joy"                 # the hero opens with his signature smile
    if n == len(chunks) - 1 and not emo: faces[1]["v"] = "joy"   # and closes with it
    actors = [{"character": speaker, "pos": [-1.5 if wide else 0, -2 if wide else 0], "yaw": 15 if wide else 0, "talk": True,
               "clips": [{"clip": clip_name, "word": clip_word}],
               "faces": faces, "look": [0.02 if n % 2 else -0.02, 0.0]}]
    if move and not close:                    # walking / running: the character travels across the shot on a path (frames from the word timings)
        dur = max(24, int(round(((times[ws[-1]]["end"] - times[ws[0]]["t"]) if times else len(ws) * 0.4) * 30)))
        a0 = actors[0]; sx = -8 if n % 2 == 0 else 8
        a0["pos"] = [sx, 1]; a0["yaw"] = 90 if sx < 0 else -90; a0["path"] = [{"f": 0, "pos": [sx, 1]}, {"f": dur, "pos": [-sx * 0.35, 1]}]
        a0["clips"] = [{"clip": "walk" if move == "walk" else "panicRun" if clip_name == "panicRun" else "jog", "at": 0}, {"clip": "stand", "at": dur}]
        a0["talk"] = True
    if (wide or (support and n % 3 == 1 and not close)) and support: actors.append({"character": support, "pos": [2.6, -2.4], "yaw": -20, "faces": [{"f": 0, "v": "neutralTalk"}, {"word": mid, "v": "worried"}]})
    if wide:   cam = {"fov": 47, "keys": [{"u": 0, "pos": [7, 7.5, 22], "target": [0, 3, -2]}, {"u": 1, "pos": [4, 6.5, 17], "target": [0, 3, -2], "ease": "linear"}]}
    elif close: cam = {"fov": 47, "keys": [{"u": 0, "pos": [0, 4.7, 8.3], "target": [0, 4.7, 0]}, {"u": 1, "pos": [0.5, 4.7, 7.7], "target": [0, 4.7, 0], "ease": "linear"}]}
    else:      cam = {"fov": 47, "keys": [{"u": 0, "pos": [1.5, 4.4, 11.5], "target": [0, 3.8, 0]}, {"u": 1, "pos": [1.2, 4.4, 9.2], "target": [0, 3.8, 0], "ease": "linear"}]}
    shot = {"id": f"{n + 1}_{slug(ws) or 'shot'}", "cue": ws[0], "set": st, "look": lk, "actors": actors, "camera": cam,
            "sfx": [{"type": "transition" if new_place and n else POPS[n % len(POPS)], "at": 0}]}
    if st in ("fireStreet", "waterStreet", "tabletPlaza", "brookhavenStreet", "neonCity", "europeanPlaza") or wide:
        shot["crowds"] = [{"palette": "roblox", "count": 24 if wide else 12, "area": [-14, -16, 14, -6], "facing": 0, "mood": "calm", "walk": 0.35, "seed": n + 1}]
    if wide: shot["shadow"] = {"focus": [0, 0, -4], "extent": 40}
    shots.append(shot); in_place += 1

story = {"audio": audio or None, "names": [("Vivi" if c == "hero" else c.capitalize()) for c in chars], "sfx": [], "shots": shots}
if not audio: del story["audio"]
json.dump(story, open(os.path.join(proj, "story.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"wrote {proj}/story.json: {len(shots)} shots over {place + 1} places, mean {len(words) / len(shots):.1f} words per shot")
