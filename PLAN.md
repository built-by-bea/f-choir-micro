# Splash now, no meter, no repeat

## Context

The Cloudinary cloud `f-choir-cloudinary` is **disabled**, not over quota: every delivery URL
returns `401` with the body `cloud_name f-choir-cloudinary is disabled` — originals, `w_100`
transforms and signed variants alike. Re-enabling costs $100/month, which we are not paying.

Three builds exist and only one of them can go live today:

| build | path | image host | deployable now? |
| --- | --- | --- | --- |
| **microsite / prototype** | `~/hive/f-choir-micro` | none — **zero Cloudinary references** | **yes** |
| **v1** (live on www.fchoir.com) | `~/hive/fchoir-next/packages/number-one-fan` | `f-choir-cloudinary` | no — every page is mostly 401s |
| **v2** | `~/hive/we-rise` (Strapi 5 + `frontend/`) | `f-choir-cloudinary` — **same cloud** | no — dead on arrival, and the build refuses to run without a Strapi |

Current state of the domain: `https://www.fchoir.com/` serves `200` (v1's HTML is intact), and
every image on it is broken. The microsite is a gig flyer for **25 October 2026** — a past event —
deployed to Vercel project `f-choir-micro` (`prj_1ZReWzTu514nHWt5Th640yKuvvjm`, Node 24, root `.`)
about 56 days ago, currently behind deployment protection (every URL `302`s to
`vercel.com/sso-api`), and **not** attached to the domain.

Decisions already taken:
- Remake the microsite into something generic and current, pointing at Bandcamp, and wait out the outage.
- Restoring the old photo set needs the shape in `out/` to know what went where — contingency, not this job.
- On the cap: **prevent a repeat**, don't reconstruct the forensics.
- This repo is close to throwaway, so optimise for the page landing today, not for reuse.

## Approach

Ship the microsite. Do not try to repair v1 and do not wait for v2.

v1 cannot be repaired without the image bytes, which are gone: the account is disabled, and the
Wayback Machine holds only 14 of the ~700 assets. v2 uses the same cloud and additionally needs a
Strapi at build time (`frontend/scripts/assert-local-strapi.mjs` with `--probe` refuses otherwise),
so it is not a today option even if the images came back.

Jenny's "splash that proxies to Bandcamp" does not need a proxy. A static page with outbound links
does the same job with no server to fail and nothing to meter. That is what this plan builds.

## The splash: the lettermark as a mask over the album cover on a circular track

Take the trick from `~/hive/we-rise/frontend/src/components/organisms/Splash.tsx`, but run it with
**one** image instead of six: the F*Choir letter mark is a stationary CSS mask, and the album cover
orbits behind it on a closed circular path. Same shape, moving content, no crossfade stack and no
rotation timer — so none of v2's slot/rotation complexity comes with it.

**The image.** `~/Downloads/F-Choir - We Want Our Bodies Back/cover.png` — 4096 × 4096, 9,324,866
bytes, 8-bit colormap PNG (verified with `sips -g pixelWidth -g pixelHeight -g format`). It is the
album art for *We Want Our Bodies Back*, which is already published on Bandcamp, so it is a public
asset and carries the page's only named image.

Size it down at build time; 4096 px for an orbiting background is waste. Measured with `sips` on this
machine (webp is not supported by `sips`, so JPEG at quality 80–82):

| output | bytes |
| --- | --- |
| `cover-1400.jpg` (1400 × 1400) | 961,436 |
| `cover-700.jpg` (700 × 700) | 296,211 |
| `cover-400.jpg` (400 × 400) | 112,024 |

Commit **`cover-1400.jpg` and `cover-700.jpg`** into `public/images/`, served as static files with
`next/image` and `unoptimized` — no runtime transform, so no per-request image metering on Vercel
either. (A `.png` source is 9.3 MB at 4096; the two JPEGs total 1.26 MB and a browser fetches only
the one its `srcSet` needs.)

**The geometry.** The mask is `~/hive/we-rise/frontend/public/logo-mark.svg`, 3,497 bytes,
`viewBox="0 0 829.1579360962 576.7244873047"` → aspect **1.4377**. v2 already established the
method and its numbers, and they transfer unchanged because it is the same mark:

- `.splash-window` is `absolute inset-0` with `container-type: size` and `mask-image`/`mask-size: contain`
  on a **stationary** layer, so the shape holds still and the image moves inside it. `contain` sizes
  the mark against the window, never against the moving content — that distinction was v2's
  RISE-053 bug (the mask rode the animation, and the hero was a black panel for most of the cycle).
- Work in container units (`cqmin`), which are one length in every direction, so equal travel looks
  equal. In the exact case — window at the mark's own aspect, so `contain` fills it — the window is
  **143.77 × 100 cqmin**, half-width 71.885.
- A counter-rotated square of side `S` displaced by orbit radius `r` still covers the window when
  `S/2 − r ≥ 71.885`. v2's `--splash-orbit-radius: 9.55cqmin` with `scale-175` gives `87.5 − 9.55 =
  77.95`, a 6 cqmin margin. **Reuse both values.**
- Structure is three nested boxes, exactly as v2 does it: `.splash-orbit` rotates `0→360deg` linear
  infinite, `.splash-orbit-offset` holds the radius (`translateY(calc(var(--splash-orbit-radius) * -1))`),
  and `.splash-orbit-counter` rotates `0→-360deg` so the cover stays upright rather than spinning.
  Constant angular speed, no easing, closed loop — no wrap to hide, so it can repeat forever with no seam.
- Use `aspect-mark` at **every** width so the window is exactly the mark's aspect and the arithmetic
  above is the exact case. At v2's mobile `aspect-4/5` the mark is smaller than the window — it is
  width-limited, 390 × 271 inside a 390 × 487 window — so the `cqmin` figure no longer means what the
  derivation assumes and the radius has to be measured instead. Not worth the extra case for one image.
- `prefers-reduced-motion`: stop the animations, leaving the cover as a still frame inside the mark.
  v2's reduced-motion path was the worst-looking state for a long time; the static frame here is the
  cover centred in the letterforms, which is a deliberate-looking result rather than a blank box.

Contrast: the cover is busy artwork behind a thin mask, so the mark reads as the image, not as type.
The `h1` carrying the accessible name is text in the page (see below), not the mask — the mask is
`aria-hidden`, decorative, and the cover gets `alt=""` for the same reason v2 gives: it is texture,
and the album title is already in the adjacent text.

## What the splash contains

- The masked, orbiting cover (above), `aria-hidden`.
- `<h1>` **F*Choir** as real text — the searchable, screen-reader name. Identity strings from v1 so
  the result does not change character: `<title>F*Choir</title>`, description
  **"Queer-led, femme-centred choir from London."**, strapline
  *"the 'F' is for 'forever' ❤️‍🔥 — CAUSING A RACKET // SINGING TOGETHER"*.
- **Icon links.** Bandcamp `https://fchoir.bandcamp.com/merch` (verified `200`), Substack
  `https://substack.com/@fchoir`, Instagram `https://www.instagram.com/f__choir/`, Facebook
  `https://www.facebook.com/fchoirlondon`, YouTube
  `https://www.youtube.com/channel/UCyJFkmsdMkAe0GhZonQdctQ`.
  - **Icons: Simple Icons** (`simple-icons` on jsdelivr, CC0), copied as **inline SVG path data** into
    a local `ui/components/SocialIcon.tsx` — no third-party request, crisp at any size, one `currentColor`
    fill. Verified all five exist: `bandcamp.svg`, `substack.svg`, `instagram.svg`, `facebook.svg`,
    `youtube.svg`, each `viewBox="0 0 24 24"`.
  - Why not favicons: `https://fchoir.bandcamp.com/favicon.ico` **404s**, so favicons cannot cover all
    five, and the four that do return (`substack.com` 4,286 b, `instagram.com` 2,214 b,
    `facebook.com` 20,366 b, `youtube.com` 1,150 b) are visually unrelated and raster at the wrong
    weights to sit in a row. Simple Icons is one consistent set.
  - Each link is a real `<a>` with **`aria-label` and visible text where possible**, a **48 × 48 px**
    target (WCAG 2.5.8 AA asks 24 px; 48 is the comfortable floor for thumbs), and the platform name
    as the accessible name — never an unlabelled icon.
- Email `wearefchoir@gmail.com` (v1's footer).
- One honest line that the archive is offline while the image host is sorted, so returning visitors
  and crawlers do not read the empty site as abandonment.
- **No third-party requests at all.** Fonts are local; the only images are the two committed JPEGs.

## Files to modify — all in `~/hive/f-choir-micro`

- `app/page.tsx` — replace the flyer `<Image>` and the absolute-positioned `PulsePuck`. (The current
  markup also puts the puck in an `absolute` box inside a non-`relative` parent, so it positions
  against the viewport rather than the poster.)
- `app/globals.css` — add the splash mark/orbit rules ported from
  `~/hive/we-rise/frontend/src/app/globals.css` (`.splash-window`, `.splash-orbit`,
  `.splash-orbit-offset`, `.splash-orbit-counter`, `@keyframes splash-orbit`, `splash-orbit-counter`,
  the `--aspect-mark` token, and the reduced-motion override), and repoint the `@theme` font token at
  the one surviving font.
- `app/layout.tsx` — real `metadata` (`title`, `description`, `metadataBase: https://www.fchoir.com`,
  `openGraph`), and apply **one** font. Today five `localFont(...).className` values are stacked on
  the same `<html>`; each emits its own `font-family` rule and they cascade — measured in the built
  CSS, `inclusivesans` is last at byte 8841 and wins, so four of the five fonts never apply. That
  whole competition goes away.
- `ui/fonts.ts` — **delete `seaSummer`, `seaSummerCalm`, `bastardoSemiBold` and `nanHoloMono`; keep
  only `inclusiveSans`** (`public/fonts/InclusiveSans-VariableFont_wght.ttf`, 112,064 bytes, variable
  weight axis). The other four files in `public/fonts/` — `BastardoRounded-Semibold.otf` 79,640 b,
  `NaNHoloMono_TRIAL-Blond.ttf` 16,012 b, `seasummervthree-trial-calm.woff` 31,880 b,
  `seasummervthree-trial-stormy.woff` 33,124 b — get `git rm`'d with them. Inclusive Sans plus the
  letter mark is the whole type story for a splash.
- `ui/components/PulsePuck.ts.tsx` — **delete**. It is the gig-flyer call to action, it needs
  `font-seaSummerCalm`, and the page no longer has a flyer to sell tickets to.
- `ui/components/SocialIcon.tsx` (new) — the five inline SVG paths.
- `app/robots.ts` (new) — the domain has never published one: `https://www.fchoir.com/robots.txt` and
  `/sitemap.xml` both `404`. Allow the page, `Disallow: /_next/`, and make an explicit AI-crawler call.
- `app/sitemap.ts` (new) — one entry, `/`.
- `vercel.json` (new) — `framework: nextjs`, and `ignoreCommand` mirroring
  `~/hive/we-rise/frontend/vercel.json` so unrelated pushes do not rebuild.
- `README.md` — replace the create-next-app boilerplate with what this is and how it deploys.
- `public/images/cover-1400.jpg`, `public/images/cover-700.jpg` (new, derived from the Downloads
  original as measured above), and `git rm public/images/venue-change-poster.jpeg` (104,295 b).
- `package.json` — add `@axe-core/playwright` and `playwright` to `devDependencies`, plus an
  `a11y` script. `axe-core@4.11.3` already resolves here transitively via
  `eslint-config-next → eslint-plugin-jsx-a11y`, which is enough to run it today, but a committed dev
  dependency is what makes the check reproducible by someone else.
- `scripts/a11y.mjs` (new) — the axe run described under Verification.

## Cutover

1. `vercel link` the project (`prj_1ZReWzTu514nHWt5Th640yKuvvjm`). `.vercel` is gitignored and absent,
   so a bare `vercel --prod` would silently create a *new* project.
2. **Turn off Deployment Protection on `f-choir-micro`.** Right now every deployment redirects to SSO;
   the domain would inherit that.
3. Move the domain. `vercel domains inspect fchoir.com` shows only `fchoir-number-one-fan` holding
   `fchoir.com -> www.fchoir.com (308)` and `www.fchoir.com`. Remove from that project, add to
   `f-choir-micro`. **DNS is not touched** — nameservers are already `ns1/ns2.vercel-dns.com`, and the
   MX/SPF/DKIM records for Titan mail and the CAA records are unrelated. Leave them alone.
4. Keep `fchoir-number-one-fan` deployed but domain-less, so the old build is one command from
   returning when the images do.

## Preventing a repeat

The cap was a **metered-delivery** problem, not a traffic problem. One visitor loading every page once
cost 363 image requests / 26.9 MB; a full-site crawl is ~27 MB. A 25 GB free tier is roughly 900 such
crawls — affordable, but only if nothing multiplies it. Five things did:

1. **732 distinct Cloudinary URLs for ~193 originals.** `src/model/cloudinaryLoader.ts` does not
   transform; it swaps a filename prefix (`thumbnail_`/`small_`/`medium_`/`large_`), so every size is a
   separately stored copy, and each is served as *full original bytes* (average 1,581 KB; the largest
   is `Open Session Eve (Video) - 2 Feb 2024.MP4` at 24,323 KB).
2. **Galleries serve originals** — 258 images / 506 MB, with no `f_auto`, no `q_auto`, no resizing.
3. **The home hero is rendered twice** — `MaskedImage` emits two `<image>` nodes — and the social icons
   are fetched once per reference (284 refs on `/members/`, 92 on `/antics/`).
4. **No crawl policy.** No `robots.txt`, no `sitemap.xml`, nothing that ever asked a crawler to be gentle.
5. **No usable analytics.** `@vercel/analytics` is imported at `src/app/layout.tsx:7` and `<Analytics />`
   is rendered, but neither the built `out/` nor the live HTML contains an insights script — nothing is
   being recorded. Whatever hit us, we have no local evidence of it.

Ordered by effect per unit of work:

- [ ] **Host images somewhere egress is free.** Cloudflare R2 free tier: 10 GB-month storage, 1M Class A,
      10M Class B, **egress $0 at any volume**. The entire asset set is ~700 files / 805 MB. Egress not
      being a billing dimension removes the failure mode rather than tuning around it.
- [ ] **Never serve an original.** One derivative per display width. v2's loader
      (`~/hive/we-rise/frontend/src/lib/cloudinary/loader.ts`) already emits `f_auto,q_auto,w_<n>` — that
      shape is right; it just needs a host that is not metered.
- [ ] **Put a cache in front of the origin** so origin fetches ≈ unique assets rather than per-visitor.
      This is the single biggest multiplier, and it is free on both Cloudflare and Vercel.
- [ ] **Publish the crawl policy now**, in the splash, so it is already true when v2 lands.
- [ ] **Rate-limit the image paths** at the edge (Cloudflare WAF or Vercel Firewall). A burst rule on
      image/video extensions caps the downside of any future scrape.
- [ ] **Turn on analytics we own** — Vercel Analytics for the splash, whatever ships with the host for v2.
      The next incident should be diagnosed from our numbers, not from a vendor dashboard that says
      "you're capped, give us your money".
- [ ] **Preserve the `out/` shape** as the restore map: `~/hive/fchoir-next/packages/number-one-fan/out/`
      holds 34 pages, 25 gallery directories and the 732 Cloudinary URLs that record which image went
      where, including 55 portraits on `/members/`. That is what "back the way it was" needs if the
      originals surface from people.

## Verification

**Build and content.**
- `npm run build` in `~/hive/f-choir-micro` — static, 2 routes, clean. (Already verified once on the
  current tree: compiled in 1.3 s, 4/4 static pages generated.)
- Serve the production build and check the Network panel: **zero requests to any host other than the
  page's own.** That is the anti-meter guarantee, checked rather than assumed.

**Motion.** Screenshot at 390 px and 1440 px wide, and at three points around the orbit, confirming
the mark never reveals the cover's edge — that is the `S/2 − r ≥ 71.885` margin doing its job. Repeat
with `prefers-reduced-motion: reduce` emulated and confirm the still frame is the cover inside the
letterforms, not a blank panel.

**Accessibility — axe-core, before this is called done.** A committed harness, not an eyeball:

- `scripts/a11y.mjs` starts the built app, then runs `@axe-core/playwright` over `/` with
  `withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])`.
- **Target: zero violations, and `npm run a11y` exits non-zero if any appear.** The harness itself is
  already proven on this machine — `axe-core@4.11.3` from
  `~/hive/f-choir-micro/node_modules/axe-core/axe.min.js` driven by Playwright from
  `~/hive/we-rise/frontend/node_modules/playwright` ran and reported violations, so the wiring works.
- Beyond axe's automatic coverage, confirm by hand: the five icon links each expose a platform name as
  their accessible name, every target measures ≥ 48 × 48 px, focus is visible on all of them, the
  masked cover is `aria-hidden`, and the page reads in a sane order — `h1`, strapline, links, email.
- Contrast is the one place a busy cover behind a mask can go wrong: check the `h1`, the strapline and
  the icon fill against their actual backgrounds, and if the artwork sits behind any text, put the text
  on a solid field rather than trying to guarantee contrast over a photograph.

**After cutover.**
- `curl -sI https://www.fchoir.com/` → `200`, with no redirect to `vercel.com/sso-api`.
- `curl -sI https://www.fchoir.com/robots.txt` and `/sitemap.xml` → `200` (both `404` today).
- `vercel domains inspect fchoir.com` → only `f-choir-micro`.
- `dig MX fchoir.com` → still `mx1.titan.email` / `mx2.titan.email`; SPF and DKIM unchanged.
- Bandcamp plus the four social links each return `200`.
