# Cosmos copy review

Working files for editing the Cosmos homepage copy against the audience and competitor research (18 Nov 2026).

- `spec.md`: what the two sheets are for and how they work.
- Google Sheets (Cosmos Drive folder): "COSMOS | copy edits" and "COSMOS | audience and competitor research".
- `research/`: raw research (competitor audit, what people say), the content map, and the copy snapshot the sheet was built from.
- `scripts/`: the builders for both sheets and `test_copy_sheet.py`, which checks the copy sheet against the snapshot and content map.

Check a sheet (for example after exporting it from Google as .xlsx):

    python3 scripts/test_copy_sheet.py copy.xlsx research/homepage-copy-v1-snapshot-2026-11-18.md research/content-map.txt

The scripts read research from `/home/claude/cosmos-research` and were run in a Claude session; change `SRC` in `build_research.py` to `research/` to run them locally.
