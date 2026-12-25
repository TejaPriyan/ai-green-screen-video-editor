import Link from "next/link";
import { SceneThumb, TemplateCard } from "@/components/TemplateCard";
import { TEMPLATES } from "@/lib/templates";

const FEATURES = [
  { icon: "🎯", title: "Auto-detects your screen", text: "Drop in a green or blue screen clip and ChromaForge finds the backdrop color and auto-tunes the key. No fiddling." },
  { icon: "⚡", title: "GPU-powered keying", text: "A WebGL shader pulls clean mattes in real time with spill removal, edge choke, light wrap and a garbage matte." },
  { icon: "🔠", title: "Text behind your subject", text: "The viral depth effect: giant titles and stickers that sit between the backdrop and you." },
  { icon: "✂️", title: "Sticker outlines & rim glow", text: "Die-cut white outlines or neon rim light around your subject with a single slider." },
  { icon: "🥁", title: "Beat-synced punch", text: "Set your BPM and get zoom punches, flashes and shake that hit every beat – perfect for Reels." },
  { icon: "📺", title: "Glitch, VHS & film looks", text: "RGB split, digital glitch, scanlines, grain, vignette, film fade and 11 one-tap color looks." },
  { icon: "🖼️", title: "Photos, videos & slideshows", text: "Use any photo or video behind your subject – or add several and auto-cycle through them." },
  { icon: "🔒", title: "100% private", text: "Everything renders in your browser. Your footage is never uploaded. Export MP4/WebM with music mixed in." },
];

const STEPS = [
  { n: "1", title: "Upload your green screen", text: "Any MP4 / MOV / WebM shot on green or blue." },
  { n: "2", title: "Add your backdrop", text: "A photo, a video, or one of 16 animated scenes." },
  { n: "3", title: "Pick a trending template", text: "Neon, VHS, text-behind, money rain, anime and more." },
  { n: "4", title: "Export for Insta", text: "9:16 Reel, 4:5 feed, square or 16:9 – one click." },
];

export default function HomePage() {
  const hot = TEMPLATES.filter((t) => t.hot).slice(0, 8);
  const marquee = [...TEMPLATES, ...TEMPLATES];
  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-950">
      {/* glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(163,230,53,0.18),transparent_60%),radial-gradient(ellipse_at_80%_20%,rgba(217,70,239,0.15),transparent_55%)]" />

      <header className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-lime-300 to-cyan-300 font-black text-zinc-950">C</span>
          Chroma<span className="text-lime-300">Forge</span>
        </Link>
        <nav className="flex items-center gap-5 text-sm text-zinc-300">
          <Link href="/templates" className="hidden hover:text-white sm:block">Templates</Link>
          <a href="#features" className="hidden hover:text-white sm:block">Features</a>
          <Link href="/studio" className="rounded-full bg-lime-300 px-5 py-2 font-bold text-zinc-950 hover:brightness-110">
            Open Studio
          </Link>
        </nav>
      </header>

      {/* hero */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-10 lg:grid-cols-2 lg:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs text-lime-300 ring-1 ring-white/10">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-300" /> Free · runs in your browser · no upload
          </span>
          <h1 className="mt-5 text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Drop a green screen.
            <br />
            <span className="cf-grad-text">Get a viral edit.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-zinc-400">
            Upload a green or blue screen video. ChromaForge detects the screen, removes it, and places any photo or video behind you –
            then dresses it up with the edits that are trending on Instagram.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/studio" className="rounded-full bg-gradient-to-r from-lime-300 via-emerald-300 to-cyan-300 px-8 py-3.5 text-base font-bold text-zinc-950 shadow-[0_10px_40px_rgba(163,230,53,0.35)] transition hover:scale-105">
              Start editing →
            </Link>
            <Link href="/templates" className="rounded-full bg-white/5 px-8 py-3.5 text-base font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/10">
              Browse templates
            </Link>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 text-center">
            {[["24", "templates"], ["16", "live backdrops"], ["4", "export ratios"]].map(([n, l]) => (
              <div key={l} className="rounded-xl bg-white/5 py-3 ring-1 ring-white/10">
                <dt className="text-2xl font-black text-lime-300">{n}</dt>
                <dd className="text-[11px] uppercase tracking-wider text-zinc-400">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* phone mock */}
        <div className="relative mx-auto h-[560px] w-full max-w-[520px]">
          <div className="cf-float absolute left-2 top-10 w-[170px] overflow-hidden rounded-2xl ring-1 ring-white/20" style={{ ["--r" as string]: "-8deg" }}>
            <div className="aspect-[9/16]"><SceneThumb sceneId="aurora" live /></div>
          </div>
          <div className="cf-float absolute right-0 top-24 w-[170px] overflow-hidden rounded-2xl ring-1 ring-white/20" style={{ ["--r" as string]: "7deg", animationDelay: "1.5s" }}>
            <div className="aspect-[9/16]"><SceneThumb sceneId="popart" live /></div>
          </div>
          <div className="absolute left-1/2 top-0 w-[270px] -translate-x-1/2 overflow-hidden rounded-[2.2rem] bg-black p-2 shadow-[0_30px_100px_rgba(163,230,53,0.25)] ring-1 ring-white/20">
            <div className="relative aspect-[9/16] overflow-hidden rounded-[1.7rem]">
              <SceneThumb sceneId="synthwave" live />
              <div className="absolute inset-x-0 top-[18%] text-center text-6xl font-black tracking-tight text-white/90 [text-shadow:0_0_30px_rgba(255,79,216,0.8)]" style={{ fontFamily: "Impact, sans-serif" }}>
                NEON
                <br />
                NIGHTS
              </div>
              <div className="absolute inset-x-0 bottom-[10%] text-center text-[150px] leading-none drop-shadow-[0_0_18px_rgba(255,255,255,0.9)]">🕺</div>
              <div className="absolute left-3 top-3 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-lime-300">● LIVE KEY</div>
            </div>
          </div>
        </div>
      </section>

      {/* marquee */}
      <section className="relative overflow-hidden border-y border-white/5 bg-white/[0.02] py-4">
        <div className="cf-marquee flex w-max gap-3">
          {marquee.map((t, i) => (
            <span key={i} className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white/5 px-4 py-1.5 text-sm text-zinc-300 ring-1 ring-white/10">
              <span>{t.emoji}</span>
              {t.name}
            </span>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="relative mx-auto max-w-7xl px-5 py-24">
        <h2 className="text-center text-3xl font-black tracking-tight sm:text-4xl">From green screen to Reel in four steps</h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-2xl bg-white/[0.04] p-6 ring-1 ring-white/10">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime-300 text-lg font-black text-zinc-950">{s.n}</span>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-1 text-sm text-zinc-400">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* templates */}
      <section className="relative mx-auto max-w-7xl px-5 pb-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-300">🔥 Trending now</p>
            <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Edits people are posting right now</h2>
          </div>
          <Link href="/templates" className="text-sm font-semibold text-lime-300 hover:underline">See all templates →</Link>
        </div>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          {hot.map((t) => (
            <TemplateCard key={t.id} t={t} href={`/studio?template=${t.id}`} />
          ))}
        </div>
      </section>

      {/* features */}
      <section id="features" className="relative mx-auto max-w-7xl px-5 pb-24">
        <h2 className="text-center text-3xl font-black tracking-tight sm:text-4xl">A full green screen studio, in a tab</h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 ring-1 ring-white/10 transition hover:ring-lime-300/40">
              <div className="text-3xl">{f.icon}</div>
              <h3 className="mt-3 font-bold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative mx-auto max-w-5xl px-5 pb-24">
        <div className="rounded-3xl bg-gradient-to-br from-lime-300 via-emerald-300 to-cyan-300 p-10 text-center text-zinc-950 sm:p-16">
          <h2 className="text-3xl font-black tracking-tight sm:text-5xl">Your next Reel starts with a green wall.</h2>
          <p className="mx-auto mt-3 max-w-xl text-zinc-800">No account. No watermark. No upload. Try it with the built-in demo clip in one click.</p>
          <Link href="/studio" className="mt-8 inline-block rounded-full bg-zinc-950 px-10 py-4 text-base font-bold text-white transition hover:scale-105">
            Open the studio →
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} ChromaForge · Built with WebGL · Your videos never leave your device
      </footer>
    </div>
  );
}
