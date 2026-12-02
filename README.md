# S.E.A.T.S Farm

Multi-page static website (English + Japanese), built with Vite and deployed to Cloudflare Workers. Images are served from a public Supabase Storage bucket.

## Structure

```
.
├── src/
│   ├── pages/              Site root. Folder path = URL path (about-us/index.html -> /about-us/)
│   │   ├── index.html
│   │   ├── about-us/ about-oem/ contact/ gallery/ management/ mission/ news/ products/
│   │   └── ja/             Japanese mirror of the pages above
│   └── lib/                Shared JS modules (Supabase client, image helpers)
├── public/                 Static files copied as-is to the site root
│   ├── CNAME
│   └── assets/{css,js,video}
├── scripts/                One-off Node scripts (e.g. upload-images.js)
├── supabase/               SQL for the Supabase project
├── vite.config.mjs         Build config (auto-discovers every index.html in src/pages)
├── wrangler.jsonc          Cloudflare deploy config (serves ./dist)
└── .env.example            Required environment variables
```

## Getting started

```bash
cp .env.example .env     # fill in the Supabase values
npm install
npm run dev              # local dev server
npm run build            # output to dist/
npm run preview          # preview the production build
```

## Conventions

- **New page:** add `src/pages/<slug>/index.html` (and `src/pages/ja/<slug>/index.html`). No config change needed.
- **Images:** not stored in the repo. Reference them as `/assets/images/<file>`; the build rewrites that to the Supabase bucket URL. Upload with `node scripts/upload-images.js <dir>`.
- **Secrets:** only `VITE_`-prefixed variables reach the browser. `SUPABASE_SECRET_KEY` is for scripts only.
