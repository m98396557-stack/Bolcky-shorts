"""Render a video in resumable chunks, then stitch it (with the audio) into an mp4. Built for environments where one command
may only run ~5 minutes (sandboxes): every call renders for at most --budget seconds, keeps what it has, and says how to continue.
On a normal computer use --budget 0 (no limit) or the plain `npx remotion render` line from SKILL.md instead.

usage: python render.py <props.json> <out.mp4> [--no-stitch] [--chunk 15] [--budget 240] [--scale 1] [--from A --to B] [--chrome PATH] [--gl angle|swangle]
  props.json   projects/<n>/final.json (full video) or storyboard.json (one frame per shot)
  --scale 0.5  half-size preview (540x960): about 3-4x faster. Use it for checks; render the final at 1.
  --from/--to  render only these frames (a test); the mp4 is then made from just those frames
  Frames live in out/<name>_frames/ as 000000.jpeg ...; re-running skips frames that exist, so just run the same line again
  until it prints DONE. Delete the folder to start over (e.g. after editing story.json: rebuild final.json first).
"""
import sys, os, re, json, time, glob, shutil, subprocess, multiprocessing
import imageio_ffmpeg

args = sys.argv[1:]
def opt(name, default):
    if name in args: i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
chunk, budget, scale = int(opt("--chunk", 15)), float(opt("--budget", 240)), float(opt("--scale", 1))
f_from, f_to, chrome, gl = opt("--from", None), opt("--to", None), opt("--chrome", None), opt("--gl", None)
no_stitch = "--no-stitch" in args
if no_stitch: args.remove("--no-stitch")
props, outmp4 = args[:2]
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.load(open(props, encoding="utf-8"))
total = sum(s["frames"] for s in data["shots"]["shots"])
a, b = int(f_from) if f_from else 0, int(f_to) if f_to else total - 1
name = os.path.splitext(os.path.basename(outmp4))[0]
frames_dir = os.path.join(here, "out", f"{name}_frames"); os.makedirs(frames_dir, exist_ok=True)
env = dict(os.environ)
if not chrome and os.path.exists("/tmp/chromium"): chrome = "/tmp/chromium"
if chrome and os.path.isdir("/tmp/al2023/lib"): env["LD_LIBRARY_PATH"] = "/tmp/al2023/lib:" + env.get("LD_LIBRARY_PATH", "")
gl = gl or ("swangle" if chrome else "angle")
have = lambda n: os.path.exists(os.path.join(frames_dir, f"{n:06d}.jpeg"))
t0 = time.time(); todo = [n for n in range(a, b + 1) if not have(n)]
print(f"{total} frames in the video, rendering {a}-{b}: {len(todo)} missing")
per_frame = None          # measured seconds per frame (start-up excluded), used to size the next chunk so a call never overruns --budget
fails = 0
START = 30                # start-up cost of one remotion call, seconds
retried = set()           # frames already re-rendered once because they came out black
def salvage(tmp):
    import cv2
    got = sorted(glob.glob(os.path.join(tmp, "*.jp*g")))
    for f in got:
        n = int(re.findall(r"(\d+)", os.path.basename(f))[-1]); dst = os.path.join(frames_dir, f"{n:06d}.jpeg")
        im = cv2.imread(f)
        if im is not None and im.mean() < 3 and n not in retried:   # black = the GPU / software GL ran out of memory mid-scene
            retried.add(n); os.remove(f); print(f"  frame {n} came out black: will render it again"); continue
        shutil.move(f, dst)
    return len(got)
while todo:
    left = budget - (time.time() - t0) if budget > 0 else 1e9
    n_chunk = chunk if per_frame is None else max(1, min(chunk, int((left - START - 15) / per_frame)))
    if budget > 0 and (left < START + 20 or (per_frame is not None and left - START - 15 < per_frame)): break
    if budget > 0 and per_frame is None: n_chunk = min(n_chunk, 2)
    c0 = todo[0]; c1 = min(c0 + n_chunk - 1, b)
    tmp = os.path.join(frames_dir, "_tmp"); shutil.rmtree(tmp, ignore_errors=True)
    cmd = ["npx", "remotion", "render", "src/index.ts", "Final", tmp, f"--props={props}", "--sequence", "--image-format=jpeg", "--jpeg-quality=95",
           f"--gl={gl}", f"--concurrency={max(1, min(multiprocessing.cpu_count(), 4))}", "--timeout=180000", f"--frames={c0}-{c1}", f"--scale={scale}"]
    if chrome: cmd.append(f"--browser-executable={chrome}")
    ts = time.time()
    try:
        r = subprocess.run(cmd, cwd=here, env=env, capture_output=True, text=True, timeout=(left if budget > 0 else None))
    except subprocess.TimeoutExpired:
        got = sorted(glob.glob(os.path.join(tmp, "*.jp*g")))
        if got: os.remove(got[-1])        # the newest file may be half-written
        print(f"  time budget reached inside chunk {c0}-{c1}; kept {salvage(tmp)} frames"); break
    got = sorted(glob.glob(os.path.join(tmp, "*.jp*g")))
    if r.returncode or len(got) != c1 - c0 + 1:
        if got and r.returncode: os.remove(got[-1])           # the newest file may be half-written
        kept = salvage(tmp); fails += 1                        # Chrome sometimes dies from memory pressure: keep the frames, try again
        print(f"  chunk {c0}-{c1} failed ({kept} frames kept), attempt {fails}/3: {(r.stdout + r.stderr).strip().splitlines()[-1][:160] if (r.stdout + r.stderr).strip() else ''}")
        if fails >= 3: print((r.stdout + r.stderr)[-1500:]); sys.exit("giving up after 3 failed chunks; lower --chunk or free memory")
        todo = [n for n in range(a, b + 1) if not have(n)]; continue
    salvage(tmp); shutil.rmtree(tmp, ignore_errors=True)
    per_frame = max(0.5, (time.time() - ts - START) / (c1 - c0 + 1)) if per_frame is None else (per_frame + (time.time() - ts - START) / (c1 - c0 + 1)) / 2
    todo = [n for n in range(a, b + 1) if not have(n)]
    print(f"  frames {c0}-{c1} done ({len(todo)} left, {time.time() - t0:.0f} s, about {per_frame:.1f} s per frame)")
todo = [n for n in range(a, b + 1) if not have(n)]
if todo:
    print(f"NOT DONE: {len(todo)} frames left. Run the same command again.  (next: {todo[0]})"); sys.exit(0)

if no_stitch: print(f"FRAMES-DONE: {a}-{b} in {frames_dir}"); sys.exit(0)
cmd = [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-v", "error", "-framerate", "30", "-start_number", str(a), "-i", os.path.join(frames_dir, "%06d.jpeg")]
audio = data.get("audio")
if audio and os.path.exists(os.path.join(here, "public", audio)) and a == 0: cmd += ["-i", os.path.join(here, "public", audio), "-c:a", "aac", "-b:a", "192k"]
elif audio and a == 0: print(f"note: audio public/{audio} not found: the video will be silent (run mix_audio.py)")
cmd += ["-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", outmp4]
subprocess.run(cmd, check=True)
print(f"DONE: {outmp4} ({b - a + 1} frames, {(b - a + 1) / 30:.1f} s)")
