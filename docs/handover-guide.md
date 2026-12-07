# Editing the cosmos website

For Lauren and Ami. Most fields have a short note under them: read it before you change one.

**The one rule:** if a preview fails, doesn't load or looks wrong, don't publish. Message Francesco.

## Signing in

Go to [app.gitcms.dev](https://app.gitcms.dev), choose to sign in with Google, and use the shared hello@wearecosmos.co.uk account. You can edit and publish.

You share one sign-in, so tell each other before you work, and don't both edit the same thing at once.

## Making and publishing changes

Changes are made inside a **task**: think of it as "the batch of changes I'm making today". GitCMS won't save changes made outside one. Nothing on the live website changes until you publish.

1. Start a new task and give it a name, such as "December updates".
2. Make your changes and save them.
3. Choose **Submit for review**.
4. Wait for **Checks** on the task to finish. This can take a few minutes.
5. Open the preview from **Checks**. Look at every page you changed, on a phone and on a computer.
6. If every check is green and the preview looks right, choose **Publish**. The live website updates a few minutes later.

Need to change something after submitting? Send the task back to draft, edit, and submit it again.

### When something goes wrong

A failed preview shows **Preview failed** and **CI 0/4** under Checks, and a line above the task title such as "'Header rules - wearecosmos' failed". GitCMS doesn't say why.

**Don't publish it, even if the Publish button still works.** Message Francesco with the name of the task. While it's unpublished, the live website stays as it was.

If a broken change does get published, the website stays as it was, but that change and every later edit won't appear until it's fixed. Message Francesco straight away. The sign to watch for: you've published, and 15 minutes later the change still isn't on the website.

### Publish in batches

Put related changes in one task and publish once, rather than after each small fix. **Aim for no more than two publishes a week.**

Each publish rebuilds the whole website and uses some of a monthly allowance on the free hosting plan. Francesco is emailed as it runs low. If it runs out, the website goes offline until the allowance renews (once a month), or the plan is paid for. Saving and previewing don't use it up.

## Links in text

Select the words, use the link button and paste the full web address, starting https://.

- Typing brackets doesn't make a link, and there are no short names such as `support-resources`.
- Email addresses become links on their own.
- The Find support banner can't have links inside it, because the whole banner is already one.

If the support resources page moves, change its address in three places: **Site settings**, the FAQ answer to "Can cosmos replace therapy?", and the first **Our work** button on the About page.

## Photos

To swap a photo, find it on its page, choose or upload the new one (10 MB at most), then update the two things below. Share images, the pictures shown when someone shares a link, need neither.

**Description (alt text).** Read aloud to people who can't see the photo, so it's needed on every photo.

- One short sentence about what's happening, the setting and the mood.
- Say "a person" or "people": no names, and no words that give a gender.
- Don't start with "Photo of" or "Image of".

**Focus point** (optional). The part to keep in view when the photo is cropped.

1. Open [focalpointgenerator.dev](https://focalpointgenerator.dev/) and add your photo. It stays on your computer.
2. Click the part that matters. Leave the zoom as it is.
3. Press **Generate code**.
4. Copy only the one line that starts `object-position`, for example `object-position: 50% 30%;`. Don't use the copy button, which copies much more.
5. Paste that line into **Focus point**.

If the crop looks wrong on phones only, use **Focus point on phones**.

## Music player

We suggest changing the playlist each season. Six tracks is the most we recommend.

1. On Bandcamp, open the page for one track, not the whole album.
2. Choose **Share / Embed**, then **Embed this track**, and pick any size.
3. Copy the whole embed code.
4. In **Music player**, open the playlist, add a track and paste the code into **Bandcamp embed code**. Fill in the title and artist.

You can remove and reorder tracks. The text box below the fields is the note under the playlist. Don't add or delete playlists.

## Sessions and social links

- **Session types:** the **Name** must match the name on Junocal exactly, ® included. If it doesn't, that session shows as "One-off" in the Schedule.
- **Booking link** (on each session type) is where the Book button goes in the panel that opens from About on a session type in What's on. Left empty, it goes to the **Full schedule link** in Site settings. The Booking card on the homepage has its own link.
- **Social links** (Site settings): add or remove them, each a full address starting https://. Five or fewer looks best. They can't be reordered: new ones go to the end.

## Limits, and why

The layout was designed around these numbers. Breaking any of them makes the preview fail, except Lineage.

| What | Limit |
|---|---|
| Session types | Three at most |
| FAQ question groups | Must stay at four |
| Access question groups | Must stay at one |
| Music playlists | Must stay at one |
| Is this you: lines (Homepage) | Edit or remove, five at most |
| Go deeper: questions (About) | Edit or remove, five at most |
| Comparison: rows (Homepage) | Exactly five: edit only |
| What to expect: list (Homepage) | Exactly six: edit only |
| Membership tiers (Homepage) | Exactly three: edit only |
| People (About) | Exactly two: edit only |
| Our work: buttons (About) | Exactly two: edit only |
| Lineage (About) | Six looks best, or nine if you need more |

**Question groups:** add, edit and remove the questions inside them, but don't add or delete groups. Please don't change a group's **Position** either: the order was planned around how people take in information.

## What only Francesco changes

Layout, colours, artwork and logo, the navigation, page addresses, and fixed labels such as "Sessions", "Schedule" and "Soundscape". If you want any of these changed, or you're not sure about something, message Francesco.
