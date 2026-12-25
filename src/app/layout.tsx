import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const SITE_URL = "https://tejapriyan-green-screen-studio.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ChromaForge · Browser Green Screen Video Studio & Edit Templates",
  description:
    "Upload a green or blue screen video, auto-detect the chroma key, drop in custom photo/video backgrounds, apply trending Reels edit templates, and export locally via WebGL2 in your browser.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "ChromaForge",
    title: "ChromaForge · Browser Green Screen Video Studio",
    description:
      "Real-time WebGL2 chroma key green-screen editor with automatic screen detection, background replacement, trending social edit templates, and local export.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ChromaForge · Green Screen Video Studio",
    description:
      "Key out green or blue screen videos in your browser via WebGL2 with trending social templates and zero uploads.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "ChromaForge Green Screen Video Studio",
      url: SITE_URL,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description:
        "Browser-based WebGL2 green and blue screen chroma-key video editor with automatic key detection, custom photo/video backgrounds, animated overlays, and trending Reels templates.",
      author: { "@type": "Person", name: "Teja Priyan", url: "https://github.com/TejaPriyan" },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Does ChromaForge upload my green-screen footage to a server?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. Real-time chroma keying, spill suppression, edge feathering, background compositing, and video export run locally inside your browser using WebGL2.",
          },
        },
        {
          "@type": "Question",
          name: "What backgrounds and templates are included?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ChromaForge includes procedural scenes, custom image/video background replacement, animated particle overlays, and trending Reels/Shorts templates plus shareable community looks.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-zinc-950 text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
