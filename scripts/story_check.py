"""Content-quality check of a story.json BEFORE any render: pacing, variety of places, feelings and movement, camera work, sound.
usage: python story_check.py projects/<name>
Reads story.json, words.json (timings) and cast.json. Prints ok / CHECK rows with what to change. Numbers come from lab/lessons.md and the
reference profile (about 40 cuts a minute, mean shot 1.5-2 s); they are targets for this style, not laws of nature. Always exits 0."""
import sys, os, json, collections

proj = sys.argv[1]
load = lambda n: json.load(open(os.path.join(proj, n), encoding="utf-8")) if os.path.exists(os.path.join(proj, n)) else None
story, wj, cast = load("story.json"), load("words.json"), load("cast.json")
if not story: sys.exit("no story.json: run make_story.py first")
shots = story["shots"]; words = wj["words"] if wj else None
end = (wj["speech_end"] if wj and "speech_end" in wj else (words[-1]["end"] if words else len(shots) * 1.8)) + 0.5
cue_t = lambda s: (words[s["cue"]]["t"] if words and "cue" in s and s["cue"] < len(words) else None)
starts = [cue_t(s) for s in shots]
if any(t is None for t in starts): starts = [i * end / len(shots) for i in range(len(shots))]
durs = [(starts[i + 1] if i + 1 < len(shots) else end) - starts[i] for i in range(len(shots))]
total = end; issues = []; rows = []
def row(ok, label, value, target, fix=""):
    rows.append(f"  {'ok   ' if ok else 'CHECK'} {label:34s} {value:>14s}   ({target})")
    if not ok and fix: issues.append(f"{label}: {fix}")

# ---- pacing
cpm = len(shots) / total * 60; mean = sum(durs) / len(durs)
row(35 <= cpm <= 55, "cuts per minute", f"{cpm:.0f}", "35 to 55", "cut more often (clause starts, punchline words)" if cpm < 35 else "too choppy: merge the shortest shots")
row(1.2 <= mean <= 2.4, "mean shot length (s)", f"{mean:.2f}", "1.2 to 2.4")
long_ = [(s["id"], round(d, 1)) for s, d in zip(shots, durs) if d > 4.2]
row(not long_, "shots longer than 4.2 s", str(len(long_)), "none", f"split {', '.join(i for i, _ in long_[:4])} (add a cut on a clause or a camera change)")
hook = sum(1 for t in starts if t < 3.0)
row(hook >= 2, "cuts in the first 3 s (hook)", str(hook), "2 or more", "open with a fast, striking first sentence and cut at least once before 3 s")

# ---- places
sets = [s.get("set") for s in shots]; places = 1 + sum(1 for a, b in zip(sets, sets[1:]) if a != b)
row(places >= max(3, int(total / 22)), "place changes", str(places), f"{max(3, int(total / 22))}+ for {total:.0f} s", "move the story through more locations (one per 15-20 s)")
row(len(set(sets)) >= min(4, places), "distinct sets", str(len(set(sets))), "4+")
# ---- feelings and movement
faces = [f["v"] for s in shots for a in s.get("actors", []) for f in a.get("faces", [])]
fv = len(set(faces)); row(fv >= max(6, len(shots) // 5), "distinct expressions", f"{fv} of {len(faces)}", f"{max(6, len(shots) // 5)}+", "use the feeling that the words say (see choreography.md: furious, terrified, bawling, wink...)")
streak = max((sum(1 for _ in g) for _, g in __import__("itertools").groupby(faces)), default=0)
row(streak <= 3, "longest same-expression streak", str(streak), "3 or less", "change the expression on the emotional word of each shot")
clips = [c["clip"] for s in shots for a in s.get("actors", []) for c in a.get("clips", [])]
cv = len(set(clips)); row(cv >= max(8, len(shots) // 4), "distinct clips", f"{cv} of {len(clips)}", f"{max(8, len(shots) // 4)}+", "give each shot a different action: gestures, walks, sits, falls")
trav = sum(1 for s in shots for a in s.get("actors", []) if a.get("path"))
row(trav >= max(2, len(shots) // 8), "shots where someone travels (path)", str(trav), f"{max(2, len(shots) // 8)}+", "have characters arrive, leave, chase: use path + walk / jog / panicRun")
nogest = sum(1 for s in shots if not any(c.get("clip") for a in s.get("actors", []) for c in a.get("clips", [])))
row(nogest <= len(shots) * 0.15, "shots with no action clip", str(nogest), "15% or fewer")
props = sum(1 for s in shots for a in s.get("actors", []) if a.get("prop"))
row(props >= 2 or len(shots) < 12, "shots with a held prop", str(props), "2+ in a 12+ shot story")
# ---- who is on screen
if cast:
    seen = {a["character"] for s in shots for a in s.get("actors", [])}; miss = set(cast) - seen
    row(not miss, "cast members that appear", f"{len(seen)} of {len(cast)}", "all", f"{', '.join(sorted(miss))} never appear: use or remove them")
if cast and "hero" in cast:
    hero = sum(1 for s in shots if any(a["character"] == "hero" for a in s.get("actors", [])))
    row(hero >= len(shots) * 0.6, "shots with the hero", f"{hero} of {len(shots)}", "60%+", "the hero is in every short: put him on screen in most shots (support characters beside him)")
talk = sum(1 for s in shots if any(a.get("talk") for a in s.get("actors", [])))
row(talk >= len(shots) * 0.6, "shots with a talking character", f"{talk} of {len(shots)}", "60%+", "mark the speaker with talk: true so the mouth follows the words")
# ---- camera, space, sound
def cam_ok(s):
    k = s.get("camera", {}).get("keys", []); return len(k) >= 2
mov = sum(1 for s in shots if cam_ok(s)); row(mov >= len(shots) * 0.85, "shots with camera movement", f"{mov} of {len(shots)}", "85%+", "add a second camera key (push-in 15-25%, close-ups 8%)")
crowds = sum(1 for s in shots if s.get("crowds")); vfx = sum(1 for s in shots if s.get("vfx"))
row(crowds + vfx >= len(shots) * 0.3, "shots with crowds or effects", f"{crowds + vfx} of {len(shots)}", "30%+", "add crowds, rain, flames, steam, clouds where the words allow")
sfx = sum(len(s.get("sfx", [])) + (1 if s.get("sound") else 0) for s in shots); per10 = sfx / total * 10
row(per10 >= 3, "sounds per 10 s", f"{per10:.1f}", "3 or more", "add pops on appearances, whooshes on whips, a transition on each place change, ambience for the place")
wide_open = sum(1 for i, s in enumerate(shots) if (i == 0 or s.get("set") != shots[i - 1].get("set")) and (s["camera"]["keys"][0].get("pos", [0, 0, 0])[2] >= 16 if s.get("camera", {}).get("keys") else False))
row(wide_open >= places - 1, "places opened with a wide shot", f"{wide_open} of {places}", "all", "start each new place with a wide or high establishing shot (camera z 16+)")
print(f"story check: {proj}  ({len(shots)} shots, {total:.0f} s)"); print("\n".join(rows))
print("RESULT:", "all checks ok" if not issues else f"{len(issues)} to improve")
for i in issues: print("  -", i)
