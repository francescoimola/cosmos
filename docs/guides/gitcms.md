# GitCMS: what it can and can't do

Lauren and Ami edit content in GitCMS (ADR 10). The config lives in `.gitcms/`; `.gitcms/AGENTS.md` explains its layout. Facts below come from https://gitcms.dev/docs, read on 7 December 2026.

## Limits to design around

- `text` holds one line. Paragraphs need `richtext`.
- No cap on a collection's entries, no minimum or maximum on list items, and no way to stop editors creating, deleting, adding or removing. The build checks limits instead (ADR 12).
- No hidden or read-only field option. To lock a value, leave it out of the config or keep it in code.
- Image fields have no alt text. Pair each with its own description field.
- Lists in site data (page files, site settings) can't be reordered in the editor. Lists in entry frontmatter can.
- Site data files may lose YAML comments on save (the docs don't say). Put guidance in a field's `description`, which editors see as help text.

## Not documented: confirm before relying on it

| Question | Answered by |
|---|---|
| Does `richtext` save Markdown or HTML, and does it keep `[title](url)` as typed? | #47 |
| Is each task a pull request, and does a failed check block publishing? | #54 |

When a ticket answers one, move it to the list above.
