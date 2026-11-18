"""Checks from the spec's Testing decisions, run against the built copy-edits workbook.

Usage: python3 test_copy_sheet.py <copy.xlsx> <doc.md> <content-map.txt>
"""
import re, sys
from openpyxl import load_workbook

xlsx, doc_path, map_path = sys.argv[1:4]
wb = load_workbook(xlsx)
ws = wb["Copy edits"]
HEAD = [c.value for c in ws[1]]
EXPECTED = ["Order", "Section", "Element", "Lauren and Ami", "Content map", "My version",
            "Change", "Notes", "Research", "Status"]
fails = []

def check(cond, msg):
    if not cond:
        fails.append(msg)

check(HEAD == EXPECTED, f"headers are {HEAD}")
col = {h: i for i, h in enumerate(EXPECTED)}
rows = [[c.value for c in r] for r in ws.iter_rows(min_row=2) if any(c.value for c in r)]

def norm(s):
    s = (s or "").replace("’", "'").replace("“", '"').replace("”", '"')
    s = re.sub(r"[*\\]", "", s)
    return re.sub(r"\s+", " ", s).strip().lower()

la = " || ".join(norm(r[col["Lauren and Ami"]]) for r in rows)
cm = " || ".join(norm(r[col["Content map"]]) for r in rows)

# 1. Completeness: every content line of the doc appears in Lauren and Ami
LABELS = {"headline", "supporting line", "buttons", "heading", "intro", "body", "who it isn't for",
          "intro line", "comparison", "closing line", "the practices", "in every session",
          "what you'll need", "a fair warning", "access", "price"}
doc_lines = []
for line in open(doc_path, encoding="utf-8"):
    t = line.strip()
    if not t or t.startswith("#") or set(t) <= set("-| "):
        continue
    t = re.sub(r"^[*\-]\s+", "", t)
    if norm(t).strip(":") in LABELS or norm(t) in {"in a lot of classes | at cosmos"}:
        continue
    if t.startswith("|"):
        for cell in [x.strip() for x in t.strip("|").split("|")]:
            if cell and norm(cell) not in {"in a lot of classes", "at cosmos"}:
                doc_lines.append(cell)
        continue
    doc_lines.append(t)
for d in doc_lines:
    if norm(d) in {"cosmos | homepage copy v1"}:
        continue
    check(norm(d) in la, f"doc line missing: {d[:70]}")

# 2. Content map coverage
SKIP = {"homepage", "frequently asked questions", "terms of business", "privacy policy"}
for line in open(map_path, encoding="utf-8").read().split("HOMEPAGE", 1)[1].splitlines():
    t = line.strip()
    if not t or re.match(r"^\d+\.", t) or norm(t) in SKIP:
        continue
    t = re.sub(r"^CTA:\s*", "", t)
    check(norm(t) in cm, f"content map line missing: {t[:70]}")

# 3. Gap rows for every placeholder
for ph in re.findall(r"\\\[([^\]]+)\\\]", open(doc_path, encoding="utf-8").read()):
    if ph.startswith("See access notes") or ph.startswith("60 to 75"):
        continue
    hit = [r for r in rows if r[col["Change"]] == "Gap" and norm(ph.replace("\\", "")) in norm(r[col["Lauren and Ami"]])]
    check(hit, f"no Gap row for placeholder: {ph}")

# 4. Order is numeric and unique
orders = [r[col["Order"]] for r in rows]
check(all(isinstance(o, (int, float)) for o in orders), "non-numeric Order")
check(len(set(orders)) == len(orders), "duplicate Order values")

# 5. Dropdowns cover the chip columns and values are allowed
dv_cols = {}
for dv in ws.data_validations.dataValidation:
    letters = {re.sub(r"\d", "", str(rg).split(":")[0]) for rg in dv.sqref.ranges}
    vals = [x.strip() for x in dv.formula1.strip('"').split(",")]
    for L in letters:
        dv_cols[L] = vals
for name, L in (("Section", "B"), ("Change", "G"), ("Status", "J")):
    check(L in dv_cols, f"no dropdown on {name}")
    for r in rows:
        v = r[col[name]]
        check(v in (None, "") or v in dv_cols.get(L, []), f"{name} value not allowed: {v}")

# 6. Research links are hyperlinks to the research sheet
for r_i, r in enumerate(ws.iter_rows(min_row=2), 2):
    c = r[col["Research"]]
    if c.value:
        ok = (c.hyperlink and "1N49b3__J7suBr65" in c.hyperlink.target) or ("1N49b3__J7suBr65" in str(c.value))
        check(ok, f"row {r_i} research cell not linked")

print("FAIL" if fails else "PASS", len(rows), "rows")
for f in fails:
    print(" -", f)
sys.exit(1 if fails else 0)
