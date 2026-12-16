import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { inclusiveSans } from '../ui/fonts';

export const metadata: Metadata = {
  // Identity strings carried over from v1 unchanged, so the site does not change character while the archive is down.
  title: "F*Choir",
  description: "Queer-led, femme-centred choir from London.",
  metadataBase: new URL("https://www.fchoir.com"),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "F*Choir",
    title: "F*Choir",
    description: "Queer-led, femme-centred choir from London.",
    url: "https://www.fchoir.com/",
    images: [
      {
        url: "/images/cover-1400.jpg",
        width: 1400,
        height: 1400,
        alt: "Cover art for We Want Our Bodies Back by F*Choir",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inclusiveSans.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-fwhite text-fblack">
        {children}
        {/*
          Same-origin (`/_vercel/insights/…`), so it keeps the page free of third-party requests. v1 imported this and
          rendered <Analytics /> but no script ever reached the page — which is why last month's traffic is a mystery.
          Here it is on from the first deploy, so the next question about who hit us has an answer.
        */}
        <Analytics />
      </body>
    </html>
  );
}
