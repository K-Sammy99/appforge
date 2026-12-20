"""Quote single-line YAML values that contain ': ' (which YAML would misread). Used while writing lessons."""
import glob, json, re, sys
for p in glob.glob(sys.argv[1] if len(sys.argv) > 1 else "content/*/*/steps.yaml"):
    lines = open(p).read().split("\n"); n = 0; block = None
    for i, l in enumerate(lines):
        indent = len(l) - len(l.lstrip())
        if block is not None:
            if l.strip() == "" or indent > block: continue  # inside a | or > text block: leave it alone
            block = None
        if re.search(r":\s*[|>][-+]?\s*$", l):
            block = indent
            continue
        m = re.match(r"^(\s*(?:- )?(?:explanation|question|success|title|describe|message): )(.+)$", l) or re.match(r"^(\s+- )(.+)$", l)
        if not m: continue
        v = m.group(2)
        if v.startswith(('"', "'", "|", ">")) or re.match(r"^[a-z_]+:\s", v) or re.match(r"^[a-z_]+:$", v): continue
        if ": " in v or v.startswith(("{", "[", "*", "&", "!", "%", "@", "`")):
            lines[i] = m.group(1) + json.dumps(v, ensure_ascii=False); n += 1
    if n: open(p, "w").write("\n".join(lines)); print(p, n)
