"""Narration from a script, on any OS. A stand-in or a first draft: a real video is best with a recorded human voice.
usage: python tts.py <script.txt> <out.wav> [--engine auto|edge|espeak] [--lang en|hi|...] [--voice NAME] [--rate +0%]

  edge     Microsoft Edge neural voices via the `edge-tts` package. Natural, many languages, needs internet.
           Defaults: en -> en-US-AndrewNeural, hi -> hi-IN-MadhurNeural (try hi-IN-SwaraNeural for a female voice).
  espeak   espeak-ng, fully offline (apt install espeak-ng / brew install espeak). Robotic but works for any language.
  auto     edge if it can reach the service, otherwise espeak.
Writes a mono 48 kHz wav. Run voice_check.py after align.py: pace should be near 188 words/min with pauses near 0.36 s;
then tighten_pauses.py if the gaps are long.  (edge-tts is not bundled: pip install edge-tts)"""
import sys, os, asyncio, subprocess, tempfile, shutil
import imageio_ffmpeg

args = sys.argv[1:]
def opt(name, default):
    if name in args: i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
engine, lang, voice, rate = opt("--engine", "auto"), opt("--lang", "en"), opt("--voice", ""), opt("--rate", "+0%")
src, out = args[:2]
text = " ".join(open(src, encoding="utf-8").read().split())
FF = imageio_ffmpeg.get_ffmpeg_exe()
EDGE_VOICES = {"en": "en-US-AndrewNeural", "hi": "hi-IN-MadhurNeural"}

def to_wav(inp):
    subprocess.run([FF, "-y", "-v", "error", "-i", inp, "-ac", "1", "-ar", "48000", out], check=True)

def edge():
    import edge_tts
    v = voice or EDGE_VOICES.get(lang, f"{lang}-IN-MadhurNeural")
    with tempfile.TemporaryDirectory() as d:
        mp3 = os.path.join(d, "v.mp3")
        asyncio.run(edge_tts.Communicate(text, v, rate=rate).save(mp3))
        to_wav(mp3)
    print(f"edge-tts {v}: wrote {out}")

def espeak():
    exe = shutil.which("espeak-ng") or shutil.which("espeak")
    if not exe: sys.exit("espeak-ng not found (apt install espeak-ng / brew install espeak)")
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, "v.wav")
        subprocess.run([exe, "-v", voice or lang, "-s", "165", "-w", w, text], check=True)
        to_wav(w)
    print(f"espeak-ng ({voice or lang}): wrote {out}")

if engine == "edge": edge()
elif engine == "espeak": espeak()
else:
    try: edge()
    except Exception as e:
        print(f"edge-tts unavailable ({type(e).__name__}); using espeak-ng", file=sys.stderr); espeak()
