"""Build the one-tab COSMOS copy-edits workbook.

Usage: python3 build_copy.py OUT.xlsx DOC.md

DOC.md is the markdown export of 'COSMOS | homepage copy V1'. Lauren and Ami's lines
are taken from it verbatim (curly quotes and italics kept); the rows below only say
where each line goes and which content-map line sits beside it.
"""
import os, re, sys
from collections import namedtuple
from openpyxl import Workbook
from openpyxl.cell.rich_text import CellRichText, TextBlock
from openpyxl.cell.text import InlineFont
from openpyxl.comments import Comment
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sheet_style as st

Row = namedtuple("Row", "section element lauren content_map change research status notes",
                 defaults=("", "", "", "", "", ""))

ROWS = [
 Row("Hero", "Headline", "Well, here we all are.", "Welcome in."),
 Row("Hero", "Supporting line", "A very human kind of cosmic. Weekly online practice for the ordinary strangeness of being alive in a body, with other bodies.",
     "We are group of people who practice together weekly. We engage in movement, rest and conversations, without leaving any part of us at the door. The only aim is to feel more fully, not to fix, optimise or breathe away your feelings.",
     research="F01"),
 Row("Hero", "Buttons", "See what's on · Join the list", "See schedule", research="F16"),

 Row("Who it's for", "Heading", "Who's it for?", "Who is comos for\nCOSMOS is for anyone who has felt excluded or underserved by mainstream wellness spaces."),
 Row("Who it's for", "Intro", "People who'd rather get better at feeling than feel better.", research="F18"),
 Row("Who it's for", "Body", "More specifically, you might be one of us if:"),
 Row("Who it's for", "Bullet 1", "You want to move without anyone having opinions about what your body should look like while it does.", research="F04, F14"),
 Row("Who it's for", "Bullet 2", "You've been the only fat, queer, brown, disabled or chronically ill person in the room, and you'd like a different room.",
     "We are a queer-friendly and fat-positive community.", research="F04, F06"),
 Row("Who it's for", "Bullet 3", "You need a dance and a lie-down, sometimes in the same hour.", research="F03"),
 Row("Who it's for", "Bullet 4", "You think yoga was always political, and you're tired of being told it isn't.", research="F03"),
 Row("Who it's for", "Bullet 5", "You like your depth with jokes in it.", research="F03"),
 Row("Who it's for", "Bullet 6", "You've finished a training, left a community or outgrown a studio, and you miss practising with other people.", research="F03, F11"),
 Row("Who it's for", "Bullet 7", "You're sick of thinking your way through life and keen instead to try some being."),
 Row("Who it's for", "Bullet 8", "You're new to all of this and just curious. Join us – there's nothing you need to understand before you get stuck in.",
     "We are open to people with a somatic practice and to curious newcomers."),
 Row("Who it's for", "Who it isn't for", "If you're after a workout, a quick fix or a guru, we will disappoint you. Lovingly, but thoroughly.", research="F14"),

 Row("What's on", "Heading", "What's on", "Class schedule"),
 Row("What's on", "Intro line", "One practice a week, live on Zoom, plus seasonal gatherings. Drop in, or get a membership.",
     "Sessions are held online by Ami and Lauren, on regular weekly basis.", research="F13, F17"),
 Row("What's on", "Class cards", "",
     "Cards listing each type of regular class, when they happen (e.g. every thursday at 6pm) and short descriptions for each",
     "Gap", "F17", "Open"),

 Row("Testimonials", "Heading", "What people say", "Testimonials or proof"),
 Row("Testimonials", "Quotes", "[Testimonials: Lauren and Ami to supply.]", change="Gap", research="F05", status="Open"),

 Row("Who's holding this", "Heading", "Who's holding this", "Who is behidn cosmos / who are your teachers"),
 Row("Who's holding this", "Intro line", "Two people, both a bit strange, neither of them your guru.", research="F05"),
 Row("Who's holding this", "Bios", "[Lauren's bio and Ami's bio: to follow.]",
     "Plenty of space to talk about each of your backgrounds, ethos, qualifications, and interests.", "Gap", "F05", "Open"),

 Row("How this is different", "Heading", "How this is different", "How is somatic movement different from traditional yoga"),
 Row("How this is different", "Intro 1", "\"Somatic\" just means the body as you feel it from the inside, not as it looks from the outside. Most classes tell you what to do with your body, and we're more interested in what it's already doing.", research="F02, F08"),
 Row("How this is different", "Intro 2", "We've nothing against a good vinyasa, but this is a different thing."),
 Row("How this is different", "Table row 1", "The teacher demonstrates and you copy.\nWe offer a structure and you explore it. Ignoring us is a valid option.",
     "We as facilitators will guide you with curiosity and options instead of claiming to know your body better than you do.", research="F10"),
 Row("How this is different", "Table row 2", "There's a right way for the shape to look.\nThere's what you notice. That's the whole game."),
 Row("How this is different", "Table row 3", "Rest is for when you can't keep up.\nRest is practice. Lie down whenever you like.",
     "Emotions, rest, and all levels of intensity all belong: you can move, pause, feel the full extent of how you feel, turn the cameras off midway through, or and adapt each practice to where you are in that particular moment, regardless of the type of class.", research="F03"),
 Row("How this is different", "Table row 4", "The goal is to feel calmer.\nThe goal is to feel more: the joy, the rage, the grief and the boredom too.",
     "The focus of our classes is on feeling more fully, rather than weight loss, or getting fitter, calmer or more regulated.", research="F03"),
 Row("How this is different", "Table row 5", "Your body is a project.\nYour body is where your life is happening.", "Your body is not a project."),
 Row("How this is different", "Table row 6", "\"All bodies welcome\" is on the poster.\nInclusion is how our sessions are built. [See access notes.]",
     "If you are queer, fat, disabled, chronically ill, and your body has been racialised, your presence is integral to this community. Your are not an afterthought.",
     research="F04"),
 Row("How this is different", "Table row 7", "Nobody mentions politics.\nWho gets to be in the room is political. We'd rather say so.", research="F03, F12"),
 Row("How this is different", "Closing line", "We're not here to fix you. You're not broken, and under no illusion of being \"further ahead\" than you.",
     "Nothing about you needs to be fixed, hidden, or left outside.", research="F15"),

 Row("What actually happens", "Heading", "What actually happens", "What to expect"),
 Row("What actually happens", "Intro", "You book, we send you a Zoom link, and you turn up as you are, in whatever you're wearing.",
     "Some tips on what classes are like, how to prepare (if at all), and how people might be feeling afterwards.", research="F09"),
 Row("What actually happens", "The practices", "[to be added]", change="Gap", research="F17", status="Open"),
 Row("What actually happens", "In every session 1", "A facilitator guides, and offers options all the way through. You choose what to take.", research="F10"),
 Row("What actually happens", "In every session 2", "Your camera can be on or off.", research="F09, F11"),
 Row("What actually happens", "In every session 3", "You can rest, leave, come back, change your mind or do your own thing.", research="F09"),
 Row("What actually happens", "In every session 4", "Nobody will ask you to perform, share or be \"good\" at anything.", research="F09, F11"),
 Row("What actually happens", "In every session 5", "Sessions last about [60 to 75] minutes, and we'll always tell you the session length beforehand.",
     change="Gap", research="F17", status="Open", notes="Session length to confirm."),
 Row("What actually happens", "What you'll need", "A bit of floor, something comfortable to wear, water and a blanket. A door that closes is nice, but a cat or child walking through is also fine.", research="F03"),
 Row("What actually happens", "A fair warning", "You might feel things. Sometimes that might be joy or peace, and sometimes it'll be less comfortable. Both ends of the spectrum are welcome here. This is practice, and while it can be therapeutic, it's not therapy.", research="F11, F15"),

 Row("Price and access", "Access", "[Access statement: Lauren and Ami to write.]", change="Gap", research="F04, F16", status="Open"),
 Row("Price and access", "Price", "[Drop-in price] · [Concession price, no questions asked] · [First session free?]", change="Gap", research="F12, F16", status="Open"),
 Row("Price and access", "Pricing explanation", change="Gap", research="F12", status="Open",
     notes="Lauren asked on 12 Nov for a fuller explanation of the tiers: who each is for and why. She's sending the breakdown."),

 Row("Our roots", "Heading", "Where this comes from", "Our roots"),
 Row("Our roots", "Lineage", "[Name lineage and teachers here: Lauren to write.]",
     "While COSMOS practice is non-dogmatic, it has its roots in nondual Śaiva tradition from Kashmir: every body, sensation, emotion and difference is an expression of consciousness. Difference is therefore honoured.",
     "Gap", "F07", "Open"),
 Row("Our roots", "Body 1", "In this view, your body isn't an obstacle on the way to something higher. It's consciousness itself, moving and feeling and taking part. Nothing is outside it: not the awkward feelings, not the tired days, and not the bodies that other rooms forgot to make space for.", research="F07"),
 Row("Our roots", "Body 2", "That's why we practise the way we do. If nothing is left out of the whole, nobody gets left out of the room."),
 Row("Our roots", "Body 3", "It also doesn't mean we're all the same. Difference is how life shows up, so we'd rather honour it than smooth it over."),
 Row("Our roots", "Body 4", "You don't need to know or believe any of this to join in. The practice does the explaining.", research="F07"),

 Row("FAQ", "Questions and answers", change="Gap", research="F09, F17", status="Open",
     notes="Separate page in the content map. Francesco to draft."),
 Row("Microcopy", "Free first session button", change="Gap", research="F12", status="Open",
     notes="Agreed on the 12 Nov call as an always-visible call to action."),
 Row("Microcopy", "Email sign-up, with separate consent for each founder's list", change="Gap", status="Open",
     notes="Must-have in the kickoff questionnaire."),
 Row("Microcopy", "Contact line for organisations", change="Gap", status="Open",
     notes="Must-have in the kickoff questionnaire."),
 Row("Footer", "Music playlist", "",
     "Music playlist /feature\nI love how you incorporate music into class and I want to find a way to feature either playlists (copied across all major streaming platforms) or an embedded music plugin/block that allows people to play music directly from within the site (might be tricky to implement but I will give it my best).\nThis won't be placed after the footer. I simply placed this block here as it's a floating/secondary element that does not influence the flow of information."),
]

ITALIC = InlineFont(rFont=st.FACE, sz=10, i=True, color=st.INK)
PLAIN = InlineFont(rFont=st.FACE, sz=10, color=st.INK)


def verbatim(text, exact):
    """Swap each line for the doc's exact wording, then turn *x* into italics."""
    lines = [exact.get(st.norm(part), part) for part in text.split("\n")]
    raw = "\n".join(lines).replace("\\[", "[").replace("\\]", "]")
    if "*" not in raw:
        return raw
    parts = re.split(r"\*([^*]+)\*", raw)
    return CellRichText(*[TextBlock(ITALIC if i % 2 else PLAIN, p) for i, p in enumerate(parts) if p])


def build(out_path, doc_path):
    exact = {st.norm(l): l for l in st.doc_copy_lines(open(doc_path, encoding="utf-8").read())}
    wb = Workbook()
    ws = wb.active
    ws.title = "Copy edits"
    ws.sheet_view.showGridLines = False
    st.write_header(ws, 1, st.COPY_COLUMNS)
    ws["D1"].comment = Comment("Taken verbatim from 'COSMOS | homepage copy V1' on 18 Nov 2026, 13:00.", "Francesco")
    ws["E1"].comment = Comment("Francesco's Octopus content map, captured 18 Nov 2026, placed beside the line it covers.", "Francesco")
    ws["I1"].comment = Comment("IDs refer to the Summary tab of 'COSMOS | audience and competitor research'.", "Francesco")

    for n, row in enumerate(ROWS, 1):
        values = [n * 10, row.section, row.element, verbatim(row.lauren, exact) if row.lauren else "",
                  row.content_map, "", row.change, row.notes, row.research, row.status]
        for i, val in enumerate(values, 1):
            c = ws.cell(n + 1, i, val if val != "" else None)
            st.style_body(c)
        if row.research:
            c = ws.cell(n + 1, st.COPY_COLUMNS.index("Research") + 1)
            c.hyperlink, c.font = st.RESEARCH_URL, st.LINK

    for name, allowed in st.DROPDOWNS.items():
        letter = get_column_letter(st.COPY_COLUMNS.index(name) + 1)
        dv = DataValidation(type="list", formula1='"' + ",".join(allowed) + '"', allow_blank=True)
        dv.add(f"{letter}2:{letter}1000")
        ws.add_data_validation(dv)

    widths = [7, 20, 22, 48, 40, 48, 14, 34, 12, 11]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "D2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(widths))}{len(ROWS) + 1}"
    wb.save(out_path)
    return len(ROWS)


if __name__ == "__main__":
    print("rows", build(sys.argv[1], sys.argv[2]))
