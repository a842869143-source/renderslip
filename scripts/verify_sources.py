"""Verify pinned GitHub evidence, time anchors and artifact paths. No workflow is executed.
Run with Python 3.10+ and an authenticated gh CLI from the repository root.
The unpinned GitHub discussion requires GraphQL. External articles need manual review.
"""

import base64
import csv
import json
import re
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
CAT = json.loads((ROOT / "data/catalog.json").read_text(encoding="utf-8"))
ROWS = json.loads((ROOT / "data/runs.json").read_text(encoding="utf-8"))


def gh(*args):
    for n in range(3):
        proc = subprocess.run(["gh", "api", *args], capture_output=True, timeout=60)
        if proc.returncode == 0:
            return json.loads(proc.stdout)
        if n < 2:
            time.sleep(n + 1)
    raise RuntimeError(f"Could not read {args[0]}. Check gh auth or API rate limit.")


def check(predicate, context):
    if not predicate:
        raise ValueError(context)


def tree(repo, sha):
    check(re.fullmatch(r"[a-zA-Z0-9_.-]+/[a-zA-Z0-9_.-]+", repo), repo)
    check(re.fullmatch("[a-f0-9]{40}", sha), sha)
    data = gh(f"repos/{repo}/git/trees/{sha}?recursive=1")
    check(not data["truncated"], repo)
    return {o["path"] for o in data["tree"] if o["type"] == "blob"}


def time_from_anchor(x):
    x = x.replace(",", "")
    if ":" in x or "min" in x:
        minutes, seconds = map(int, re.findall(r"\d+", x))
        return minutes * 60 + seconds
    return float(re.search(r"[0-9]+(?:\.[0-9]+)?", x)[0])


def audit(key):
    s = CAT["sources"][key]
    rows = [r for r in ROWS if r["src"] == key]
    links = set()
    if "repo" in s:
        repo, sha, path = s["repo"], s["sha"], s["file"]
        files = tree(repo, sha)
        check(path in files, (repo, path))
        response = gh(f"repos/{repo}/contents/{quote(path)}?ref={sha}")
        lines = base64.b64decode(response["content"]).decode("utf-8-sig").splitlines()
    else:
        check(s["url"] == "https://github.com/Comfy-Org/ComfyUI/discussions/16408", key)
        q = '{repository(owner:"Comfy-Org",name:"ComfyUI"){discussion(number:16408){body}}}'
        lines = [gh("graphql", "-f", "query=" + q)["data"]["repository"]["discussion"]["body"]]
        files = set()
    for r in rows:
        line = lines[r.get("line", 1) - 1]
        check(r["anchor"] in line, (r["id"], "anchor not found"))
        if key == "roan":
            _, gpu, _, status, mins, vp, rp, dims, _ = next(csv.reader([line]))
            check(CAT["gpus"][r["gpu"]][0].replace(" Server", "") in gpu, r["id"])
            check(r["outcome"] == status, r["id"])
            check(float(mins) * 60 == r.get("time", r.get("spent")) or
                  abs(float(mins) * 60 - r.get("time", r.get("spent"))) < 0.001, r["id"])
            check(r["vramPeak"] == vp + " GiB" and r["ramPeak"] == rp + " GiB", r["id"])
            if dims:
                check(dims.startswith(f"{r['width']}x{r['height']} "), r["id"])
        elif "time" in r:
            check(time_from_anchor(r["anchor"]) == r["time"], (r["id"], "time mismatch"))
        for kind in ("example", "sample"):
            if kind in r:
                check(r[kind] in files, (r["id"], r[kind]))
                links.add(r[kind])
        if "externalExample" in r:
            url = r["externalExample"]
            if url.startswith("https://github.com/") and url not in links:
                org, name, _, rev, *parts = url.split("/")[3:]
                check("/".join(parts) in tree(org + "/" + name, rev), url)
                links.add(url)
    return len(rows), len(links)


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=3) as workers:
        result = list(workers.map(audit, CAT["sources"]))
    print(f"Verified {sum(n for n, _ in result)} rows from {len(result)} reports.")
    print(f"Checked {sum(n for _, n in result)} distinct GitHub artifact paths.")
    print("Article links, labels and methodology still need editorial review.")
