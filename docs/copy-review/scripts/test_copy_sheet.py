"""Checks from the spec's Testing decisions.

Usage:
  python3 test_copy_sheet.py COPY.xlsx DOC.md CONTENT_MAP.txt [RESEARCH.xlsx RESEARCH_DIR]

Run it on a Google export (File > Download > .xlsx) as well as on a fresh build.
"""
import json, os, re, sys
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet_style import (COPY_COLUMNS, DROPDOWNS, RESEARCH_SHEET_ID, norm,
                         doc_copy_lines, placeholders)

# Placeholders that are cross-references, not missing content
NOT_GAPS = {"See access notes."}

fails = []


def check(cond, msg):
    if not cond:
        fails.append(msg)


def cell_lines(rows, column):
    lines = []
    for r in rows:
        for part in str(r[column] or "").split("\n"):
            if part.strip():
                lines.append(norm(part))
    return lines


def content_map_lines(text):
    if "HOMEPAGE" not in text:
        fails.append("content map has no HOMEPAGE heading")
        return []
    out = []
    for line in text.split("HOMEPAGE", 1)[1].splitlines():
        t = line.strip()
        if not t:
            continue
        t = re.sub(r"^\d+\.\s*", "", t)
        t = re.sub(r"^CTA:\s*", "", t)
        if norm(t) in {"footer", "cosmos, in a nugget / welcome message"}:
            continue  # map's own section labels, not copy
        out.append(t)
    return out


def main(argv):
    copy_path, doc_path, map_path = argv[1:4]
    ws = load_workbook(copy_path)["Copy edits"]
    header = [c.value for c in ws[1]]
    check(header == COPY_COLUMNS, f"headers are {header}")
    col = {h: i for i, h in enumerate(COPY_COLUMNS)}
    rows = [[c.value for c in r] for r in ws.iter_rows(min_row=2) if any(c.value for c in r)]
    doc_text = open(doc_path, encoding="utf-8").read()

    # 1. Every doc line appears exactly once in "Lauren and Ami"
    la = cell_lines(rows, col["Lauren and Ami"])
    for line in doc_copy_lines(doc_text):
        n = la.count(norm(line))
        check(n == 1, f"doc line appears {n} times: {line[:70]}")

    # 2. Every content map line appears exactly once in "Content map"
    cm = cell_lines(rows, col["Content map"])
    for line in content_map_lines(open(map_path, encoding="utf-8").read()):
        n = cm.count(norm(line))
        check(n == 1, f"content map line appears {n} times: {line[:70]}")

    # 3. Every placeholder sits on a Gap row
    for ph in placeholders(doc_text):
        if ph in NOT_GAPS:
            continue
        hit = [r for r in rows if r[col["Change"]] == "Gap" and norm(ph) in norm(r[col["Lauren and Ami"]])]
        check(hit, f"no Gap row for placeholder: {ph}")

    # 4. Sort safety: numeric unique Order, no merged cells
    orders = [r[col["Order"]] for r in rows]
    check(all(isinstance(o, (int, float)) for o in orders), "non-numeric Order")
    check(len(set(orders)) == len(orders), "duplicate Order values")
    check(not ws.merged_cells.ranges, "merged cells break sorting")

    # 5. Dropdowns on the right columns, values allowed
    found = {}
    for dv in ws.data_validations.dataValidation:
        vals = [x.strip() for x in (dv.formula1 or "").strip('"').split(",")]
        for rg in dv.sqref.ranges:
            found[re.sub(r"\d", "", str(rg).split(":")[0])] = vals
    for name, allowed in DROPDOWNS.items():
        letter = get_column_letter(col[name] + 1)
        check(found.get(letter) == allowed, f"{name} dropdown missing or different")
        for r in rows:
            v = r[col[name]]
            check(v in (None, "") or v in allowed, f"{name} value not allowed: {v}")

    # 6. Research cells link to the research sheet
    cited = set()
    for i, r in enumerate(ws.iter_rows(min_row=2), 2):
        c = r[col["Research"]]
        if c.value:
            check(c.hyperlink and RESEARCH_SHEET_ID in c.hyperlink.target, f"row {i} research cell not linked")
            cited |= set(re.findall(r"F\d\d", str(c.value)))

    # 7. Research workbook integrity (optional)
    if len(argv) > 5:
        research = load_workbook(argv[4])
        rdir = argv[5]
        ids = {}
        for name in research.sheetnames:
            ids[name] = {str(r[0].value) for r in research[name].iter_rows(min_row=5) if r[0].value}
        all_ids = set().union(*ids.values())
        for f in cited:
            check(f in ids["Summary"], f"copy sheet cites missing finding {f}")
        for r in research["Summary"].iter_rows(min_row=5, values_only=True):
            for ref in re.findall(r"\b[CPQGS]\d\d\b", str(r[4] or "")):
                check(ref in all_ids, f"{r[0]} cites missing row {ref}")
            for a, b in re.findall(r"\b([CPQGS]\d\d) to ([CPQGS]\d\d)\b", str(r[4] or "")):
                check(a in all_ids and b in all_ids, f"{r[0]} cites missing range {a} to {b}")
        voc = json.load(open(os.path.join(rdir, "voc.json")))
        quotes = list(research["What people say"].iter_rows(min_row=5, values_only=True))
        check(len(quotes) == len(voc["snippets"]), f"{len(quotes)} quotes vs {len(voc['snippets'])} in voc.json")
        for q in quotes:
            check(q[7] and str(q[7]).startswith("http"), f"{q[0]} has no URL")
            check(q[8], f"{q[0]} has no Checked status")

    print("FAIL" if fails else "PASS", len(rows), "rows")
    for f in fails:
        print(" -", f)
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
