import { SocialIcon } from "@/ui/components/SocialIcon";
import type { SocialPlatform } from "@/ui/components/SocialIcon";

/**
 * Where the choir lives elsewhere. Order matters: Bandcamp first, because it is the one place there is something to
 * get right now (the album and the merch), and the rest are ways to keep in touch while the site is a placeholder.
 *
 * Every URL is the one v1's /contact/ publishes, verified to answer 200.
 */
const LINKS: ReadonlyArray<{ platform: SocialPlatform; label: string; href: string }> = [
  { platform: "bandcamp", label: "Bandcamp", href: "https://fchoir.bandcamp.com/merch" },
  { platform: "substack", label: "Substack", href: "https://substack.com/@fchoir" },
  { platform: "instagram", label: "Instagram", href: "https://www.instagram.com/f__choir/" },
  { platform: "facebook", label: "Facebook", href: "https://www.facebook.com/fchoirlondon" },
  {
    platform: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCyJFkmsdMkAe0GhZonQdctQ",
  },
];

const EMAIL = "wearefchoir@gmail.com";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-3xl flex flex-col items-center gap-8">
        {/*
          The mark is the page's image. It is decorative: the `h1` below carries the name as text, so a screen reader
          gets "F*Choir" once, as a heading, rather than a second unnamed graphic. The cover behind the mask is
          texture, not a picture of something, and its title is in the album reference next to it — hence `alt=""`.
        */}
        <div aria-hidden="true" className="relative aspect-mark w-full overflow-hidden">
          <div className="splash-window absolute inset-0 overflow-hidden">
            <div className="splash-orbit h-full w-full">
              <div className="splash-orbit-offset h-full w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/cover-1400.jpg"
                  srcSet="/images/cover-700.jpg 700w, /images/cover-1400.jpg 1400w"
                  sizes="(min-width: 768px) 768px, 100vw"
                  alt=""
                  width={1400}
                  height={1400}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="splash-orbit-counter h-full w-full scale-175 object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">F*Choir</h1>
          <p className="text-lg sm:text-xl max-w-prose">
            the &lsquo;F&rsquo; is for &lsquo;forever&rsquo; ❤️‍🔥 — CAUSING A RACKET // SINGING TOGETHER
          </p>
          <p className="text-base sm:text-lg">
            Listen to <cite className="not-italic font-semibold">We Want Our Bodies Back</cite> on{" "}
            <a
              href="https://fchoir.bandcamp.com/merch"
              className="font-semibold underline underline-offset-4 decoration-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fblack"
            >
              Bandcamp
            </a>
            .
          </p>
        </div>

        {/*
          A row of labelled targets rather than a row of bare icons. The label is the accessible name and it is also
          visible, so nobody has to guess what a glyph means; 48px is the comfortable thumb floor (WCAG 2.5.8 AA asks
          for 24), and the padding is what carries it beyond the glyph itself.
        */}
        <nav aria-label="F*Choir elsewhere">
          <ul className="flex flex-wrap items-stretch justify-center gap-2 sm:gap-3">
            {LINKS.map(({ platform, label, href }) => (
              <li key={platform}>
                <a
                  href={href}
                  className="flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-3xl border-2 border-fblack px-4 text-base font-semibold hover:bg-fblack hover:text-fwhite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fblack"
                >
                  <SocialIcon platform={platform} className="size-5 shrink-0" />
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col items-center gap-1 text-center text-sm">
          <a
            href={`mailto:${EMAIL}`}
            className="underline underline-offset-4 decoration-1 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fblack"
          >
            {EMAIL}
          </a>
          {/*
            Plainly, not as an outage report: the archive is genuinely offline, but "taking a little break while we
            rebuild" is the true framing — the rebuild is real and the break is not the image host's fault.
          */}
          <p className="max-w-prose">
            F*Choir.com is taking a little break while we rebuild. Take care out there on the wild internet, loves.
          </p>
        </div>
      </div>
    </main>
  );
}
