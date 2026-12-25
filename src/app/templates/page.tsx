import type { Metadata } from "next";
import Link from "next/link";
import { TemplatesGallery } from "@/components/TemplatesGallery";

export const metadata: Metadata = {
  title: "Templates – ChromaForge",
  description: "Trending green screen edit templates for Reels, Shorts and TikTok.",
};

export default function TemplatesPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-lime-300 to-cyan-300 font-black text-zinc-950">C</span>
          Chroma<span className="text-lime-300">Forge</span>
        </Link>
        <Link href="/studio" className="rounded-full bg-lime-300 px-5 py-2 text-sm font-bold text-zinc-950 hover:brightness-110">
          Open Studio
        </Link>
      </header>
      <main className="mx-auto max-w-7xl px-5 pb-24 pt-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-300">Template library</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Trending green screen edits</h1>
        <p className="mb-10 mt-3 max-w-2xl text-zinc-400">
          Pick a style, drop in your green screen clip, and get a ready-to-post Reel. Hover a card to preview the animated backdrop.
        </p>
        <TemplatesGallery />
      </main>
    </div>
  );
}
