# GitCMS: what it can and can't do

Lauren and Ami edit content in GitCMS (ADR 10). The config lives in `.gitcms/`; `.gitcms/AGENTS.md` explains its layout. Facts below come from https://gitcms.dev/docs, read on 7 December 2026.

## Limits to design around

- `text` holds one line. Paragraphs need `richtext`.
- No cap on a collection's entries, no minimum or maximum on list items, and no way to stop editors creating, deleting, adding or removing. The build checks limits instead (ADR 12): list limits with `limitedList` in `src/content.config.ts`, collection counts in `src/lib/collections.ts`, which pages must use to load those collections.
- No read-only field option. To lock a value, leave it out of the config or keep it in code. The config format (create-gitcms 0.5.0) does accept `hidden: true` on a field, but the docs don't describe it, so it isn't relied on.
- Image fields have no alt text. Every photo in the schema is built with `photo()` in `src/content.config.ts`: an object holding the image, its required description (`alt`) and its focus points. In the config, each is an `object` field with the same four fields.
- String lists (`- "…"`) are generated as `multiselect` tag pickers, which freeze the current lines as options. Model them as lists of objects with one field (`- text: "…"`) instead.
- Fields take `label`, `description` (shown as help text), `required` and `hidden`. `text` and `title` also take `maxLength`, `text` takes `pattern`, `richtext` takes `minLength` and `maxLength`, and `number` takes `min`, `max` and `integerOnly`. A collection takes a `description` too: the only place to explain its Markdown body, which has no label of its own.
- An emptied field may be saved as `""`. Optional fields in the schema read an empty string as unset.
- New uploads are saved as root-relative paths (`/src/assets/images/photo.jpg`, from `media` in `config.jsonc`). Astro's `image()` resolves these as well as the relative paths already in the content (checked with a build in #48).
- A field left out of the config is kept as it is when an editor saves: GitCMS's own site guide says site data files are "JSON views of part of a data file", written back with the file's formatting kept. That is how the navigation lists, the site name and Francesco's credit stay locked in `src/data/site.json`, and `linkName` in the question groups. Check a diff after the first edit to confirm.
- Config changes (labels, help text, fields) reach the editor only once they are on `main`, the site's configured branch. A branch can't preview them.
- Lists in site data (page files, site settings) can't be reordered in the editor: new items go to the end. Lists in entry frontmatter can. So a list the client needs to reorder goes in an entry, as the music player's tracks do (#51).
- Site data files may lose YAML comments on save (the docs don't say). Put guidance in a field's `description`, which editors see as help text.
- `richtext` saves Markdown (tested in #47). Paragraphs are separated by a blank line, a toolbar link saves as `[text](url)`, and bold saves as `**text**`. Markdown typed by hand is escaped: `[title](url)` saves as `\[title]\(url)`, so it isn't a link. Editors make links with the toolbar's link button. The toolbar may tidy the address (`https://example.com` saved as `https://example.com/`), and it refuses anything that isn't a web address, such as a bare name like `support-resources` (Francesco, 7 December 2026). So links in rich text are full addresses: the site has no named links.
- The site renders rich text with `src/lib/answer-text.ts` (through `AnswerText.astro`): paragraphs, links, bare email addresses and emphasis. An escaped character shows as written, headings, bullets and quotes are flattened to their text, and images are dropped.
- Which fields are rich text: free-standing paragraphs. Headings, button wording, short lines and texts inside a designed slot (testimonial quotes, comparison cells, tier descriptions, list items, Lineage) are `text`, decided with Francesco on 7 December 2026.
- Submitting a task opens a pull request from a `gitcms-draft-<task>` branch, by the GitCMS app (seen in #47). Netlify builds a deploy preview for it.
- A draft that breaks a limit (ADR 12) fails its deploy preview: the `netlify/wearecosmos/deploy-preview` status reports failure, and the deploy log shows the limit message where the build stops, not at the top (tested in #54).
- On a task with a failed preview, Checks shows "Preview failed" and "CI 0/4" with a link for each Netlify check, a line above the title names one of them ("'Header rules - wearecosmos' failed"), and the limit message isn't shown. The Publish button still looked enabled to the site owner. GitHub's links for these checks go to the Netlify deploy page. Where GitCMS's links lead, and whether someone without a Netlify login can read the log, wasn't checked.
- The GitCMS app also commits straight to `main`, outside any task: editorial rules (`CONTENT.md`) are saved this way. No status check was seen on commits to `main` (7 December 2026), so a rule that requires one would probably refuse those saves.

## Not documented: confirm before relying on it

| Question | Answered by |
|---|---|
| Does a failed check block publishing a task? | Not tested, and no ticket plans to: #54 stopped before pressing Publish. Assume it doesn't (ADR 12, amendment). |

When a ticket answers one, move it to the list above.
