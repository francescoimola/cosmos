"""Build the COSMOS copy-edits workbook (one tab) from the 18 Nov 2026 snapshot of
'COSMOS | homepage copy V1' and Francesco's Octopus content map."""
import json, sys
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.comments import Comment

OUT = sys.argv[1]
RESEARCH_URL = "https://docs.google.com/spreadsheets/d/1N49b3__J7suBr65-YUYns14wzIxtpwOSnnCc_-kgS-0/edit"

SECTIONS = ["Hero", "Who it's for", "What's on", "Testimonials", "Who's holding this",
            "How this is different", "What actually happens", "Price and access", "Our roots",
            "FAQ", "Microcopy", "Footer"]
CHANGES = ["Cut", "Tighten", "Clarify", "Show don't tell", "New", "Gap", "Expand"]
STATUSES = ["Open", "Agreed", "Rejected"]

# (section, element, lauren_and_ami, content_map, change, research, status)
R = [
 ("Hero", "Headline", "Well, here we all are.",
  "We are group of people who practice together weekly. We engage in movement, rest and conversations, without leaving any part of us at the door. The only aim is to feel more fully, not to fix, optimise or breathe away your feelings.", "", "", ""),
 ("Hero", "Supporting line", "A very human kind of cosmic. Weekly online practice for the ordinary strangeness of being alive in a body, with other bodies.",
  "Welcome in.", "", "F01", ""),
 ("Hero", "Buttons", "See what's on · Join the list", "See schedule", "", "F16", ""),

 ("Who it's for", "Heading", "Who's it for?", "", "", "", ""),
 ("Who it's for", "Intro", "People who'd rather get better at feeling than feel better.",
  "COSMOS is for anyone who has felt excluded or underserved by mainstream wellness spaces.", "", "F18", ""),
 ("Who it's for", "Body", "More specifically, you might be one of us if:", "", "", "", ""),
 ("Who it's for", "Bullet 1", "You want to move without anyone having opinions about what your body should look like while it does.", "", "", "F04, F14", ""),
 ("Who it's for", "Bullet 2", "You've been the only fat, queer, brown, disabled or chronically ill person in the room, and you'd like a different room.",
  "We are a queer-friendly and fat-positive community.", "", "F04, F05", ""),
 ("Who it's for", "Bullet 3", "You need a dance and a lie-down, sometimes in the same hour.", "", "", "F03", ""),
 ("Who it's for", "Bullet 4", "You think yoga was always political, and you're tired of being told it isn't.", "", "", "F03", ""),
 ("Who it's for", "Bullet 5", "You like your depth with jokes in it.", "", "", "F03", ""),
 ("Who it's for", "Bullet 6", "You've finished a training, left a community or outgrown a studio, and you miss practising with other people.", "", "", "F03, F11", ""),
 ("Who it's for", "Bullet 7", "You're sick of thinking your way through life and keen instead to try some being.", "", "", "", ""),
 ("Who it's for", "Bullet 8", "You're new to all of this and just curious. Join us – there's nothing you need to understand before you get stuck in.",
  "We are open to people with a somatic practice and to curious newcomers.", "", "", ""),
 ("Who it's for", "Who it isn't for", "If you're after a workout, a quick fix or a guru, we will disappoint you. Lovingly, but thoroughly.", "", "", "F14", ""),

 ("What's on", "Heading", "What's on", "", "", "", ""),
 ("What's on", "Intro line", "One practice a week, live on Zoom, plus seasonal gatherings. Drop in, or get a membership.",
  "Sessions are held online by Ami and Lauren, on regular weekly basis.", "", "F13, F17", ""),
 ("What's on", "Class cards", "",
  "Cards listing each type of regular class, when they happen (e.g. every thursday at 6pm) and short descriptions for each", "Gap", "F17", "Open"),

 ("Testimonials", "Heading", "What people say", "", "", "", ""),
 ("Testimonials", "Quotes", "[Testimonials: Lauren and Ami to supply.]", "Testimonials or proof", "Gap", "F05", "Open"),

 ("Who's holding this", "Heading", "Who's holding this", "", "", "", ""),
 ("Who's holding this", "Intro line", "Two people, both a bit strange, neither of them your guru.", "", "", "F05", ""),
 ("Who's holding this", "Bios", "[Lauren's bio and Ami's bio: to follow.]",
  "Plenty of space to talk about each of your backgrounds, ethos, qualifications, and interests.", "Gap", "F05", "Open"),

 ("How this is different", "Heading", "How this is different", "How is somatic movement different from traditional yoga", "", "", ""),
 ("How this is different", "Intro 1", "\"Somatic\" just means the body as you feel it from the inside, not as it looks from the outside. Most classes tell you what to do with your body, and we're more interested in what it's already doing.", "", "", "F02, F08", ""),
 ("How this is different", "Intro 2", "We've nothing against a good vinyasa, but this is a different thing.", "", "", "", ""),
 ("How this is different", "Table row 1", "The teacher demonstrates and you copy.\nWe offer a structure and you explore it. Ignoring us is a valid option.",
  "We as facilitators will guide you with curiosity and options instead of claiming to know your body better than you do.", "", "F10", ""),
 ("How this is different", "Table row 2", "There's a right way for the shape to look.\nThere's what you notice. That's the whole game.", "", "", "", ""),
 ("How this is different", "Table row 3", "Rest is for when you can't keep up.\nRest is practice. Lie down whenever you like.",
  "Emotions, rest, and all levels of intensity all belong: you can move, pause, feel the full extent of how you feel, turn the cameras off midway through, or and adapt each practice to where you are in that particular moment, regardless of the type of class.", "", "F03", ""),
 ("How this is different", "Table row 4", "The goal is to feel calmer.\nThe goal is to feel more: the joy, the rage, the grief and the boredom too.",
  "The focus of our classes is on feeling more fully, rather than weight loss, or getting fitter, calmer or more regulated.", "", "F03", ""),
 ("How this is different", "Table row 5", "Your body is a project.\nYour body is where your life is happening.", "Your body is not a project.", "", "", ""),
 ("How this is different", "Table row 6", "\"All bodies welcome\" is on the poster.\nInclusion is how our sessions are built. [See access notes.]", "", "", "F04", ""),
 ("How this is different", "Table row 7", "Nobody mentions politics.\nWho gets to be in the room is political. We'd rather say so.", "", "", "F03, F12", ""),
 ("How this is different", "Closing line", "We're not here to fix you. You're not broken, and under no illusion of being \"further ahead\" than you.",
  "Nothing about you needs to be fixed, hidden, or left outside.", "", "F15", ""),

 ("What actually happens", "Heading", "What actually happens", "", "", "", ""),
 ("What actually happens", "Intro", "You book, we send you a Zoom link, and you turn up as you are, in whatever you're wearing.",
  "Some tips on what classes are like, how to prepare (if at all), and how people might be feeling afterwards.", "", "F09", ""),
 ("What actually happens", "The practices", "[to be added]", "", "Gap", "F17", "Open"),
 ("What actually happens", "In every session 1", "A facilitator guides, and offers options all the way through. You choose what to take.", "", "", "F10", ""),
 ("What actually happens", "In every session 2", "Your camera can be on or off.", "", "", "F09, F11", ""),
 ("What actually happens", "In every session 3", "You can rest, leave, come back, change your mind or do your own thing.", "", "", "F09", ""),
 ("What actually happens", "In every session 4", "Nobody will ask you to perform, share or be \"good\" at anything.", "", "", "F09, F11", ""),
 ("What actually happens", "In every session 5", "Sessions last about [60 to 75] minutes, and we'll always tell you the session length beforehand.", "", "", "F17", ""),
 ("What actually happens", "What you'll need", "A bit of floor, something comfortable to wear, water and a blanket. A door that closes is nice, but a cat or child walking through is also fine.", "", "", "F03", ""),
 ("What actually happens", "A fair warning", "You might feel things. Sometimes that might be joy or peace, and sometimes it'll be less comfortable. Both ends of the spectrum are welcome here. This is practice, and while it can be therapeutic, it's not therapy.", "", "", "F11, F15", ""),

 ("Price and access", "Access", "[Access statement: Lauren and Ami to write.]",
  "If you are queer, fat, disabled, chronically ill, and your body has been racialised, your presence is integral to this community. Your are not an afterthought.", "Gap", "F04, F16", "Open"),
 ("Price and access", "Price", "[Drop-in price] · [Concession price, no questions asked] · [First session free?]", "", "Gap", "F12, F16", "Open"),

 ("Our roots", "Heading", "Where this comes from", "", "", "", ""),
 ("Our roots", "Lineage", "[Name lineage and teachers here: Lauren to write.]",
  "While COSMOS practice is non-dogmatic, it has its roots in nondual Śaiva tradition from Kashmir: every body, sensation, emotion and difference is an expression of consciousness. Difference is therefore honoured.", "Gap", "F07", "Open"),
 ("Our roots", "Body 1", "In this view, your body isn't an obstacle on the way to something higher. It's consciousness itself, moving and feeling and taking part. Nothing is outside it: not the awkward feelings, not the tired days, and not the bodies that other rooms forgot to make space for.", "", "", "F07", ""),
 ("Our roots", "Body 2", "That's why we practise the way we do. If nothing is left out of the whole, nobody gets left out of the room.", "", "", "", ""),
 ("Our roots", "Body 3", "It also doesn't mean we're all the same. Difference is how life shows up, so we'd rather honour it than smooth it over.", "", "", "", ""),
 ("Our roots", "Body 4", "You don't need to know or believe any of this to join in. The practice does the explaining.", "", "", "F07", ""),

 ("FAQ", "Questions and answers", "", "", "Gap", "F09, F17", "Open"),
 ("Microcopy", "Free first session button", "", "", "Gap", "F12", "Open"),
 ("Microcopy", "Email sign-up, with separate consent for each founder's list", "", "", "Gap", "", "Open"),
 ("Microcopy", "Contact line for organisations", "", "", "Gap", "", "Open"),
 ("Footer", "Music playlist",
  "", "Music playlist /feature: I love how you incorporate music into class and I want to find a way to feature either playlists (copied across all major streaming platforms) or an embedded music plugin/block that allows people to play music directly from within the site (might be tricky to implement but I will give it my best).", "", "", ""),
 ("Footer", "Note", "", "This won't be placed after the footer. I simply placed this block here as it's a floating/secondary element that does not influence the flow of information.", "", "", ""),
]

BLUE, INK = "0039A6", "0A0A0A"
FACE = "Arial"
F_HEAD = Font(name=FACE, size=10, bold=True, color=INK)
F_BODY = Font(name=FACE, size=10, color=INK)
F_LINK = Font(name=FACE, size=10, color=BLUE, underline="single")
WRAP = Alignment(wrap_text=True, vertical="top", horizontal="left")
HEAD_RULE = Border(bottom=Side(style="medium", color=BLUE))
ROW_RULE = Border(bottom=Side(style="hair", color="BFBFBF"))
HEAD = ["Order", "Section", "Element", "Lauren and Ami", "Content map", "My version",
        "Change", "Notes", "Research", "Status"]
WIDTHS = [7, 20, 22, 48, 40, 48, 14, 34, 12, 11]

wb = Workbook()
ws = wb.active
ws.title = "Copy edits"
ws.sheet_view.showGridLines = False
for i, h in enumerate(HEAD, 1):
    c = ws.cell(1, i, h)
    c.font, c.border, c.alignment = F_HEAD, HEAD_RULE, WRAP
ws["D1"].comment = Comment("Snapshot of 'COSMOS | homepage copy V1' taken 18 Nov 2026, 13:00.", "Francesco")
ws["E1"].comment = Comment("Francesco's Octopus content map, captured 18 Nov 2026. Placed next to the line it covers.", "Francesco")
ws["I1"].comment = Comment("IDs refer to the Summary tab of 'COSMOS | audience and competitor research'.", "Francesco")

for n, (sec, el, la, cm, ch, res, st) in enumerate(R, 1):
    r = n + 1
    vals = [n * 10, sec, el, la, cm, "", ch, "", res, st]
    for i, val in enumerate(vals, 1):
        c = ws.cell(r, i, val if val != "" else None)
        c.font, c.alignment, c.border = F_BODY, WRAP, ROW_RULE
    if res:
        c = ws.cell(r, 9)
        c.hyperlink = RESEARCH_URL
        c.font = F_LINK

last = 1000
for L, vals in (("B", SECTIONS), ("G", CHANGES), ("J", STATUSES)):
    dv = DataValidation(type="list", formula1='"' + ",".join(vals) + '"', allow_blank=True)
    dv.add(f"{L}2:{L}{last}")
    ws.add_data_validation(dv)

for i, w in enumerate(WIDTHS, 1):
    ws.column_dimensions[chr(64 + i)].width = w
ws.freeze_panes = "D2"
ws.auto_filter.ref = f"A1:J{len(R) + 1}"
wb.save(OUT)
print("rows", len(R))
