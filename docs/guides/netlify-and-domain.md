# Put the site on Netlify and connect the domain

The domain is `wearecosmos.co.uk`. It stays registered at Squarespace, and **its DNS and nameservers stay there too**. Only the website records change.

Email runs on Google Workspace (bought through Squarespace). This guide doesn't touch the email records.

**Why the nameservers stay:** moving them to Netlify DNS should keep email working if every record is copied correctly. But Netlify works without the move, and a missed or mistyped record could break email.

Before you start, check that the code is pushed to GitHub (`francescoimola/cosmos`, branch `main`).

Netlify's labels may differ slightly from the ones below.

---

## Part 1: Create the website project

1. Go to https://app.netlify.com/start and log in.
2. Choose **GitHub**, allow access if asked, and pick **francescoimola/cosmos**.
3. Fill in:
   - Project name: for example `wearecosmos` (this sets the `….netlify.app` address)
   - Branch to deploy: `main`
   - Base directory: leave empty
   - Build command: `pnpm run check` (set in `netlify.toml`, which overrides this field)
   - Publish directory: `dist`
   - Environment variables: key `NODE_VERSION`, value `22`
4. Deploy and wait for it to finish.
5. **Check the deploy log installs with pnpm** (look for `pnpm install`). Keep `pnpm-lock.yaml` as the only lockfile.
6. Open the `….netlify.app` address. Check that all the pages load.

## Part 2: Add the domain in Netlify

**Stop here until the site is ready to be public** (see `docs/launch-checklist.md`) **and Lauren and Ami confirm the current redirect can end.** On 30 November 2026 the domain redirected to `thewolfandthewildthing.com` through Squarespace. Parts 2 and 3 put the new site on the real domain, replacing anything Squarespace shows there now.

1. In the project, open **Domain management** and click **Add a domain**, then **Add a domain you already own**.
2. Enter `www.wearecosmos.co.uk`. Netlify adds `wearecosmos.co.uk` too.
3. Choose **external DNS**. Don't switch to Netlify DNS: that would move the nameservers.
4. Make `www.wearecosmos.co.uk` the **primary domain**. Netlify recommends a `www` primary domain with external DNS.
5. Click **Pending DNS verification** next to each domain to see the records Netlify wants. If they differ from Part 3, or include an extra record, follow Netlify.

## Part 3: Change the website records in Squarespace

1. In Squarespace, go to **Domains** → `wearecosmos.co.uk` → **DNS**.
2. **Screenshot the whole page, top to bottom.** This is your way back.
3. Send a test email to and from `hello@wearecosmos.co.uk`, so you know it works before the change.
4. Delete the **Squarespace Defaults** preset (the bin icon). It holds four `A` records, the `www` `CNAME` and an `HTTPS` record, all pointing at Squarespace. The `HTTPS` record has to go as well, or some browsers may still be sent to Squarespace.
5. **Delete nothing else.** Keep these presets:
   - **Google Workspace** (five `MX` records: this is what delivers email)
   - **Google Workspace Verification** (`TXT`)
   - **Domain Connect to Google** (`TXT`)
   - **Squarespace Domain Connect** (`CNAME` `_domainconnect`)
6. Add two custom records. Keep the default TTL.

   | Type | Name | Data |
   | --- | --- | --- |
   | `A` | `@` | `75.2.60.5` |
   | `CNAME` | `www` | your project's `….netlify.app` address, without `https://` |

   Netlify prefers an `ALIAS` record to `apex-loadbalancer.netlify.com` for `@`. If Squarespace offers `ALIAS`, use that in place of the `A` record.

7. Wait. It often takes a few hours (the old records had a 4 hour TTL), and can take a full day.

## Part 4: Check it works

1. In Netlify, **Domain management** → **HTTPS** should show a certificate. Netlify creates and renews it automatically.
2. Open `https://www.wearecosmos.co.uk`. The site should load with a padlock.
3. Open `wearecosmos.co.uk`. It should redirect to the `www` address.
4. Send a test email to and from `hello@wearecosmos.co.uk` again.
5. If you created a Cloudflare project for this site earlier, delete it so it stops building.

If something goes wrong, remove your two new records and restore the old ones. **Add preset** should offer the Squarespace Defaults again. If not, add these by hand:

- `A` `@`: `198.185.159.144`, `198.185.159.145`, `198.49.23.144`, `198.49.23.145`
- `CNAME` `www`: `ext-sq.squarespace.com`
- `HTTPS` `@`: `1 . alpn="h2,http/1.1" ipv4hint="198.185.159.144,198.185.159.145,198.49.23.144,198.49.23.145"`

## Email authentication (separate from the website move)

A public DNS lookup on 30 November 2026 found **no SPF record, no DMARC record and no DKIM key at Google's default name** (`google._domainkey`). Email can arrive without them, but mail sent from the domain is more likely to be marked as spam or rejected. Adding them doesn't depend on Netlify.

1. **List everything that sends email as `@wearecosmos.co.uk`** (Google Workspace, plus any newsletter, booking or form service). Each one may need adding.
2. **SPF:** if Google is the only sender, add one `TXT` record, name `@`, data `v=spf1 include:_spf.google.com ~all`. A domain must have only one SPF record, so other senders go in the same one.
3. **DKIM:** in https://admin.google.com, go to **Apps** → **Google Workspace** → **Gmail** → **Authenticate email**. Generate the key, add the `TXT` record it shows in Squarespace, then click **Start authentication**.
4. **DMARC:** once SPF and DKIM work, add one. Google's admin help explains how to start with a monitoring-only policy.

## Free plan limits

These apply to Netlify's credit-based Free plan. Check [current pricing](https://www.netlify.com/pricing/), checked 30 November 2026.

- 300 credits a month, with a hard limit. **When they run out, every project on the account is paused** until more are available.
- Each production deploy costs 15 credits, so at most 20 a month, less what visitor traffic uses. Bandwidth and requests cost credits too.
- Deploy previews and branch deploys cost nothing.

Netlify's [announcement of the Free plan](https://www.netlify.com/blog/introducing-netlify-free-plan.md) says you can deploy commercial projects on it. The [subscription agreement](https://www.netlify.com/legal/self-serve-subscription-agreement.md) and [acceptable use policy](https://www.netlify.com/legal/acceptable-use-policy.md) (both last updated 4 November 2026) showed no ban on commercial use in a search. The agreement does let Netlify change or end the Free plan, or remove a site on it, at any time (section 5.1).

Every push to `main` is a production deploy. That includes GitCMS edits (ADR 10) once they reach `main`. GitCMS's docs, checked 30 November 2026, describe two [publishing modes](https://gitcms.dev/docs/getting-started/configuration):

- **Review before publish** (the default): each task's drafts stay on their own branch (`gitcms-draft-<number>`) until published. Keep this one.
- **Direct publish:** every save goes to `main`, so expect each save to cost a production deploy.

The docs don't say how many commits publishing a task adds to `main`. Test one edit and count the deploys before Lauren and Ami start editing. The repo is public, so anyone can read draft branches.

## Moving the site later

Decided 7 December 2026: the site stays on its current Netlify Free team for now. That team's credits are shared with other projects, so a move into an account Lauren and Ami own is expected at some point, either when the shared allowance becomes a problem or in a month they book. Allow about two days. Facts below were read on 7 December 2026, so check them again before starting.

### Where it could go

| Destination | Domain settings (DNS) | Who can log in |
|---|---|---|
| Their own Cloudflare, free (preferred) | Move to Cloudflare | Each person invited, with their own login |
| Their own Netlify Free | Stay at Squarespace | One person only |
| Their own Netlify Personal, $9 a month | Stay at Squarespace | One person only |
| Their own Netlify Pro, $20 a month | Stay at Squarespace | Unlimited members |

- **Cloudflare Pages** allows [500 builds a month](https://developers.cloudflare.com/pages/platform/limits/) on its free plan. A bare domain such as `wearecosmos.co.uk` [needs its nameservers at Cloudflare](https://developers.cloudflare.com/pages/configuration/custom-domains/). Members are [invited by email](https://developers.cloudflare.com/fundamentals/manage-members/manage/); the page mentions no plan restriction. Check at the time whether to use Pages or Workers.
- **Netlify:** only [Pro adds members](https://www.netlify.com/pricing/). A project [transfers](https://docs.netlify.com/manage/projects/transfer-project/) directly only if the person moving it is also an Owner or Developer on the new team. Otherwise ask Netlify support, or create a new project and move the domain to it.
- **Code:** Cloudflare [doesn't list another person's GitHub account](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/), even for a repo shared with you, and two Netlify users [can't log in with the same GitHub account](https://docs.netlify.com/manage/accounts-and-billing/user-settings/). Plan to move the repo into a cosmos GitHub organisation, then reconnect GitCMS.
- **Not tested:** whether GitCMS Checks shows Cloudflare previews. The publishing safeguard (ADR 12) depends on it.

### Untangling Squarespace, Google Workspace and the domain

Optional, and worth doing at the same visit. Keep this order.

1. **Google Workspace billing.** If it's billed through Squarespace, [cancelling it there](https://support.squarespace.com/hc/en-us/articles/206542007-Cancel-your-Google-Workspace-subscription) hands the account to Google. Add billing in the Google Admin console within 7 days, or email is suspended. It can't be moved back. Check the account sign-in works before cancelling.
2. **DNS** to Cloudflare, if the site is going there.
3. **Domain registration** to another provider, if wanted. A `.co.uk` moves by changing its IPS tag: follow [Squarespace's `.uk` steps](https://support.squarespace.com/hc/en-us/articles/115013899008--uk-co-uk-and-org-uk-domains).

### Checklist

- [ ] Lauren and Ami agree to the destination, including any DNS move.
- [ ] On a copy, check hosting builds with `pnpm run check`, publishes `dist`, and GitCMS Checks shows the preview and a failed build.
- [ ] Choose a quiet time (a weekend, or fewer sessions) and let members know there may be a short break.
- [ ] Move the repo, then reconnect GitCMS.
- [ ] Set up the new hosting.
- [ ] Before changing nameservers: copy every DNS record, including the email ones, and [turn DNSSEC off](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/).
- [ ] Point the domain at the new hosting, then check the site, HTTPS and that email still arrives.
- [ ] Update this guide, `docs/guides/gitcms.md` (check names), `AGENTS.md` (hosting and DNS) and the hosting paragraph in `docs/handover-guide.md`.

## Site address

`astro.config.mjs` sets `site` to `https://www.wearecosmos.co.uk`. GitCMS needs it, and so do the share links.

## Sources

- [Add a new project](https://docs.netlify.com/start/add-new-project/)
- [Manage dependencies](https://docs.netlify.com/build/configure-builds/manage-dependencies/)
- [Add a domain](https://docs.netlify.com/manage/domains/manage-domains/assign-a-domain-to-your-site-app/)
- [Configure external DNS](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/)
- [HTTPS](https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/)
- [How credits work](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/)
