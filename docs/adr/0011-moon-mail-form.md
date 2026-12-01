# 11. Moon mail: our own form posting to Kit

Status: accepted, 29 November 2026; amended 1 December 2026 (the modal is now the Side panel)

"Get our moon mail" opens the Side panel, a modal dialog also used by the Session type panel, holding our own HTML form, which posts to Kit (`https://app.kit.com/forms/10242133/subscriptions`, from the original embed in `archive/kit-embed-original.html`). We don't load Kit's `ck.5.js`, so the styling is entirely ours and there's no third-party script.

To keep an inline success message, a small script submits the form with `fetch` and shows our own message on success. Kit's own script posts to the same endpoint from any site, so it should accept this; confirm it at build time. Without JavaScript, the form posts normally and Kit shows its success page. If the `fetch` route doesn't work, Lauren (who manages the Kit account) sets Kit to redirect to a thank-you state on our site.
