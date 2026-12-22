"""Offline stand-ins for the story-world sounds, synthesised from noise. For when sfx_fetch.py cannot reach the internet.
usage: python sfx_synth.py <sfx dir> [name,name,...]      (no names = all missing ones; existing files are never overwritten)
Makes: rain_light rain_heavy fire thunder drip splash pop hiss crowd_cheer crowd_panic  (names as in sfx/wanted_world.json)
These are plain synthetic sounds: rain, fire, thunder and the small events are decent, the crowds are rough murmurs.
Real CC0 recordings from sfx_fetch.py sound better; run that on a machine with internet and let it overwrite these
(sfx_fetch.py --redo name). Nobody has listened to these: ask the user to check the first mix.
Loops (rain, fire, crowds) are 12 s with a cross-faded seam; mix_audio.py repeats them for as long as the shot needs."""
import sys, os, json, wave
import numpy as np

SR = 48000
out = sys.argv[1]; only = sys.argv[2].split(",") if len(sys.argv) > 2 else None
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(7)
t = lambda s: np.arange(int(s * SR)) / SR
noise = lambda s: rng.standard_normal(int(s * SR)).astype(np.float32)
def lp_fast(x, fc):   # FFT brick-wall: fast enough for long buffers
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[f > fc] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def hp_fast(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[f < fc] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def band(x, lo, hi): return hp_fast(lp_fast(x, hi), lo)
def norm(x, peak=0.85): return x / max(1e-6, np.abs(x).max()) * peak
def loop(x, xf=1.0):  # cross-fade the tail into the head so the seam is inaudible
    n = int(xf * SR); head, tail = x[:n].copy(), x[-n:].copy(); w = np.linspace(0, 1, n)
    y = x[:-n].copy(); y[:n] = head * w + tail * (1 - w); return y
def env_decay(x, tau): return x * np.exp(-t(len(x) / SR) * tau)[: len(x)]

def rain(heavy):
    n = noise(13); body = band(n, 1200 if heavy else 2000, 9000 if heavy else 11000)
    drops = np.zeros_like(n)
    for i in rng.integers(0, len(n), int(len(n) / SR * (260 if heavy else 90))): drops[i] = rng.uniform(0.5, 2.0)
    drops = band(drops, 3000, 12000) * 3
    low = lp_fast(noise(13), 400) * (1.4 if heavy else 0.5)
    return loop(norm(body * (1.0 if heavy else 0.7) + drops + low, 0.7))
def fire():
    n = noise(13); base = band(n, 80, 900) * 0.8
    c = np.zeros_like(n)
    for i in rng.integers(0, len(n), 230):
        L = int(rng.uniform(0.004, 0.03) * SR); k = (rng.standard_normal(L) * np.exp(-np.linspace(0, 6, L))).astype(np.float32) * rng.uniform(0.3, 1.5)
        j = min(i, len(c) - L); c[j:j + L] += k
    flutter = 0.6 + 0.4 * lp_fast(noise(13), 6); flutter = (flutter - flutter.min()) / (np.ptp(flutter) + 1e-9) + 0.4
    return loop(norm((base * flutter + band(c, 600, 7000) * 1.6), 0.7))
def thunder():
    n = noise(4.0); x = lp_fast(n, 140) * 3 + lp_fast(n, 600) * 0.6
    e = np.minimum(1, t(4.0) / 0.05) * np.exp(-t(4.0) * 1.1); rumble = 1 + 0.5 * np.sin(2 * np.pi * 7 * t(4.0)) * np.exp(-t(4.0))
    return norm(x * e * rumble, 0.9)
def drip():
    s = t(0.47); f = 1800 + 900 * np.exp(-s * 18); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm(np.sin(ph) * np.exp(-s * 16) + 0.15 * band(noise(0.47), 2000, 8000) * np.exp(-s * 40), 0.8)
def splash():
    s = t(2.0); x = band(noise(2.0), 300, 7000) * (np.minimum(1, s / 0.02) * np.exp(-s * 2.6)); x += lp_fast(noise(2.0), 300) * np.exp(-s * 4) * 1.2
    return norm(x, 0.85)
def pop():
    s = t(0.5); f = 700 * np.exp(-s * 40) + 150; ph = 2 * np.pi * np.cumsum(f) / SR
    return norm(np.sin(ph) * np.exp(-s * 22) + 0.2 * band(noise(0.5), 1500, 6000) * np.exp(-s * 80), 0.85)
def hiss():
    s = t(3.0); return norm(hp_fast(noise(3.0), 3500) * (np.minimum(1, s / 0.15) * np.exp(-np.maximum(0, s - 1.8) * 2.2)), 0.7)
def crowd(sec, scream):
    n = int(sec * SR); y = np.zeros(n, np.float32)
    for v in range(14):  # many overlapping "voices": a harmonic buzz around a pitch, with slow vibrato and vowel-ish band filtering
        f0 = rng.uniform(170, 360 if scream else 280) * (1.0 + 0.6 * scream * rng.random()); tt = t(sec)
        vib = 1 + 0.03 * np.sin(2 * np.pi * rng.uniform(4, 7) * tt + rng.uniform(0, 6)); ph = 2 * np.pi * np.cumsum(f0 * vib) / SR
        v_ = sum(np.sin(h * ph) / h for h in range(1, 12)).astype(np.float32)
        gate = np.clip(lp_fast(noise(sec), 2.5) * 6 + 0.4, 0, 1)
        y += band(v_, 300, 3000 if scream else 2200) * gate
    y += band(noise(sec), 400, 5000) * 0.25
    return loop(norm(y, 0.7), 0.8) if sec > 4 else norm(y * np.minimum(1, t(sec) / 0.2) * np.minimum(1, (sec - t(sec)) / 0.4), 0.7)

MAKERS = {"rain_light": lambda: rain(False), "rain_heavy": lambda: rain(True), "fire": fire, "thunder": thunder, "drip": drip, "splash": splash, "pop": pop,
          "hiss": hiss, "crowd_cheer": lambda: crowd(5.2, False), "crowd_panic": lambda: crowd(11.7, True)}
cred_path = os.path.join(out, "credits.json"); credits = json.load(open(cred_path, encoding="utf-8")) if os.path.exists(cred_path) else {}
for name, make in MAKERS.items():
    if only and name not in only: continue
    path = os.path.join(out, name + ".wav")
    if os.path.exists(path): print(f"  {name:12s} exists, kept"); continue
    a = make().astype(np.float32); w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes()); w.close()
    credits[name] = {"title": "synthesised by sfx_synth.py", "creator": "generated", "licence": "none (generated noise)", "kind": "loop" if len(a) / SR > 4 and name not in ("thunder", "splash", "hiss") else "oneshot", "seconds": round(len(a) / SR, 2)}
    print(f"  {name:12s} {len(a) / SR:5.2f} s")
json.dump(credits, open(cred_path, "w", encoding="utf-8"), indent=1)
