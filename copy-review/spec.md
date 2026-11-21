# Cosmos copy review: spec

Status: built 18 November 2026 and corrected after review the same day. Both sheets are in the Cosmos Drive folder; the first versions are renamed "(superseded 18 Nov)".
Written 18 November 2026. Owner: Francesco Imola.

## Problem statement

Lauren and Ami have sent about 90% of the Cosmos homepage copy ("COSMOS | homepage copy V1", a live Google Doc that Lauren is still adding to). Francesco has to edit it by the evening of Thursday 19 November so that design and build can still hit a 1 December launch, ahead of the first session on 8 December.

Three things make this harder than an ordinary copyedit.

- The contract promised "audience and market research to figure out how to talk to your customers, learn what makes them say yes, and set yourself apart from bland industry language". The planned audience survey was dropped by the client, so until today the only evidence was the client's own kickoff answers, a customer journey map made mostly of guesses, and the HARA discovery brief. Checking the copy against those mostly checks it against itself.
- Lauren and Ami are clear about what they dislike and less clear about what they like, so edits need to be easy to react to, line by line.
- The copy is genuine but often tells rather than shows, and the parts Vera checks first (practices, access, prices, bios, lineage, testimonials, FAQ) are still placeholders.

Francesco also needs the research to be visible without producing a formal report, both for his own confidence that the contract line was delivered and as a record of the Groundwork method.

## Solution

Two linked Google Sheets in Francesco's Cosmos Drive folder.

1. **Cosmos copy edits.** One tab. Every element of the homepage copy is a row, with Lauren and Ami's line, Francesco's original content map line where one matches, and an empty column for Francesco's version. Dropdown chips mark the section, the type of change and the status. A research column links each edit to the evidence behind it. Rows can be reordered, added and annotated without restructuring anything.
2. **Cosmos audience and competitor research.** Private to Francesco for now and shareable later. It holds the competitor language audit and the voice-of-customer findings gathered on 18 November, with a source link on every row. It's styled with Vignelli restraint.

Francesco does the reordering, merging and splitting of sections himself in the wireframe. He writes his edits, FAQs and microcopy directly in the copy sheet and shares it with Lauren and Ami for approval.

## User stories

### Editing the copy

1. As Francesco, I want every line of Lauren and Ami's copy on its own row, so that I can edit and comment on each one without losing the original.
2. As Francesco, I want my content map wording next to theirs where it overlaps, so that I can spot where my earlier version might be stronger.
3. As Francesco, I want an empty "My version" column beside the original, so that I can write my edit next to what it replaces.
4. As Francesco, I want an Order column I can sort by, so that I can reorder sections and rows without cutting and pasting.
5. As Francesco, I want to insert a row between two others using a decimal order number, so that I can add new bits to a section in place.
6. As Francesco, I want a Section chip on every row, so that I can filter to one section while I work on it.
7. As Francesco, I want a Change chip with Cut, Tighten, Clarify, Show don't tell, New, Gap and Expand, so that the type of each edit is visible at a glance.
8. As Francesco, I want rows I leave untouched to have no change type, so that it's obvious what I haven't changed.
9. As Francesco, I want a free Notes column, so that I can explain a change or leave a question for Lauren and Ami.
10. As Francesco, I want a Research column that links to the matching row in the research sheet, so that my reasoning is one click away without me writing it out each time.
11. As Francesco, I want the missing pieces (practices, access statement, prices and pricing explanation, bios, lineage, testimonials) as rows marked Gap, so that what's outstanding sits in the same view as the copy.
12. As Francesco, I want FAQ and Microcopy sections in the same tab, so that my new copy lives with the rest and goes through the same approval.
13. As Francesco, I want to draft FAQs from the journey map's booking pain points and the voice-of-customer findings, so that the FAQ answers what people actually worry about.
14. As Francesco, I want to change the wording of a chip list later without breaking existing rows, so that the sheet can evolve during the edit.

### Reviewing and approving

15. As Lauren, I want to read the original and the suggested version side by side, so that I can react quickly without comparing two documents.
16. As Lauren, I want a Status chip (Open, Agreed, Rejected) on each row, so that I can give feedback in my own time or talk Francesco through it in person.
17. As Ami, I want to see which changes are cuts and which are additions, so that I can focus my feedback where it matters.
18. As Lauren, I want to see why a change was made, so that I can trust edits that come from our own research rather than taste.
19. As Francesco, I want the sheet to work when shared with comment or edit access, so that Lauren and Ami can respond in the sheet itself.

### Keeping in step with the live doc

20. As Francesco, I want each row to record the doc snapshot it came from, so that I know which version of Lauren's text I edited.
21. As Francesco, I want to ask Claude to compare the live doc against the sheet, so that new or changed lines appear as new rows flagged "changed since snapshot".
22. As Francesco, I want changed lines added rather than overwritten, so that I never lose an edit I've already made.

### Research

23. As Francesco, I want a Summary tab with the main findings in plain language, so that I can explain the research in a minute if asked.
24. As Francesco, I want a Competitors tab listing each offer reviewed, with hero line, price visibility, inclusion claims and whether each claim is backed by a specific, so that I can show where Cosmos stands apart.
25. As Francesco, I want a Phrases tab counting the industry language the offers share and showing where Cosmos copy uses it, so that I can cut bland language with evidence.
26. As Francesco, I want a What people say tab with short verbatim quotes, sources, themes, and whether each confirms or challenges the client's assumptions, so that edits rest on how Vera-like people actually talk.
27. As Francesco, I want a Search terms tab recording what Vera's searches return, so that I know whether search is a realistic channel at launch.
28. As Francesco, I want every quote marked "check before public use", so that nothing summarised by a tool reaches the site unchecked.
29. As Francesco, I want stable row IDs in the research sheet, so that links from the copy sheet keep working as rows are added.
30. As Francesco, I want the research sheet private to me but easy to share later, so that I can decide when it's polished enough for Lauren, Ami or Will.
31. As Francesco, I want the research sheet to read as a clean, restrained document, so that it looks considered if I do share it.

### Groundwork

32. As Francesco, I want this method on record (journey map, competitor audit, voice of customer, source-tagged copy edits), so that I can reuse and price it as part of the Groundwork offer.

## Implementation decisions

- **Two files, both Google Sheets** in Francesco's Cosmos Drive folder (the folder containing the customer journey map report). Copy sheet name: "COSMOS | copy edits". Research sheet name: "COSMOS | audience and competitor research".
- **Build order: research sheet first,** so its ID and tab IDs exist for the links from the copy sheet.
- **Copy sheet, one tab, columns in this order:** Order, Section, Element, Lauren and Ami, Content map, My version, Change, Notes, Research, Status. The snapshot date (18 Nov 2026, 13:00) is recorded in a note on the "Lauren and Ami" header rather than in its own column.
- **Section values:** Hero, Who it's for, What's on, Testimonials, Who's holding this, How this is different, What actually happens, Price and access, Our roots, FAQ, Microcopy, Footer (for the music playlist block in the content map). Lauren's sections map onto these. Price and access are split out of "What to expect" as their own rows but keep their original order numbers; Francesco does any reordering himself.
- **Change values:** Cut, Tighten, Clarify, Show don't tell, New, Gap, Expand. Blank means unchanged.
- **Status values:** Open, Agreed, Rejected. Default is Open for Gap, New and edited rows, blank otherwise.
- **Chips:** implemented as data validation dropdowns from a list, with no colours. Francesco can switch the display to chips, and add muted colours to Change and Status, in Sheets (Data validation, Advanced options).
- **Prefilled by Claude:** Order, Section, Element, Lauren and Ami (verbatim, curly quotes and italics kept), Content map, and Gap rows for every placeholder in the doc, for the pricing explanation Lauren asked for on 12 Nov, and for the kickoff must-haves with no copy yet (FAQ, free first session button, email sign-up consent, organisations contact line). These Gap rows are empty: they name what is missing, not what it should say. Research links are prefilled only where a research finding plainly bears on a row. My version, Change (except Gap) and Notes are left empty for Francesco. No edits are pre-written unless asked.
- **Content map matching:** a content map line goes on the same row as Lauren's line only where they clearly cover the same point. Content map lines with no match go in as their own rows with blank "Lauren and Ami".
- **Order numbering:** integers in steps of 10 (10, 20, 30) so Francesco can insert rows without decimals for a while.
- **Research sheet tabs:** Summary, Groups, What people say, Competitors, Phrases, Search terms (hidden). Francesco removed the Assumptions check tab after round two. Round three removed the process columns listed in methodology section 9. Each row has a stable ID (F01, GR01, C01, P01, Q001, S01). Row 1 of each tab is a subtitle, row 2 the header, and the IDs start on row 3.
- **Links:** every ID row is a named range (`id_F01`, range ID `nr_f01`). The copy sheet's Research cells and the Summary tab's Evidence cells link to `#rangeid=nr_…`, so a link jumps to its row and keeps working after rows move. See methodology section 8.
- **Research data sources:** the competitor audit and voice-of-customer files produced on 18 November, plus the content map captured from Octopus the same day. No new research is added at build time.
- **Research styling (Vignelli Canon):** one sans typeface (Arial, the Helvetica-metric face Sheets has), two sizes (20 for tab titles, 10 for everything else), black text on white, one accent colour for tab titles and header rules only, links in black underlined, a thin blue rule under headers and hairline grey rules between rows, flush left, wrapped text, frozen header row, generous column widths, no fills, no emoji, no bold except headers. Copy in British English, plain, with no em dashes.
- **Copy sheet styling:** the same restraint, with chip colours kept muted and limited to the Change and Status columns.
- **Sync workflow:** Lauren's doc stays live. When Francesco asks, Claude reads the doc, compares it line by line with the "Lauren and Ami" column, and appends new or changed lines as rows with Notes set to "changed since snapshot" and the new snapshot date. Existing rows are never overwritten.
- **Sharing:** both sheets start private to Francesco. Sharing is his call and done by him.
- **Delivery:** Francesco's edits go back on Thursday 19 November in the evening, in the sheet and in a working wireframe.

## Testing decisions

There is no code here, so "tests" are checks on the delivered sheets, made at the highest level: what Francesco and Lauren actually see.

- **Completeness:** every line of copy in Lauren's doc as of the snapshot appears exactly once in the "Lauren and Ami" column, line by line, not as a substring.
- **Content map coverage:** every content map line, section titles included, appears exactly once.
- **Gaps:** every placeholder in square brackets in the doc has a Gap row.
- **Sort safety:** Order values are numeric and unique, and there are no merged cells, so sorting keeps rows intact.
- **Chips:** each dropdown column accepts only its listed values, and the values render as chips or dropdowns.
- **Links:** every ID cited in a Research or Evidence cell has a named range, and the range sits on the row whose column A holds that ID. Checked on 18 November: all 263 ranges matched.
- **Research integrity:** every quote row has a URL and a check status (verified, not verified, or wording differs), the row count matches `research/round2/final_quotes.json`, and every ID cited in Summary or the copy sheet exists.
- **Style:** a visual check of the research sheet against the styling rules above, with a screenshot of each tab reviewed before handover.
- **Prior art:** the source-tagged evidence approach mirrors the customer journey map report, which also marked guesses and gaps explicitly.

## Out of scope

- Writing Francesco's edits, FAQs or microcopy (he writes them, with Claude available for critique on request).
- Reordering, merging or splitting sections for the layout (done by Francesco in the wireframe).
- The wireframe, design and build.
- Sharing either sheet with Lauren, Ami or Will.
- Automatic, scheduled syncing with the doc (sync is on request only).
- A standalone research report or presentation.
- Checking the 27 Reddit quotes and the 2 "wording differs" quotes against their pages (Francesco spot-checks these; Reddit was blocked for Claude).
- Acknowledging in the copy that both founders are white (Francesco chose to leave this for now).

## Further notes

- Main research findings to carry into the edits:
  - No UK online studio was found serving queer, fat and disabled people together.
  - thefeels.center (the client's benchmark) is an in-person studio in Stockholm from the same Authentic Flow lineage, with a definition of somatics very close to Cosmos's.
  - Cosmos is distinctive on politics, "feel more", "ignoring us is valid", the anti-guru line, humour and "not therapy".
  - "Inclusion is how our sessions are built" has nothing specific behind it yet. Every competitor names its teachers.
  - People say "safe", "choice", "no pressure" and "no judgement" far more than "inclusive". The brief rules out calling the space safe, so that word belongs in the reasoning, not the copy.
  - Spiritual talk and chanting put people off more than wellness clichés do, so the roots section and FAQ should say plainly what does and doesn't happen.
  - "Somatic" draws doubt as a buzzword. The existing "Somatic just means..." line helps.
  - First-session unknowns to answer: cameras, being named or corrected, crying, lying down, no touch.
- Lauren's comment on "get better at feeling than feel better": the likely source is Albert Ellis, *Feeling Better, Getting Better, Staying Better* (2001). The Cosmos line reverses it rather than copying it, but it echoes therapy language.
- Still open on the wider project: confirm 1 December in writing as the Groundwork delivery date.
