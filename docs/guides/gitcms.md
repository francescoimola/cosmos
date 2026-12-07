# GitCMS: what it can and can't do

Lauren and Ami edit content in GitCMS (ADR 10). The config lives in `.gitcms/`; `.gitcms/AGENTS.md` explains its layout. Facts below come from https://gitcms.dev/docs, read on 7 December 2026.

## Limits to design around

- `text` holds one line. Paragraphs need `richtext`.
- No cap on a collection's entries, no minimum or maximum on list items, and no way to stop editors creating, deleting, adding or removing. The build checks limits instead (ADR 12).
- No read-only field option. To lock a value, leave it out of the config or keep it in code. The config format (create-gitcms 0.5.0) does accept `hidden: true` on a field, but the docs don't describe it, so it isn't relied on.
- Image fields have no alt text. Every photo in the schema is built with `photo()` in `src/content.config.ts`: an object holding the image, its required description (`alt`) and its focus points. In the config, each is an `object` field with the same four fields.
- String lists (`- "…"`) are generated as `multiselect` tag pickers, which freeze the current lines as options. Model them as lists of objects with one field (`- text: "…"`) instead.
- Fields take `label`, `description` (shown as help text), `required` and `hidden`. `text` and `title` also take `maxLength`, `text` takes `pattern`, `richtext` takes `minLength` and `maxLength`, and `number` takes `min`, `max` and `integerOnly`. A collection takes a `description` too: the only place to explain its Markdown body, which has no label of its own.
- An emptied field may be saved as `""`. Optional fields in the schema read an empty string as unset.
- New uploads are saved as root-relative paths (`/src/assets/images/photo.jpg`, from `media` in `config.jsonc`). Astro's `image()` resolves these as well as the relative paths already in the content (checked with a build in #48).
- A field left out of the config is kept as it is when an editor saves: GitCMS's own site guide says site data files are "JSON views of part of a data file", written back with the file's formatting kept. That is how the navigation lists, the site name and Francesco's credit stay locked in `src/data/site.json`, and `linkName` in the question groups. Check a diff after the first edit to confirm.
- Config changes (labels, help text, fields) reach the editor only once they are on `main`, the site's configured branch. A branch can't preview them.
- Lists in site data (page files, site settings) can't be reordered in the editor. Lists in entry frontmatter can.
- Site data files may lose YAML comments on save (the docs don't say). Put guidance in a field's `description`, which editors see as help text.
- `richtext` saves Markdown (tested in #47). Paragraphs are separated by a blank line, a toolbar link saves as `[text](url)`, and bold saves as `**text**`. Markdown typed by hand is escaped: `[title](url)` saves as `\[title]\(url)`, so it isn't a link. Editors make links with the toolbar's link button. The toolbar may tidy the address (`https://example.com` saved as `https://example.com/`).
- The site renders rich text with `src/lib/answer-text.ts` (through `AnswerText.astro`): paragraphs, links, bare email addresses and emphasis. An escaped character shows as written, headings, bullets and quotes are flattened to their text, and images are dropped. A named link such as `support-resources` is also recognised in the tidied form `https://support-resources/`, in case the link button changes it (see below).
- Which fields are rich text: free-standing paragraphs. Headings, button wording, short lines and texts inside a designed slot (testimonial quotes, comparison cells, tier descriptions, list items, Lineage) are `text`, decided with Francesco on 7 December 2026.
- Submitting a task opens a pull request from a `gitcms-draft-<task>` branch, by the GitCMS app (seen in #47). Netlify builds a deploy preview for it.

## Not documented: confirm before relying on it

| Question | Answered by |
|---|---|
| Does a failed check block publishing a task? | #54 |
| Does the link button keep a target that isn't a web address, such as `support-resources`? | Francesco, in the editor once #48 is merged. The renderer accepts `support-resources` and `https://support-resources/`; if the button saves anything else, or refuses it, add that form to `linkUrl` in `src/lib/answer-text.ts`. |

When a ticket answers one, move it to the list above.
