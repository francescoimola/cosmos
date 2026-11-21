# Cosmos copy review

Working files for editing the Cosmos homepage copy against the audience and competitor research (18 Nov 2026).

- `spec.md`: what the two sheets are for and how they work.
- Google Sheets (Cosmos Drive folder): "COSMOS | copy edits" and "COSMOS | audience and competitor research".
- `research/`: raw research (competitor audit, what people say), the content map, and the copy snapshot the sheet was built from.
- `research/round2/`: round-two quotes, findings, alternatives and grouping. The live research sheet now reflects round two. The build scripts still produce the round-one sheet.
- `research/round3/`: text extracted from Francesco's saved pages, the new quotes, the evidence lists and the log of the writing pass.
- `methodology.md`: how the research was done, its biases, and what round two did (section 8).
- `scripts/`: the builders for both sheets and `test_copy_sheet.py`, which checks the copy sheet against the snapshot and content map.

Build (from this folder, needs `pip install openpyxl`):

    python3 scripts/build_research.py research.xlsx research
    python3 scripts/build_copy.py copy.xlsx research/homepage-copy-v1-snapshot-2026-11-18.md

Check both, for example after exporting them from Google as .xlsx:

    python3 scripts/test_copy_sheet.py copy.xlsx research/homepage-copy-v1-snapshot-2026-11-18.md research/content-map.txt research.xlsx research

`scripts/sheet_style.py` holds the shared look, the column and dropdown contract, and the research sheet's Drive ID that the copy sheet links to.
