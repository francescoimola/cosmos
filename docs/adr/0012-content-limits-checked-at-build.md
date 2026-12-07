# 12. Content limits are checked at build time

Status: accepted, 7 December 2026

GitCMS can't cap a collection's entries, stop editors creating or deleting entries, or stop them adding or removing list items; it has no read-only fields either. Some of the layout only works with a set number of items: three session types (the Sessions view), the FAQ and Access question groups (fixed by the information architecture), and several homepage and About lists.

We keep collections and lists as GitCMS models them, and the build checks the limits. A draft that breaks one fails its build with a plain message that names the field and the limit, so it can't be published and the live site stays as it was. (Publishing isn't known to be blocked: see the amendment below.) Each limited field also carries help text in GitCMS saying what the limit is and why, so the build check is the backstop, not the first warning.

The alternative was fixed slots: each limited item as its own field in a page file, so editors can't add or delete. It was rejected because lists in GitCMS page files can't be reordered, and because it bends the content model around one editor's limits.

## Consequences

- The limits live in the content schema, next to the fields they apply to. A collection's count can't be checked inside one entry's schema, so those counts (session types, question groups, the music player's one playlist) are checked where the collection is loaded, in `src/lib/collections.ts` (#49).
- Lifting a limit (a fourth session type, say) means a layout change and then raising the number in the schema: a developer job, by design.
- Soft limits, where the layout copes but looks best at a number (Lineage, music player tracks), are help text only, not build checks.
- No failure notifications are built. While a change is a draft, a failed build only means its preview fails, and the live site stays as it was.
- (No ruleset was added: see the amendment below.) Once broken content is published, the publishing branch itself fails to build, so every later edit also fails to appear until the extra item is removed. To stop that, a GitHub ruleset on `main` requires the Netlify deploy-preview check to pass before a GitCMS task can be published, with Francesco on the bypass list for his direct pushes. This depends on GitCMS tasks being pull requests, which is confirmed in the broken-draft test before handover. If they turn out not to be, the fallback is a process one: Francesco checks the commit status in GitHub or Netlify after Lauren and Ami's first edits, and the handover guide says plainly what a stuck build looks like and to message him.
- Lauren and Ami open the preview before publishing and message Francesco if it doesn't load or looks wrong (handover guide).

## Amendment, 7 December 2026: no ruleset, so publishing is not known to be blocked

This reopens the ruleset above. After the first part of the broken-draft test (#54), Francesco decided not to add it. No repository settings were changed.

- A draft that breaks a limit fails its deploy preview, and the live site stays as it was while it is a draft. GitCMS shows "Preview failed" under Checks, but not the build message.
- GitCMS's Publish button still looked enabled on that draft, seen as the site owner. It was not pressed, and nobody with the Editor role tried, so assume a broken draft can be published.
- The safeguard is the process fallback above, which now applies although tasks are pull requests, because there is no ruleset. Lauren and Ami don't publish when the preview has failed, and message Francesco. Francesco checks Netlify's deploys after their first edits: no status check was seen on commits to `main`, so GitHub may show nothing. The handover guide (#55) will say what a failed preview and a stuck build look like.
