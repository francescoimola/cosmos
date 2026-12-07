# GitCMS: what it can and can't do

Lauren and Ami edit content in GitCMS (ADR 10). The config lives in `.gitcms/`; `.gitcms/AGENTS.md` explains its layout. Facts below come from https://gitcms.dev/docs, read on 7 December 2026.

## Limits to design around

- `text` holds one line. Paragraphs need `richtext`.
- No cap on a collection's entries, no minimum or maximum on list items, and no way to stop editors creating, deleting, adding or removing. The build checks limits instead (ADR 12).
- No hidden or read-only field option. To lock a value, leave it out of the config or keep it in code.
- Image fields have no alt text. Pair each with its own description field.
- Lists in site data (page files, site settings) can't be reordered in the editor. Lists in entry frontmatter can.
- Site data files may lose YAML comments on save (the docs don't say). Put guidance in a field's `description`, which editors see as help text.
- `richtext` saves Markdown (tested in #47). Paragraphs are separated by a blank line, a toolbar link saves as `[text](url)`, and bold saves as `**text**`. Markdown typed by hand is escaped: `[title](url)` saves as `\[title]\(url)`, so it isn't a link. Editors make links with the toolbar's link button. The toolbar may tidy the address (`https://example.com` saved as `https://example.com/`).
- Submitting a task opens a pull request from a `gitcms-draft-<task>` branch, by the GitCMS app (seen in #47). Netlify builds a deploy preview for it.

## Not documented: confirm before relying on it

| Question | Answered by |
|---|---|
| Does a failed check block publishing a task? | #54 |
| Does the link button keep a target that isn't a web address, such as `support-resources`? | #48 |

When a ticket answers one, move it to the list above.
