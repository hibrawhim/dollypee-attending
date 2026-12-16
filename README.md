# Dollypee Team · 2026 Celebration flyer studio

Two browser-based flyer makers for the **Dollypee Team End of the Year Training & Award**
(23rd December 2026 · Event Center, Imam Bello Mosque, Uniosun School Road, Osogbo).

| Page | Live link | What it makes |
|---|---|---|
| Attendee frame | https://dollypee-attending.vercel.app | "I will be attending" flyer with the person's photo and name |
| Guest countdown | https://dollypee-attending.vercel.app/guest/ | "N days to go" flyer for each guest, one at a time |

Both export HD PNGs (2160 × 2700). Photos are processed in the browser and never uploaded.

## Files

```
index.html        Attendee frame page (layout + styles)
app.js            Attendee flyer drawing + editor logic
guest/index.html  Guest countdown page
guest/guest.js    Guest flyer drawing + editor logic
logo.jpg          Dollypee logo used on the flyers
logo-sm.jpg       Small logo for the page header
icon.png          Browser tab / home-screen icon
.nojekyll         Lets GitHub Pages serve the files as-is
```

No build step, no dependencies. Fonts load from Google Fonts.

## Run it locally

Open `index.html` in a browser, or serve the folder (recommended, so the guest page's `../` links work):

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000 and http://localhost:8000/guest/

## Common edits

- **Event date and time for the countdown and calendar button:** `app.js`, `EVENT_START` near the top
  (currently 9:00 AM WAT, an assumption) and the `DTSTART`/`DTEND` lines in the calendar section.
- **Date, venue and address text on the attendee flyer:** `app.js`, inside `drawBottom()`.
- **Guest flyer defaults:** `guest/guest.js`, the `state` object near the top
  (label, event date, date line, venue, address). These can also be changed on the page under "Edit event details".
- **Photo ring colours (Gold / Emerald / Platinum):** the `RINGS` object near the top of each `.js` file.
- **Page colours:** CSS variables at the top of the `<style>` block in each `index.html`.

## Deploying

**Vercel (current host).** The live site was uploaded directly and is not linked to GitHub,
so pushing to GitHub does not update it. To make every push redeploy automatically:
Vercel → project *dollypee-attending* → Settings → Git → connect `hibrawhim/dollypee-attending`.
Or drag this folder into https://vercel.com/new, or run `npx vercel --prod` from inside it.

**GitHub.** Source lives at https://github.com/hibrawhim/dollypee-attending (branch `main`).
GitHub Pages also serves it at https://hibrawhim.github.io/dollypee-attending/ and can be turned off in the repo's Settings → Pages.

## Housekeeping

- Delete any Vercel tokens you no longer need at https://vercel.com/account/tokens
  (including the one pasted in chat during setup).
- An earlier commit in the GitHub history contains a preview image with a sample attendee photo.
  It is removed from the current files; rewrite the history if it must be gone completely.
