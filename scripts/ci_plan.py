"""CI helper: split a video into frame chunks for parallel rendering.
usage: python ci_plan.py <final.json> <frames per chunk>   -> prints and appends to $GITHUB_OUTPUT:  total=<n>  chunks=[{"i":0,"a":0,"b":59},...]"""
import sys, json, os
d = json.load(open(sys.argv[1], encoding="utf-8")); n = int(sys.argv[2])
total = sum(s["frames"] for s in d["shots"]["shots"])
chunks = [{"i": k, "a": a, "b": min(a + n - 1, total - 1)} for k, a in enumerate(range(0, total, n))]
print(f"{total} frames -> {len(chunks)} chunks of up to {n}")
out = os.environ.get("GITHUB_OUTPUT")
if out: open(out, "a").write(f"total={total}\nchunks={json.dumps(chunks)}\n")
