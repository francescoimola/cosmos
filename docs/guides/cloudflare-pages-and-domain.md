# Put the site on Cloudflare and connect the domain

Three parts, in this order. Wherever it says **your domain**, type the real domain, for example `example.com`, without `https://` or `www`.

The domain stays registered (and paid for) at Squarespace. Only its DNS moves to Cloudflare.

Before you start, check:

- The code is pushed to GitHub (`francescoimola/cosmos`, branch `main`).
- You know whether the domain sends or receives email (for example Google Workspace). If it does, take extra care in Part 2, step 2.

---

## Part 1: Create the website project

1. Go to https://dash.cloudflare.com and log in.
2. In the left menu, click **Workers & Pages**.
3. Click **Create**, choose the **Pages** tab, then **Connect to Git** (it may say "Import an existing Git repository").
4. Connect GitHub if asked, and pick the repository **francescoimola/cosmos**.
5. Fill in exactly:
   - Project name: `cosmos`
   - Production branch: `main`
   - Framework preset: `Astro`
   - Build command: `pnpm run build`
   - Build output directory: `dist`
   - Under **Environment variables**, add: name `NODE_VERSION`, value `22`
6. Click **Save and Deploy** and wait for it to finish.
7. Open the `https://cosmos-….pages.dev` address it shows. If the site loads, Part 1 is done.

## Part 2: Move the domain's DNS to Cloudflare

1. **Make a record of the current settings.** In Squarespace, go to **Domains**, click your domain, then **DNS**. Take a screenshot of every record on the page.
2. **Add the domain to Cloudflare.** In the Cloudflare dashboard, click **Add a domain** (on the home page), type your domain, and choose the **Free** plan. Cloudflare scans your existing records. Compare its list with your screenshot and add anything missing. **Any MX or TXT records must be there, or email stops working.**
3. Cloudflare now shows **two nameservers** (they end in `ns.cloudflare.com`). Keep this page open.
4. **Switch DNSSEC off in Squarespace** if it's on: **Domains** → your domain → **DNS** → **DNSSEC** → off. Skipping this can take the domain offline.
5. **Point Squarespace at Cloudflare.** Still in Squarespace: **Domains** → your domain → **DNS** → **Domain nameservers** → **Use custom nameservers**. Delete what's there, paste the two Cloudflare nameservers, and save.
6. **Wait.** Cloudflare emails you when the domain is **Active**. This usually takes under an hour, but can take up to 24.

If a Squarespace website is still live on this domain, it stops showing once this switch is complete. That's expected.

## Part 3: Connect the domain to the website

1. In Cloudflare, go to **Workers & Pages** → **cosmos** → **Custom domains**.
2. Click **Set up a custom domain**, type your domain, and click **Continue**, then **Activate domain**.
3. Do it again for `www.` plus your domain.
4. Wait until both show **Active**, then open `https://` plus your domain. The site should load with a padlock.

## Then tell Claude the domain

The domain goes into `astro.config.mjs` as `site`. GitCMS needs it, and so do the share links.
