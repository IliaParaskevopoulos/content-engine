# techne — your business's content engine

A website where a marketer describes their business once, picks one of 238 content types across 23 channels (every LinkedIn, Meta and Google Ads format with all its assets, LinkedIn, Meta, TikTok, YouTube, email, sales, PR, print and more) and generates the piece. A full-screen studio shows every asset as its own field with a live character counter against the platform's limit. The marketer edits by hand or asks the assistant to rewrite, shorten, translate or convert the piece. Every draft comes with a best-practice checklist for its channel, a UTM link builder and suggested next steps.

Part of Ilia Paraskevopoulos's AI Lab, next to [Topoi](https://iliaparaskevopoulos.github.io/topoi/) and [Hexis](https://iliaparaskevopoulos.github.io/hexis/).

## What's in this repo

| Path | What it is |
|---|---|
| `index.html` | Landing page (`/`) and the app (`/#app`): chat on the left, content canvas on the right. No build step. |
| `demo.mp4` | The 31-second demo video in the hero |
| `demo/` | Script that re-records the demo video (see below) |
| `preview.js` | Live preview: draws each piece as it will look on its platform (feed post, search ad, phone, email, web page, listing, document) |
| `privacy.html`, `terms.html`, `imprint.html`, `legal.css` | Legal pages |
| `fonts/` | Montserrat, served from the site itself (no Google Fonts, for GDPR) |
| `supabase/waitlist.sql` | Creates the waitlist table |
| `types.js` | The content library: every type with its fields, counts and character limits. Add or change types here. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |
| `worker/worker.js` | The generation backend (Cloudflare Worker) |
| `worker/wrangler.toml` | Settings for the backend |

## 1. Put the website online (GitHub Pages)

1. Open the repo on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*.
3. Pick branch **main** and folder **/ (root)**, then **Save**.
4. After a minute or two the site is live at
   **https://iliaparaskevopoulos.github.io/content-engine/**

Every time you push a change to `main`, the site updates by itself.

To show it under your own domain later (e.g. `techne.iliaparaskevopoulos.com`), add the domain in the same Pages screen and create a CNAME record at your domain provider pointing to `iliaparaskevopoulos.github.io`.

## 2. Switch on generation (the backend)

GitHub Pages only serves files, and an API key in a public page can be copied by anyone. So generation and the studio assistant run through a small backend that keeps the key secret. Until it is connected, the site works up to the Generate button and offers "Copy the brief" instead.

1. Create an API key in the Anthropic Console (console.anthropic.com) and add billing.
2. Install Node.js, then in a terminal:
   ```bash
   cd worker
   npx wrangler login
   npx wrangler secret put ANTHROPIC_API_KEY
   npx wrangler deploy
   ```
3. Wrangler prints a URL such as `https://techne-api.<your-name>.workers.dev`.
4. In `index.html`, set `const TECHNE_API = 'https://techne-api.<your-name>.workers.dev';`, commit and push.

## Waitlist (live now)

While `WAITLIST = true` in `index.html`, every Start button opens "Join the waitlist" and the app only opens inside the Claude preview. People must tick a consent box.

Each sign-up is saved as a row in a Google Sheet in your account, and Gmail sends you an email for it:

1. Create a Google Sheet called "techne waitlist".
2. In the sheet: Extensions > Apps Script. Paste `waitlist/apps-script.gs`, Save.
3. Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**. Deploy and allow access.
4. Put the Web app URL (ends in `/exec`) into `WAITLIST_SHEET` in `index.html`.

Duplicates are skipped, formulas are stripped, and the website can only add rows, never read them. Gmail allows about 100 script emails a day; past that, sign-ups are still saved. When you outgrow the sheet, `supabase/waitlist.sql` sets up a proper database (`WAITLIST_DB`).

When you launch, set `WAITLIST = false` and fill `TECHNE_API`.

## Legal pages

`privacy.html`, `terms.html` and `imprint.html` cover Swiss law (FADP, UWG) and the EU GDPR for the waitlist stage. Fill in the yellow placeholders (address, contact email, UID number) before the site goes public, and update the privacy policy when accounts and payments go live. Have a lawyer review them before paid launch.

## Web research

- **Look up online** in the business details searches the web for the company (its own site first), fills in the empty fields and saves a list of facts that every piece then uses.
- The chat searches the web when a request needs it: a link, the company's news or products, competitors, anything recent. Sources are shown as links under the answer.
- On the backend the worker uses the `web_search_20260209` tool (needs a Claude 4.6 or later model; set `WEB_TOOL = "web_search_20250305"` for older ones) and sends the sources back to the page. Each search adds cost, so count look-ups against credits.

## Images

Every piece with a visual gets its first image automatically. Each image also has **New image**, **Upload** (use your own photo) and **Download** buttons. Logos can be uploaded in the business details and appear in every preview.

- **In the Claude preview** the writer designs the image itself as a vector graphic, in the brand colour, with the text from the image brief. This is free and quick, but looks like an illustration, not a photo.
- **With the backend on**, images come from a photo model through `POST /image` on the same worker. Add the secret `OPENAI_API_KEY` (`npx wrangler secret put OPENAI_API_KEY`); the model defaults to `gpt-image-2` and can be changed with `IMAGE_MODEL`. At medium quality this costs roughly a few cents per image, so count images against credits before launch.
- Photos are kept in the browser for now. Move them to storage (for example Supabase Storage or Cloudflare R2) when you add the database.

## Free trial and checkout

New visitors give their email (Start free or Log in) and get 10 free prompts; when they run out, an upgrade window shows the plans. In `index.html`:

- `FREE` sets the number of free prompts.
- `SIGNUP_API` is where new emails are sent (`{email, news}`); until it is set, emails stay only in the visitor's browser.
- `CHECKOUT` holds a payment link per plan (for example Stripe Payment Links); until set, the buttons say checkout opens at launch.

The counter currently lives in the browser, so it can be reset by clearing site data. Before launch, count prompts on the server (see the checklist).

## Re-record the demo video

The hero video is a scripted walkthrough of the real app with sample answers, so it always matches the current design.

```bash
pip install playwright && playwright install chromium
python3 demo/film.py            # writes demo/frames/*.jpg
ffmpeg -framerate 30 -i demo/frames/%05d.jpg -c:v libx264 -crf 24 -preset veryfast -pix_fmt yuv420p -movflags +faststart demo.mp4
```

Edit the steps in `demo/film.py` and the sample answers in `demo/fake.js`.

## 3. Launch checklist

**Accounts and data**
- [ ] Sign-in (magic link or Google) and a database: users, workspaces/brands, company briefs, saved pieces with versions, credit balance, usage log. Supabase (Postgres + auth + storage) covers all of it; pick its EU region.
- [ ] Move saved pieces from the browser (localStorage) to the database so they follow the user across devices and team members.
- [ ] File storage for uploads: logos, brand guidelines, reference documents, generated images.

**Money**
- [ ] Stripe subscriptions for the plans, a customer portal, and webhooks that top up credits each month.
- [ ] Deduct credits in `worker.js` before each generation; studio edits free but rate-limited.

**The engine**
- [ ] Build prompts on the server, not in the page, so they can't be copied and the endpoint can't be abused.
- [ ] Rate limiting and bot protection (Cloudflare Turnstile) on the free plan.
- [ ] A test set: 3 sample companies × every content type, scored for limits and quality, rerun whenever prompts change.
- [ ] Recheck platform limits in `types.js` every quarter.
- [ ] Image generation for creative briefs (an image model API) and, later, video.
- [ ] Brand kit per workspace: colours, fonts, logo, tone examples, banned words.

**Legal and trust**
- [ ] Privacy policy, terms, cookie notice; Swiss nFADP and EU GDPR; data processing agreements with the AI provider, Supabase and Stripe.
- [ ] Clear AI disclosure (already on the site).

**Growth**
- [ ] Custom domain, analytics (Plausible or GA4), transactional email (Resend or Postmark), error monitoring (Sentry).
- [ ] Later: publish straight to LinkedIn, Meta and Google Ads through their APIs.
