# f-choir-micro

The placeholder that serves `www.fchoir.com` while the real site is rebuilt.

It is one page: the F*Choir letter mark as a CSS mask, the *We Want Our Bodies Back* cover orbiting behind it on a
circular track, and the links to everywhere else the choir lives. No CMS, no database, no image host, no third-party
requests — a static export that cannot be metered into an outage the way the last one was.

## Why this exists

The old site served every image from a Cloudinary account that is now **disabled** (`401`, `cloud_name
f-choir-cloudinary is disabled`). Re-enabling it costs $100/month. This page exists to be up in the meantime, and the
rebuild is the real answer.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static build
npm run a11y     # axe-core over both viewports; exits non-zero on any WCAG A/AA violation
```

`npm run a11y` serves the production build itself on port 3456, so run `npm run build` first — or set `A11Y_URL` to
check a deployed build instead.

## How it deploys

`vercel.json` pins `nextjs`, `npm ci` and `npm run build`, plus an `ignoreCommand` that skips a build when nothing in
the repo changed. `.vercel/project.json` links this directory to the existing `f-choir-micro` project
(`prj_1ZReWzTu514nHWt5Th640yKuvvjm`) — without it, `vercel --prod` would create a *new* project instead of updating
that one, because `.vercel/` is gitignored and never present in a fresh clone.

```bash
vercel link --project f-choir-micro
vercel --prod
```

The domain (`fchoir.com` + `www.fchoir.com`) is held by this project; `fchoir-number-one-fan` is deployed but
domain-less, so the old build is one alias away if the archive ever comes back.

## Layout

| path | what |
| --- | --- |
| `app/page.tsx` | the splash: masked cover, `h1`, outbound links |
| `app/layout.tsx` | metadata (identity strings inherited from v1) and the single font |
| `app/globals.css` | the mask/orbit rules, and the container-unit arithmetic they depend on |
| `ui/fonts.ts` | Inclusive Sans, the only typeface |
| `ui/components/SocialIcon.tsx` | five inline Simple Icons paths (CC0) |
| `app/robots.ts` | crawl policy, including named AI crawlers |
| `app/sitemap.ts` | one URL |
| `scripts/a11y.mjs` | the axe harness |
| `public/images/cover-1400.jpg`, `cover-700.jpg` | 1400px and 700px JPEGs derived from the 4096px square album art |
| `public/logo-mark.svg` | the letter mark, shared with the v2 build |

## Editing the splash

The orbit radius and the scale are one number in disguise. The window is the mark's aspect, so in container units it
is `143.77 × 100` — a half-width of `71.885`. A centred square of side `S` pushed `r` off-centre still covers it when
`S/2 - r ≥ 71.885`. Today that is `scale-175` (`S/2 = 87.5`) and `--splash-orbit-radius: 9.55cqmin`, leaving `77.95`.
**Change either and you must check the other**, or the cover's edge appears inside the letterforms partway around the
turn.
