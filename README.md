# techne — your business's content engine

A website where a marketer describes their business once, picks one of 46 content types (social, ads, web & SEO, email, sales, video & audio, print & events, brand & strategy) and generates the piece on the page.

Part of Ilia Paraskevopoulos's AI Lab, next to [Topoi](https://iliaparaskevopoulos.github.io/topoi/) and [Hexis](https://iliaparaskevopoulos.github.io/hexis/).

## What's in this repo

| Path | What it is |
|---|---|
| `index.html` | The whole website: one file, no build step |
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

GitHub Pages only serves files, and an API key in a public page can be copied by anyone. So generation runs through a small backend that keeps the key secret. Until it is connected, the site works up to the Generate button and offers "Copy the brief" instead.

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

## 3. Before charging money

- Sign-in and a credits balance per user (e.g. Supabase), checked in `worker.js` before each generation.
- Stripe subscriptions for the plans on the pricing section.
- A privacy policy and terms; the site already tells visitors that content is written with AI.
