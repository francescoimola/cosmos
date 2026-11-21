"""Shared look and shared constants for the two Cosmos copy-review workbooks.

Vignelli rules: one face, two sizes (title 20, everything else 10), black on white,
one accent (signal blue) for tab titles and header rules only, hairline rules.
"""
import re
from openpyxl.styles import Font, Alignment, Border, Side

RESEARCH_SHEET_ID = "10MXMMiln8fZXTqizTNjyGqgql8MIPE2ABH725f2aU94"  # set after first upload
RESEARCH_URL = f"https://docs.google.com/spreadsheets/d/{RESEARCH_SHEET_ID}/edit"

BLUE = "0039A6"
INK = "0A0A0A"
FACE = "Arial"

TITLE = Font(name=FACE, size=20, color=BLUE)
HEAD = Font(name=FACE, size=10, bold=True, color=INK)
BODY = Font(name=FACE, size=10, color=INK)
LINK = Font(name=FACE, size=10, color=INK, underline="single")
WRAP = Alignment(wrap_text=True, vertical="top", horizontal="left")
HEAD_RULE = Border(bottom=Side(style="thin", color=BLUE))
ROW_RULE = Border(bottom=Side(style="hair", color="BFBFBF"))

# Copy-edits sheet contract, shared by the builder and the checks
COPY_COLUMNS = ["Order", "Section", "Element", "Lauren and Ami", "Content map", "My version",
                "Change", "Notes", "Research", "Status"]
SECTIONS = ["Hero", "Who it's for", "What's on", "Testimonials", "Who's holding this",
            "How this is different", "What actually happens", "Price and access", "Our roots",
            "FAQ", "Microcopy", "Footer"]
CHANGES = ["Cut", "Tighten", "Clarify", "Show don't tell", "New", "Gap", "Expand"]
STATUSES = ["Open", "Agreed", "Rejected"]
DROPDOWNS = {"Section": SECTIONS, "Change": CHANGES, "Status": STATUSES}


def write_header(ws, row, headers):
    for i, h in enumerate(headers, 1):
        c = ws.cell(row, i, h)
        c.font, c.border, c.alignment = HEAD, HEAD_RULE, WRAP


def style_body(cell):
    cell.font, cell.alignment, cell.border = BODY, WRAP, ROW_RULE


def norm(text):
    """Compare copy regardless of quote style, markdown escapes and spacing."""
    text = (text or "").replace("\u2019", "'").replace("\u2018", "'")
    text = text.replace("\u201c", '"').replace("\u201d", '"')
    text = re.sub(r"[*\\]", "", text)
    return re.sub(r"\s+", " ", text).strip().lower()


DOC_LABELS = {"headline", "supporting line", "buttons", "heading", "intro", "body", "who it isn't for",
              "intro line", "comparison", "closing line", "the practices", "in every session",
              "what you'll need", "a fair warning", "access", "price"}
TABLE_HEADS = {"in a lot of classes", "at cosmos"}


def doc_copy_lines(doc_text):
    """Every line of real copy in the Google Doc's markdown export, in order.
    Field labels, section headings and the table header are left out; table cells
    become separate lines."""
    out = []
    for line in doc_text.splitlines():
        t = line.strip()
        if not t or t.startswith("#") or set(t) <= set("-|: "):
            continue
        t = re.sub(r"^[*\-]\s+", "", t).rstrip()
        if norm(t).strip(":") in DOC_LABELS:
            continue
        if t.startswith("|"):
            out += [c.strip() for c in t.strip("|").split("|")
                    if c.strip() and norm(c) not in TABLE_HEADS]
            continue
        if norm(t) == "cosmos | homepage copy v1":
            continue
        out.append(t)
    return out


def placeholders(doc_text):
    """Square-bracket placeholders, whether or not the export escaped the brackets."""
    return [p.strip() for p in re.findall(r"\\?\[([^\]\\]+)\\?\]", doc_text)]
