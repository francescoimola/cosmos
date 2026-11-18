import json, sys
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, Border, Side
from openpyxl.utils import get_column_letter

SRC = "/home/claude/cosmos-research"
OUT = sys.argv[1]
a = json.load(open(f"{SRC}/audit.json"))
v = json.load(open(f"{SRC}/voc.json"))

BLUE = "0039A6"
INK = "0A0A0A"
GREY = "6B6B6B"
FACE = "Arial"
F_TITLE = Font(name=FACE, size=20, color=BLUE)
F_SUB = Font(name=FACE, size=10, color=GREY)
F_HEAD = Font(name=FACE, size=10, bold=True, color=INK)
F_BODY = Font(name=FACE, size=10, color=INK)
F_LINK = Font(name=FACE, size=10, color=BLUE, underline="single")
HEAD_RULE = Border(bottom=Side(style="medium", color=BLUE))
ROW_RULE = Border(bottom=Side(style="hair", color="BFBFBF"))
WRAP = Alignment(wrap_text=True, vertical="top", horizontal="left")

HEADER_ROW = 4


def clean(s):
    if s is None:
        return ""
    if isinstance(s, list):
        s = "\n".join(clean(x) for x in s)
    return str(s).replace(" — ", ", ").replace("—", ", ").strip()


def sheet(wb, title, subtitle, headers, widths, rows, first=False):
    ws = wb.active if first else wb.create_sheet()
    ws.title = title
    ws.sheet_view.showGridLines = False
    ws["A1"] = title
    ws["A1"].font = F_TITLE
    ws["A2"] = subtitle
    ws["A2"].font = F_SUB
    ws["A2"].alignment = Alignment(wrap_text=False, vertical="top")
    for i, h in enumerate(headers, 1):
        c = ws.cell(HEADER_ROW, i, h)
        c.font = F_HEAD
        c.border = HEAD_RULE
        c.alignment = WRAP
    for r, row in enumerate(rows, HEADER_ROW + 1):
        for i, val in enumerate(row, 1):
            c = ws.cell(r, i)
            if isinstance(val, tuple):  # (text, url)
                c.value = val[0]
                c.hyperlink = val[1]
                c.font = F_LINK
            else:
                c.value = clean(val)
                c.font = F_BODY
            c.alignment = WRAP
            c.border = ROW_RULE
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[1].height = 30
    ws.freeze_panes = ws.cell(HEADER_ROW + 1, 1)
    return ws


# ---------------- IDs ----------------
offers = a["offers"]
cid = {o["name"]: f"C{i:02d}" for i, o in enumerate(offers, 1)}
s = a["synthesis"]

# Phrases tab rows with IDs
prow = []
n = 0
for p in s["industry_phrases"]:
    n += 1
    prow.append([f"P{n:02d}", "Shared industry language", p["phrase"], "", str(p["count"]), ", ".join(p["offers"])])
for p in s["cosmos_overlaps"]:
    n += 1
    prow.append([f"P{n:02d}", "Cosmos overlaps a competitor", p["phrase"], p["cosmos_line"], "", ""])
for p in s["cosmos_distinct"]:
    n += 1
    prow.append([f"P{n:02d}", "Only Cosmos says this", p, "", "0", "None of the 8 offers"])
for p in s["unbacked_claims"]:
    n += 1
    prow.append([f"P{n:02d}", "Cosmos claim with nothing behind it yet", p["why"], p["cosmos_line"], "", ""])

def pids(kind):
    return [r[0] for r in prow if r[1] == kind]

DISTINCT = pids("Only Cosmos says this")
UNBACKED = pids("Cosmos claim with nothing behind it yet")
OVERLAP = pids("Cosmos overlaps a competitor")

def rng(ids):
    return f"{ids[0]} to {ids[-1]}" if len(ids) > 1 else ids[0]

# ---------------- Summary findings ----------------
F = [
 ("Gap in the market",
  "No UK online studio was found serving queer, fat and disabled people together. Searches using Vera's own terms mostly return charities, NHS and council listings, therapy training and one-off events.",
  "The positioning holds. Say it plainly and specifically instead of claiming to be unique.",
  "S01 to S06, C03 to C08", "Competitor audit"),
 ("The benchmark shares the definition",
  "thefeels.center (in person, Stockholm, same Authentic Flow lineage) defines somatics as the body from within, not something to fix or optimise. That is very close to the Cosmos definition and \"We're not here to fix you\".",
  "Keep the definition, but let the ideas only Cosmos says lead.",
  f"C01, {OVERLAP[0]}", "Competitor audit"),
 ("What only Cosmos says",
  "Politics, feeling more rather than calmer, permission to ignore the teacher, the anti-guru line, humour, not therapy, several identities named together, rest as practice, people who left a training or studio, and the cat walking through.",
  "These are the strongest lines. Protect them when editing.",
  rng(DISTINCT), "Competitor audit"),
 ("Inclusion claims need specifics",
  "\"Inclusion is how our sessions are built\" has nothing behind it in the draft. Competitors back similar claims with house rules, named adaptations, cameras-off rules and teacher disclosure. The best backed line found: \"No weight loss or diet talk, no body shaming\" (Light Yoga Space).",
  "Turn claims into rules a visitor can check, for example no body or weight talk, no hands-on corrections, cameras off is normal.",
  f"{rng(UNBACKED)}, C03", "Competitor audit"),
 ("Say who teaches, early",
  "Every competitor names its teacher. People Google teachers and check their training before booking.",
  "Names, faces and training next to \"neither of them your guru\".",
  "Q30, Q31, Q15, Q27", "Competitor audit, what people say"),
 ("The words people use",
  "Participants say safe, choice, no pressure, no judgement and people like me. They rarely say inclusive or body neutral.",
  "Use choice, pressure and judgement in their words. The kickoff rules out calling the space safe, so that word stays out of the copy.",
  "Q09, Q21, Q05, Q18", "What people say"),
 ("Spiritual talk puts people off more than wellness cliches",
  "Chanting, auras and energy, and communities that felt cultish came up more often than generic wellness language.",
  "In the roots section and FAQ, say plainly whether there is chanting, that nobody has to believe anything, and that there is no guru.",
  "Q28, Q40", "What people say"),
 ("\"Somatic\" draws doubt",
  "UK voices call it a buzzword that just means \"of the body\".",
  "The existing one-sentence definition helps. Keep it short and concrete.",
  "Q32", "What people say"),
 ("First-session unknowns stop people",
  "Cameras, being seen by strangers, being singled out or corrected, touch, lying down, needing to rest or leave.",
  "Answer each one in \"What actually happens\" or the FAQ.",
  "Q26, Q35, Q06, Q29, Q01, Q37", "What people say"),
 ("Teachers who think they know your body better",
  "Confirmed almost word for word, along with demanding teachers and being told to \"surrender\".",
  "Supports \"Ignoring us is a valid option\" and the first comparison row.",
  "Q04, Q10, Q12, Q19", "What people say"),
 ("Not everyone wants company",
  "Some trauma survivors practise alone because crying in front of others feels exposing.",
  "Make room for being quietly present (cameras off, no sharing) alongside \"together\".",
  "Q11, Q35, Q39", "What people say"),
 ("Price context",
  "UK pay-as-you-go classes run about £7 to £15. Four of the eight competitors show a sliding scale or accessible price. Few put a price on the homepage.",
  "A \"from £5\" tag and one neutral line on how the scale works. Place it near the line about who gets to be in the room.",
  "Q34, Q33, C03, C04, C07", "Competitor audit, what people say"),
 ("Energy and attendance",
  "People with limited energy attend less often than they intend (\"more like 3 times a month\").",
  "Say whether sessions are recorded, and point people with unpredictable energy to drop-in.",
  "Q38, Q37", "What people say"),
 ("Body talk is the problem, not exercise",
  "A fat writer praised a workout that made her feel good. What people object to is weight or shape talk and feeling they are failing.",
  "In \"who it isn't for\", aim at body talk and quick fixes rather than at movement that is physically demanding.",
  "Q24, Q33", "What people say"),
 ("Healing promises backfire",
  "Chronically ill people are tired of being told to try yoga.",
  "Keep \"not therapy\" and avoid any line that implies fixing or healing.",
  "Q07", "What people say"),
 ("Vera checks access, photos and prices first",
  "From the kickoff: she reads access statements, studies the photographs and checks prices before she looks at the timetable.",
  "Place access and price before or beside the timetable.",
  "", "Kickoff questionnaire, 28 Oct 2026"),
 ("Booking questions are practical",
  "From the journey map: class length, how late you can book, drop-in or membership, live or recorded, Zoom and Spotify, cameras.",
  "Answer them in What's on and the FAQ.",
  "", "Customer journey map, 29 Oct 2026"),
 ("\"Get better at feeling\"",
  "Likely echoes Albert Ellis, Feeling Better, Getting Better, Staying Better (2001). The Cosmos line reverses it rather than copying it, but it borrows therapy framing.",
  "Keep it, or find a line in Cosmos's own words.",
  ("hachette.co.uk", "https://www.hachette.co.uk/titles/albert-ellis/feeling-better-getting-better-staying-better/9781886230354"),
  "Desk research"),
 ("Search terms",
  "\"Queer friendly somatic\" and \"fat positive yoga online\" return almost no UK offers. \"Trauma aware\" maps to therapy training.",
  "Use \"fat-positive\" and \"queer-friendly\" naturally in the page title and description. Avoid \"trauma-aware\".",
  "S01 to S06", "Competitor audit"),
]
summary_rows = [[f"F{i:02d}", t, f, c, e, src] for i, (t, f, c, e, src) in enumerate(F, 1)]

wb = Workbook()
sheet(wb, "Summary",
      "Audience and competitor research for the Cosmos homepage copy. Gathered 18 November 2026. IDs in the Evidence column refer to rows on the other tabs.",
      ["ID", "Finding", "What we found", "What it means for the copy", "Evidence", "Source"],
      [6, 26, 52, 46, 20, 22], summary_rows, first=True)

# Competitors
crow = []
for o in offers:
    claims = []
    for cl in o.get("inclusion_access_claims") or []:
        tag = "backed: " + clean(cl.get("specific")) if cl.get("backed_by_specific") else "not backed"
        claims.append(f"{clean(cl['claim'])} ({tag})")
    crow.append([cid[o["name"]], o["name"], (o["url"], o["url"]), o["country"], o["format"],
                 o["price_as_shown"] or "Not shown", "Yes" if o["price_on_homepage"] else "No",
                 o["hero_line"], "; ".join(o.get("recurring_phrases") or []), "\n".join(claims),
                 o.get("first_seen"), o.get("tone"), o.get("learn_from")])
sheet(wb, "Competitors",
      "Eight offers read on 18 November 2026. Phrases were read through a page-summarising tool, so check them on the live page before quoting.",
      ["ID", "Offer", "URL", "Country", "Format", "Price as shown", "Price on homepage", "Hero line",
       "Recurring phrases", "Inclusion and access claims", "What a visitor sees first", "Tone", "Worth learning from"],
      [6, 22, 28, 18, 30, 26, 10, 24, 30, 44, 34, 28, 40], crow)

# Phrases
sheet(wb, "Phrases",
      "Language shared across the eight offers, and how the Cosmos draft compares.",
      ["ID", "Type", "Phrase, idea or finding", "Cosmos line", "Offers using it", "Which offers"],
      [6, 26, 52, 46, 10, 40], prow)

# What people say
qrow = []
for q in v["snippets"]:
    qrow.append([f"Q{q['id']:02d}", q["quote"], q.get("who"), q.get("platform") or q.get("source_type"),
                 q.get("date") or "", q["theme"].replace("_", " "), q.get("confirms_or_challenges"),
                 (q["url"], q["url"]), ""])
sheet(wb, "What people say",
      "Short quotes from people like Vera, found in public. Quotes came through a page-summarising tool: check each against the live page before any public use.",
      ["ID", "Quote", "Who", "Where", "Date", "Theme", "Confirms or challenges", "URL", "Checked"],
      [6, 48, 30, 18, 12, 20, 40, 30, 10], qrow)

# Assumptions check
grow = [[f"G{i:02d}", g["guess"], g["verdict"].capitalize(), g["why"]] for i, g in enumerate(v["synthesis"]["guesses_check"], 1)]
sheet(wb, "Assumptions check",
      "How the kickoff's picture of Vera held up against what people say in public.",
      ["ID", "Kickoff assumption", "Verdict", "Why"],
      [6, 50, 14, 70], grow)

# Search terms
srow = []
for i, t in enumerate(a["searches"], 1):
    st = next((x["finding"] for x in s["search_terms"] if x["term"] == t["term"]), "")
    notable = "\n".join(f"{r['title']} ({r.get('country','')}): {r['url']}" for r in t.get("notable_results", []))
    srow.append([f"S{i:02d}", t["term"], t["summary"], st, notable])
sheet(wb, "Search terms",
      "What Vera's own search terms return. Searched 18 November 2026.",
      ["ID", "Search term", "What came up", "What it suggests", "Notable results"],
      [6, 30, 50, 50, 70], srow)

wb.save(OUT)
json.dump({"summary_rows": {r[0]: HEADER_ROW + 1 + i for i, r in enumerate(summary_rows)}},
          open("/home/claude/cosmos-build/research_index.json", "w"))
print("ok", len(summary_rows), len(crow), len(prow), len(qrow), len(grow), len(srow))
