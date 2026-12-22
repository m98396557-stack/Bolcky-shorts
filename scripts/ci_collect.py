"""CI helper: move frames rendered by `remotion render --sequence` into one folder with zero-padded absolute frame numbers (000123.jpeg).
usage: python ci_collect.py <remotion output dir> <destination dir>"""
import sys, os, re, glob, shutil
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True); n = 0
for f in sorted(glob.glob(os.path.join(src, "*.jp*g"))):
    num = int(re.findall(r"(\d+)", os.path.basename(f))[-1]); shutil.move(f, os.path.join(dst, f"{num:06d}.jpeg")); n += 1
print(f"{n} frames -> {dst}")
